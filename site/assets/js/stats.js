/* ============================================================
   派生统计（构建时 & 浏览器共用）
   - Node:  require('./assets/js/stats.js').computeStats(site, new Date())
   - 浏览器: 引入后自动写入 window.STATS（用当前时间算）
   没有任何写死的数字：全部从 logs / projects 现算。
   ============================================================ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.STATS = factory().computeStats(root.SITE, new Date());
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {

  function parseDate(s) {
    var p = String(s).split('-');
    return new Date(+p[0], +p[1] - 1, +p[2]);
  }
  function key(d) {
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function startOfDay(d) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }
  function addDays(d, n) {
    var copy = new Date(d.getTime());
    copy.setDate(copy.getDate() + n);
    return copy;
  }

  function stripMd(s) {
    return String(s || '')
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/`[^`]*`/g, ' ')
      .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/^#{1,6}\s+/gm, '')
      .replace(/^\s*[-*+>]\s+/gm, '')
      .replace(/[*_~]/g, '')
      .replace(/\s+/g, '');
  }

  var BADGES = [
    { id: 'first-save', name: '初次存档', icon: '■', goal: 1, unit: '篇',
      get: function (x) { return x.logCount; }, hint: '写下第一篇日志' },
    { id: 'ten-logs', name: '十篇存档', icon: '▦', goal: 10, unit: '篇',
      get: function (x) { return x.logCount; }, hint: '累计 10 篇日志' },
    { id: 'streak-7', name: '七日连击', icon: '◆', goal: 7, unit: '天',
      get: function (x) { return x.streak; }, hint: '连续 7 天有记录' },
    { id: 'active-15', name: '月度活跃', icon: '✦', goal: 15, unit: '天',
      get: function (x) { return x.active30; }, hint: '30 天内活跃 15 天' },
    { id: 'words-10k', name: '文档狂人', icon: '✎', goal: 10000, unit: '字',
      get: function (x) { return x.words; }, hint: '累计写满 1 万字' },
    { id: 'first-star', name: '开源首星', icon: '★', goal: 1, unit: '星',
      get: function (x) { return x.maxStars; }, hint: '任一项目拿到第一颗星' }
  ];

  function computeStats(D, now) {
    var P = D.profile || {};
    var today = startOfDay(now || new Date());

    var byDay = {};
    var dateList = [];
    D.logs.forEach(function (l) {
      var d = parseDate(l.date);
      var k = key(d);
      if (!byDay[k]) { byDay[k] = { date: k, exp: 0, count: 0 }; dateList.push(d); }
      byDay[k].exp += (l.exp || 0);
      byDay[k].count += 1;
    });
    dateList.sort(function (a, b) { return b - a; });

    function streakDays() {
      var day = (byDay[key(today)]) ? today : addDays(today, -1);
      var n = 0;
      while (byDay[key(day)]) { n++; day = addDays(day, -1); }
      return n;
    }

    function longestStreak() {
      if (!dateList.length) return 0;
      var sorted = dateList.slice().sort(function (a, b) { return a - b; });
      var best = 1, run = 1;
      for (var i = 1; i < sorted.length; i++) {
        var diff = Math.round((sorted[i] - sorted[i - 1]) / 86400000);
        run = (diff === 1) ? run + 1 : 1;
        if (run > best) best = run;
      }
      return best;
    }

    function activeIn(days) {
      var n = 0;
      for (var i = 0; i < days; i++) {
        if (byDay[key(addDays(today, -i))]) n++;
      }
      return n;
    }

    var words = D.logs.reduce(function (n, l) { return n + stripMd(l.body).length; }, 0);
    var totalExp = D.logs.reduce(function (n, l) { return n + (l.exp || 0); }, 0);
    var perLevel = P.expPerLevel || 300;
    var level = 1 + Math.floor(totalExp / perLevel);
    var levelExp = totalExp % perLevel;
    var stars = D.projects.reduce(function (n, p) { return n + (p.stars || 0); }, 0);
    var maxStars = D.projects.reduce(function (n, p) { return Math.max(n, p.stars || 0); }, 0);
    var categories = {};
    D.projects.forEach(function (p) { categories[p.category] = (categories[p.category] || 0) + 1; });
    var lastLog = D.logs[0];

    var s = {
      logCount: D.logs.length,
      projectCount: D.projects.length,
      totalExp: totalExp,
      level: level,
      levelExp: levelExp,
      expPerLevel: perLevel,
      levelProgress: levelExp / perLevel,
      words: words,
      stars: stars,
      maxStars: maxStars,
      categories: categories,
      streak: streakDays(),
      longestStreak: longestStreak(),
      active30: activeIn(30),
      lastUpdated: lastLog ? lastLog.date : '',
      daysSinceUpdate: lastLog ? Math.round((today - startOfDay(parseDate(lastLog.date))) / 86400000) : null
    };

    s.badges = BADGES.map(function (b) {
      var value = b.get(s);
      var progress = Math.min(1, value / b.goal);
      return {
        id: b.id, name: b.name, icon: b.icon, hint: b.hint, unit: b.unit,
        goal: b.goal, value: value, progress: progress,
        unlocked: progress >= 1,
        remaining: Math.max(0, b.goal - value)
      };
    });
    s.unlockedCount = s.badges.filter(function (b) { return b.unlocked; }).length;

    (function buildHeatmap() {
      var weeks = 26;
      var start = addDays(today, -(weeks * 7 - 1));
      var shift = (start.getDay() + 6) % 7;
      start = addDays(start, -shift);

      var cols = [];
      var cursor = new Date(start.getTime());
      for (var w = 0; w < weeks + 1; w++) {
        var col = [];
        for (var d = 0; d < 7; d++) {
          var k = key(cursor);
          var rec = byDay[k];
          col.push({
            date: k,
            count: rec ? rec.count : 0,
            exp: rec ? rec.exp : 0,
            future: cursor > today
          });
          cursor = addDays(cursor, 1);
        }
        cols.push(col);
      }
      s.heatmap = cols;
    })();

    return s;
  }

  return { computeStats: computeStats };
});
