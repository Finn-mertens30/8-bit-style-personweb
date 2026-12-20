/* ============================================================
   动效层：像素星空 / 入场 / 数字滚动 / 进度条 / 音效 / 阅读进度
   性能约束：
   - 星空 1/2 分辨率 + 30fps + 上限 64 颗，切到后台暂停
   - 所有滚动监听都用 rAF 节流
   - 尊重 prefers-reduced-motion；?lite=1 可完全关掉星空
   ============================================================ */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var shot = location.search.indexOf('shot=1') > -1;
  var lite = location.search.indexOf('lite=1') > -1 || reduce;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function rafThrottle(fn) {
    var queued = false;
    return function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; fn(); });
    };
  }

  /* ---------------- 像素星空 ---------------- */
  function initStars() {
    if (lite || shot) return;
    if (!document.createElement('canvas').getContext) return;

    var SCALE = 2;        // 每 2 个 CSS 像素 = 1 个画布像素
    var FPS = 30;
    var MAX = 64;

    var c = document.createElement('canvas');
    c.className = 'stars';
    c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);

    var ctx = c.getContext('2d', { alpha: true });
    var W = 0, H = 0, stars = [], raf = null, last = 0;

    function resize() {
      W = Math.ceil(window.innerWidth / SCALE);
      H = Math.ceil(window.innerHeight / SCALE);
      c.width = W;
      c.height = H;
      c.style.width = window.innerWidth + 'px';
      c.style.height = window.innerHeight + 'px';

      var n = Math.min(MAX, Math.max(18, Math.round(W * H / 7000)));
      stars = [];
      for (var i = 0; i < n; i++) {
        stars.push({
          x: Math.random() * W,
          y: Math.random() * H,
          s: Math.random() < 0.85 ? 1 : 2,
          v: 0.05 + Math.random() * 0.22,
          a: 0.25 + Math.random() * 0.55,
          col: Math.random() < 0.1 ? '#FFEC27' : (Math.random() < 0.25 ? '#FF77A8' : '#29ADFF')
        });
      }
    }

    function frame(t) {
      raf = requestAnimationFrame(frame);
      if (t - last < 1000 / FPS) return;
      last = t;

      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < stars.length; i++) {
        var st = stars[i];
        ctx.globalAlpha = st.a;
        ctx.fillStyle = st.col;
        ctx.fillRect(st.x | 0, st.y | 0, st.s, st.s);
        st.y += st.v;
        if (st.y > H) { st.y = -st.s; st.x = Math.random() * W; }
      }
      ctx.globalAlpha = 1;
    }

    function start() { if (!raf) raf = requestAnimationFrame(frame); }
    function stop() { if (raf) { cancelAnimationFrame(raf); raf = null; } }

    resize();
    start();
    window.addEventListener('resize', rafThrottle(resize));
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop(); else start();
    });
  }

  /* ---------------- 入场 ----------------
     首屏元素直接显示（否则会「先出现→消失→再淡入」，看起来一顿一顿）；
     只有首屏之外的才做入场。 */
  function initReveal() {
    if (reduce) return;
    var targets = $$('.proj-card, .tl-item, .achv, .panel, .sec-head, .post-wrap, .page-head .wrap');
    var vh = window.innerHeight || 800;
    var io = ('IntersectionObserver' in window)
      ? new IntersectionObserver(function (entries) {
          entries.forEach(function (e) {
            if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
          });
        }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 })
      : null;

    targets.forEach(function (el, i) {
      var r = el.getBoundingClientRect();
      var aboveFold = r.top < vh * 0.92;
      if (aboveFold || !io) { el.classList.add('in'); return; }
      el.classList.add('reveal');
      el.style.transitionDelay = Math.min(i % 6, 5) * 45 + 'ms';
      io.observe(el);
    });
  }

  /* ---------------- 数字滚动 ---------------- */
  function initCounters() {
    var nodes = $$('[data-stat]');
    if (!nodes.length) return;
    var noAnim = document.documentElement.classList.contains('no-anim');
    nodes.forEach(function (n) {
      var raw = n.getAttribute('data-stat-value') || n.textContent;
      var target = parseFloat(String(raw).replace(/,/g, ''));
      if (isNaN(target)) return;
      n.setAttribute('data-stat-value', raw);
      // 预渲染已经写入了真实数值：别再滚一次，否则会先闪成 0
      if (String(raw).trim() !== '0') return;
      if (reduce || noAnim) { n.textContent = raw; return; }
      var suffix = /k$/i.test(raw) ? 'k' : '';
      var start = performance.now();
      var dur = 700;
      (function tick(t) {
        var p = Math.min(1, (t - start) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        var val = target * eased;
        n.textContent = (suffix === 'k' ? val.toFixed(1) : Math.round(val)) + suffix;
        if (p < 1) requestAnimationFrame(tick); else n.textContent = raw;
      })(start);
    });
  }

  /* ---------------- 进度条填充 ---------------- */
  function initBars() {
    var bars = $$('.pc-progress i, .tl-prog .bar i');
    if (!bars.length) return;
    // 首屏内的进度条已经渲染好了，重设会闪；只给首屏外的做进场填充
    var vh = window.innerHeight || 800;
    var pending = [];
    bars.forEach(function (b) {
      if (b.getBoundingClientRect().top < vh) return;
      b.style.width = '0%';
      pending.push(b);
    });
    if (!pending.length) return;
    if (reduce || document.documentElement.classList.contains('no-anim') || !('IntersectionObserver' in window)) {
      pending.forEach(function (b) { b.style.width = 'var(--w)'; });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.style.width = 'var(--w)';
        io.unobserve(e.target);
      });
    }, { threshold: 0.3 });
    pending.forEach(function (b) { io.observe(b); });
  }

  /* ---------------- 标题揭示 ---------------- */
  function initTitle() {
    if (reduce) return;
    var h = $('.hero h1') || $('.page-title') || $('.post-title');
    if (!h) return;
    h.classList.add('title-in');
  }

  /* ============================================================
     8-bit 音效（WebAudio 现场合成，无音频文件）
     触发条件见 README「音效」一节：
       1. SFX 开关为 ON（本地记住）
       2. 点击可交互元素 / 悬停卡片 / 搜索打开
     ============================================================ */
  var SFX = (function () {
    var AC = window.AudioContext || window.webkitAudioContext;
    var ctx = null;
    var on = false;

    function ensure() {
      if (!AC) return null;
      if (!ctx) { try { ctx = new AC(); } catch (e) { return null; } }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }

    function blip(freq, dur, gain, type) {
      if (!on) return;
      var c = ensure();
      if (!c) return;
      var o = c.createOscillator();
      var g = c.createGain();
      o.type = type || 'square';
      o.frequency.value = freq;
      var t0 = c.currentTime;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(gain || 0.055, t0 + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g).connect(c.destination);
      o.start(t0);
      o.stop(t0 + dur + 0.02);
    }

    return {
      init: function () {
        try { on = localStorage.getItem('sfx') === 'on'; } catch (e) { /* 隐私模式 */ }
        return on;
      },
      toggle: function () {
        on = !on;
        try { localStorage.setItem('sfx', on ? 'on' : 'off'); } catch (e) {}
        if (on) { ensure(); blip(880, 0.07, 0.05); }
        return on;
      },
      isOn: function () { return on; },
      click: function () { blip(760, 0.055, 0.05); },
      hover: function () { blip(520, 0.025, 0.018); },
      open: function () { blip(520, 0.045, 0.04); blip(780, 0.06, 0.045); },
      close: function () { blip(380, 0.05, 0.035); },
      error: function () { blip(180, 0.12, 0.05, 'sawtooth'); }
    };
  })();

  var CLICK_SEL = 'a[href], button, .filter, .proj-card, .tl-card, .achv, .contact-card, .more-tile';
  var HOVER_SEL = '.proj-card, .tl-card, .achv, .contact-card, .more-tile';
  var HOVER_ON = true;          // 不想要悬停音就把这里改成 false

  function initSfx() {
    SFX.init();
    var hud = $('.hud-right');
    if (hud) {
      var btn = document.createElement('button');
      btn.className = 'sfx-btn';
      btn.type = 'button';
      btn.setAttribute('aria-pressed', 'false');
      btn.title = '音效：点击按钮 / 悬停卡片 / 打开搜索';
      btn.textContent = 'SFX OFF';
      hud.insertBefore(btn, $('.menu-btn', hud) || null);

      function sync() {
        var on = SFX.isOn();
        btn.textContent = 'SFX ' + (on ? 'ON' : 'OFF');
        btn.classList.toggle('on', on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      }
      sync();
      btn.addEventListener('click', function () { SFX.toggle(); sync(); });
    }

    // 点击
    document.addEventListener('click', function (e) {
      if (e.target.closest('.sfx-btn')) return;
      if (e.target.closest(CLICK_SEL)) SFX.click();
    });

    // 悬停（同一张卡片只响一次，50ms 内不重复）
    if (HOVER_ON) {
      var lastHover = 0;
      document.addEventListener('mouseover', function (e) {
        var t = e.target.closest(HOVER_SEL);
        if (!t) return;
        if (e.relatedTarget && t.contains(e.relatedTarget)) return;
        var now = performance.now();
        if (now - lastHover < 50) return;
        lastHover = now;
        SFX.hover();
      });
    }
  }

  /* ---------------- 阅读进度条 ---------------- */
  function initReadingProgress() {
    var article = $('.post');
    if (!article) return;
    var bar = document.createElement('div');
    bar.className = 'read-bar';
    bar.innerHTML = '<i></i>';
    document.body.appendChild(bar);
    var fill = bar.firstChild;

    var update = rafThrottle(function () {
      var rect = article.getBoundingClientRect();
      var total = rect.height - window.innerHeight * 0.5;
      var done = Math.min(1, Math.max(0, (-rect.top + window.innerHeight * 0.25) / Math.max(total, 1)));
      fill.style.width = (done * 100).toFixed(1) + '%';
    });

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------------- FPS 表（?fps=1 打开） ---------------- */
  function initFps() {
    if (location.search.indexOf('fps=1') === -1) return;
    var el = document.createElement('div');
    el.className = 'fps-meter';
    el.textContent = '-- FPS';
    document.body.appendChild(el);
    var frames = 0, last = performance.now();
    (function tick(t) {
      frames++;
      if (t - last >= 1000) {
        el.textContent = Math.round(frames * 1000 / (t - last)) + ' FPS · ' +
          ($$('.stars').length ? '星空开' : '无星空');
        frames = 0;
        last = t;
      }
      requestAnimationFrame(tick);
    })(performance.now());
  }

  function init() {
    if (shot) {
      document.documentElement.classList.add('no-anim');
    } else if (!reduce) {
      document.documentElement.classList.add('anim');
    }
    initReveal();
    initCounters();
    initBars();
    initSfx();
    initReadingProgress();
    initFps();
    window.SFX = SFX;

    // 星空延后到首屏画完再启动，避免和首次渲染抢主线程
    var startStars = function () {
      try { initStars(); } catch (e) { /* 星空失败不影响其余功能 */ }
    };
    if ('requestIdleCallback' in window) {
      requestIdleCallback(startStars, { timeout: 1200 });
    } else {
      setTimeout(startStars, 500);
    }

    // 兜底：1.5s 后强制显示，避免入场动画出错时白屏
    setTimeout(function () {
      $$('.reveal:not(.in)').forEach(function (el) { el.classList.add('in'); });
    }, 1500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
