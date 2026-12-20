/* ============================================================
   渲染模块（构建时 & 浏览器共用）
   - Node:  const R = require('./assets/js/render.js')
   - 浏览器: window.RENDER
   所有函数只返回 HTML 字符串，不碰 DOM。
   ============================================================ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.RENDER = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {

  var RARITY = {
    legendary: '传奇 · LEGENDARY',
    epic: '史诗 · EPIC',
    rare: '稀有 · RARE',
    common: '普通 · COMMON'
  };
  var STATUS = { live: '已上线', beta: '内测', wip: '开发中', experiment: '实验' };
  var CAT = { web: 'Web', tool: '工具', experiment: '实验' };
  var BADGE = { done: '✓ 已完成', doing: '▶ 进行中', achievement: '✦ 成就解锁' };
  var DAY = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  var ATTR_ICONS = [
    ['后端', 'icon-sword.png'], ['BACKEND', 'icon-sword.png'],
    ['数据', 'icon-db.png'], ['DATA', 'icon-db.png'],
    ['中间件', 'icon-gear.png'], ['MIDDLEWARE', 'icon-gear.png'],
    ['工程化', 'icon-hammer.png'], ['DEVOPS', 'icon-hammer.png']
  ];
  var BADGE_ICONS = {
    'first-save': 'icon-scroll.png',
    'ten-logs': 'icon-stack.png',
    'streak-7': 'icon-flame.png',
    'active-15': 'icon-calendar.png',
    'words-10k': 'icon-pen.png',
    'first-star': 'icon-star.png'
  };

  function attrIcon(label, index) {
    var s = String(label || '');
    for (var i = 0; i < ATTR_ICONS.length; i++) {
      if (s.indexOf(ATTR_ICONS[i][0]) > -1) return ATTR_ICONS[i][1];
    }
    return ['icon-sword.png', 'icon-db.png', 'icon-gear.png', 'icon-hammer.png'][index % 4];
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function iso(d) { return new Date(d + 'T12:00:00'); }
  function fmtDate(d) {
    var t = iso(d);
    return t.getFullYear() + '.' + ('0' + (t.getMonth() + 1)).slice(-2) + '.' + ('0' + t.getDate()).slice(-2);
  }
  function weekday(d) { return DAY[iso(d).getDay()]; }
  function chapterOf(d) {
    var t = iso(d);
    return t.getFullYear() + ' · Q' + (Math.floor(t.getMonth() / 3) + 1);
  }
  function statusText(p) {
    if (p.status === 'beta' || p.status === 'wip') return STATUS[p.status] + ' ' + (p.progress || 0) + '%';
    return STATUS[p.status] || '';
  }

  /* ---------------- 项目卡 ---------------- */
  function projectCard(p, index) {
    var prog = (p.status === 'beta' || p.status === 'wip')
      ? '<div class="pc-progress"><i style="--w:' + (p.progress || 0) + '%"></i></div>' : '';
    var tags = (p.stack || []).map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('');
    var num = ('0' + ((index || 0) + 1)).slice(-2);
    var cover = p.cover || 'cover-1.png';
    return '<article class="proj-card win r-' + esc(p.rarity) + '">' +
        '<div class="pc-art" style="background-image:url(assets/img/' + esc(cover) + ')">' +
          '<span>' + esc(String(p.id).toUpperCase()) + ' / ' + num + '</span>' +
        '</div>' +
        '<div class="pc-body">' +
          '<div class="pc-meta"><span class="rarity">' + esc(RARITY[p.rarity] || '') + '</span>' +
            '<span class="mono">' + esc(p.year) + '</span></div>' +
          '<h3><a href="project.html?id=' + encodeURIComponent(p.id) + '">' + esc(p.title) + '</a>' +
            '<em>' + esc(p.titleEn) + '</em></h3>' +
          '<p>' + esc(p.summary) + '</p>' +
          '<div class="tags">' + tags + '</div>' + prog +
          '<div class="pc-foot">' +
            (p.stars ? '<span class="stars">★ ' + esc(p.stars) + '</span>' : '<span></span>') +
            '<span>' + esc(statusText(p)) + '</span>' +
          '</div>' +
        '</div>' +
      '</article>';
  }

  function moreTile(href, label, note, span) {
    span = span || 0;
    return '<a class="more-tile' + (span >= 2 ? ' wide' : '') + '"' +
      (span ? ' style="grid-column:span ' + span + '"' : '') +
      ' href="' + esc(href) + '"><img class="tile-ico" src="assets/img/icon-chest.png" alt=""><b>' + esc(label) + '</b>' +
      '<span class="tile-note">' + esc(note) + '</span><span class="arrow">→</span></a>';
  }

  /* ---------------- 日志条目 ---------------- */
  function logRow(l) {
    var badge = '<span class="badge ' + esc(l.status === 'achievement' ? 'achv' : l.status) + '">' +
      esc(BADGE[l.status] || '') + '</span>';
    var tags = (l.tags || []).map(function (t) { return '<span>#' + esc(t) + '</span>'; }).join('');
    var prog = (l.status === 'doing' && l.progress)
      ? '<div class="tl-prog"><span class="bar"><i style="--w:' + l.progress + '%"></i></span><em>' +
        l.progress + '%</em></div>' : '';
    return '<li class="tl-item' + (l.status === 'doing' ? ' now' : '') + '">' +
        '<span class="tl-node"></span>' +
        '<div class="tl-card win">' +
          '<div class="tl-head">' +
            '<div>' +
              '<h4><a href="post.html?id=' + encodeURIComponent(l.id) + '">' + esc(l.title) + '</a></h4>' +
              '<div class="tl-date">' + fmtDate(l.date) + ' · ' + weekday(l.date) + '</div>' +
            '</div>' + badge +
          '</div>' +
          '<p>' + esc(l.summary) + '</p>' +
          '<div class="tl-tags">' + tags +
            (l.exp ? '<span class="xp-gain">+' + l.exp + ' EXP</span>' : '') + '</div>' +
          prog +
        '</div>' +
      '</li>';
  }

  /* ---------------- 角色卡 ---------------- */
  function charCard(p, S, id) {
    var pct = Math.round((S.levelProgress || 0) * 100);
    var attrs = (p.attrs || []).map(function (a, i) {
      return '<div class="attr"><img src="assets/img/' + attrIcon(a.label, i) + '" alt=""><span>' +
        esc(a.label) + '</span><b>' + a.value + '</b>' +
        '<i style="--w:' + a.value + '%"></i></div>';
    }).join('');
    var eq = (p.equipment || []).map(function (e) {
      return '<span class="chip' + (e.hot ? ' hot' : '') + '">' + esc(e.name) + '</span>';
    }).join('');
    var stars = '';
    for (var k = 0; k < 5; k++) stars += '<img src="assets/img/star5.png" alt="">';
    return '<aside class="char-card win card-bg-star"' + (id ? ' id="' + esc(id) + '"' : '') + '>' +
        '<div class="cc-head"><span class="mono">PLAYER CARD</span>' +
          '<span class="tag-live"><i class="dot"></i>' + (p.online ? '在线' : '离线') + '</span></div>' +
        '<div class="cc-avatar">' +
          '<div class="avatar-frame"><img src="assets/img/avatar.png" alt="' + esc(p.name) + ' 的像素头像"></div>' +
          '<span class="lv">LV<span>' + S.level + '</span></span>' +
        '</div>' +
        '<h3 class="cc-name">' + esc(p.name) + ' <em>' + esc(p.handle) + '</em></h3>' +
        '<p class="cc-class">' + esc(p.title) + '</p>' +
        '<div class="cc-rating" role="img" aria-label="五星卡片">' + stars + '</div>' +
        '<div class="xp">' +
          '<div class="xp-head"><span class="mono">EXP</span><span class="mono">' +
            (S.levelExp || 0) + ' / ' + (S.expPerLevel || 300) + '</span></div>' +
          '<div class="xp-bar"><i style="width:' + pct + '%"></i></div>' +
        '</div>' +
        '<div class="attrs">' + attrs + '</div>' +
        '<div class="cc-equip"><span class="mono equip-label">装备中 / EQUIPPED</span>' +
          '<div class="chips">' + eq + '</div></div>' +
      '</aside>';
  }

  /* ---------------- 日志侧栏 ---------------- */
  function chapterPanel(logs, S) {
    var counts = {};
    logs.forEach(function (l) {
      var y = iso(l.date).getFullYear();
      counts[y] = (counts[y] || 0) + 1;
    });
    var years = Object.keys(counts).sort().reverse();
    var items = years.map(function (y, i) {
      return '<li><a href="#" data-year="' + y + '"' + (i === 0 ? ' class="on"' : '') + '>' +
        y + ' <b>' + counts[y] + ' 篇</b></a></li>';
    }).join('');
    return '<div class="panel win">' +
        '<div class="panel-title"><span class="mono">存档 ENTRIES</span><span class="mono">' + logs.length + '</span></div>' +
        '<ul class="chapter-list">' + items + '</ul>' +
      '</div>' +
      '<div class="panel win">' +
        '<div class="panel-title"><span class="mono">统计 STATS</span></div>' +
        '<div class="mini-stats">' +
          '<div><b data-stat="active30">' + S.active30 + '</b><span>30 天活跃（天）</span></div>' +
          '<div><b>' + S.words.toLocaleString() + '</b><span>累计字数</span></div>' +
          '<div><b data-stat="streak">' + S.streak + '</b><span>连续记录（天）</span></div>' +
          '<div><b>' + S.unlockedCount + '/' + S.badges.length + '</b><span>解锁成就</span></div>' +
        '</div>' +
      '</div>';
  }

  /* ---------------- 徽章 ---------------- */
  function badges(list) {
    return list.map(function (b) {
      var state = b.unlocked
        ? '<span class="achv-state ok">已解锁</span>'
        : '<span class="achv-state">' + b.value + ' / ' + b.goal + ' ' + b.unit + '</span>' +
          '<span class="achv-bar"><i style="width:' + Math.round(b.progress * 100) + '%"></i></span>';
      return '<div class="achv' + (b.unlocked ? '' : ' locked') + '" title="' + esc(b.hint) + '">' +
        '<div class="icon"><img src="assets/img/' + (BADGE_ICONS[b.id] || 'icon-star.png') + '" alt=""></div>' +
        '<b>' + esc(b.name) + '</b>' +
        '<span class="achv-hint">' + esc(b.hint) + '</span>' +
        state +
      '</div>';
    }).join('');
  }

  /* ---------------- 热力图 ---------------- */
  function heatmap(S) {
    if (!S.heatmap) return '';
    var cols = S.heatmap.map(function (col) {
      return '<div class="hm-col">' + col.map(function (d) {
        var lvl = d.count === 0 ? 0 : (d.count === 1 ? 1 : (d.count === 2 ? 2 : 3));
        if (d.future) lvl = 'future';
        return '<i class="hm-cell" data-lvl="' + lvl + '" title="' + d.date +
          (d.count ? ' · ' + d.count + ' 篇 · +' + d.exp + ' EXP' : ' · 没有记录') + '"></i>';
      }).join('') + '</div>';
    }).join('');
    return '<div class="heatmap win">' +
        '<div class="hm-main">' +
          '<div class="hm-head"><span class="mono">记录热力图 / ACTIVITY</span>' +
            '<span class="mono">过去 26 周</span></div>' +
          '<div class="hm-grid">' + cols + '</div>' +
          '<div class="hm-foot"><span class="mono">少</span>' +
            '<i class="hm-cell" data-lvl="0"></i><i class="hm-cell" data-lvl="1"></i>' +
            '<i class="hm-cell" data-lvl="2"></i><i class="hm-cell" data-lvl="3"></i>' +
            '<span class="mono">多</span>' +
            '<span class="hm-note">每格一天，颜色越亮 EXP 越高</span>' +
          '</div>' +
        '</div>' +
        '<div class="hm-side">' +
          '<div><b>' + (S.totalExp || 0).toLocaleString() + '</b><span>总 EXP</span></div>' +
          '<div><b>' + (S.longestStreak || 0) + '</b><span>最长连击</span></div>' +
          '<div><b>' + (S.logCount || 0) + '</b><span>总记录</span></div>' +
        '</div>' +
      '</div>';
  }

  /* ---------------- 关于页的小块 ---------------- */
  function contacts(list) {
    return (list || []).map(function (c) {
      return '<a class="contact-card win" href="' + esc(c.href) + '">' +
        '<span class="k">' + esc(c.key) + '</span><span class="v">' + esc(c.value) + '</span></a>';
    }).join('');
  }

  function aboutStats(site, S) {
    return '<div><b>' + site.projects.length + '</b><span>项目</span></div>' +
      '<div><b>' + site.logs.length + '</b><span>日志</span></div>' +
      '<div><b>' + S.words.toLocaleString() + '</b><span>字数</span></div>' +
      '<div><b>' + S.level + '</b><span>等级</span></div>';
  }

  return {
    esc: esc,
    fmtDate: fmtDate,
    weekday: weekday,
    chapterOf: chapterOf,
    statusText: statusText,
    RARITY: RARITY,
    STATUS: STATUS,
    CAT: CAT,
    BADGE: BADGE,
    projectCard: projectCard,
    moreTile: moreTile,
    logRow: logRow,
    charCard: charCard,
    chapterPanel: chapterPanel,
    badges: badges,
    heatmap: heatmap,
    contacts: contacts,
    aboutStats: aboutStats
  };
});
