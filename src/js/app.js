import { Store } from './core/store.js';
import { State } from './core/state.js';
import { rescanWorkspaces, ensurePermission, findFileByPath, resolvePath, requestRootPermission, ensureFileMtimes } from './core/fs.js';
import { isMd, isPdf, isImg, isTxt, isHtml, isXml, isRdf, isCode, isDoc, ALL_FILTER_TYPES, isFileAllowedByFilter, fmtBytes, esc, cmpNodes, getNodeDate } from './tree/tree-node.js';
import { getFinalExpandedPaths, expandOnlyFinal, collapseAllTruly } from './tree/tree-exp.js';
import { renderTree } from './tree/tree-ui.js';
import { renderMarkdownContent, renderCodeContent } from './reader/markdown.js';
import { PDFViewer } from './reader/pdf-engine.js';
import { ImageViewer } from './reader/img-engine.js';
import { SearchEngine } from './search/search.js';
import { setupSidebarResizer } from './ui/resizer.js';
import { RulerModule } from './ui/ruler.js';
import { applyTheme, THEMES } from './ui/theme.js';
import { PetManager } from './pet/pet-manager.js';
import { BookmarkStore } from './bookmark/bm-store.js';
import { BookmarkPanel, toggleBookmarkPanel } from './bookmark/bm-panel.js';
import { initHighlights, restoreHighlights, clearHighlights, setActiveDoc } from './bookmark/bm-highlight.js';
import { ViewRouter, switchView, openFile } from './core/router.js';
import { MenubarController } from './ui/menubar.js';
import { DocInfoController } from './ui/doc-info.js';
import { ReadingProgress } from './ui/reading-progress.js';
import { AuthGate } from './ui/auth-gate.js';

export { switchView, openFile, AuthGate };

const D = {};
['btn-add', 'btn-add2', 'btn-sort-name', 'btn-sort-date', 'btn-refresh', 'search-input', 'search-content', 'search-info', 'tree', 'stat-title', 'stat-filesize', 'sb-progress-bar',
 'btn-filter-toggle', 'type-filter-dropdown',
 'btn-filter-all', 'btn-filter-none', 'btn-filter-reset',
 'btn-final', 'btn-collapse-all',
 'sb-toggle', 'sb-resizer', 'sidebar', 'reader-viewport', 'md-view',
 'md-reader-container', 'md-ruler-bar', 'ruler-track', 'ruler-scale', 'ruler-handle-left', 'ruler-handle-right',
 'md-scroll-pane', 'margin-guide-left', 'margin-guide-right', 'md-content',
 'toc-panel', 'toc-header', 'toc-list', 'btn-toc-collapse', 'btn-toc-expand', 'toc-rail-list', 'toc-rail-logo',
 'pdf-view', 'pdf-frame',
 'img-view', 'img-toolbar', 'btn-img-zoom-out', 'img-zoom-label', 'btn-img-zoom-in', 'btn-img-zoom-fit', 'btn-img-zoom-100', 'btn-img-rotate', 'btn-img-mode-toggle', 'img-mode-toggle-label', 'btn-img-copy', 'img-canvas-wrap', 'img-preview-frame', 'img-svg-container', 'img-code-container', 'img-code-block', 'img-meta-badge', 'empty-state',
 'fs-dec', 'fs-inc', 'fs-reset', 'tx-color', 'tx-reset',
 'btn-theme-toggle', 'theme-tools-wrap', 'theme-tools-content', 'btn-menubar-pet',
 'btn-doc-info', 'doc-info-popover', 'doc-info-ext', 'doc-info-name', 'doc-info-type',
 'doc-info-path', 'doc-stat-words', 'doc-stat-chars', 'doc-stat-size', 'doc-stat-lines',
 'btn-copy-path', 'doc-info-wrap', 'sb-loading', 'sb-loading-text', 'bm-panel', 'btn-bm-toggle', 'reading-progress-bar',
 'btn-sb-close', 'btn-mobile-toc', 'btn-toc-mobile-close', 'mb-doc-title', 'mobile-backdrop', 'mobile-bottom-bar',
 'mbb-files', 'mbb-toc', 'mbb-theme', 'mbb-bm', 'mbb-pet', 'mbb-top',
 'auth-modal', 'auth-password-input', 'auth-submit-btn', 'auth-error-msg', 'btn-auth-lock']
.forEach(id => D[id.replace(/-(\w)/g, (_, c) => c.toUpperCase())] = document.getElementById(id));

function showLoading(msg) {
  if (D.sbLoading) {
    D.sbLoading.hidden = false;
    if (D.sbLoadingText && msg) D.sbLoadingText.textContent = msg;
  }
  if (D.tree) D.tree.style.display = 'none';
}

function hideLoading() {
  if (D.sbLoading) D.sbLoading.hidden = true;
  if (D.tree) D.tree.style.display = '';
}

async function saveWorkspace() {
  const roots = State.roots.filter(r => !r.isRemote && !r.isMemoryOnly).map(r => ({
    name: r.name,
    handle: r.handle,
    addedAt: r.addedAt || Date.now()
  }));
  await Store.set('workspace', {
    roots,
    expanded: [...State.expanded],
    collapsed: [...State.collapsed]
  });
}

function saveUi() {
  Store.set('ui', {
    sbClosed: document.body.classList.contains('sb-closed'),
    sbWidth: State.ui.sbWidth,
    theme: State.ui.theme,
    fscale: State.ui.fscale,
    tx: State.ui.tx,
    padLeft: State.ui.padLeft,
    padRight: State.ui.padRight,
    tocMini: State.ui.tocMini,
    bmOpen: document.body.classList.contains('bm-open')
  });
}

export function toggleTocMini(force) {
  const isMini = (typeof force === 'boolean') ? force : !State.ui.tocMini;
  State.ui.tocMini = isMini;
  if (D.tocPanel) {
    D.tocPanel.classList.toggle('toc-mini', isMini);
  }
  saveUi();
  setTimeout(() => {
    if (RulerModule && RulerModule.drawScale) RulerModule.drawScale();
  }, 200);
}

function saveFilters() {
  Store.set('filters', {
    types: [...State.filters.types]
  });
}

function updateFilterChipsUI() {
  const checkboxes = document.querySelectorAll('input[name="type-filter"]');
  checkboxes.forEach(cb => {
    const isChecked = State.filters.types.has(cb.value);
    cb.checked = isChecked;
    const chip = cb.closest('.filter-chip');
    if (chip) {
      chip.classList.toggle('unchecked', !isChecked);
    }
  });

  if (D.btnFilterToggle) {
    const isFiltered = State.filters.types.size < ALL_FILTER_TYPES.length;
    D.btnFilterToggle.classList.toggle('has-filter', isFiltered);
    D.btnFilterToggle.title = isFiltered
      ? `ตัวกรองชนิดไฟล์ (เลือก ${State.filters.types.size}/${ALL_FILTER_TYPES.length})`
      : 'ตัวกรองชนิดไฟล์ (Dropdown)';
  }
}

function applyFilterChange() {
  saveFilters();
  renderTree(D.tree);
  updateStat();
  if (State.search.q) {
    SearchEngine.run();
  }
  State.emit('filter:change', State.filters.types);
}

function updateStat(currentFile) {
  const allDocFiles = State.flat.filter(n => n.kind === 'file' && isDoc(n.name));
  const filteredFiles = allDocFiles.filter(n => isFileAllowedByFilter(n.name, State.filters && State.filters.types));
  let nmd = 0, npdf = 0, nimg = 0, ntxt = 0, nhtml = 0, nxml = 0, nrdf = 0;
  for (const n of filteredFiles) {
    const name = n.name;
    if (isMd(name)) nmd++;
    else if (isPdf(name)) npdf++;
    else if (isImg(name)) nimg++;
    else if (isTxt(name)) ntxt++;
    else if (isHtml(name)) nhtml++;
    else if (isXml(name)) nxml++;
    else if (isRdf(name)) nrdf++;
  }
  const total = filteredFiles.length;

  const statTitle = document.getElementById('stat-title');
  const statFilesize = document.getElementById('stat-filesize');
  const progressBar = document.getElementById('sb-progress-bar');

  if (statTitle) {
    if (!State.roots.length && !State.remoteCatalog) {
      statTitle.textContent = 'ยังไม่ได้เพิ่มโฟลเดอร์';
    } else if (State.filters && State.filters.types && State.filters.types.size === 0) {
      statTitle.textContent = 'ไม่ได้เลือกชนิดไฟล์';
    } else if (!total) {
      statTitle.textContent = allDocFiles.length ? 'ไม่มีไฟล์ตรงตามตัวกรอง' : 'ไม่มีไฟล์';
    } else {
      statTitle.textContent = `สัดส่วนเอกสาร (${total.toLocaleString()} ไฟล์)`;
    }
  }

  if (statFilesize) {
    if (currentFile && typeof currentFile.size === 'number') {
      statFilesize.textContent = fmtBytes(currentFile.size);
      statFilesize.title = `ขนาดไฟล์ปัจจุบัน: ${fmtBytes(currentFile.size)}`;
    } else {
      statFilesize.textContent = '';
      statFilesize.title = '';
    }
  }

  if (progressBar) {
    if (!total) {
      progressBar.innerHTML = '';
      progressBar.title = '';
    } else {
      const segs = [];
      const addSeg = (count, cls, label) => {
        if (!count) return;
        const pct = ((count / total) * 100).toFixed(1);
        segs.push(`<div class="sb-progress-seg ${cls}" style="width:${pct}%" title="${label}: ${count.toLocaleString()} ไฟล์ (${pct}%)"></div>`);
      };
      addSeg(nmd, 'md', '.md');
      addSeg(npdf, 'pdf', '.pdf');
      addSeg(nhtml, 'html', '.html');
      addSeg(ntxt, 'txt', '.txt');
      addSeg(nxml, 'xml', '.xml');
      addSeg(nrdf, 'rdf', '.rdf');
      addSeg(nimg, 'img', 'รูปภาพ');
      progressBar.innerHTML = segs.join('');
    }
  }
}

export async function removeWorkspaceRoot(rootIdx) {
  const i = rootIdx;
  if (i < 0) return;
  const rootNode = State.flat.find(n => n.kind === 'root' && n.rootIdx === i);
  if (rootNode && rootNode.isRemote) {
    State.remoteCatalog = null;
  } else {
    const localIdx = State.roots.findIndex(r => r && r.rootIdx === i);
    const spliceIdx = localIdx !== -1 ? localIdx : (i < State.roots.length ? i : -1);
    if (spliceIdx !== -1) {
      State.roots.splice(spliceIdx, 1);
    }
  }

  await rescanWorkspaces();

  if (State.current && (State.current.rootIdx === i || !State.byPath.has(State.current.path))) {
    ViewRouter.closeCurrentFile();
  }
  SearchEngine.clearCache();
  if (State.search.q) {
    SearchEngine.run();
  }
  renderTree(D.tree);
  updateStat();
  await saveWorkspace();
}

export async function unlockAndReloadWorkspace(rootIdx) {
  const rootNode = State.flat.find(n => n.kind === 'root' && n.rootIdx === rootIdx);
  if (rootNode && rootNode.isRemote) return true;

  const ok = await requestRootPermission(rootIdx);
  if (!ok) {
    alert('ไม่ได้รับการอนุญาตเข้าถึงโฟลเดอร์ กรุณากดยินยอมในหน้าต่างแจ้งเตือนของเบราว์เซอร์');
    return false;
  }
  showLoading('กำลังสแกนไฟล์...');
  try {
    await rescanWorkspaces();
    expandOnlyFinal();
    renderTree(D.tree);
    updateStat();
    await saveWorkspace();
  } finally {
    hideLoading();
  }

  const lastPath = await Store.get('lastFile');
  if (lastPath && !State.current) {
    const n = State.byPath.get(lastPath);
    if (n && n.kind === 'file') {
      openFile(n, { silent: true });
    }
  } else if (!State.current) {
    const first = State.flat.find(n => n.kind === 'file' && isDoc(n.name));
    if (first) openFile(first, { silent: true });
  }
  return true;
}

export async function refreshWorkspaces(targetRootIdx = null) {
  if (!State.remoteCatalog && !State.roots.length) return;

  if (D.btnRefresh) D.btnRefresh.classList.add('spinning');
  showLoading('กำลังรีเฟรชรายการไฟล์...');

  try {
    if (State.remoteCatalog) {
      try {
        let resp = await fetch('docs/catalog.json?t=' + Date.now());
        if (!resp.ok) resp = await fetch('catalog.json?t=' + Date.now());
        if (resp.ok) {
          const freshData = await resp.json();
          if (freshData && Array.isArray(freshData.files)) {
            State.remoteCatalog = freshData;
          }
        }
      } catch (e) {
        console.warn('[refresh] Remote catalog reload failed:', e.message);
      }
    }

    if (targetRootIdx !== null) {
      const r = State.roots.find(x => x && x.rootIdx === targetRootIdx) || State.roots[targetRootIdx];
      if (r && !r.isRemote && r.isLocked) await requestRootPermission(r.rootIdx !== undefined ? r.rootIdx : targetRootIdx);
    } else {
      for (let i = 0; i < State.roots.length; i++) {
        const r = State.roots[i];
        if (r && !r.isRemote && r.isLocked) await requestRootPermission(r.rootIdx !== undefined ? r.rootIdx : i);
      }
    }

    await rescanWorkspaces();
    SearchEngine.clearCache();

    for (const p of State.expanded) {
      if (!State.byPath.has(p)) State.expanded.delete(p);
    }
    for (const p of State.collapsed) {
      if (!State.byPath.has(p)) State.collapsed.delete(p);
    }

    if (State.current) {
      const updatedNode = State.byPath.get(State.current.path);
      if (updatedNode && updatedNode.kind === 'file') {
        State.current = updatedNode;
        const scrollPos = D.mdScrollPane ? D.mdScrollPane.scrollTop : 0;
        await openFile(updatedNode, { silent: true });
        if (D.mdScrollPane) D.mdScrollPane.scrollTop = scrollPos;
      } else {
        ViewRouter.closeCurrentFile();
      }
    }

    renderTree(D.tree);
    updateStat(State.current);

    if (State.search.q) {
      SearchEngine.run();
    }

    await saveWorkspace();
    State.emit('workspace:refreshed');
  } catch (err) {
    console.error('[app] refreshWorkspaces failed:', err);
  } finally {
    hideLoading();
    if (D.btnRefresh) {
      setTimeout(() => D.btnRefresh.classList.remove('spinning'), 300);
    }
  }
}

function buildVirtualDirectoryHandle(fileList) {
  const files = Array.from(fileList || []);
  if (!files.length) return null;

  const firstRel = (files[0].webkitRelativePath || files[0].name).replace(/\\/g, '/');
  const rootName = firstRel.split('/')[0] || 'โฟลเดอร์ที่เลือก';

  const makeDir = (name) => ({
    kind: 'directory',
    name,
    _children: new Map(),
    async queryPermission() { return 'granted'; },
    async requestPermission() { return 'granted'; },
    async *values() {
      for (const child of this._children.values()) {
        yield child;
      }
    }
  });

  const rootDir = makeDir(rootName);
  for (const file of files) {
    const rel = (file.webkitRelativePath || `${rootName}/${file.name}`).replace(/\\/g, '/');
    const parts = rel.split('/').filter(Boolean);
    if (!parts.length) continue;
    const relParts = parts[0] === rootName ? parts.slice(1) : parts;
    const fileName = relParts.pop();
    if (!fileName) continue;

    let cur = rootDir;
    for (const seg of relParts) {
      if (!cur._children.has(seg)) {
        cur._children.set(seg, makeDir(seg));
      }
      cur = cur._children.get(seg);
    }
    cur._children.set(fileName, {
      kind: 'file',
      name: fileName,
      async getFile() { return file; }
    });
  }
  return { name: rootName, handle: rootDir };
}

function pickFolderFallback() {
  return new Promise(resolve => {
    const input = document.createElement('input');
    input.type = 'file';
    input.webkitdirectory = true;
    input.multiple = true;
    input.style.display = 'none';
    document.body.appendChild(input);

    let done = false;
    const finish = (val) => {
      if (done) return;
      done = true;
      input.remove();
      resolve(val);
    };

    input.addEventListener('change', () => {
      finish(input.files && input.files.length ? buildVirtualDirectoryHandle(input.files) : null);
    });
    input.addEventListener('cancel', () => finish(null));
    input.click();
  });
}

async function addFolder() {
  try {
    let addedRoot = null;
    if (State.hasFSA) {
      const h = await window.showDirectoryPicker({ mode: 'read' });
      for (const r of State.roots) {
        try { if (r.handle && typeof r.handle.isSameEntry === 'function' && await r.handle.isSameEntry(h)) return; } catch (e) { console.warn('[app] isSameEntry check failed:', e.message); }
      }
      addedRoot = { handle: h, name: h.name, addedAt: Date.now(), isLocked: false, permission: 'granted', isMemoryOnly: false };
    } else {
      const picked = await pickFolderFallback();
      if (!picked) return;
      addedRoot = { handle: picked.handle, name: picked.name, addedAt: Date.now(), isLocked: false, permission: 'granted', isMemoryOnly: true };
    }

    State.roots.push(addedRoot);
    showLoading('กำลังสแกนไฟล์...');
    try {
      await rescanWorkspaces();
      SearchEngine.clearCache();
      expandOnlyFinal();
      renderTree(D.tree);
      updateStat();
    } finally {
      hideLoading();
    }

    const first = State.flat.find(n => n.kind === 'file' && isDoc(n.name));
    if (first && !State.current) openFile(first, { silent: true });
    await saveWorkspace();
  } catch (err) {
    hideLoading();
    if (err && err.name !== 'AbortError') console.warn(err);
  }
}

export function applySortToAllNodes(sortBy, sortOrder) {
  for (const n of State.flat) {
    if ((n.kind === 'directory' || n.kind === 'root') && n.kids) {
      n.kids.sort((a, b) => cmpNodes(a, b, sortBy, sortOrder));
    }
  }
}

export function updateSortButtonsUI() {
  const by = (State.sort && State.sort.by) || 'name';
  const order = (State.sort && State.sort.order) || 'asc';

  if (D.btnSortName) {
    const isName = (by === 'name');
    D.btnSortName.classList.toggle('active', isName);
    D.btnSortName.title = isName
      ? (order === 'asc' ? 'เรียงตามชื่อ: ก-ฮ (คลิกเพื่อเรียง ฮ-ก)' : 'เรียงตามชื่อ: ฮ-ก (คลิกเพื่อเรียง ก-ฮ)')
      : 'เรียงตามชื่อ (A-Z / Z-A)';
  }

  if (D.btnSortDate) {
    const isDate = (by === 'date');
    D.btnSortDate.classList.toggle('active', isDate);
    D.btnSortDate.title = isDate
      ? (order === 'desc' ? 'เรียงตามวันที่: ใหม่-เก่า (คลิกเพื่อเรียง เก่า-ใหม่)' : 'เรียงตามวันที่: เก่า-ใหม่ (คลิกเพื่อเรียง ใหม่-เก่า)')
      : 'เรียงตามวันที่ (ใหม่-เก่า / เก่า-ใหม่)';
  }
}

export async function setSort(by, order) {
  if (!State.sort) State.sort = { by: 'name', order: 'asc' };
  State.sort.by = by;
  State.sort.order = order;

  if (by === 'date') {
    await ensureFileMtimes(State.flat);
  }

  // Recalculate and cache dates for all nodes in State.flat bottom-up
  for (let i = State.flat.length - 1; i >= 0; i--) {
    State.flat[i]._cachedDate = undefined;
    getNodeDate(State.flat[i]);
  }

  applySortToAllNodes(by, order);
  updateSortButtonsUI();
  renderTree(D.tree);
  await Store.set('sort', { by, order });
  State.emit('sort:change', { by, order });
}

if (D.btnSortName) {
  D.btnSortName.addEventListener('click', async () => {
    if (State.sort && State.sort.by === 'name') {
      const nextOrder = State.sort.order === 'asc' ? 'desc' : 'asc';
      await setSort('name', nextOrder);
    } else {
      await setSort('name', 'asc');
    }
  });
}

if (D.btnSortDate) {
  D.btnSortDate.addEventListener('click', async () => {
    if (State.sort && State.sort.by === 'date') {
      const nextOrder = State.sort.order === 'desc' ? 'asc' : 'desc';
      await setSort('date', nextOrder);
    } else {
      await setSort('date', 'desc');
    }
  });
}

if (D.btnAdd) D.btnAdd.addEventListener('click', addFolder);
if (D.btnAdd2) D.btnAdd2.addEventListener('click', addFolder);
if (D.btnRefresh) D.btnRefresh.addEventListener('click', () => refreshWorkspaces());

if (D.btnFinal) {
  D.btnFinal.addEventListener('click', () => {
    expandOnlyFinal(saveWorkspace);
    renderTree(D.tree);
  });
}

if (D.btnCollapseAll) {
  D.btnCollapseAll.addEventListener('click', () => {
    collapseAllTruly(saveWorkspace);
    renderTree(D.tree);
  });
}

function toggleFilterDropdown(force) {
  if (!D.typeFilterDropdown) return;
  const isHidden = D.typeFilterDropdown.hidden;
  const show = (typeof force === 'boolean') ? force : isHidden;
  D.typeFilterDropdown.hidden = !show;
  if (D.btnFilterToggle) {
    D.btnFilterToggle.classList.toggle('open', show);
  }
}

if (D.btnFilterToggle) {
  D.btnFilterToggle.addEventListener('click', e => {
    e.stopPropagation();
    toggleFilterDropdown();
  });
}

if (D.typeFilterDropdown) {
  D.typeFilterDropdown.addEventListener('click', e => {
    e.stopPropagation();
  });
}

document.addEventListener('click', e => {
  if (D.typeFilterDropdown && !D.typeFilterDropdown.hidden) {
    if (!e.target.closest('#type-filter-dropdown') && !e.target.closest('#btn-filter-toggle')) {
      toggleFilterDropdown(false);
    }
  }
});

document.addEventListener('keydown', e => {
  if (document.documentElement.classList.contains('auth-locked') || document.body.classList.contains('auth-locked')) return;
  if (e.key === 'Escape') {
    if (D.typeFilterDropdown && !D.typeFilterDropdown.hidden) {
      toggleFilterDropdown(false);
    }
  }
});

if (D.btnFilterAll) {
  D.btnFilterAll.addEventListener('click', () => {
    State.filters.types = new Set(ALL_FILTER_TYPES);
    updateFilterChipsUI();
    applyFilterChange();
  });
}

if (D.btnFilterNone) {
  D.btnFilterNone.addEventListener('click', () => {
    State.filters.types.clear();
    updateFilterChipsUI();
    applyFilterChange();
  });
}

if (D.btnFilterReset) {
  D.btnFilterReset.addEventListener('click', () => {
    State.filters.types = new Set(ALL_FILTER_TYPES);
    updateFilterChipsUI();
    applyFilterChange();
  });
}

document.querySelectorAll('input[name="type-filter"]').forEach(cb => {
  cb.addEventListener('change', e => {
    const val = e.target.value;
    if (e.target.checked) {
      State.filters.types.add(val);
    } else {
      State.filters.types.delete(val);
    }
    const chip = e.target.closest('.filter-chip');
    if (chip) chip.classList.toggle('unchecked', !e.target.checked);
    applyFilterChange();
  });
});

if (D.tree) {
  D.tree.addEventListener('click', async e => {
    const refreshBtn = e.target.closest('.btn-root-refresh');
    if (refreshBtn) {
      e.stopPropagation();
      const rootIdx = +refreshBtn.dataset.rootIdx;
      refreshBtn.classList.add('spinning');
      await refreshWorkspaces(rootIdx);
      refreshBtn.classList.remove('spinning');
      return;
    }

    const delBtn = e.target.closest('.btn-root-del');
    if (delBtn) {
      e.stopPropagation();
      const rootIdx = +delBtn.dataset.rootIdx;
      await removeWorkspaceRoot(rootIdx);
      return;
    }

    const row = e.target.closest('.node-row');
    if (!row) return;
    const node = State.byPath.get(row.parentElement.dataset.path);
    if (!node) return;

    if (node.kind === 'root') {
      if (node.isLocked && node.rootIdx !== undefined) {
        await unlockAndReloadWorkspace(node.rootIdx);
        return;
      }
      if (node.kids && node.kids.length) {
        if (State.expanded.has(node.path)) {
          State.expanded.delete(node.path);
          State.collapsed.add(node.path);
        } else {
          State.expanded.add(node.path);
          State.collapsed.delete(node.path);
        }
        renderTree(D.tree);
        await saveWorkspace();
      }
      return;
    }

    if (node.kind === 'directory') {
      if (node.kids && node.kids.length) {
        if (State.expanded.has(node.path)) {
          State.expanded.delete(node.path);
          State.collapsed.add(node.path);
        } else {
          State.expanded.add(node.path);
          State.collapsed.delete(node.path);
        }
        renderTree(D.tree);
        await saveWorkspace();
      }
      return;
    }
    openFile(node);
    if (typeof window !== 'undefined' && window.innerWidth <= 768) {
      closeAllMobileDrawers();
    }
  });
}

export function updateMobileBottomBarActiveStates() {
  if (!D.mobileBottomBar) return;
  const isSbOpen = !document.body.classList.contains('sb-closed');
  const isTocOpen = document.body.classList.contains('toc-mobile-open');
  const isBmOpen = document.body.classList.contains('bm-open');
  const isThemeOpen = D.themeToolsWrap && D.themeToolsWrap.classList.contains('open');

  if (D.mbbFiles) D.mbbFiles.classList.toggle('active', isSbOpen);
  if (D.mbbToc) D.mbbToc.classList.toggle('active', isTocOpen);
  if (D.mbbBm) D.mbbBm.classList.toggle('active', isBmOpen);
  if (D.mbbTheme) D.mbbTheme.classList.toggle('active', isThemeOpen);
}

export function closeAllMobileDrawers() {
  document.body.classList.add('sb-closed');
  document.body.classList.remove('toc-mobile-open');
  document.body.classList.remove('bm-open');
  if (D.themeToolsWrap) D.themeToolsWrap.classList.remove('open');
  if (D.btnThemeToggle) D.btnThemeToggle.classList.remove('active');
  if (D.docInfoPopover) D.docInfoPopover.hidden = true;
  MenubarController.updateSbToggleUI();
  updateMobileBottomBarActiveStates();
}

export function toggleMobileToc(force) {
  const isCurrentlyOpen = document.body.classList.contains('toc-mobile-open');
  const show = (typeof force === 'boolean') ? force : !isCurrentlyOpen;
  document.body.classList.toggle('toc-mobile-open', show);
  if (show) {
    document.body.classList.add('sb-closed');
    document.body.classList.remove('bm-open');
    if (D.themeToolsWrap) D.themeToolsWrap.classList.remove('open');
    if (D.btnThemeToggle) D.btnThemeToggle.classList.remove('active');
    if (D.docInfoPopover) D.docInfoPopover.hidden = true;
  }
  MenubarController.updateSbToggleUI();
  updateMobileBottomBarActiveStates();
}

if (D.btnSbClose) {
  D.btnSbClose.addEventListener('click', () => {
    document.body.classList.add('sb-closed');
    MenubarController.updateSbToggleUI();
    updateMobileBottomBarActiveStates();
    saveUi();
  });
}

if (D.btnMobileToc) {
  D.btnMobileToc.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleMobileToc();
  });
}

if (D.btnTocMobileClose) {
  D.btnTocMobileClose.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleMobileToc(false);
  });
}

if (D.mobileBackdrop) {
  D.mobileBackdrop.addEventListener('click', () => {
    closeAllMobileDrawers();
    saveUi();
  });
}

if (D.mbbFiles) {
  D.mbbFiles.addEventListener('click', () => {
    const isClosed = document.body.classList.contains('sb-closed');
    if (isClosed) {
      closeAllMobileDrawers();
      document.body.classList.remove('sb-closed');
    } else {
      document.body.classList.add('sb-closed');
    }
    MenubarController.updateSbToggleUI();
    updateMobileBottomBarActiveStates();
    saveUi();
  });
}

if (D.mbbToc) {
  D.mbbToc.addEventListener('click', () => {
    toggleMobileToc();
  });
}

if (D.mbbTheme) {
  D.mbbTheme.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = D.themeToolsWrap && D.themeToolsWrap.classList.contains('open');
    if (isOpen) {
      D.themeToolsWrap.classList.remove('open');
      if (D.btnThemeToggle) D.btnThemeToggle.classList.remove('active');
    } else {
      closeAllMobileDrawers();
      if (D.themeToolsWrap) D.themeToolsWrap.classList.add('open');
      if (D.btnThemeToggle) D.btnThemeToggle.classList.add('active');
    }
    updateMobileBottomBarActiveStates();
  });
}

if (D.mbbBm) {
  D.mbbBm.addEventListener('click', () => {
    const isOpen = document.body.classList.contains('bm-open');
    if (isOpen) {
      toggleBookmarkPanel(false);
    } else {
      closeAllMobileDrawers();
      toggleBookmarkPanel(true);
    }
    updateMobileBottomBarActiveStates();
  });
}

if (D.mbbPet) {
  D.mbbPet.addEventListener('click', () => {
    closeAllMobileDrawers();
    if (PetManager && PetManager.openManagementModal) {
      PetManager.openManagementModal();
    }
  });
}

if (D.mbbTop) {
  D.mbbTop.addEventListener('click', () => {
    if (D.mdScrollPane) {
      D.mdScrollPane.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });
}

if (D.mdScrollPane) {
  let lastScrollTop = 0;
  D.mdScrollPane.addEventListener('scroll', () => {
    if (typeof window === 'undefined' || window.innerWidth > 768 || !D.mobileBottomBar) return;
    const st = D.mdScrollPane.scrollTop;
    if (st > lastScrollTop && st > 60) {
      D.mobileBottomBar.classList.add('hide-bar');
    } else {
      D.mobileBottomBar.classList.remove('hide-bar');
    }
    lastScrollTop = st;
  }, { passive: true });
}

if (D.tocHeader) {
  D.tocHeader.addEventListener('click', () => toggleTocMini(true));
}
if (D.btnTocCollapse) {
  D.btnTocCollapse.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleTocMini(true);
  });
}
if (D.btnTocExpand) {
  D.btnTocExpand.addEventListener('click', () => toggleTocMini(false));
}
if (D.tocRailLogo && D.sbToggle) {
  D.tocRailLogo.addEventListener('click', () => {
    D.sbToggle.click();
  });
}

export function factoryResetUI() {
  State.ui.theme = 'light';
  State.ui.fscale = 1;
  State.ui.tx = '';
  State.ui.sbWidth = 320;
  State.ui.sbClosed = false;
  State.ui.tocMini = false;
  State.ui.padLeft = 60;
  State.ui.padRight = 60;

  document.body.classList.remove('sb-closed');
  if (D.txColor) D.txColor.value = '#1f2328';
  applyTheme(D.txColor);
  RulerModule.setMargins(60, 60, false);
  toggleTocMini(false);
  MenubarController.updateSbToggleUI();
  RulerModule.drawScale();
  saveUi();
}

document.addEventListener('keydown', e => {
  if (document.documentElement.classList.contains('auth-locked') || document.body.classList.contains('auth-locked')) return;
  // Alt + T or Ctrl + Shift + T: Toggle TOC Mini-Rail
  if ((e.altKey && e.key.toLowerCase() === 't') || ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 't')) {
    e.preventDefault();
    toggleTocMini();
  }
  // Ctrl + Alt + R: Emergency Factory Reset
  if ((e.ctrlKey || e.metaKey) && e.altKey && e.key.toLowerCase() === 'r') {
    e.preventDefault();
    factoryResetUI();
    alert('รีเซ็ตการแสดงผลและระยะขอบทั้งหมดสู่ค่าเริ่มต้น (Factory Reset) เรียบร้อยแล้ว');
  } else if (e.altKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 'r') {
    // Alt + R: Refresh Workspaces
    e.preventDefault();
    refreshWorkspaces();
  }
});

if (D.mdContent) {
  D.mdContent.addEventListener('click', async e => {
    const a = e.target.closest('a.internal');
    if (!a) return;
    e.preventDefault();
    const href = a.getAttribute('href');
    if (!State.current) return;
    const target = findFileByPath(resolvePath(State.current.path, href));
    if (target && target.kind === 'file' && isDoc(target.name)) {
      openFile(target);
      return;
    }
    if (target && target.kind === 'file') {
      try {
        const file = await target.handle.getFile();
        const url = URL.createObjectURL(file);
        window.open(url, '_blank');
        setTimeout(() => URL.revokeObjectURL(url), 60000);
      } catch (err) { console.warn('[app] Failed to open file in new tab:', err.message); }
      return;
    }
    alert('หาไฟล์ปลายทางไม่พบ: ' + href);
  });
}

export async function initApp() {
  // Cloudflare Security Gate Integration
  AuthGate.init();

  await Store.open();
  await BookmarkStore.open();

  // Initialize ViewRouter
  ViewRouter.init(D, {
    renderTree: () => renderTree(D.tree),
    updateStat
  });

  // Bookmark & Comment System
  BookmarkPanel.init();
  initHighlights();

  // Initialize Subsystem Controllers
  MenubarController.init(D, {
    saveUi,
    drawScale: () => RulerModule.drawScale()
  });

  DocInfoController.init(D);
  ReadingProgress.init(D.readingProgressBar, D.mdScrollPane);

  PDFViewer.init(D.pdfFrame);
  ImageViewer.init(D.imgPreviewFrame, D.imgMetaBadge, D.imgView);
  SearchEngine.init(D.searchInput, D.searchContent, D.searchInfo, D.mdContent, () => renderTree(D.tree));

  setupSidebarResizer(D.sbResizer, D.sidebar, () => {
    saveUi();
    RulerModule.drawScale();
  });

  RulerModule.init(
    D.mdRulerBar,
    D.rulerTrack,
    D.rulerScale,
    D.rulerHandleLeft,
    D.rulerHandleRight,
    D.marginGuideLeft,
    D.marginGuideRight,
    D.mdReaderContainer,
    D.mdScrollPane,
    saveUi
  );
  window.RulerModule = RulerModule;

  const ui = await Store.get('ui');
  if (ui) {
    if (ui.sbClosed) document.body.classList.add('sb-closed');
    if (ui.sbWidth && ui.sbWidth >= 200) State.ui.sbWidth = ui.sbWidth;
    if (ui.theme && THEMES.includes(ui.theme)) State.ui.theme = ui.theme;
    if (ui.fscale) State.ui.fscale = ui.fscale;
    if (typeof ui.tx === 'string') State.ui.tx = ui.tx;
    if (typeof ui.padLeft === 'number' && !isNaN(ui.padLeft) && ui.padLeft >= 16 && ui.padLeft <= 400) {
      State.ui.padLeft = ui.padLeft;
    } else {
      State.ui.padLeft = 60;
    }
    if (typeof ui.padRight === 'number' && !isNaN(ui.padRight) && ui.padRight >= 16 && ui.padRight <= 400) {
      State.ui.padRight = ui.padRight;
    } else {
      State.ui.padRight = 60;
    }
    if (typeof ui.tocMini === 'boolean') State.ui.tocMini = ui.tocMini;
    if (typeof ui.bmOpen === 'boolean' && ui.bmOpen) toggleBookmarkPanel(true);
  } else {
    // If first visit on mobile, default sidebar to closed so document is immediately visible
    if (typeof window !== 'undefined' && window.innerWidth <= 768) {
      document.body.classList.add('sb-closed');
      State.ui.sbClosed = true;
    }
  }
  applyTheme(D.txColor);
  RulerModule.setMargins(State.ui.padLeft, State.ui.padRight, false);
  toggleTocMini(!!State.ui.tocMini);
  MenubarController.updateSbToggleUI();
  updateMobileBottomBarActiveStates();

  // Desktop Pets Integration
  PetManager.init();

  const savedFilters = await Store.get('filters');
  if (savedFilters && Array.isArray(savedFilters.types)) {
    State.filters.types = new Set(savedFilters.types);
  } else {
    State.filters.types = new Set(ALL_FILTER_TYPES);
  }
  updateFilterChipsUI();

  const savedSort = await Store.get('sort');
  if (savedSort && (savedSort.by === 'name' || savedSort.by === 'date')) {
    State.sort.by = savedSort.by;
    State.sort.order = (savedSort.order === 'desc') ? 'desc' : 'asc';
  }
  updateSortButtonsUI();

  // 1. Try loading remote catalog first (for Cloudflare Pages / Web mode)
  try {
    let catalogResp = await fetch('docs/catalog.json');
    if (!catalogResp.ok) catalogResp = await fetch('catalog.json');
    if (catalogResp.ok) {
      const catalogData = await catalogResp.json();
      if (catalogData && Array.isArray(catalogData.files)) {
        State.remoteCatalog = catalogData;
      }
    }
  } catch (err) {
    console.log('[app] Remote catalog not available, running in local mode');
  }

  // 2. Next, check saved local workspaces in IndexedDB
  const rec = await Store.get('workspace');
  if (rec && rec.roots && rec.roots.length) {
    for (const r of rec.roots) {
      if (r && r.handle) {
        State.roots.push({
          handle: r.handle,
          name: r.name,
          addedAt: r.addedAt || Date.now(),
          isLocked: true,
          permission: 'prompt'
        });
      }
    }
  }

  // 3. Rescan workspaces if we have remote catalog OR local roots
  if (State.remoteCatalog || State.roots.length > 0) {
    const applyExpandedState = (mergeOnly = false) => {
      if (rec && rec.expanded && rec.expanded.length) {
        if (!mergeOnly) {
          State.expanded = new Set(rec.expanded.filter(p => State.byPath.has(p)));
          State.collapsed = new Set((rec.collapsed || []).filter(p => State.byPath.has(p)));
        } else {
          for (const p of rec.expanded) {
            if (State.byPath.has(p) && !State.collapsed.has(p)) State.expanded.add(p);
          }
        }
      } else {
        const finalExp = getFinalExpandedPaths();
        if (!mergeOnly) {
          State.expanded = finalExp;
        } else {
          for (const p of finalExp) {
            if (!State.collapsed.has(p)) State.expanded.add(p);
          }
        }
      }
    };

    const tryOpenInitialDoc = async (allowMasterFallback = true) => {
      if (State.current) return true;
      const lastPath = await Store.get('lastFile');
      if (lastPath) {
        const n = State.byPath.get(lastPath);
        if (n && n.kind === 'file') {
          openFile(n, { silent: true });
          return true;
        }
      }
      if (!allowMasterFallback) return false;

      const masterDoc = State.flat.find(n => n.kind === 'file' && n.name.includes('00_MASTER_RESEARCH_DIRECTORY'));
      if (masterDoc) {
        openFile(masterDoc, { silent: true });
        return true;
      }
      const first = State.flat.find(n => n.kind === 'file' && isDoc(n.name));
      if (first) {
        openFile(first, { silent: true });
        return true;
      }
      return false;
    };

    showLoading('กำลังจัดเตรียมเอกสาร...');
    try {
      // If both remote catalog and local roots exist, render remote catalog immediately
      // so slow/locked/broken local folder handles never block initial UI startup.
      if (State.remoteCatalog && State.roots.length > 0) {
        await rescanWorkspaces({ includeLocalWalk: false });
        updateStat();
        applyExpandedState(false);
        hideLoading();
        renderTree(D.tree);
        await tryOpenInitialDoc(false);

        const prevCount = State.flat.length;
        await rescanWorkspaces({ includeLocalWalk: true });
        if (State.flat.length !== prevCount || State.roots.some(r => !r.isLocked)) {
          updateStat();
          applyExpandedState(true);
          renderTree(D.tree);
        }
        const opened = await tryOpenInitialDoc(true);
        if (opened) return;
      } else {
        await rescanWorkspaces({ includeLocalWalk: true });
        updateStat();
        applyExpandedState(false);
        hideLoading();
        renderTree(D.tree);
        const opened = await tryOpenInitialDoc(true);
        if (opened) return;
      }
    } catch (err) {
      console.error('[app] Workspace initialization failed:', err);
      renderTree(D.tree);
      updateStat();
    } finally {
      hideLoading();
    }
  }

  if (!State.current) {
    switchView('empty');
  }
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  initApp();
}
