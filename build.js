const fs = require('fs');
const path = require('path');

const ROOT = __dirname || 'D:/01_APP/Markdown';
const SRC = path.join(ROOT, 'src');

console.log('Building MDBrowse from src/...');

// Ensure directory structure
['css', 'js/core', 'js/tree', 'js/reader', 'js/search', 'js/ui', 'vendor'].forEach(d => {
  fs.mkdirSync(path.join(SRC, d), { recursive: true });
});

// Write Web App Manifest
const manifestData = {
  name: 'มาร์คมาก — เครื่องมืออ่านไฟล์มาร์คดาวแบบง่าย ๆ',
  short_name: 'มาร์คมาก',
  start_url: 'MDBrowse.html',
  display: 'standalone',
  background_color: '#ffffff',
  theme_color: '#0969da',
  icons: [
    { src: 'assets/icon-markmak.png', sizes: '256x256', type: 'image/png' },
    { src: 'assets/icon-128.png', sizes: '128x128', type: 'image/png' },
    { src: 'assets/icon-64.png', sizes: '64x64', type: 'image/png' }
  ]
};
fs.writeFileSync(path.join(ROOT, 'manifest.json'), JSON.stringify(manifestData, null, 2), 'utf8');

// 1. Read vendor files from backup if not present
const vendorCssPath = path.join(SRC, 'vendor/vendor.css');
if (!fs.existsSync(vendorCssPath) && fs.existsSync(path.join(ROOT, 'MDBrowse_backup.html'))) {
  const backupHtml = fs.readFileSync(path.join(ROOT, 'MDBrowse_backup.html'), 'utf8');
  const styleRegex = /<style>([\s\S]*?)<\/style>/gi;
  const styles = [];
  let sm;
  while ((sm = styleRegex.exec(backupHtml)) !== null) styles.push(sm[1]);

  const scriptRegex = /<script>([\s\S]*?)<\/script>/gi;
  const scripts = [];
  let sc;
  while ((sc = scriptRegex.exec(backupHtml)) !== null) scripts.push(sc[1]);

  fs.writeFileSync(path.join(SRC, 'vendor/vendor.css'), styles[0] || '', 'utf8');
  fs.writeFileSync(path.join(SRC, 'vendor/marked.min.js'), scripts[0] || '', 'utf8');
  fs.writeFileSync(path.join(SRC, 'vendor/purify.min.js'), scripts[1] || '', 'utf8');
  fs.writeFileSync(path.join(SRC, 'vendor/highlight.min.js'), scripts[2] || '', 'utf8');
  fs.writeFileSync(path.join(SRC, 'vendor/katex.min.js'), scripts[3] || '', 'utf8');
  fs.writeFileSync(path.join(SRC, 'vendor/katex-auto-render.min.js'), scripts[4] || '', 'utf8');
}

const pdfDistDir = path.join(ROOT, 'node_modules/pdfjs-dist/build');
if (fs.existsSync(pdfDistDir)) {
  if (fs.existsSync(path.join(pdfDistDir, 'pdf.min.js'))) {
    fs.copyFileSync(path.join(pdfDistDir, 'pdf.min.js'), path.join(SRC, 'vendor/pdf.min.js'));
  }
  if (fs.existsSync(path.join(pdfDistDir, 'pdf.worker.min.js'))) {
    fs.copyFileSync(path.join(pdfDistDir, 'pdf.worker.min.js'), path.join(SRC, 'vendor/pdf.worker.min.js'));
  }
}

// 2. Read and combine CSS files
const cssFiles = [
  'vendor/vendor.css',
  'css/base.css',
  'css/themes.css',
  'css/sidebar.css',
  'css/reader.css',
  'css/ruler.css',
  'css/markdown.css',
  'css/pdfview.css',
  'css/imgview.css',
  'css/pet.css',
  'css/bookmark.css',
  'css/auth.css'
];
const combinedCss = cssFiles.map(f => fs.existsSync(path.join(SRC, f)) ? fs.readFileSync(path.join(SRC, f), 'utf8') : '').join('\n\n');

// 3. Read vendor JS
const markedJs = fs.existsSync(path.join(SRC, 'vendor/marked.min.js')) ? fs.readFileSync(path.join(SRC, 'vendor/marked.min.js'), 'utf8') : '';
const purifyJs = fs.existsSync(path.join(SRC, 'vendor/purify.min.js')) ? fs.readFileSync(path.join(SRC, 'vendor/purify.min.js'), 'utf8') : '';
const hljsJs = fs.existsSync(path.join(SRC, 'vendor/highlight.min.js')) ? fs.readFileSync(path.join(SRC, 'vendor/highlight.min.js'), 'utf8') : '';
const katexJs = fs.existsSync(path.join(SRC, 'vendor/katex.min.js')) ? fs.readFileSync(path.join(SRC, 'vendor/katex.min.js'), 'utf8') : '';
const katexAutoJs = fs.existsSync(path.join(SRC, 'vendor/katex-auto-render.min.js')) ? fs.readFileSync(path.join(SRC, 'vendor/katex-auto-render.min.js'), 'utf8') : '';
const mermaidJs = fs.existsSync(path.join(SRC, 'vendor/mermaid.min.js')) ? fs.readFileSync(path.join(SRC, 'vendor/mermaid.min.js'), 'utf8') : '';
const pdfWorkerJs = fs.existsSync(path.join(SRC, 'vendor/pdf.worker.min.js')) ? fs.readFileSync(path.join(SRC, 'vendor/pdf.worker.min.js'), 'utf8') : '';
const pdfJs = fs.existsSync(path.join(SRC, 'vendor/pdf.min.js')) ? fs.readFileSync(path.join(SRC, 'vendor/pdf.min.js'), 'utf8') : '';

// 4. Read & clean app modules
function cleanModule(code) {
  return code
    .replace(/^import\s+.*?from\s+['"].*?['"];?\r?\n/gm, '')
    .replace(/^export\s+const\s+/gm, 'const ')
    .replace(/^export\s+class\s+/gm, 'class ')
    .replace(/^export\s+function\s+/gm, 'function ')
    .replace(/^export\s+async\s+function\s+/gm, 'async function ')
    .replace(/^export\s+let\s+/gm, 'let ')
    .replace(/^export\s*\{[^}]*\}\s*;?\r?\n?/gm, '')
    .replace(/^export\s+default\s+/gm, '');
}

const jsModules = [
  'js/core/store.js',
  'js/core/state.js',
  'js/tree/tree-node.js',
  'js/core/fs.js',
  'js/tree/tree-exp.js',
  'js/tree/tree-ui.js',
  'js/reader/footnotes.js',
  'js/reader/toc.js',
  'js/reader/markdown.js',
  'js/reader/pdf-engine.js',
  'js/reader/img-engine.js',
  'js/search/search.js',
  'js/ui/resizer.js',
  'js/ui/ruler.js',
  'js/ui/theme.js',
  'js/pet/pet-breeds.js',
  'js/pet/pet-personality.js',
  'js/pet/pet-memory.js',
  'js/pet/pet-dialogues.js',
  'js/pet/pet-environment.js',
  'js/pet/pet-render.js',
  'js/pet/pet-hygiene.js',
  'js/pet/pet-social.js',
  'js/pet/pet-ui.js',
  'js/pet/pet-manager.js',
  'js/bookmark/bm-store.js',
  'js/bookmark/bm-anchor.js',
  'js/bookmark/bm-highlight.js',
  'js/bookmark/bm-panel.js',
  'js/core/router.js',
  'js/ui/menubar.js',
  'js/ui/doc-info.js',
  'js/ui/reading-progress.js',
  'js/ui/auth-gate.js',
  'js/app.js'
];

const cleanedAppJs = jsModules.map(f => {
  const p = path.join(SRC, f);
  if (!fs.existsSync(p)) return '';
  return cleanModule(fs.readFileSync(p, 'utf8'));
}).join('\n\n');

const combinedAppJs = "'use strict';\n\n" + cleanedAppJs;

const faviconData = fs.existsSync(path.join(ROOT, 'assets/favicon_data_uri.txt'))
  ? fs.readFileSync(path.join(ROOT, 'assets/favicon_data_uri.txt'), 'utf8').trim()
  : '';

const htmlTemplate = `<!DOCTYPE html>
<html lang="th" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Cache-Control" content="no-cache, no-store, must-revalidate">
<meta http-equiv="Pragma" content="no-cache">
<meta http-equiv="Expires" content="0">
<title>มาร์คมาก — เครื่องมืออ่านไฟล์มาร์คดาวแบบง่าย ๆ</title>
<meta name="application-name" content="มาร์คมาก">
<meta name="apple-mobile-web-app-title" content="มาร์คมาก">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<link rel="manifest" href="manifest.json">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Serif+Thai:wght@400;600;700&display=swap" rel="stylesheet">
${faviconData ? `<link rel="icon" type="image/png" href="${faviconData}">` : ''}
<link rel="apple-touch-icon" href="assets/icon-markmak.png">
<style>
${combinedCss}
</style>
</head>
<body>
<script>
(function() {
  if (typeof window === 'undefined') return;
  if (window.innerWidth <= 768) {
    document.body.classList.add('sb-closed');
  }
  try {
    var isTarget = (
      location.hostname.endsWith('pages.dev') ||
      location.hostname.includes('cloudflare') ||
      (location.protocol === 'https:' && !['localhost', '127.0.0.1'].includes(location.hostname)) ||
      (new URLSearchParams(location.search)).has('auth')
    );
    if (isTarget) {
      var authed = (sessionStorage.getItem('markmak_auth') === '112213' || localStorage.getItem('markmak_auth') === '112213');
      if (!authed) {
        document.documentElement.classList.add('auth-locked');
        document.body.classList.add('auth-locked');
      }
    }
  } catch (e) {}
})();
</script>
<div id="app">
  <!-- Sidebar -->
  <aside id="sidebar">
    <div class="sb-header">
      <span class="brand" title="มาร์คมาก — เครื่องมืออ่านไฟล์มาร์คดาวแบบง่าย ๆ">
        <img src="${faviconData}" width="22" height="22" alt="มาร์คมาก" style="vertical-align:middle;display:inline-block">
        มาร์คมาก
      </span>
      <div class="sb-header-actions">
        <button id="btn-add" class="sb-btn-add" title="เพิ่มโฟลเดอร์สำหรับอ่าน" aria-label="เพิ่มโฟลเดอร์">+</button>
        <button type="button" id="btn-sb-close" class="sb-btn-close" title="ปิดแถบรายการไฟล์" aria-label="ปิดแถบรายการไฟล์">&times;</button>
      </div>
    </div>

    <div class="sb-search-box">
      <div class="sb-search-input-wrap">
        <input type="search" id="search-input" class="sb-search-input" placeholder="ค้นหาชื่อไฟล์ / เนื้อหา..." autocomplete="off">
        <button type="button" id="btn-filter-toggle" class="sb-filter-toggle-btn" title="ตัวกรองชนิดไฟล์ (Dropdown)" aria-label="ตัวกรองชนิดไฟล์">
          <svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor"><path d="M1.5 1.75a.75.75 0 0 1 .75-.75h11.5a.75.75 0 0 1 .53 1.28L9.5 7.06v5.69a.75.75 0 0 1-.32.62l-2 1.33A.75.75 0 0 1 6 14.08V7.06L1.72 2.28a.75.75 0 0 1-.22-.53Z"/></svg>
        </button>
      </div>

      <div class="sb-search-opts">
        <label><input type="checkbox" id="search-content"> ในเนื้อหา</label>
        <div class="sb-search-opts-right">
          <span id="search-info" class="sb-search-info" hidden></span>
          <button type="button" id="btn-sort-name" class="sb-tool-btn active" title="เรียงลำดับตามชื่อ (ก-ฮ / ฮ-ก)" aria-label="เรียงตามชื่อ">
            <svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor"><path d="M1.75 11.5a.75.75 0 0 0 0 1.5h4.5a.75.75 0 0 0 0-1.5h-4.5ZM1.75 7.5a.75.75 0 0 0 0 1.5h7.5a.75.75 0 0 0 0-1.5h-7.5ZM1.75 3.5a.75.75 0 0 0 0 1.5h10.5a.75.75 0 0 0 0-1.5H1.75Z"/><path d="M12.5 7.75a.75.75 0 0 1 .75.75v3.44l1.22-1.22a.75.75 0 1 1 1.06 1.06l-2.5 2.5a.75.75 0 0 1-1.06 0l-2.5-2.5a.75.75 0 1 1 1.06-1.06l1.22 1.22V8.5a.75.75 0 0 1 .75-.75Z"/></svg>
          </button>
          <button type="button" id="btn-sort-date" class="sb-tool-btn" title="เรียงลำดับตามวันที่ (ใหม่-เก่า / เก่า-ใหม่)" aria-label="เรียงตามวันที่">
            <svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor"><path d="M4.75 0a.75.75 0 0 1 .75.75V2h5V.75a.75.75 0 0 1 1.5 0V2h1.25c.966 0 1.75.784 1.75 1.75v10.5A1.75 1.75 0 0 1 13.25 16H2.75A1.75 1.75 0 0 1 1 14.25V3.75C1 2.784 1.784 2 2.75 2H4V.75A.75.75 0 0 1 4.75 0ZM2.5 7.5v6.75c0 .138.112.25.25.25h10.5a.25.25 0 0 0 .25-.25V7.5H2.5Zm10.75-4H2.75a.25.25 0 0 0-.25.25V6h11V3.75a.25.25 0 0 0-.25-.25Z"/></svg>
          </button>
          <span class="sb-opts-divider"></span>
          <button type="button" id="btn-refresh" class="sb-refresh-btn" title="รีเฟรชรายการไฟล์ (สแกนโฟลเดอร์ใหม่ / Alt+R)" aria-label="รีเฟรชรายการไฟล์">
            <svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor"><path fill-rule="evenodd" d="M8 2.5a5.487 5.487 0 0 0-4.131 1.869l-1.2-1.2A.75.75 0 0 0 1.4 3.7v3.55a.75.75 0 0 0 .75.75H5.7a.75.75 0 0 0 .53-1.28l-1.272-1.272A3.987 3.987 0 0 1 8 4a4 4 0 1 1-3.464 6 .75.75 0 0 0-1.3.75A5.5 5.5 0 1 0 8 2.5Z"/></svg>
          </button>
        </div>
      </div>

      <!-- Floating Dropdown Checkbox Panel -->
      <div class="type-filter-dropdown" id="type-filter-dropdown" hidden>
        <div class="sb-filter-header">
          <span class="sb-filter-title">
            <svg class="sb-filter-icon" viewBox="0 0 16 16" width="12" height="12" fill="currentColor"><path d="M1.5 1.75a.75.75 0 0 1 .75-.75h11.5a.75.75 0 0 1 .53 1.28L9.5 7.06v5.69a.75.75 0 0 1-.32.62l-2 1.33A.75.75 0 0 1 6 14.08V7.06L1.72 2.28a.75.75 0 0 1-.22-.53Z"/></svg>
            ชนิดไฟล์
          </span>
          <div class="sb-filter-actions">
            <button type="button" id="btn-filter-all" class="filter-action-btn" title="เลือกทั้งหมด" aria-label="เลือกทั้งหมด">
              <svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor"><path d="M12.78 4.22a.75.75 0 0 1 0 1.06l-6.5 6.5a.75.75 0 0 1-1.06 0l-3-3a.75.75 0 1 1 1.06-1.06l2.47 2.47 5.97-5.97a.75.75 0 0 1 1.06 0Z"/><path d="M15.78 4.22a.75.75 0 0 1 0 1.06l-6.5 6.5a.75.75 0 0 1-1.06 0l-.5-.5a.75.75 0 1 1 1.06-1.06l.5.5 5.44-5.44a.75.75 0 0 1 1.06 0Z" opacity=".7"/></svg>
            </button>
            <button type="button" id="btn-filter-none" class="filter-action-btn" title="ไม่เลือกทั้งหมด" aria-label="ไม่เลือกทั้งหมด">
              <svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor"><path d="M2.5 4A1.5 1.5 0 0 1 4 2.5h8A1.5 1.5 0 0 1 13.5 4v8a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 12V4Zm1.5 0v8h8V4H4Z"/><path d="M5 8a.75.75 0 0 1 .75-.75h4.5a.75.75 0 0 1 0 1.5h-4.5A.75.75 0 0 1 5 8Z" opacity=".8"/></svg>
            </button>
            <button type="button" id="btn-filter-reset" class="filter-action-btn" title="รีเซ็ต" aria-label="รีเซ็ต">
              <svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor"><path fill-rule="evenodd" d="M8 2.5a5.487 5.487 0 0 0-4.131 1.869l-1.2-1.2A.75.75 0 0 0 1.4 3.7v3.55a.75.75 0 0 0 .75.75H5.7a.75.75 0 0 0 .53-1.28l-1.272-1.272A3.987 3.987 0 0 1 8 4a4 4 0 1 1-3.464 6 .75.75 0 0 0-1.3.75A5.5 5.5 0 1 0 8 2.5Z"/></svg>
            </button>
          </div>
        </div>
        <div class="sb-filter-list" id="filter-type-list">
          <label class="filter-chip" title="ไฟล์ Markdown (.md)">
            <input type="checkbox" name="type-filter" value="md" checked>
            <span class="chip-label">.md</span>
          </label>
          <label class="filter-chip" title="ไฟล์ PDF (.pdf)">
            <input type="checkbox" name="type-filter" value="pdf" checked>
            <span class="chip-label">.pdf</span>
          </label>
          <label class="filter-chip" title="ไฟล์ข้อความ (.txt)">
            <input type="checkbox" name="type-filter" value="txt" checked>
            <span class="chip-label">.txt</span>
          </label>
          <label class="filter-chip" title="ไฟล์ HTML (.html)">
            <input type="checkbox" name="type-filter" value="html" checked>
            <span class="chip-label">.html</span>
          </label>
          <label class="filter-chip" title="ไฟล์ XML (.xml)">
            <input type="checkbox" name="type-filter" value="xml" checked>
            <span class="chip-label">.xml</span>
          </label>
          <label class="filter-chip" title="ไฟล์ RDF (.rdf, .ttl)">
            <input type="checkbox" name="type-filter" value="rdf" checked>
            <span class="chip-label">.rdf</span>
          </label>
          <label class="filter-chip" title="ไฟล์รูปภาพ (.png, .jpg, .svg, .webp)">
            <input type="checkbox" name="type-filter" value="img" checked>
            <span class="chip-label">รูปภาพ</span>
          </label>
        </div>
      </div>
    </div>

    <div id="tree" class="sb-tree"></div>

    <!-- Loading Skeleton -->
    <div id="sb-loading" class="sb-loading" hidden>
      <div class="sb-loading-progress"><div class="sb-loading-progress-bar"></div></div>
      <div class="sb-loading-body">
        <div class="sb-skel-root">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2" style="opacity:.6;flex:none;"><path d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"/></svg>
          <div class="sb-skel-bar sb-skel-accent" style="max-width:65%"></div>
        </div>
        <div class="sb-skel-children">
          <div class="sb-skel-row"><div class="sb-skel-dot"></div><div class="sb-skel-bar" style="max-width:60%;animation-delay:.1s"></div></div>
          <div class="sb-skel-row"><div class="sb-skel-dot"></div><div class="sb-skel-bar" style="max-width:75%;animation-delay:.2s"></div></div>
          <div class="sb-skel-row"><div class="sb-skel-dot"></div><div class="sb-skel-bar" style="max-width:50%;animation-delay:.3s"></div></div>
        </div>
        <div class="sb-skel-root" style="margin-top:6px;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2" style="opacity:.6;flex:none;"><path d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"/></svg>
          <div class="sb-skel-bar sb-skel-accent" style="max-width:45%;animation-delay:.4s"></div>
        </div>
        <div class="sb-skel-children">
          <div class="sb-skel-row"><div class="sb-skel-dot" style="animation-delay:.5s"></div><div class="sb-skel-bar" style="max-width:55%;animation-delay:.5s"></div></div>
          <div class="sb-skel-row"><div class="sb-skel-dot" style="animation-delay:.6s"></div><div class="sb-skel-bar" style="max-width:70%;animation-delay:.6s"></div></div>
        </div>
        <div class="sb-loading-text" id="sb-loading-text">กำลังสแกนไฟล์...</div>
      </div>
    </div>

    <div class="sb-footer">
      <div class="sb-metrics-header">
        <span id="stat-title" class="stat-title">สัดส่วนเอกสาร</span>
        <span id="stat-filesize" class="stat-filesize"></span>
      </div>
      <div class="sb-progress-bar" id="sb-progress-bar" title="สัดส่วนชนิดไฟล์"></div>
      <div class="sb-footer-actions">
        <button id="btn-final" class="sb-action-btn" title="กางเฉพาะโฟลเดอร์ final และเส้นทางที่เกี่ยวข้อง">เฉพาะ final</button>
        <button id="btn-collapse-all" class="sb-action-btn" title="พับทุกโฟลเดอร์">พับทั้งหมด</button>
      </div>
    </div>
  </aside>

  <!-- Draggable Resizer Splitter -->
  <div id="sb-resizer" title="ลากเพื่อปรับขนาดไซด์บาร์"></div>

  <!-- Main View Area -->
  <main id="main">
    <div id="reading-progress-bar" class="reading-progress-bar"></div>
    <div class="menubar">
      <div class="mb-sb-slot">
        <button id="sb-toggle" class="mb-btn" title="ซ่อน/แสดงแถบรายการไฟล์ (Ctrl+B)">
          <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor"><path d="M1 2.75A1.75 1.75 0 0 1 2.75 1h10.5C14.22 1 15 1.78 15 2.75v10.5A1.75 1.75 0 0 1 13.25 15H2.75A1.75 1.75 0 0 1 1 13.25V2.75ZM5.5 2H2.75a.75.75 0 0 0-.75.75v10.5c0 .41.34.75.75.75H5.5V2Zm1.5 11h6.25a.75.75 0 0 0 .75-.75V2.75a.75.75 0 0 0-.75-.75H7v11Z"/></svg>
        </button>
      </div>

      <!-- Mobile Document Title (Compact & Truncated) -->
      <div class="mb-doc-title-wrap" id="mb-doc-title-wrap">
        <span class="mb-doc-title" id="mb-doc-title" title="มาร์คมาก">มาร์คมาก</span>
      </div>

      <div class="mb-right-tools">
        <!-- Mobile Quick TOC Button -->
        <button type="button" id="btn-mobile-toc" class="doc-info-btn mb-mobile-only" title="สารบัญเนื้อหา (Table of Contents)" aria-label="สารบัญเนื้อหา">📑</button>

        <!-- Segmented Badge Island Theme Tools (Collapsible) -->
        <div class="theme-tools-wrap" id="theme-tools-wrap">
          <div class="theme-tools-content" id="theme-tools-content">
            <!-- Segment 1: Theme Swatches -->
            <div class="theme-segment theme-swatch-segment" title="เลือกธีมสี">
              <button class="mb-swatch on" data-theme="light" title="สว่าง (Light)"></button>
              <button class="mb-swatch" data-theme="softcream" title="ครีมนวล (Soft Cream)"></button>
              <button class="mb-swatch" data-theme="cream" title="ถนอมสายตา (Cream)"></button>
              <button class="mb-swatch" data-theme="sunflower" title="สดใสทุ่งดอกทานตะวัน (Sunflower)"></button>
              <button class="mb-swatch" data-theme="freshgreen" title="เขียวสดใส (Fresh Green)"></button>
              <button class="mb-swatch" data-theme="bananaleaf" title="เขียวใบตองใบไม้ในป่า (Banana Leaf & Forest)"></button>
              <button class="mb-swatch" data-theme="oceangreen" title="เขียวน้ำทะเล (Ocean Seafoam)"></button>
              <button class="mb-swatch" data-theme="rainbow" title="สายรุ้ง สนุกสนาน (Rainbow)"></button>
              <button class="mb-swatch" data-theme="twilight" title="สนธยาพลบค่ำ (Twilight Dusk)"></button>
              <button class="mb-swatch" data-theme="deepblue" title="น้ำเงินเข้ม (Deep Blue)"></button>
              <button class="mb-swatch" data-theme="starlight" title="ท่ามกลางดวงดาว (Starlight Cosmic)"></button>
              <button class="mb-swatch" data-theme="charcoal" title="ถ่านชาโคล (Charcoal Dark)"></button>
              <button class="mb-swatch" data-theme="dark" title="มืด (Dark)"></button>
            </div>

            <!-- Segment 2: Font Size Controls -->
            <div class="theme-segment theme-font-segment" title="ปรับขนาดอักษร">
              <button id="fs-dec" class="theme-seg-btn" title="ลดขนาดอักษร (A-)">A-</button>
              <button id="fs-reset" class="theme-seg-btn" title="ขนาดอักษรปกติ (A)">A</button>
              <button id="fs-inc" class="theme-seg-btn" title="เพิ่มขนาดอักษร (A+)">A+</button>
            </div>

            <!-- Segment 3: Text Color -->
            <div class="theme-segment theme-color-segment" title="สีอักษรเนื้อหา">
              <input type="color" id="tx-color" value="#1f2328" title="เปลี่ยนสีอักษรเนื้อหา">
              <button id="tx-reset" class="theme-seg-btn theme-btn-reset" title="ใช้สีอักษรตามธีม">รีเซ็ต</button>
            </div>
          </div>

          <!-- Trigger Button (Aa •) -->
          <button type="button" id="btn-theme-toggle" class="theme-toggle-btn" title="ปรับแต่งธีมและการแสดงผล (คลิกเพื่อขยาย)" aria-label="ปรับแต่งธีม">
            <span class="theme-toggle-text">Aa</span>
            <span class="theme-active-dot" id="theme-active-dot"></span>
          </button>
        </div>

        <!-- Vertical Divider separating Theme tools from Pet -->
        <div class="mb-divider"></div>

        <!-- Desktop Pet Toggle Button -->
        <button type="button" id="btn-menubar-pet" class="doc-info-btn" title="สัตว์เลี้ยงหน้าจอ (คลิกเพื่อเปิดบ้านแมว)" aria-label="สัตว์เลี้ยงหน้าจอ" style="font-size:14px;">🐾</button>

        <!-- Vertical Divider separating Pet from ? -->
        <div class="mb-divider"></div>

        <!-- File Info Popover & Button (?) -->
        <div class="doc-info-wrap" id="doc-info-wrap">
          <button type="button" id="btn-doc-info" class="doc-info-btn" title="ข้อมูลไฟล์ปัจจุบัน (คลิกเพื่อดูรายละเอียด)" aria-label="ข้อมูลไฟล์">?</button>
          <div id="doc-info-popover" class="doc-info-popover" hidden>
          <div class="doc-info-header">
            <div class="doc-info-badge" id="doc-info-ext">.md</div>
            <div class="doc-info-title-wrap">
              <div class="doc-info-name" id="doc-info-name">-</div>
              <div class="doc-info-type" id="doc-info-type">เอกสาร</div>
            </div>
          </div>
          <div class="doc-info-section">
            <div class="doc-info-label">ตำแหน่งไฟล์ (Path)</div>
            <div class="doc-info-path-box">
              <span class="doc-info-path" id="doc-info-path">-</span>
              <button type="button" id="btn-copy-path" class="doc-copy-btn" title="คัดลอก Path" aria-label="คัดลอก Path">
                <svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor">
                  <path d="M0 6.75C0 5.784.784 5 1.75 5h1.5a.75.75 0 0 1 0 1.5h-1.5a.25.25 0 0 0-.25.25v7.5c0 .138.112.25.25.25h7.5a.25.25 0 0 0 .25-.25v-1.5a.75.75 0 0 1 1.5 0v1.5A1.75 1.75 0 0 1 9.25 16h-7.5A1.75 1.75 0 0 1 0 14.25Z"/>
                  <path d="M5 1.75C5 .784 5.784 0 6.75 0h7.5C15.216 0 16 .784 16 1.75v7.5A1.75 1.75 0 0 1 14.25 11h-7.5A1.75 1.75 0 0 1 5 9.25Zm1.75-.25a.25.25 0 0 0-.25.25v7.5c0 .138.112.25.25.25h7.5a.25.25 0 0 0 .25-.25v-7.5a.25.25 0 0 0-.25-.25Z"/>
                </svg>
              </button>
            </div>
          </div>
          <div class="doc-info-stats">
            <div class="doc-stat-box">
              <div class="doc-stat-label">จำนวนคำ (Words)</div>
              <div class="doc-stat-val text-accent" id="doc-stat-words">-</div>
              <div class="doc-stat-sub" id="doc-stat-chars">-</div>
            </div>
            <div class="doc-stat-box">
              <div class="doc-stat-label">ขนาดไฟล์ (Size)</div>
              <div class="doc-stat-val" id="doc-stat-size">-</div>
              <div class="doc-stat-sub" id="doc-stat-lines">-</div>
            </div>
          </div>
        </div>
      </div>

        <!-- Vertical Divider separating ? from Lock -->
        <div class="mb-divider auth-lock-divider" id="auth-lock-divider" hidden></div>

        <!-- Lock Screen Button -->
        <button type="button" id="btn-auth-lock" class="doc-info-btn btn-auth-lock" title="ล็อกหน้าจอ" aria-label="ล็อกหน้าจอ" hidden>🔒</button>

        <!-- Vertical Divider separating Lock from Bookmark toggle -->
        <div class="mb-divider"></div>

        <!-- Bookmark Panel Toggle Button -->
        <button type="button" id="btn-bm-toggle" class="doc-info-btn" title="เปิดแผงบุ๊คมาร์คและคอมเมนต์" aria-label="บุ๊คมาร์คและคอมเมนต์">
          <svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor"><path d="M3 2.75C3 1.784 3.784 1 4.75 1h6.5c.966 0 1.75.784 1.75 1.75v11.5a.75.75 0 0 1-1.227.579L8 11.722l-3.773 3.107A.751.751 0 0 1 3 14.25Zm1.75-.25a.25.25 0 0 0-.25.25v9.91l3.023-2.489a.75.75 0 0 1 .954 0L11.5 12.66V2.75a.25.25 0 0 0-.25-.25Z"/></svg>
        </button>
      </div>
    </div>

    <div id="reader-viewport">
      <!-- 1. Markdown Viewer with Interactive Ruler -->
      <div id="md-view">
        <div id="toc-panel">
          <div id="toc-header" title="คลิกเพื่อย่อสารบัญ (Alt+T)">
            <span class="toc-title">สารบัญ</span>
            <div class="toc-header-actions">
              <button id="btn-toc-collapse" class="toc-collapse-btn" title="ย่อสารบัญเป็นแถบแคบ (Alt+T)">
                <svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor"><path fill-rule="evenodd" d="M9.78 12.78a.75.75 0 0 1-1.06 0L4.47 8.53a.75.75 0 0 1 0-1.06l4.25-4.25a.75.75 0 0 1 1.06 1.06L6.06 8l3.72 3.72a.75.75 0 0 1 0 1.06Z"/></svg>
              </button>
              <button type="button" id="btn-toc-mobile-close" class="toc-mobile-close-btn" title="ปิดสารบัญ" aria-label="ปิดสารบัญ">&times;</button>
            </div>
          </div>
          <div id="toc-full-view">
            <div id="toc-list"></div>
          </div>
          <div id="toc-mini-rail">
            <button id="btn-toc-expand" class="toc-expand-btn" title="ขยายสารบัญเต็ม (Alt+T)">
              <svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor"><path fill-rule="evenodd" d="M6.22 3.22a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06-1.06L9.94 8 6.22 4.28a.75.75 0 0 1 0-1.06Z"/></svg>
            </button>
            <div id="toc-rail-list"></div>
            <div id="toc-rail-logo" class="toc-rail-logo" title="มาร์คมาก — คลิกเพื่อเปิดแถบรายการไฟล์ (Ctrl+B)">
              <img src="${faviconData}" width="22" height="22" alt="มาร์คมาก">
            </div>
          </div>
        </div>
        <div id="md-reader-container" class="md-reader-container">
          <!-- Top Ruler Bar -->
          <div id="md-ruler-bar" class="md-ruler-bar">
            <div class="ruler-track" id="ruler-track">
              <div class="ruler-scale" id="ruler-scale"></div>
              <div class="ruler-handle left" id="ruler-handle-left" title="ลากเพื่อปรับระยะขอบซ้าย (ดับเบิลคลิกเพื่อคืนค่าเริ่มต้น)">
                <div class="ruler-bar-handle"></div>
              </div>
              <div class="ruler-handle right" id="ruler-handle-right" title="ลากเพื่อปรับระยะขอบขวา (ดับเบิลคลิกเพื่อคืนค่าเริ่มต้น)">
                <div class="ruler-bar-handle"></div>
              </div>
            </div>
          </div>

          <!-- Markdown Scroll Area -->
          <div id="md-scroll-pane" class="md-scroll-pane">
            <div class="margin-guide left" id="margin-guide-left"></div>
            <div class="margin-guide right" id="margin-guide-right"></div>
            <article id="md-content" class="markdown-body"></article>
          </div>
        </div>
      </div>

      <!-- 2. Chrome Native PDF Viewer -->
      <div id="pdf-view" hidden>
        <iframe id="pdf-frame" class="pdf-frame" src="about:blank" title="PDF Viewer"></iframe>
      </div>

      <!-- 3. Image Viewer -->
      <div id="img-view" hidden>
        <div id="img-toolbar" class="img-toolbar">
          <div class="img-tb-group">
            <button type="button" id="btn-img-zoom-out" class="img-tb-btn" title="ซูมออก (-)" aria-label="ซูมออก">
              <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor"><path d="M2 8a.75.75 0 0 1 .75-.75h10.5a.75.75 0 0 1 0 1.5H2.75A.75.75 0 0 1 2 8Z"/></svg>
            </button>
            <span id="img-zoom-label" class="img-zoom-label" title="คลิกเพื่อสลับ พอดีจอ / 100%">100%</span>
            <button type="button" id="btn-img-zoom-in" class="img-tb-btn" title="ซูมเข้า (+)" aria-label="ซูมเข้า">
              <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor"><path d="M8 2a.75.75 0 0 1 .75.75v5.5h5.5a.75.75 0 0 1 0 1.5h-5.5v5.5a.75.75 0 0 1-1.5 0v-5.5h-5.5a.75.75 0 0 1 0-1.5h5.5v-5.5A.75.75 0 0 1 8 2Z"/></svg>
            </button>
          </div>
          <div class="img-tb-divider"></div>
          <div class="img-tb-group">
            <button type="button" id="btn-img-zoom-fit" class="img-tb-btn" title="พอดีหน้าจอ (0)" aria-label="พอดีหน้าจอ">
              <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor"><path d="M1.5 2.75C1.5 2.06 2.06 1.5 2.75 1.5h2.5a.75.75 0 0 1 0 1.5h-2.5a.25.25 0 0 0-.25.25v2.5a.75.75 0 0 1-1.5 0v-2.5Zm13 0a.75.75 0 0 0-1.5 0v2.5a.75.75 0 0 1-1.5 0v-2.5c0-.69.56-1.25 1.25-1.25h2.5c.69 0 1.25.56 1.25 1.25v2.5a.75.75 0 0 1-1.5 0v-2.5ZM2.75 14.5a.25.25 0 0 1-.25-.25v-2.5a.75.75 0 0 0-1.5 0v2.5c0 .69.56 1.25 1.25 1.25h2.5a.75.75 0 0 0 0-1.5h-2.5Zm10.5 0h-2.5a.75.75 0 0 0 0 1.5h2.5c.69 0 1.25-.56 1.25-1.25v-2.5a.75.75 0 0 0-1.5 0v2.5a.25.25 0 0 1-.25.25Z"/></svg>
            </button>
            <button type="button" id="btn-img-zoom-100" class="img-tb-btn" title="ขนาดจริง 1:1 (1)" aria-label="ขนาดจริง 1:1">
              <span style="font-size:11px;font-weight:700">1:1</span>
            </button>
            <button type="button" id="btn-img-rotate" class="img-tb-btn" title="หมุนภาพ 90° (R)" aria-label="หมุนภาพ">
              <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor"><path fill-rule="evenodd" d="M8 2.5a5.487 5.487 0 0 0-4.131 1.869l-1.2-1.2A.75.75 0 0 0 1.4 3.7v3.55a.75.75 0 0 0 .75.75H5.7a.75.75 0 0 0 .53-1.28l-1.272-1.272A3.987 3.987 0 0 1 8 4a4 4 0 1 1-3.464 6 .75.75 0 0 0-1.3.75A5.5 5.5 0 1 0 8 2.5Z"/></svg>
            </button>
          </div>
          <div class="img-tb-divider"></div>
          <div class="img-tb-group">
            <button type="button" id="btn-img-mode-toggle" class="img-tb-btn" title="สลับมุมมอง รูปภาพ / โค้ด SVG (S)" aria-label="สลับโหมด" hidden>
              <span id="img-mode-toggle-label" style="font-size:11px;font-weight:600">&lt;/&gt; SVG โค้ด</span>
            </button>
            <button type="button" id="btn-img-copy" class="img-tb-btn" title="คัดลอกรูปภาพ หรือ โค้ด SVG" aria-label="คัดลอก">
              <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor"><path d="M0 6.75C0 5.784.784 5 1.75 5h1.5a.75.75 0 0 1 0 1.5h-1.5a.25.25 0 0 0-.25.25v7.5c0 .138.112.25.25.25h7.5a.25.25 0 0 0 .25-.25v-1.5a.75.75 0 0 1 1.5 0v1.5A1.75 1.75 0 0 1 9.25 16h-7.5A1.75 1.75 0 0 1 0 14.25Z"/><path d="M5 1.75C5 .784 5.784 0 6.75 0h7.5C15.216 0 16 .784 16 1.75v7.5A1.75 1.75 0 0 1 14.25 11h-7.5A1.75 1.75 0 0 1 5 9.25Zm1.75-.25a.25.25 0 0 0-.25.25v7.5c0 .138.112.25.25.25h7.5a.25.25 0 0 0 .25-.25v-7.5a.25.25 0 0 0-.25-.25Z"/></svg>
            </button>
          </div>
        </div>

        <div class="img-canvas-wrap" id="img-canvas-wrap">
          <img id="img-preview-frame" alt="" />
          <div id="img-svg-container" class="img-svg-container" hidden></div>
          <div id="img-code-container" class="img-code-container" hidden>
            <pre><code id="img-code-block" class="language-xml"></code></pre>
          </div>
        </div>
        <div id="img-meta-badge" class="img-meta-badge"></div>
      </div>

      <!-- 4. Empty State -->
      <div id="empty-state" class="empty-state">
        <div class="empty-card">
          <img src="${faviconData}" width="64" height="64" alt="มาร์คมาก" style="margin-bottom:14px;display:inline-block">
          <h1>มาร์คมาก</h1>
          <p>เครื่องมืออ่านไฟล์มาร์คดาวแบบง่าย ๆ (รองรับ Markdown, PDF และรูปภาพ)</p>
          <button id="btn-add2" class="btn primary">เลือกโฟลเดอร์เพื่อเริ่มอ่าน</button>
          <p class="hint">รองรับไฟล์ .md, .pdf, รูปภาพ · ขยายเฉพาะโฟลเดอร์ final เป็นค่าเริ่มต้น</p>
        </div>
      </div>

      <!-- 5. Bookmark & Comment Side Panel (Right) -->
      <aside id="bm-panel" hidden></aside>
    </div>
  </main>

  <!-- Mobile Backdrop for overlay drawers (Sidebar, TOC, Bookmarks) -->
  <div id="mobile-backdrop" class="mobile-backdrop"></div>

  <!-- Mobile Bottom Navigation Bar (Glassmorphism Thumb Zone Dock) -->
  <nav id="mobile-bottom-bar" class="mobile-bottom-bar">
    <button type="button" class="mbb-item" id="mbb-files" title="รายการไฟล์" aria-label="รายการไฟล์">
      <span class="mbb-icon">📁</span>
      <span class="mbb-label">ไฟล์</span>
    </button>
    <button type="button" class="mbb-item" id="mbb-toc" title="สารบัญ" aria-label="สารบัญ">
      <span class="mbb-icon">📑</span>
      <span class="mbb-label">สารบัญ</span>
    </button>
    <button type="button" class="mbb-item" id="mbb-theme" title="ธีมและตัวอักษร" aria-label="ธีมและตัวอักษร">
      <span class="mbb-icon">Aa</span>
      <span class="mbb-label">ธีม/อักษร</span>
    </button>
    <button type="button" class="mbb-item" id="mbb-bm" title="บุ๊คมาร์คและโน้ต" aria-label="บุ๊คมาร์คและโน้ต">
      <span class="mbb-icon">🔖</span>
      <span class="mbb-label">บุ๊คมาร์ค</span>
    </button>
    <button type="button" class="mbb-item" id="mbb-pet" title="สัตว์เลี้ยงหน้าจอ" aria-label="สัตว์เลี้ยงหน้าจอ">
      <span class="mbb-icon">🐾</span>
      <span class="mbb-label">บ้านแมว</span>
    </button>
    <button type="button" class="mbb-item mbb-top-btn" id="mbb-top" title="เลื่อนขึ้นบนสุด" aria-label="เลื่อนขึ้นบนสุด">
      <span class="mbb-icon">⬆️</span>
      <span class="mbb-label">บนสุด</span>
    </button>
  </nav>
</div>

<!-- Cloudflare Security Gate Modal (ชั้นป้องกันรหัสผ่าน) -->
<div id="auth-modal" class="auth-modal" hidden>
  <div class="auth-backdrop"></div>
  <div class="auth-card" id="auth-card" role="dialog" aria-modal="true" aria-labelledby="auth-title">
    <div class="auth-badge-icon" title="ระบบความปลอดภัย มาร์คมาก">
      <svg viewBox="0 0 24 24" width="34" height="34" fill="currentColor">
        <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 2.18l7 3.12v4.7c0 4.54-3.14 8.79-7 9.88-3.86-1.09-7-5.34-7-9.88V6.3l7-3.12zM12 7a3 3 0 0 0-3 3v2h-.5A1.5 1.5 0 0 0 7 13.5v5A1.5 1.5 0 0 0 8.5 20h7a1.5 1.5 0 0 0 1.5-1.5v-5A1.5 1.5 0 0 0 15.5 12H15v-2a3 3 0 0 0-3-3zm0 1.5c.83 0 1.5.67 1.5 1.5v2h-3v-2c0-.83.67-1.5 1.5-1.5z"/>
      </svg>
    </div>

    <div class="auth-header">
      <h2 id="auth-title" class="auth-title">มาร์คมาก</h2>
      <p class="auth-subtitle">ระบบป้องกันการเข้าถึงเว็บชั้นหนึ่ง</p>
      <p class="auth-desc">กรุณาป้อนรหัสผ่านเพื่อเข้าใช้งาน</p>
    </div>

    <form class="auth-form" id="auth-form" onsubmit="return false;">
      <div class="auth-input-group">
        <span class="auth-input-icon">🔑</span>
        <input
          type="password"
          id="auth-password-input"
          class="auth-input"
          placeholder="ป้อนรหัสผ่าน 6 หลัก..."
          autocomplete="current-password"
          inputmode="numeric"
          maxlength="20"
        />
        <button
          type="button"
          id="btn-auth-toggle-pwd"
          class="auth-toggle-pwd-btn"
          title="แสดง/ซ่อนรหัสผ่าน"
          aria-label="แสดงรหัสผ่าน"
        >👁️</button>
      </div>

      <div id="auth-error-msg" class="auth-error" hidden>
        <span class="auth-error-icon">⚠️</span>
        <span id="auth-error-text">รหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง</span>
      </div>

      <div class="auth-options">
        <label class="auth-remember-label">
          <input type="checkbox" id="auth-remember-me" checked>
          <span>จดจำบนอุปกรณ์นี้</span>
        </label>
      </div>

      <button type="submit" id="auth-submit-btn" class="auth-submit-btn">
        <span>ปลดล็อกเข้าสู่ระบบ</span>
        <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor">
          <path fill-rule="evenodd" d="M1 8a.75.75 0 0 1 .75-.75h11.59L9.72 3.63a.75.75 0 0 1 1.06-1.06l4.82 4.82a.75.75 0 0 1 0 1.06l-4.82 4.82a.75.75 0 0 1-1.06-1.06l3.63-3.63H1.75A.75.75 0 0 1 1 8Z"/>
        </svg>
      </button>
    </form>

    <div class="auth-footer">
      <span>🛡️ การป้องกันความปลอดภัยสำหรับเวอร์ชันคลาวด์</span>
    </div>
  </div>
</div>

<script>
${markedJs}
</script>
<script>
${purifyJs}
</script>
<script>
${hljsJs}
</script>
<script>
${katexJs}
</script>
<script>
${katexAutoJs}
</script>
<script>
${mermaidJs}
</script>
<script>
${pdfWorkerJs}
</script>
<script>
${pdfJs}
</script>
<script>
${combinedAppJs}
</script>
</body>
</html>`;

// 5. Automated Build Verification & Quality Assurance
const vm = require('vm');
console.log('Running automated verification checks...');

// A. Syntax & Script Compilation Check
try {
  new vm.Script(combinedAppJs);
  console.log('  [PASS] JavaScript syntax and module compilation valid');
} catch (syntaxErr) {
  console.error('  [FAIL] JavaScript syntax error detected in app modules:', syntaxErr);
  process.exit(1);
}

// B. DOM Contract Integrity Check
const domIdMatches = fs.readFileSync(path.join(SRC, 'js/app.js'), 'utf8').match(/\['btn-add'[\s\S]*?\]/);
if (domIdMatches) {
  try {
    const requiredIds = eval(domIdMatches[0]);
    const missingIds = requiredIds.filter(id => !htmlTemplate.includes(`id="${id}"`));
    if (missingIds.length > 0) {
      console.warn('  [WARN] Missing DOM IDs in template:', missingIds);
    } else {
      console.log('  [PASS] All (' + requiredIds.length + ') DOM element contracts verified');
    }
  } catch (e) {}
}

// 6. Automated Backup & Output Generation
const targetFile = path.join(ROOT, 'MDBrowse.html');
const indexFile = path.join(ROOT, 'index.html');
const backupFile = path.join(ROOT, 'MDBrowse_stable_backup.html');

if (fs.existsSync(targetFile)) {
  fs.copyFileSync(targetFile, backupFile);
  console.log('  [BACKUP] Saved snapshot to MDBrowse_stable_backup.html');
}

fs.writeFileSync(targetFile, htmlTemplate, 'utf8');
fs.writeFileSync(indexFile, htmlTemplate, 'utf8');
console.log('Build successful: MDBrowse.html & index.html generated (' + htmlTemplate.length + ' bytes)');

// Update Desktop and Project Shortcuts
try {
  const { execSync } = require('child_process');
  const chromePath = 'C:\\\\Program Files\\\\Google\\\\Chrome\\\\Application\\\\chrome.exe';
  const localhostUrl = 'http://localhost:8080/MDBrowse.html';
  const appIcoPath = path.join(ROOT, 'assets/app_clean.ico');
  const browserIcoPath = path.join(ROOT, 'assets/browser_clean.ico');
  try {
    execSync(`powershell -ExecutionPolicy Bypass -File "${path.join(ROOT, 'scripts/generate_icons.ps1')}"`);
    execSync(`node "${path.join(ROOT, 'scripts/pack_ico.js')}"`);
  } catch (err) {
    console.warn('Icon pack warning:', err.message);
  }

  const psScript = `
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$WshShell = New-Object -ComObject WScript.Shell
$userProfile = [System.Environment]::GetFolderPath('UserProfile')
$desktopPaths = @(
    [System.Environment]::GetFolderPath('Desktop'),
    (Join-Path $userProfile 'Desktop'),
    (Join-Path $userProfile 'OneDrive\\เดสก์ท็อป'),
    (Join-Path $userProfile 'OneDrive\\Desktop'),
    '${ROOT}'
) | Select-Object -Unique

foreach ($dir in $desktopPaths) {
    if (Test-Path $dir) {
        $batApp = Join-Path '${ROOT}' 'มาร์คมาก (แอป).bat'
        $batBrowser = Join-Path '${ROOT}' 'มาร์คมาก (เบราว์เซอร์).bat'

        # 1) Primary App Shortcut ('มาร์คมาก.lnk')
        $lnkMain = Join-Path $dir 'มาร์คมาก.lnk'
        if (Test-Path $lnkMain) { Remove-Item $lnkMain -Force }
        $scMain = $WshShell.CreateShortcut($lnkMain)
        $scMain.TargetPath = $batApp
        $scMain.WorkingDirectory = '${ROOT}'
        $scMain.IconLocation = '${appIcoPath},0'
        $scMain.Description = 'มาร์คมาก — เครื่องมืออ่านไฟล์มาร์คดาวแบบง่าย ๆ'
        $scMain.WindowStyle = 7
        $scMain.Save()

        # 2) Standalone App Shortcut ('มาร์คมาก (แอป).lnk')
        $lnkApp = Join-Path $dir 'มาร์คมาก (แอป).lnk'
        if (Test-Path $lnkApp) { Remove-Item $lnkApp -Force }
        $scApp = $WshShell.CreateShortcut($lnkApp)
        $scApp.TargetPath = $batApp
        $scApp.WorkingDirectory = '${ROOT}'
        $scApp.IconLocation = '${appIcoPath},0'
        $scApp.Description = 'มาร์คมาก — แบบแอปสแตนอะโลน (ไม่มีคอมโพเนนต์เบราว์เซอร์)'
        $scApp.WindowStyle = 7
        $scApp.Save()

        # 3) Browser Tab Shortcut ('มาร์คมาก (เบราว์เซอร์).lnk')
        $lnkBrowser = Join-Path $dir 'มาร์คมาก (เบราว์เซอร์).lnk'
        if (Test-Path $lnkBrowser) { Remove-Item $lnkBrowser -Force }
        $scBrowser = $WshShell.CreateShortcut($lnkBrowser)
        $scBrowser.TargetPath = $batBrowser
        $scBrowser.WorkingDirectory = '${ROOT}'
        $scBrowser.IconLocation = '${browserIcoPath},0'
        $scBrowser.Description = 'มาร์คมาก — เปิดในแท็บเบราว์เซอร์ปกติ'
        $scBrowser.WindowStyle = 7
        $scBrowser.Save()

        Write-Host "Updated shortcuts in: $dir"

        # Clean legacy shortcuts on desktop
        if ($dir -ne '${ROOT}') {
            @('MDBrowse.lnk') | ForEach-Object {
                $legacy = Join-Path $dir $_
                if (Test-Path $legacy) {
                    Remove-Item -Path $legacy -Force -ErrorAction SilentlyContinue
                    Write-Host "Cleaned duplicate shortcut: $legacy"
                }
            }
        }
    }
}

try {
    [System.Runtime.InteropServices.Marshal]::ReleaseComObject($WshShell) | Out-Null
    ie4uinit.exe -show
} catch {}
`;
  const psFile = path.join(ROOT, '_temp_sc.ps1');
  const bom = Buffer.from([0xEF, 0xBB, 0xBF]);
  fs.writeFileSync(psFile, Buffer.concat([bom, Buffer.from(psScript, 'utf8')]));
  const out = execSync(`powershell -ExecutionPolicy Bypass -File "${psFile}"`).toString();
  console.log(out.trim());
  if (fs.existsSync(psFile)) fs.unlinkSync(psFile);

  // Update .bat launchers
  // 1) Standalone App Launcher (App Mode - no browser toolbar/tabs/address bar)
  const batAppContent = `@echo off\r\npowershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "%~dp0scripts\\launch.ps1" -Mode "app"\r\n`;
  fs.writeFileSync(path.join(ROOT, 'มาร์คมาก (แอป).bat'), batAppContent, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'มาร์คมาก.bat'), batAppContent, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'MDBrowse.bat'), batAppContent, 'utf8');

  // 2) Browser Tab Launcher (Opens in standard browser tab with full navigation)
  const batBrowserContent = `@echo off\r\npowershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "%~dp0scripts\\launch.ps1" -Mode "browser"\r\n`;
  fs.writeFileSync(path.join(ROOT, 'มาร์คมาก (เบราว์เซอร์).bat'), batBrowserContent, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'MDBrowse_Browser.bat'), batBrowserContent, 'utf8');

  console.log('Updated all launchers and desktop shortcuts');
} catch (e) {
  console.warn('Shortcut creation warning:', e.message);
}
