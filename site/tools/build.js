/* ============================================================
   NOVA//LOG 构建脚本（零依赖，Node 18+）
   ------------------------------------------------------------
   1. content 下的 md → assets/js/content.js（运行时数据）
   2. content/site.json → 各页面 header / footer
   3. 预渲染：把项目卡、日志、徽章、热力图直接烤进 HTML
   4. 生成 feed.xml
   用法：node tools/build.js
   ============================================================ */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const CONTENT = path.join(ROOT, 'content');
const OUT_JS = path.join(ROOT, 'assets', 'js', 'content.js');
const PAGES = ['index.html', 'projects.html', 'journal.html', 'post.html', 'project.html', 'about.html'];

const R = require(path.join(ROOT, 'assets', 'js', 'render.js'));
const { computeStats } = require(path.join(ROOT, 'assets', 'js', 'stats.js'));

/* ---------- frontmatter ---------- */
function parseFront(text) {
  if (!text.startsWith('---')) return { data: {}, body: text.trim() };
  const end = text.indexOf('\n---', 3);
  if (end === -1) throw new Error('frontmatter 没有闭合（缺少第二行 ---）');
  const head = text.slice(3, end).trim();
  const body = text.slice(end + 4).replace(/^\n/, '').trim();
  const data = {};
  const lines = head.split(/\r?\n/);

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const m = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!m) throw new Error('无法解析这一行：' + line);
    const key = m[1];
    const raw = m[2].trim();

    if (raw === '') {
      const list = [];
      while (i + 1 < lines.length && /^\s*-\s+/.test(lines[i + 1])) {
        list.push(lines[++i].replace(/^\s*-\s+/, '').trim());
      }
      data[key] = list;
      continue;
    }
    if (raw.startsWith('[') && raw.endsWith(']')) {
      data[key] = raw.slice(1, -1).split(',').map(s => s.trim()).filter(Boolean);
    } else if (raw === 'true' || raw === 'false') {
      data[key] = raw === 'true';
    } else if (/^-?\d+(\.\d+)?$/.test(raw)) {
      data[key] = Number(raw);
    } else {
      data[key] = raw.replace(/^["']|["']$/g, '');
    }
  }
  return { data, body };
}

function readDir(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter(f => f.endsWith('.md') && !f.startsWith('_'))
    .map(f => {
      const full = path.join(dir, f);
      const id = f.replace(/\.md$/, '');
      const { data, body } = parseFront(fs.readFileSync(full, 'utf8'));
      return Object.assign({ id, file: 'content/' + path.basename(dir) + '/' + f }, data, { body });
    });
}

function fail(msg) {
  console.error('\n  ✗ ' + msg + '\n');
  process.exit(1);
}

/* ============================================================
   1. 数据
   ============================================================ */
const projects = readDir(path.join(CONTENT, 'projects')).map((p) => {
  if (!p.title) fail(p.file + ' 缺少 title');
  const links = {};
  if (p.demo) links.demo = p.demo;
  if (p.repo) links.repo = p.repo;
  return {
    id: p.id,
    title: p.title,
    titleEn: p.titleEn || '',
    rarity: p.rarity || 'common',
    status: p.status || 'wip',
    progress: p.progress || 0,
    category: p.category || 'web',
    summary: p.summary || '',
    stack: p.stack || [],
    stars: p.stars || 0,
    year: p.year || new Date().getFullYear(),
    cover: p.cover || 'cover-1.png',
    featured: p.featured === true,
    order: p.order || 999,
    links,
    body: p.body
  };
}).sort((a, b) => a.order - b.order || b.year - a.year);

const logs = readDir(path.join(CONTENT, 'logs')).map((l) => {
  if (!l.date) fail(l.file + ' 缺少 date');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(l.date)) fail(l.file + ' 的 date 要写成 YYYY-MM-DD');
  return {
    id: l.id,
    date: l.date,
    title: l.title || l.id,
    status: l.status || 'done',
    progress: l.progress || 0,
    tags: l.tags || [],
    exp: l.exp || 0,
    summary: l.summary || '',
    body: l.body
  };
}).sort((a, b) => (a.date < b.date ? 1 : -1));

const profilePath = path.join(CONTENT, 'profile.json');
if (!fs.existsSync(profilePath)) fail('缺少 content/profile.json');
const profile = JSON.parse(fs.readFileSync(profilePath, 'utf8'));

const site = { builtAt: new Date().toISOString(), profile, projects, logs };
const stats = computeStats(site, new Date());

fs.mkdirSync(path.dirname(OUT_JS), { recursive: true });
fs.writeFileSync(OUT_JS,
  '/* 由 tools/build.js 生成，请勿手改。内容改 content/ 下的 md 后重新构建。 */\n' +
  'window.SITE = ' + JSON.stringify(site, null, 2) + ';\n', 'utf8');

console.log('  ✓ 项目 ' + projects.length + ' 个，日志 ' + logs.length + ' 篇');
console.log('  ✓ 已写入 ' + path.relative(ROOT, OUT_JS));

/* ============================================================
   2. 预渲染块
   ============================================================ */
function yearGroups(list) {
  const byYear = {};
  list.forEach(l => {
    const y = new Date(l.date + 'T12:00:00').getFullYear();
    (byYear[y] = byYear[y] || []).push(l);
  });
  return Object.keys(byYear).sort().reverse().map(y =>
    '<div class="year-group">' +
      '<div class="year-head"><b>' + y + '</b><span>' + byYear[y].length + ' 篇</span>' +
      '<span class="line"></span></div>' +
      '<ol class="timeline">' + byYear[y].map(R.logRow).join('') + '</ol>' +
    '</div>'
  ).join('');
}

const featured = projects.filter(p => p.featured).slice(0, 3);
const homeSpan = 3 - (featured.length % 3);

const BLOCKS = {
  'home-card': R.charCard(profile, stats, 'home-card'),

  'home-stats':
    '<ul class="stat-strip">' +
      '<li><img src="assets/img/icon-chest.png" alt=""><div><b data-stat="projects">' + projects.length + '</b><span>项目存档</span></div></li>' +
      '<li><img src="assets/img/icon-scroll.png" alt=""><div><b data-stat="logs">' + logs.length + '</b><span>篇学习日志</span></div></li>' +
      '<li><img src="assets/img/icon-flame.png" alt=""><div><b data-stat="active30">' + stats.active30 + '</b><span>30 天活跃（天）</span></div></li>' +
      '<li><img src="assets/img/icon-chip.png" alt=""><div><b data-stat="stack">' + (profile.equipment || []).length + '</b><span>技术栈</span></div></li>' +
    '</ul>',

  'home-now':
    '<div class="now-bar">' +
      '<img class="now-ico" src="assets/img/icon-hourglass.png" alt="">' +
      '<span class="mono now-label">NOW</span>' +
      '<p>' + R.esc(profile.now.text) + '</p>' +
      (profile.now.exp ? '<span class="exp">+' + profile.now.exp + ' EXP</span>' : '') +
    '</div>',

  'home-projects':
    '<div class="proj-grid" id="home-projects">' +
      featured.map((p, i) => R.projectCard(p, i)).join('') +
      R.moreTile('projects.html', '全部 ' + projects.length + ' 个', 'PROJECTS IN THE VAULT', homeSpan) +
    '</div>',

  'home-heatmap': '<div id="home-heatmap">' + R.heatmap(stats) + '</div>',

  'home-side': '<aside class="chapter-panel" id="home-side">' + R.chapterPanel(logs, stats) + '</aside>',

  'home-logs': '<ol class="timeline" id="home-logs">' + logs.slice(0, 4).map(R.logRow).join('') + '</ol>',

  'home-achv': '<div class="achv-row" id="home-achv">' + R.badges(stats.badges) + '</div>',

  'projects-grid':
    '<div class="proj-grid" id="projects-grid">' +
      projects.map((p, i) => R.projectCard(p, i)).join('') +
      R.moreTile('https://github.com/', '下一个在做了', 'WORK IN PROGRESS', 0) +
    '</div>',

  'journal-side': '<aside class="chapter-panel" id="journal-side">' + R.chapterPanel(logs, stats) + '</aside>',

  'journal-list': '<div id="journal-list">' + yearGroups(logs) + '</div>',

  'about-card': R.charCard(profile, stats, 'about-card'),

  'about-contacts': '<div class="contact-grid" id="about-contacts">' + R.contacts(profile.contacts) + '</div>',

  'about-stats': '<div class="mini-stats" id="about-stats" style="margin-top:26px">' +
    R.aboutStats(site, stats) + '</div>'
};

function injectBlocks(name) {
  const p = path.join(ROOT, name);
  if (!fs.existsSync(p)) return false;
  let html = fs.readFileSync(p, 'utf8');
  let changed = false;

  Object.keys(BLOCKS).forEach(key => {
    const re = new RegExp('(<!-- build:' + key + ' -->)[\\s\\S]*?(<!-- /build:' + key + ' -->)');
    if (re.test(html)) {
      html = html.replace(re, '$1\n' + BLOCKS[key] + '\n$2');
      changed = true;
    }
  });

  if (changed) fs.writeFileSync(p, html, 'utf8');
  return changed;
}

PAGES.forEach(injectBlocks);

/* 项目库筛选按钮上的计数 */
const filterCounts = {
  all: projects.length,
  live: projects.filter(p => p.status === 'live').length,
  web: projects.filter(p => p.category === 'web').length,
  tool: projects.filter(p => p.category === 'tool').length,
  experiment: projects.filter(p => p.category === 'experiment').length
};
const projPath = path.join(ROOT, 'projects.html');
if (fs.existsSync(projPath)) {
  let h = fs.readFileSync(projPath, 'utf8');
  h = h.replace(/(<i data-count="(all|web|tool|experiment|live)">)\d+(<\/i>)/g,
    (m, a, k, b) => a + filterCounts[k] + b);
  fs.writeFileSync(projPath, h, 'utf8');
}

/* ============================================================
   3. header / footer
   ============================================================ */
const sitePath = path.join(CONTENT, 'site.json');
const S = fs.existsSync(sitePath) ? JSON.parse(fs.readFileSync(sitePath, 'utf8')) : null;

const NAV_KEY = { post: 'journal', project: 'projects' };

function brandHtml() {
  return '<span class="brand-mark"></span>' + S.brand.left + '<em>' + S.brand.mid + '</em>' + S.brand.right;
}

function renderHeader(activeKey) {
  const nav = S.nav.map(item => {
    const cls = item.key === activeKey ? ' class="active"' : '';
    return '<a href="' + item.href + '"' + cls + '>' + item.label + '</a>';
  }).join('\n      ');
  return [
    '<header class="hud">',
    '  <div class="hud-inner">',
    '    <a class="brand" href="index.html">' + brandHtml() + '</a>',
    '    <nav class="nav" id="nav">',
    '      ' + nav,
    '    </nav>',
    '    <div class="hud-right">',
    '      <span class="status"><i class="dot"></i>ONLINE</span>',
    '      <span class="clock">UTC+8 / 22:14</span>',
    '      <a class="btn btn-ghost btn-sm" href="' + S.cta.href + '">' + S.cta.label + '</a>',
    '      <button class="menu-btn" aria-label="打开菜单"><i></i><i></i><i></i></button>',
    '    </div>',
    '  </div>',
    '</header>'
  ].join('\n');
}

function renderCol(group) {
  const links = group.links.map(l => {
    const ext = l.external ? ' target="_blank" rel="noopener"' : '';
    return '        <a href="' + l.href + '"' + ext + '>' + l.label + '</a>';
  }).join('\n');
  return '      <div class="foot-col">\n        <h5>' + group.title + '</h5>\n' + links + '\n      </div>';
}

function renderFooter() {
  return [
    '<footer class="save-point" id="contact">',
    '  <div class="ground-strip" aria-hidden="true"></div>',
    '  <div class="wrap">',
    '    <div class="save-head">',
    '      <span class="save-title">SAVE POINT</span>',
    '      <span class="save-sub">按 F 键继续 · 欢迎来信交换存档</span>',
    '    </div>',
    '    <div class="foot-grid">',
    '      <div class="foot-brand">',
    '        <a class="brand" href="index.html">' + brandHtml() + '</a>',
    '        <p>' + S.tagline.join('<br>') + '</p>',
    '      </div>',
    renderCol(S.social),
    renderCol(S.explore),
    renderCol(S.system),
    '    </div>',
    '    <div class="foot-bottom">',
    '      <span>' + S.copyright +
      (S.beian ? ' · <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener">' + S.beian + '</a>' : '') +
      '</span>',
    '      <span class="press">' + S.press + '</span>',
    '    </div>',
    '  </div>',
    '</footer>'
  ].join('\n');
}

let chromeTouched = 0;
if (S) {
  PAGES.forEach(name => {
    const p = path.join(ROOT, name);
    if (!fs.existsSync(p)) return;
    let html = fs.readFileSync(p, 'utf8');
    const page = (html.match(/data-page="([^"]+)"/) || [])[1] || '';
    const active = NAV_KEY[page] || page;
    let changed = false;

    if (/<!-- build:header -->/.test(html)) {
      html = html.replace(/(<!-- build:header -->)[\s\S]*?(<!-- \/build:header -->)/,
        '$1\n' + renderHeader(active) + '\n$2');
      changed = true;
    }
    if (/<!-- build:footer -->/.test(html)) {
      html = html.replace(/(<!-- build:footer -->)[\s\S]*?(<!-- \/build:footer -->)/,
        '$1\n' + renderFooter() + '\n$2');
      changed = true;
    }
    if (changed) { fs.writeFileSync(p, html, 'utf8'); chromeTouched++; }
  });
}

/* ============================================================
   4. feed.xml
   ============================================================ */
function xml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

const base = (profile.siteUrl || '').replace(/\/+$/, '');
const feedItems = logs.slice(0, 30).map(l => {
  const url = base + '/post.html?id=' + encodeURIComponent(l.id);
  const pub = new Date(l.date + 'T09:00:00+08:00').toUTCString();
  return [
    '    <item>',
    '      <title>' + xml(l.title) + '</title>',
    '      <link>' + xml(url) + '</link>',
    '      <guid isPermaLink="false">' + xml(url) + '</guid>',
    '      <pubDate>' + pub + '</pubDate>',
    '      <description>' + xml(l.summary) + '</description>',
    '    </item>'
  ].join('\n');
}).join('\n');

const feed = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
  '  <channel>',
  '    <title>' + xml(profile.name + ' · NOVA//LOG') + '</title>',
  '    <link>' + xml(base + '/') + '</link>',
  '    <description>' + xml(profile.bio || '') + '</description>',
  '    <language>zh-CN</language>',
  '    <lastBuildDate>' + new Date().toUTCString() + '</lastBuildDate>',
  '    <atom:link href="' + xml(base + '/feed.xml') + '" rel="self" type="application/rss+xml"/>',
  feedItems,
  '  </channel>',
  '</rss>',
  ''
].join('\n');

fs.writeFileSync(path.join(ROOT, 'feed.xml'), feed, 'utf8');

/* ============================================================
   5. SEO：canonical / robots.txt / sitemap.xml
   ============================================================ */
const hasRealBase = base && base.indexOf('example.com') === -1;

if (hasRealBase) {
  // canonical 只写给固定页面；post / project 是查询参数页，给了反而容易重复收录
  const CANON = {
    'index.html': base + '/',
    'projects.html': base + '/projects.html',
    'journal.html': base + '/journal.html',
    'about.html': base + '/about.html'
  };

  Object.keys(CANON).forEach(name => {
    const p = path.join(ROOT, name);
    if (!fs.existsSync(p)) return;
    let html = fs.readFileSync(p, 'utf8');
    const tag = '<link rel="canonical" href="' + CANON[name] + '">';
    if (/<link rel="canonical"[^>]*>/.test(html)) {
      html = html.replace(/<link rel="canonical"[^>]*>/, tag);
    } else {
      html = html.replace('</head>', tag + '\n</head>');
    }
    fs.writeFileSync(p, html, 'utf8');
  });

  fs.writeFileSync(path.join(ROOT, 'robots.txt'),
    'User-agent: *\nAllow: /\n\nSitemap: ' + base + '/sitemap.xml\n', 'utf8');

  const today = new Date().toISOString().slice(0, 10);
  const urls = [
    { loc: base + '/', pri: '1.0' },
    { loc: base + '/projects.html', pri: '0.9' },
    { loc: base + '/journal.html', pri: '0.9' },
    { loc: base + '/about.html', pri: '0.6' }
  ].concat(
    logs.map(l => ({ loc: base + '/post.html?id=' + encodeURIComponent(l.id), pri: '0.7', last: l.date })),
    projects.map(p => ({ loc: base + '/project.html?id=' + encodeURIComponent(p.id), pri: '0.8' }))
  );

  const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map(u => '  <url><loc>' + xml(u.loc) + '</loc>' +
      '<lastmod>' + (u.last || today) + '</lastmod>' +
      '<priority>' + u.pri + '</priority></url>').join('\n') +
    '\n</urlset>\n';

  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemap, 'utf8');
  console.log('  ✓ 已生成 canonical / robots.txt / sitemap.xml（' + urls.length + ' 条 URL）');
}

console.log('  ✓ 已预渲染 ' + PAGES.length + ' 个页面');
console.log('  ✓ 已同步 header/footer 到 ' + chromeTouched + ' 个页面');
console.log('  ✓ 已生成 feed.xml（' + logs.length + ' 条）');
if (!hasRealBase) {
  console.log('  ! profile.siteUrl 还是示例地址，上线前记得改成真实域名（影响 RSS / sitemap）');
}
