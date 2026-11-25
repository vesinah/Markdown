import { State } from '../core/state.js';
import { isFileAllowedByFilter } from './tree-node.js';

export function getFilterVisiblePaths(activeTypes) {
  const visible = new Set();
  const types = activeTypes || (State.filters && State.filters.types);
  if (!types || types.size === 0) return visible;

  let hasMatchingFile = false;
  for (const n of State.flat) {
    if (n.kind === 'file' && isFileAllowedByFilter(n.name, types)) {
      hasMatchingFile = true;
      visible.add(n.path);
      let p = n.parent;
      while (p) {
        visible.add(p.path);
        p = p.parent;
      }
    }
  }

  if (State.flat) {
    for (const r of State.flat) {
      if (r.kind === 'root' && (hasMatchingFile || r.isLocked)) {
        visible.add(r.path);
      }
    }
  }

  return visible;
}

export function getFinalExpandedPaths() {
  const expanded = new Set();
  if (State.flat) {
    for (const r of State.flat) {
      if (r.kind === 'root') expanded.add(r.path);
    }
  }
  if (State.roots) {
    for (const r of State.roots) {
      if (r && r.name) expanded.add(r.name);
    }
  }

  const finalNodes = State.flat.filter(n => (n.kind === 'directory' || n.kind === 'root') && n.name.toLowerCase() === 'final');
  
  if (finalNodes.length > 0) {
    for (const fn of finalNodes) {
      expanded.add(fn.path);
      let p = fn.parent;
      while (p) {
        expanded.add(p.path);
        p = p.parent;
      }
    }
  }
  return expanded;
}

export function expandOnlyFinal(saveWsCallback) {
  State.expanded = getFinalExpandedPaths();
  State.collapsed.clear();
  if (saveWsCallback) saveWsCallback();
}

export function collapseAllTruly(saveWsCallback) {
  State.expanded.clear();
  if (State.flat) {
    for (const r of State.flat) {
      if (r.kind === 'root') State.expanded.add(r.path);
    }
  }
  if (State.roots) {
    for (const r of State.roots) {
      if (r && r.name) State.expanded.add(r.name);
    }
  }
  State.collapsed.clear();
  if (saveWsCallback) saveWsCallback();
}

export function isNodeVisible(n) {
  if (n.kind === 'root') return true;
  let p = n.parent;
  while (p) {
    if (!State.expanded.has(p.path)) return false;
    p = p.parent;
  }
  return true;
}
