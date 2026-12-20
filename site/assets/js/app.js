/* ============================================================
   NOVA//LOG · 浏览器端交互
   内容已由构建脚本预渲染进 HTML，这里只负责：
   - 筛选 / 年份切换 / 搜索之外的交互
   - 详情页（post / project）的动态渲染
   - 跨天后的统计刷新
   ============================================================ */
(function () {
  var D = window.SITE;
  var S = window.STATS;
  var R = window.RENDER;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function sortedLogs() {
    return D.logs.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
  }

  /* ---------------- 项目筛选 ---------------- */
  function renderProjects() {
    var grid = $('#projects-grid');
    var filters = $('#project-filters');
    if (!grid || !filters) return;
    var current = 'all';

    function draw() {
      var list = D.projects.filter(function (p) {
        if (current === 'all') return true;
        if (current === 'live') return p.status === 'live';
        return p.category === current;
      });
      grid.innerHTML = list.length
        ? list.map(R.projectCard).join('') +
          (current === 'all' ? R.moreTile('https://github.com/', '下一个在做了', 'WORK IN PROGRESS', 0) : '')
        : '<div class="empty" style="grid-column:1/-1">这个分类下还没有项目</div>';
    }

    filters.addEventListener('click', function (e) {
      var b = e.target.closest('.filter');
      if (!b) return;
      $$('.filter', filters).forEach(function (x) { x.classList.remove('on'); });
      b.classList.add('on');
      current = b.getAttribute('data-filter');
      draw();
    });
  }

  /* ---------------- 日志年份切换 ---------------- */
  function renderJournal() {
    var host = $('#journal-list');
    if (!host) return;

    document.addEventListener('click', function (e) {
      var a = e.target.closest('[data-year]');
      if (!a) return;
      e.preventDefault();
      $$('[data-year]').forEach(function (x) { x.classList.remove('on'); });
      a.classList.add('on');
      var y = a.getAttribute('data-year');
      var picked = sortedLogs().filter(function (l) {
        return String(new Date(l.date + 'T12:00:00').getFullYear()) === y;
      });
      host.innerHTML = picked.length
        ? '<ol class="timeline">' + picked.map(R.logRow).join('') + '</ol>'
        : '<div class="empty">这一年还没有记录</div>';
    });
  }

  /* ---------------- 日志详情 ---------------- */
  function renderPost() {
    var host = $('#post');
    if (!host) return;
    var id = new URLSearchParams(location.search).get('id');
    var logs = sortedLogs();
    var idx = logs.findIndex(function (l) { return l.id === id; });
    var l = logs[idx];

    if (!l) {
      host.innerHTML = '<div class="empty">找不到这篇日志 · <a href="journal.html">回到日志列表</a></div>';
      return;
    }

    document.title = l.title + ' · NOVA//LOG';
    var prev = logs[idx + 1];
    var next = logs[idx - 1];

    host.innerHTML = '' +
      '<div class="post-wrap win">' +
        '<header class="post-head">' +
          '<div class="post-kicker">' +
            '<span class="badge ' + R.esc(l.status === 'achievement' ? 'achv' : l.status) + '">' +
              R.esc(R.BADGE[l.status]) + '</span>' +
            '<span>' + R.fmtDate(l.date) + ' · ' + R.weekday(l.date) + '</span>' +
            '<span>' + R.chapterOf(l.date) + '</span>' +
          '</div>' +
          '<h1 class="post-title">' + R.esc(l.title) + '</h1>' +
          '<p class="post-sub">' + R.esc(l.summary) + '</p>' +
          '<div class="post-meta">' +
            (l.tags || []).map(function (t) { return '<span>#' + R.esc(t) + '</span>'; }).join('') +
            (l.exp ? '<span class="xp-gain">+' + l.exp + ' EXP</span>' : '') +
            '<button class="copy-btn" type="button" data-copy>复制链接</button>' +
          '</div>' +
        '</header>' +
        '<article class="post">' + (window.renderMarkdown(l.body) || '<p>（这篇还没有正文）</p>') + '</article>' +
        '<div class="post-foot">' +
          '<div class="post-tags">' + (l.tags || []).map(function (t) { return '<span>#' + R.esc(t) + '</span>'; }).join('') + '</div>' +
          '<a class="link-all" href="journal.html">← 返回日志</a>' +
        '</div>' +
        '<nav class="post-nav">' +
          (prev ? '<a class="' + (next ? '' : 'single') + '" href="post.html?id=' + encodeURIComponent(prev.id) + '"><span class="dir">← 上一篇</span><b>' + R.esc(prev.title) + '</b></a>' : '') +
          (next ? '<a class="next" href="post.html?id=' + encodeURIComponent(next.id) + '"><span class="dir">下一篇 →</span><b>' + R.esc(next.title) + '</b></a>' : '') +
        '</nav>' +
      '</div>';

    var btn = $('[data-copy]');
    if (btn) btn.addEventListener('click', function () { copyLink(btn); });
  }

  /* ---------------- 项目详情 ---------------- */
  function renderProject() {
    var host = $('#project');
    if (!host) return;
    var id = new URLSearchParams(location.search).get('id');
    var p = D.projects.find(function (x) { return x.id === id; });
    if (!p) {
      host.innerHTML = '<div class="empty">找不到这个项目 · <a href="projects.html">回到项目库</a></div>';
      return;
    }
    document.title = p.title + ' · NOVA//LOG';

    var others = D.projects.filter(function (x) { return x.id !== p.id; }).slice(0, 3);
    var links = '';
    if (p.links && p.links.demo) links += '<a class="btn btn-primary btn-sm" href="' + R.esc(p.links.demo) + '" target="_blank" rel="noopener">▷ 在线体验</a>';
    if (p.links && p.links.repo) links += '<a class="btn btn-ghost btn-sm" href="' + R.esc(p.links.repo) + '" target="_blank" rel="noopener">⌥ 源码</a>';

    var prog = (p.status === 'beta' || p.status === 'wip')
      ? '<div class="proj-progress"><span class="mono">进度 ' + (p.progress || 0) + '%</span>' +
        '<span class="bar-8"><i style="width:' + (p.progress || 0) + '%"></i></span></div>' : '';

    host.innerHTML = '' +
      '<div class="post-wrap win">' +
        '<header class="post-head r-' + R.esc(p.rarity) + '">' +
          '<div class="proj-cover" style="background-image:url(assets/img/' + R.esc(p.cover || 'cover-1.png') + ')"></div>' +
          '<div class="post-kicker">' +
            '<span class="rarity">' + R.esc(R.RARITY[p.rarity] || '') + '</span>' +
            '<span>' + R.esc(p.year) + ' · ' + R.esc(R.CAT[p.category] || '') + '</span>' +
            '<span>' + R.esc(R.statusText(p)) + '</span>' +
          '</div>' +
          '<h1 class="post-title">' + R.esc(p.title) + ' <em class="post-title-en">' + R.esc(p.titleEn) + '</em></h1>' +
          '<p class="post-sub">' + R.esc(p.summary) + '</p>' +
          '<div class="post-meta">' +
            (p.stack || []).map(function (t) { return '<span>' + R.esc(t) + '</span>'; }).join('') +
            (p.stars ? '<span class="stars">★ ' + R.esc(p.stars) + '</span>' : '') +
          '</div>' +
          '<div class="page-actions">' + links +
            '<button class="btn btn-ghost btn-sm" type="button" data-copy>复制链接</button></div>' +
          prog +
        '</header>' +
        '<article class="post">' + (window.renderMarkdown(p.body) || '<p>（这个项目还没有写详情）</p>') + '</article>' +
        '<div class="post-foot">' +
          '<div class="post-tags">' + (p.stack || []).map(function (t) { return '<span>' + R.esc(t) + '</span>'; }).join('') + '</div>' +
          '<a class="link-all" href="projects.html">← 返回项目库</a>' +
        '</div>' +
      '</div>' +
      '<div class="other-projects">' +
        '<div class="sec-head" style="margin-top:56px"><div>' +
          '<p class="eyebrow"><span class="eyebrow-line"></span>MORE · 其他作品</p></div></div>' +
        '<div class="proj-grid">' + others.map(R.projectCard).join('') + '</div>' +
      '</div>';

    var btn = $('[data-copy]');
    if (btn) btn.addEventListener('click', function () { copyLink(btn); });
  }

  /* ---------------- 跨天刷新 ---------------- */
  function hydrateStats() {
    if (!S || !R) return;

    var eq = (D.profile.equipment || []).length;
    var vals = {
      projects: D.projects.length,
      logs: D.logs.length,
      active30: S.active30,
      streak: S.streak,
      stack: eq
    };
    // 数字每次都按当前时间重算：跨天后 active30 / streak 会变
    $$('[data-stat]').forEach(function (n) {
      var k = n.getAttribute('data-stat');
      if (vals[k] !== undefined) n.textContent = vals[k];
    });

    if (!D.builtAt) return;
    var built = new Date(D.builtAt);
    var now = new Date();
    if (built.toDateString() === now.toDateString()) return;  // 同一天，其余预渲染块不用重画

    if ($('#home-achv')) $('#home-achv').innerHTML = R.badges(S.badges);
    if ($('#home-heatmap')) $('#home-heatmap').innerHTML = R.heatmap(S);

    var side = $('#home-side');
    if (side) side.innerHTML = R.chapterPanel(sortedLogs(), S);
    var jside = $('#journal-side');
    if (jside) jside.innerHTML = R.chapterPanel(sortedLogs(), S);

    [$('#home-card'), $('#about-card')].forEach(function (card) {
      if (!card) return;
      var lv = card.querySelector('.lv span');
      if (lv) lv.textContent = S.level;
      var xp = card.querySelector('.xp-head .mono:last-child');
      if (xp) xp.textContent = S.levelExp + ' / ' + S.expPerLevel;
      var bar = card.querySelector('.xp-bar i');
      if (bar) bar.style.width = Math.round(S.levelProgress * 100) + '%';
    });
  }

  /* ---------------- 工具 ---------------- */
  function copyLink(btn) {
    var url = location.href;
    function done() {
      var old = btn.textContent;
      btn.textContent = '已复制 ✓';
      setTimeout(function () { btn.textContent = old; }, 1400);
      if (window.SFX) window.SFX.click();
    }
    function fallback() {
      var t = document.createElement('textarea');
      t.value = url; t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); done(); } catch (e) {}
      document.body.removeChild(t);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, fallback);
    } else { fallback(); }
  }

  function clock() {
    var el = $('.clock');
    if (!el) return;
    function tick() {
      var d = new Date(Date.now() + (new Date().getTimezoneOffset() + 480) * 60000);
      el.textContent = 'UTC+8 / ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
    }
    tick();
    setInterval(tick, 30000);
  }

  function menu() {
    var b = $('.menu-btn');
    if (!b) return;
    b.addEventListener('click', function () { document.body.classList.toggle('nav-open'); });
  }

  function toTop() {
    var el = document.createElement('button');
    el.className = 'to-top';
    el.type = 'button';
    el.setAttribute('aria-label', '回到顶部');
    el.textContent = '↑';
    el.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    document.body.appendChild(el);
    window.addEventListener('scroll', function () {
      el.classList.toggle('show', window.scrollY > 600);
    }, { passive: true });
  }

  function shotMarker() {
    if (location.search.indexOf('shot=1') === -1) return;
    var m = document.createElement('div');
    m.style.cssText = 'height:1px;width:100%;background:#FF00FF;font-size:0;line-height:0';
    document.body.appendChild(m);
  }

  function init() {
    var page = document.body.getAttribute('data-page');
    if (page === 'projects') renderProjects();
    if (page === 'journal') renderJournal();
    if (page === 'post') renderPost();
    if (page === 'project') renderProject();
    hydrateStats();
    clock();
    menu();
    toTop();
    shotMarker();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
