/* ============================================================
   全站搜索（Ctrl / ⌘ + K，或按 /）
   纯前端索引：项目 + 日志，按标题 / 标签 / 摘要打分。
   ============================================================ */
(function () {
  var D = window.SITE;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var items = [];

  (D.logs || []).forEach(function (l) {
    items.push({
      type: 'LOG',
      title: l.title,
      sub: l.summary,
      tags: (l.tags || []).join(' '),
      date: l.date,
      href: 'post.html?id=' + encodeURIComponent(l.id),
      pick: function () { return D.projects; }
    });
  });

  (D.projects || []).forEach(function (p) {
    items.push({
      type: 'PROJ',
      title: p.title + ' · ' + (p.titleEn || ''),
      sub: p.summary,
      tags: (p.stack || []).join(' '),
      date: String(p.year),
      href: 'project.html?id=' + encodeURIComponent(p.id)
    });
  });

  function score(item, q) {
    var t = item.title.toLowerCase();
    var s = (item.sub || '').toLowerCase();
    var g = (item.tags || '').toLowerCase();
    var n = 0;
    if (t.indexOf(q) === 0) n += 100;
    else if (t.indexOf(q) > -1) n += 60;
    if (g.indexOf(q) > -1) n += 30;
    if (s.indexOf(q) > -1) n += 20;
    return n;
  }

  var overlay, input, list, sel = 0, results = [];

  function build() {
    overlay = document.createElement('div');
    overlay.className = 'search-overlay';
    overlay.hidden = true;
    overlay.innerHTML =
      '<div class="search-panel" role="dialog" aria-modal="true" aria-label="全站搜索">' +
        '<div class="search-bar">' +
          '<span class="search-ico">⌕</span>' +
          '<input class="search-input" type="text" placeholder="搜索项目、日志、标签…" autocomplete="off" spellcheck="false">' +
          '<kbd>ESC</kbd>' +
        '</div>' +
        '<div class="search-list"></div>' +
        '<div class="search-foot"><span>↑↓ 选择</span><span>ENTER 打开</span><span class="search-count"></span></div>' +
      '</div>';
    document.body.appendChild(overlay);
    input = $('.search-input', overlay);
    list = $('.search-list', overlay);

    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) close();
    });
    input.addEventListener('input', function () { render(input.value); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { close(); return; }
      if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
      if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
      if (e.key === 'Enter') {
        e.preventDefault();
        var r = results[sel];
        if (r) { location.href = r.href; }
      }
    });
  }

  function render(q) {
    q = (q || '').trim().toLowerCase();
    results = q
      ? items.map(function (i) { return { i: i, s: score(i, q) }; })
          .filter(function (x) { return x.s > 0; })
          .sort(function (a, b) { return b.s - a.s; })
          .slice(0, 8)
          .map(function (x) { return x.i; })
      : items.slice(0, 6);

    sel = 0;
    $('.search-count', overlay).textContent = results.length + ' 条结果';
    if (!results.length) {
      list.innerHTML = '<div class="search-empty">没有找到相关的内容</div>';
      return;
    }
    list.innerHTML = results.map(function (r, i) {
      return '<a class="search-item' + (i === 0 ? ' sel' : '') + '" href="' + r.href + '">' +
        '<span class="si-type">' + r.type + '</span>' +
        '<span class="si-main"><b>' + r.title + '</b><em>' + (r.sub || '') + '</em></span>' +
        '<span class="si-date">' + r.date + '</span>' +
      '</a>';
    }).join('');
  }

  function move(d) {
    if (!results.length) return;
    sel = (sel + d + results.length) % results.length;
    $$('.search-item', list).forEach(function (el, i) {
      el.classList.toggle('sel', i === sel);
    });
    var cur = $$('.search-item', list)[sel];
    if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest' });
  }

  function open() {
    if (!overlay) build();
    overlay.hidden = false;
    document.body.classList.add('search-open');
    render('');
    setTimeout(function () { input.focus(); }, 10);
    if (window.SFX) window.SFX.open();
  }

  function close() {
    if (!overlay) return;
    overlay.hidden = true;
    document.body.classList.remove('search-open');
    input.value = '';
  }

  function init() {
    var hud = $('.hud-right');
    if (hud) {
      var btn = document.createElement('button');
      btn.className = 'sfx-btn search-btn';
      btn.type = 'button';
      btn.setAttribute('aria-label', '搜索（Ctrl+K）');
      btn.textContent = '搜索';
      btn.addEventListener('click', open);
      hud.insertBefore(btn, $('.menu-btn', hud) || null);
    }

    document.addEventListener('keydown', function (e) {
      var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        overlay && !overlay.hidden ? close() : open();
        return;
      }
      if (e.key === '/' && !typing) { e.preventDefault(); open(); }
      if (e.key === 'Escape' && overlay && !overlay.hidden) close();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
