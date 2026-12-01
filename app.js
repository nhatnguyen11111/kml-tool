/*
 * Bản web của Keo_Tha_KML_Vao_Day.bat.
 * Phần xử lý KML dưới đây giữ nguyên thứ tự ưu tiên thuộc tính và các quy tắc
 * chuyển đổi của chương trình Python gốc; chỉ thay giao diện Tkinter bằng DOM.
 */

const KML_NS = 'http://www.opengis.net/kml/2.2';
const DELETE_GEOM_VALUE = '__DELETE__';

const STANDARD_MAPPINGS = {
  ONT: '#ffd0ff', ODT: '#ffa0ff', LUA: '#fffc82', CHN: '#fffc78',
  HNK: '#fff0b4', CLN: '#80ff80', DTL: '#aaffff', DLT: '#aaffff',
  DGT: '#ffaa32', NTS: '#80ffcc', RSX: '#60c060', RPH: '#40a040',
  RDD: '#208020', TSC: '#ff8040', SKC: '#ffa0a0', CSD: '#c0c0c0',
  DVH: '#8080ff', DYT: '#ff6060', DGD: '#6080ff', CQP: '#800000',
  CAN: '#000080', TON: '#ff40a0', NTD: '#d0a060', SMN: '#4040ff',
  MNC: '#60a0ff', PNK: '#ffc060', NKH: '#c0a080', BCS: '#fffffe'
};

const LAND_DESCRIPTIONS = {
  ONT: 'Đất ở tại nông thôn',
  ODT: 'Đất ở tại đô thị',
  LUA: 'Đất trồng lúa',
  CHN: 'Đất trồng cây hàng năm khác',
  HNK: 'Đất trồng cây hàng năm khác',
  CLN: 'Đất trồng cây lâu năm',
  DTL: 'Đất thủy lợi',
  DLT: 'Đất thủy lợi',
  DGT: 'Đất giao thông',
  NTS: 'Đất nuôi trồng thủy sản',
  RSX: 'Đất rừng sản xuất',
  RPH: 'Đất rừng phòng hộ',
  RDD: 'Đất rừng đặc dụng',
  TSC: 'Đất trụ sở cơ quan',
  SKC: 'Đất cơ sở sản xuất phi nông nghiệp',
  CSD: 'Đất có mục đích công cộng',
  DVH: 'Đất cơ sở văn hóa',
  DYT: 'Đất cơ sở y tế',
  DGD: 'Đất cơ sở giáo dục - đào tạo',
  CQP: 'Đất quốc phòng',
  CAN: 'Đất an ninh',
  TON: 'Đất tín ngưỡng, tôn giáo',
  NTD: 'Đất nghĩa trang, nhà tang lễ',
  SMN: 'Đất sông, ngòi, kênh, rạch, suối',
  MNC: 'Đất có mặt nước chuyên dùng',
  PNK: 'Đất phi nông nghiệp khác',
  NKH: 'Đất nông nghiệp khác',
  BCS: 'Đất bằng chưa sử dụng'
};

const ICONS = {
  database: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path></svg>',
  polygon: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 19 7 16 16 8 16 5 7 12 2"></polygon></svg>',
  line: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 17 9 11 13 15 21 7"></polyline><circle cx="3" cy="17" r="1.5"></circle><circle cx="21" cy="7" r="1.5"></circle></svg>',
  point: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>',
  layers: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>',
  trash: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>',
  check: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>',
  undo: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><polyline points="3 3 3 8 8 8"></polyline></svg>',
  filter: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon></svg>',
  compass: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><line x1="12" y1="2" x2="12" y2="6"></line><line x1="12" y1="18" x2="12" y2="22"></line><line x1="2" y1="12" x2="6" y2="12"></line><line x1="18" y1="12" x2="22" y2="12"></line></svg>',
  duplicate: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="13" height="13" rx="2"></rect><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path></svg>'
};

const state = {
  file: null,
  fileName: '',
  sourceText: '',
  document: null,
  placemarks: [],
  groups: [],
  groupControls: [],
  selectedDetail: new Set(),
  search: '',
  xyzTouched: false,
  dupItems: [],
  dupByTarget: new Map(),
  dupByHost: new Map(),
  dupInternalStats: { objectsWithIssues: 0, dupVertices: 0, foldBacks: 0 },
  detailOnlyDuplicates: false
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

const els = {
  fileInput: $('#file-input'),
  fileName: $('#file-name'),
  dropZone: $('#drop-zone'),
  workspace: $('#workspace'),
  stats: $('#stats'),
  status: $('#status'),
  groupBody: $('#group-body'),
  detailBody: $('#detail-body'),
  detailLimit: $('#detail-limit'),
  detailSearch: $('#detail-search'),
  quickDeleteLandType: $('#quick-delete-land-type'),
  batchLandType: $('#batch-land-type'),
  landOptions: $('#land-type-options'),
  contextMenu: $('#context-menu'),
  busy: $('#busy'),
  busyText: $('#busy-text'),
  filterDialog: $('#filter-dialog'),
  filterMatched: $('#filter-matched'),
  filterGeometry: $('#filter-geometry'),
  filterLandType: $('#filter-land-type'),
  filterColor: $('#filter-color'),
  filterName: $('#filter-name'),
  filterPointsOp: $('#filter-points-op'),
  filterPointsValue: $('#filter-points-value'),
  filterLandOptions: $('#filter-land-options'),
  filterColorOptions: $('#filter-color-options'),
  xyzTabBadge: $('#xyz-tab-badge'),
  xyzCurrentFile: $('#xyz-current-file'),
  xyzObjectCount: $('#xyz-object-count'),
  xyzVertexCount: $('#xyz-vertex-count'),
  xyzEnabled: $('#xyz-enabled'),
  xyzDx: $('#xyz-dx'),
  xyzDy: $('#xyz-dy'),
  xyzDz: $('#xyz-dz'),
  xyzDxDesc: $('#xyz-dx-desc'),
  xyzDyDesc: $('#xyz-dy-desc'),
  xyzDzDesc: $('#xyz-dz-desc'),
  xyzSumX: $('#xyz-sum-x'),
  xyzSumY: $('#xyz-sum-y'),
  xyzSumZ: $('#xyz-sum-z'),
  xyzPreviewBody: $('#xyz-preview-body'),
  xyzPreviewNote: $('#xyz-preview-note'),
  xyzExportLabel: $('#xyz-export-label'),
  dupToolbarBadge: $('#dup-toolbar-badge'),
  detailFilterDup: $('#detail-filter-dup'),
  detailDupCount: $('#detail-dup-count'),
  duplicateDialog: $('#duplicate-dialog'),
  dupMode: $('#dup-mode'),
  dupActionType: $('#dup-action-type'),
  dupScope: $('#dup-scope'),
  dupTolerance: $('#dup-tolerance'),
  dupPriority: $('#dup-priority'),
  dupSameLand: $('#dup-same-land'),
  dupIgnoreZ: $('#dup-ignore-z'),
  dupCleanInternal: $('#dup-clean-internal'),
  dupSummaryStats: $('#dup-summary-stats'),
  dupCheckAll: $('#dup-check-all'),
  dupTableBody: $('#dup-table-body'),
  dupInternalNote: $('#dup-internal-note'),
  dupApplyMarkLabel: $('#dup-apply-mark-label'),
  lineToPolyMode: $('#line-to-poly-mode')
};

function keyFor(type, color, landType) {
  return `${type}\u0000${String(color || '').toLowerCase()}\u0000${String(landType || '').toUpperCase()}`;
}

function localChildren(parent, localName) {
  return Array.from(parent?.children || []).filter(child =>
    (child.localName || child.tagName) === localName
  );
}

function directChild(parent, localName) {
  return localChildren(parent, localName)[0] || null;
}

function descendantsByLocalName(parent, localName) {
  if (!parent) return [];
  const byNs = parent.getElementsByTagNameNS ? Array.from(parent.getElementsByTagNameNS('*', localName)) : [];
  if (byNs.length) return byNs;
  return Array.from(parent.getElementsByTagName ? parent.getElementsByTagName(localName) : []);
}

function descendant(parent, localName) {
  return descendantsByLocalName(parent, localName)[0] || null;
}

function textOf(element) {
  return element?.textContent || '';
}

function hexToKmlBgr(hexString) {
  if (!hexString) return 'ffffff';
  let h = String(hexString).replace(/^#/, '');
  if (h.length === 3) h = h.split('').map(c => c + c).join('');
  if (h.length !== 6) return 'ffffff';
  return `${h.slice(4, 6)}${h.slice(2, 4)}${h.slice(0, 2)}`;
}

function kmlColorToHex(kmlColor) {
  if (!kmlColor) return '#ffffff';
  const c = String(kmlColor).trim().toLowerCase();
  if (c.length === 8) return `#${c.slice(6, 8)}${c.slice(4, 6)}${c.slice(2, 4)}`;
  if (c.length === 6) return `#${c.slice(4, 6)}${c.slice(2, 4)}${c.slice(0, 2)}`;
  return '#ffffff';
}

function safeColor(value) {
  const c = String(value || '');
  return (/^#[0-9a-f]{3}$/i.test(c) || /^#[0-9a-f]{6}$/i.test(c)) ? c : '#ffffff';
}

function fullColorForPicker(value) {
  const c = safeColor(value);
  if (c.length === 4) return `#${c[1]}${c[1]}${c[2]}${c[2]}${c[3]}${c[3]}`;
  return c;
}

function geometryLabel(type) {
  return type === 'Polygon' ? 'Vùng' : type === 'LineString' ? 'Đường' : type === 'Point' ? 'Điểm' : type;
}

function createGeometryBadge(type) {
  const span = document.createElement('span');
  const cls = type === 'Polygon' ? 'geom-polygon' : type === 'LineString' ? 'geom-line' : type === 'Point' ? 'geom-point' : 'geom-other';
  span.className = `geom-badge ${cls}`;
  const icon = type === 'Polygon' ? ICONS.polygon : type === 'LineString' ? ICONS.line : type === 'Point' ? ICONS.point : ICONS.layers;
  span.innerHTML = `${icon}<span>${geometryLabel(type)}</span>`;
  return span;
}

function createStatusBadge(deleted, trimmedSegments = 0) {
  const span = document.createElement('span');
  if (deleted) {
    span.className = 'status-badge is-deleted';
    span.innerHTML = `${ICONS.trash}<span>Sẽ xóa</span>`;
  } else if (trimmedSegments > 0) {
    span.className = 'status-badge is-trimmed';
    span.innerHTML = `${ICONS.duplicate}<span>Cắt ${trimmedSegments} đoạn đè</span>`;
  } else {
    span.className = 'status-badge is-keep';
    span.innerHTML = `${ICONS.check}<span>Giữ lại</span>`;
  }
  return span;
}

function showBusy(message) {
  els.busyText.textContent = message;
  els.busy.hidden = false;
}

function hideBusy() {
  els.busy.hidden = true;
}

function setStatus(message) {
  els.status.textContent = message;
}

function showToast(title, description = '') {
  const container = $('#toast-container');
  if (!container) return;
  const card = document.createElement('div');
  card.className = 'toast-card';
  card.innerHTML = `
    <div class="toast-icon">${ICONS.check}</div>
    <div class="toast-content">
      <div class="toast-title"></div>
      <div class="toast-desc"></div>
    </div>
  `;
  card.querySelector('.toast-title').textContent = title;
  card.querySelector('.toast-desc').textContent = description;
  container.appendChild(card);
  window.setTimeout(() => {
    card.style.opacity = '0';
    card.style.transition = 'opacity 0.2s ease';
    window.setTimeout(() => card.remove(), 220);
  }, 3500);
}

function closeNotify() {
  const dlg = $('#notify-dialog');
  if (!dlg) return;
  if (dlg.open) dlg.close();
  else dlg.removeAttribute('open');
}

function notify(message, title = 'Thông báo') {
  const dlg = $('#notify-dialog');
  const titleEl = $('#notify-title');
  const subEl = $('#notify-subtitle');
  const iconEl = $('#notify-icon');
  const bodyEl = $('#notify-body');
  if (!dlg || !bodyEl) return;

  const lowerTitle = String(title || '').toLowerCase();
  const isError = lowerTitle.includes('lỗi');
  const isSuccess = lowerTitle.includes('thành công') || lowerTitle.includes('đã');

  iconEl.className = `modal-icon notify-icon ${isError ? 'is-danger' : isSuccess ? 'is-success' : 'is-info'}`;
  iconEl.innerHTML = isError
    ? '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>'
    : isSuccess
      ? ICONS.check
      : '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>';

  titleEl.textContent = title;
  subEl.textContent = isError
    ? 'Vui lòng kiểm tra lại dữ liệu hoặc thao tác'
    : isSuccess
      ? 'Cấu hình đã được cập nhật vào phiên làm việc hiện tại'
      : 'Thông tin chi tiết từ hệ thống xử lý KML';

  bodyEl.replaceChildren();
  const lines = String(message || '').split('\n').map(l => l.trim()).filter(Boolean);
  let kvList = null;

  lines.forEach((line, idx) => {
    if (line.startsWith('•')) {
      if (!kvList) {
        kvList = document.createElement('div');
        kvList.className = 'notify-kv-list';
        bodyEl.appendChild(kvList);
      }
      const raw = line.replace(/^•\s*/, '');
      const colonIdx = raw.indexOf(':');
      const row = document.createElement('div');
      row.className = 'notify-kv-row';
      if (colonIdx !== -1) {
        const k = raw.slice(0, colonIdx).trim();
        const v = raw.slice(colonIdx + 1).trim();
        row.innerHTML = `<span class="notify-kv-key"><span class="notify-kv-dot"></span><span></span></span><span class="notify-kv-val"></span>`;
        row.querySelector('.notify-kv-key span:last-child').textContent = k;
        row.querySelector('.notify-kv-val').textContent = v;
      } else {
        row.innerHTML = `<span class="notify-kv-key"><span class="notify-kv-dot"></span><span></span></span>`;
        row.querySelector('.notify-kv-key span:last-child').textContent = raw;
      }
      kvList.appendChild(row);
    } else {
      const p = document.createElement('p');
      p.className = (idx === lines.length - 1 && lines.length > 1) ? 'notify-foot-note' : 'notify-lead';
      p.textContent = line.replace(/^\(|\)$/g, '');
      bodyEl.appendChild(p);
    }
  });

  if (typeof dlg.showModal === 'function') {
    if (!dlg.open) dlg.showModal();
  } else {
    dlg.setAttribute('open', '');
  }
  const okBtn = $('#notify-ok');
  if (okBtn) okBtn.focus();
}

function parseXmlDocument(text) {
  const cleaned = String(text || '').replace(/^\uFEFF/, '').trimStart();
  const parser = new DOMParser();
  const doc = parser.parseFromString(cleaned, 'application/xml');
  if (doc.querySelector('parsererror') || !doc.documentElement || (doc.documentElement.localName || doc.documentElement.tagName).toLowerCase() !== 'kml') {
    throw new Error('File không phải KML hợp lệ hoặc không đọc được XML.');
  }
  return doc;
}

function parseKml(text, fileName) {
  const doc = parseXmlDocument(text);
  const placemarks = [];
  const groups = new Map();
  const pmElements = descendantsByLocalName(doc, 'Placemark');

  for (const pm of pmElements) {
    const nameEl = directChild(pm, 'name');
    const name = nameEl && textOf(nameEl).trim() ? textOf(nameEl).trim() : 'Không tên';
    const extData = {};
    const extEl = directChild(pm, 'ExtendedData');
    if (extEl) {
      for (const child of Array.from(extEl.children)) {
        const tag = child.localName || child.tagName;
        if (!['Data', 'SimpleData'].includes(tag)) continue;
        const k = child.getAttribute('name');
        if (!k) continue;
        const valueEl = directChild(child, 'value');
        const value = valueEl ? textOf(valueEl) : textOf(child);
        if (value) extData[k] = value.trim();
      }
    }

    let origType = 'Unknown';
    let rawCoords = '';
    let coordsCount = 0;
    let altitudeMode = '';
    const polygon = directChild(pm, 'Polygon');
    const lineString = directChild(pm, 'LineString');
    const point = directChild(pm, 'Point');
    let geometry = null;
    if (polygon) { origType = 'Polygon'; geometry = polygon; }
    else if (lineString) { origType = 'LineString'; geometry = lineString; }
    else if (point) { origType = 'Point'; geometry = point; }
    if (geometry) {
      const altitude = directChild(geometry, 'altitudeMode');
      if (altitude && textOf(altitude)) altitudeMode = textOf(altitude).trim();
      const coords = descendant(geometry, 'coordinates');
      if (coords && textOf(coords)) {
        rawCoords = textOf(coords).trim();
        coordsCount = rawCoords.split(/\s+/).filter(Boolean).length;
      }
    }

    let color = extData.color || '';
    if (!color) {
      const style = directChild(pm, 'Style');
      if (style) {
        const lineColor = descendant(descendant(style, 'LineStyle'), 'color');
        const polyColor = descendant(descendant(style, 'PolyStyle'), 'color');
        if (lineColor && textOf(lineColor)) color = kmlColorToHex(textOf(lineColor));
        else if (polyColor && textOf(polyColor)) color = kmlColorToHex(textOf(polyColor));
      }
    }
    if (!color) color = '#ffd0ff';

    let landType = extData.landType || extData.lantypr || extData.linetype || '';
    if (!landType) {
      for (const candidate of Object.keys(STANDARD_MAPPINGS)) {
        if (candidate.toLowerCase() && name.toLowerCase().includes(candidate.toLowerCase())) {
          landType = candidate;
          break;
        }
      }
    }
    if (!landType) landType = 'ONT';
    color = color.toLowerCase();
    landType = landType.trim().toUpperCase();
    const pmInfo = {
      element: pm, name, origType, color, landType, rawCoords, coordsCount,
      altitudeMode, extData, markedDelete: false,
      lineAnalysis: origType === 'LineString' ? analyzeLineStringGeometry(rawCoords) : null
    };
    placemarks.push(pmInfo);
    const key = keyFor(origType, color, landType);
    const group = groups.get(key) || { orig_type: origType, color, land_type: landType, count: 0 };
    group.count += 1;
    groups.set(key, group);
  }

  const uniqueGroups = Array.from(groups.values()).sort((a, b) => b.count - a.count);
  return { document: doc, placemarks, groups: uniqueGroups, fileName };
}

function groupRuleMap() {
  const map = new Map();
  for (const control of state.groupControls) {
    const group = control.group;
    map.set(keyFor(group.orig_type, group.color, group.land_type), {
      locked: control.lock.checked,
      deleted: control.delete.checked,
      targetGeom: control.geometry.value,
      targetLt: control.landType.value.trim().toUpperCase(),
      targetColor: control.color.value.trim()
    });
  }
  return map;
}

function isPlacemarkDeleted(pm, ruleMap = groupRuleMap()) {
  if (pm.markedDelete) return true;
  const rule = ruleMap.get(keyFor(pm.origType, pm.color, pm.landType));
  return Boolean(rule?.deleted);
}

function totalDeleted(ruleMap = groupRuleMap()) {
  let count = 0;
  for (const pm of state.placemarks) if (isPlacemarkDeleted(pm, ruleMap)) count += 1;
  return count;
}

function totalTrimmedStats(ruleMap = groupRuleMap()) {
  let objects = 0;
  let segments = 0;
  for (const pm of state.placemarks) {
    if (isPlacemarkDeleted(pm, ruleMap)) continue;
    if (Array.isArray(pm.trimmedChains) && pm.trimmedChains.length > 0 && pm.trimmedRemovedSegments > 0) {
      objects += 1;
      segments += pm.trimmedRemovedSegments;
    }
  }
  return { objects, segments };
}

function updateStats() {
  const ruleMap = groupRuleMap();
  const total = state.placemarks.length;
  const deleted = totalDeleted(ruleMap);
  const trimmed = totalTrimmedStats(ruleMap);
  const polygonCount = state.placemarks.filter(pm => pm.origType === 'Polygon').length;
  const lineCount = state.placemarks.filter(pm => pm.origType === 'LineString').length;
  const otherCount = total - polygonCount - lineCount;

  const chips = [
    `<span class="stat-chip">${ICONS.database}<span>Tổng: <strong>${total.toLocaleString('en-US')}</strong></span></span>`,
    `<span class="stat-chip">${ICONS.polygon}<span>Vùng: <strong>${polygonCount.toLocaleString('en-US')}</strong></span></span>`,
    `<span class="stat-chip">${ICONS.line}<span>Đường: <strong>${lineCount.toLocaleString('en-US')}</strong></span></span>`,
    `<span class="stat-chip">${ICONS.layers}<span>Nhóm: <strong>${state.groups.length.toLocaleString('en-US')}</strong></span></span>`
  ];
  if (otherCount > 0) {
    chips.push(`<span class="stat-chip">${ICONS.point}<span>Khác: <strong>${otherCount.toLocaleString('en-US')}</strong></span></span>`);
  }
  if (deleted > 0) {
    chips.push(`<span class="stat-chip stat-danger">${ICONS.trash}<span>Sẽ xóa: <strong>${deleted.toLocaleString('en-US')}</strong></span></span>`);
    chips.push(`<span class="stat-chip stat-success">${ICONS.check}<span>Còn lại: <strong>${(total - deleted).toLocaleString('en-US')}</strong></span></span>`);
  }
  if (trimmed.objects > 0) {
    chips.push(`<span class="stat-chip stat-xyz">${ICONS.duplicate}<span>Cắt đoạn đè: <strong>${trimmed.segments.toLocaleString('en-US')} đoạn</strong> (${trimmed.objects.toLocaleString('en-US')} nét)</span></span>`);
  }
  if (!els.status.dataset.custom) {
    if (deleted > 0 && trimmed.objects > 0) {
      setStatus(`Đang chọn xóa ${deleted.toLocaleString('en-US')} đối tượng và cắt bỏ ${trimmed.segments.toLocaleString('en-US')} đoạn cạnh bị đè trên ${trimmed.objects.toLocaleString('en-US')} đối tượng.`);
    } else if (deleted > 0) {
      setStatus(`Đang chọn xóa ${deleted.toLocaleString('en-US')} đối tượng (còn lại ${(total - deleted).toLocaleString('en-US')}).`);
    } else if (trimmed.objects > 0) {
      setStatus(`Đang chọn cắt bỏ ${trimmed.segments.toLocaleString('en-US')} đoạn cạnh bị đè trên ${trimmed.objects.toLocaleString('en-US')} đối tượng.`);
    } else {
      setStatus('Sẵn sàng thực hiện chuyển đổi hoặc xóa đối tượng.');
    }
  }
  const xyzCfg = getXyzConfig();
  if (xyzCfg.enabled && xyzCfg.hasOffset) {
    chips.push(`<span class="stat-chip stat-xyz">${ICONS.compass}<span>XYZ: <strong>X${formatSignedNumber(xyzCfg.dx)}, Y${formatSignedNumber(xyzCfg.dy)}, Z${formatSignedNumber(xyzCfg.dz)}</strong> (${xyzCfg.unit})</span></span>`);
  }
  if (state.dupItems.length > 0) {
    chips.push(`<span class="stat-chip stat-xyz" title="Số nét trùng hoặc đè lên nhau phát hiện được">${ICONS.duplicate}<span>Nét trùng/đè: <strong>${state.dupItems.length.toLocaleString('en-US')}</strong></span></span>`);
  }
  els.stats.innerHTML = chips.join('');
  updateDuplicateBadges();
  updateXyzView(ruleMap);
}

function setCustomStatus(message) {
  els.status.dataset.custom = '1';
  setStatus(message);
  window.clearTimeout(setCustomStatus.timer);
  setCustomStatus.timer = window.setTimeout(() => {
    delete els.status.dataset.custom;
    updateStats();
  }, 5000);
}

function setControlDisabled(control, disabled) {
  control.geometry.disabled = disabled;
  control.landType.disabled = disabled;
  if (control.comboToggle) control.comboToggle.disabled = disabled;
  control.color.disabled = disabled;
  control.colorPicker.disabled = disabled;
}

function syncGroupControl(control, render = true) {
  const isDelete = control.delete.checked;
  if (isDelete) {
    control.geometry.value = DELETE_GEOM_VALUE;
    setControlDisabled(control, true);
    control.row.classList.add('deleted');
  } else {
    if (control.geometry.value === DELETE_GEOM_VALUE) control.geometry.value = control.group.orig_type;
    setControlDisabled(control, control.lock.checked);
    control.row.classList.remove('deleted');
  }
  if (render) {
    updateStats();
    renderDetails();
  }
}

function onLandTypeChange(control) {
  const code = control.landType.value.trim().toUpperCase();
  if (Object.prototype.hasOwnProperty.call(STANDARD_MAPPINGS, code)) {
    const color = STANDARD_MAPPINGS[code];
    control.color.value = color;
    control.colorPicker.value = fullColorForPicker(color);
    control.swatch.style.backgroundColor = safeColor(color);
  }
}

function onColorChange(control) {
  control.swatch.style.backgroundColor = safeColor(control.color.value);
}

function makeColorEditor(control) {
  const wrapper = document.createElement('div');
  wrapper.className = 'color-editor';
  control.swatch = document.createElement('span');
  control.swatch.className = 'color-swatch';
  control.swatch.title = 'Màu mới';
  control.color = document.createElement('input');
  control.color.type = 'text';
  control.color.value = control.group.color;
  control.color.setAttribute('aria-label', 'Mã màu mới');
  control.colorPicker = document.createElement('input');
  control.colorPicker.type = 'color';
  control.colorPicker.value = fullColorForPicker(control.group.color);
  control.colorPicker.title = 'Chọn màu';
  wrapper.append(control.swatch, control.color, control.colorPicker);
  control.color.addEventListener('input', () => onColorChange(control));
  control.colorPicker.addEventListener('input', () => {
    control.color.value = control.colorPicker.value;
    onColorChange(control);
  });
  onColorChange(control);
  return wrapper;
}

function renderGroups() {
  els.groupBody.replaceChildren();
  state.groupControls = [];
  for (const [index, group] of state.groups.entries()) {
    const row = document.createElement('tr');
    const original = document.createElement('td');
    const origWrap = document.createElement('div');
    origWrap.className = 'group-orig-cell';
    const indexSpan = document.createElement('span');
    indexSpan.className = 'row-index';
    indexSpan.textContent = `${index + 1}.`;
    origWrap.append(indexSpan, createGeometryBadge(group.orig_type));
    original.appendChild(origWrap);

    const count = document.createElement('td');
    const countWrap = document.createElement('div');
    countWrap.className = 'group-count-wrap';
    countWrap.innerHTML = `<span class="count-pill">${group.count.toLocaleString('en-US')}</span>`;
    if (group.orig_type === 'LineString') {
      const key = keyFor(group.orig_type, group.color, group.land_type);
      let closedCnt = 0;
      let openCnt = 0;
      let twoPtCnt = 0;
      for (const pm of state.placemarks) {
        if (keyFor(pm.origType, pm.color, pm.landType) !== key) continue;
        const kind = pm.lineAnalysis?.kind;
        if (kind === 'closed_ring') closedCnt += 1;
        else if (kind === 'open_polyline') openCnt += 1;
        else twoPtCnt += 1;
      }
      if (openCnt > 0 || twoPtCnt > 0) {
        const parts = [];
        if (closedCnt > 0) parts.push(`${closedCnt} kín`);
        if (openCnt > 0) parts.push(`${openCnt} hở`);
        if (twoPtCnt > 0) parts.push(`${twoPtCnt} nét 2đ`);
        const breakdown = document.createElement('span');
        breakdown.className = 'group-line-breakdown';
        breakdown.textContent = parts.join(' · ');
        breakdown.title = `${closedCnt} đường khép kín, ${openCnt} đường hở, ${twoPtCnt} nét 2 điểm/thẳng hàng`;
        countWrap.appendChild(breakdown);
      }
    }
    count.appendChild(countWrap);

    const originalColor = document.createElement('td');
    const swatch = document.createElement('span');
    swatch.className = 'color-swatch';
    swatch.style.backgroundColor = safeColor(group.color);
    swatch.title = group.color;
    originalColor.appendChild(swatch);

    const originalLandType = document.createElement('td');
    const codeBadge = document.createElement('span');
    codeBadge.className = 'code-badge';
    codeBadge.textContent = group.land_type || '(trống)';
    originalLandType.appendChild(codeBadge);

    const lockCell = document.createElement('td');
    const lock = document.createElement('input');
    lock.type = 'checkbox';
    lock.title = 'Khóa nhóm';
    lockCell.appendChild(lock);

    const deleteCell = document.createElement('td');
    const del = document.createElement('input');
    del.type = 'checkbox';
    del.className = 'danger-checkbox';
    del.title = 'Xóa nhóm';
    deleteCell.appendChild(del);

    const geometryCell = document.createElement('td');
    const geometry = document.createElement('select');
    const geometryOptions = [
      { value: 'Polygon', label: 'Polygon (Vùng)' },
      { value: 'LineString', label: 'LineString (Đường)' }
    ];
    if (!geometryOptions.some(item => item.value === group.orig_type)) {
      geometryOptions.push({ value: group.orig_type, label: group.orig_type });
    }
    geometryOptions.push({ value: DELETE_GEOM_VALUE, label: 'Xóa đối tượng' });
    for (const item of geometryOptions) {
      const option = document.createElement('option');
      option.value = item.value;
      option.textContent = item.label;
      geometry.appendChild(option);
    }
    geometry.value = group.orig_type;
    geometryCell.appendChild(geometry);

    const landCell = document.createElement('td');
    const comboWrap = document.createElement('div');
    comboWrap.className = 'combo-wrap';
    const landType = document.createElement('input');
    landType.type = 'text';
    landType.className = 'land-type-input';
    landType.value = group.land_type || 'ONT';
    landType.autocomplete = 'off';
    const comboToggle = document.createElement('button');
    comboToggle.type = 'button';
    comboToggle.className = 'combo-toggle';
    comboToggle.tabIndex = -1;
    comboToggle.title = 'Hiện tất cả mã loại đất';
    comboToggle.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>';
    comboWrap.append(landType, comboToggle);
    landCell.appendChild(comboWrap);
    wireLandTypeCombo(landType, comboToggle);

    const colorCell = document.createElement('td');
    const control = { group, row, lock, delete: del, geometry, landType, comboToggle };
    colorCell.appendChild(makeColorEditor(control));

    row.append(original, count, originalColor, originalLandType, lockCell, deleteCell, geometryCell, landCell, colorCell);
    els.groupBody.appendChild(row);
    state.groupControls.push(control);

    del.addEventListener('change', () => syncGroupControl(control));
    lock.addEventListener('change', () => {
      if (del.checked) return;
      setControlDisabled(control, lock.checked);
    });
    geometry.addEventListener('change', () => {
      if (geometry.value === DELETE_GEOM_VALUE && !del.checked) { del.checked = true; }
      else if (geometry.value !== DELETE_GEOM_VALUE && del.checked) del.checked = false;
      syncGroupControl(control);
    });
    landType.addEventListener('input', () => onLandTypeChange(control));
    syncGroupControl(control, false);
  }
  updateStats();
}

function rowMatchesSearch(pm, query, statusText) {
  if (!query) return true;
  return [pm.name, pm.origType, geometryLabel(pm.origType), pm.landType, pm.color, statusText]
    .some(value => String(value).toLowerCase().includes(query));
}

function selectDetailRow(index, event) {
  if (event.shiftKey && state.selectedDetail.size) {
    const last = Array.from(state.selectedDetail).pop();
    const start = Math.min(last, index), end = Math.max(last, index);
    for (let i = start; i <= end; i += 1) state.selectedDetail.add(i);
  } else if (event.metaKey || event.ctrlKey) {
    if (state.selectedDetail.has(index)) state.selectedDetail.delete(index);
    else state.selectedDetail.add(index);
  } else {
    state.selectedDetail = new Set([index]);
  }
  refreshSelectionClasses();
}

function refreshSelectionClasses() {
  for (const row of els.detailBody.children) {
    row.classList.toggle('selected', state.selectedDetail.has(Number(row.dataset.index)));
  }
}

function renderDetails() {
  if (!state.document) return;
  const query = state.search.trim().toLowerCase();
  const ruleMap = groupRuleMap();
  els.detailBody.replaceChildren();
  let count = 0;
  for (let index = 0; index < state.placemarks.length; index += 1) {
    const pm = state.placemarks[index];
    const dupTarget = state.dupByTarget.get(index);
    const dupHostTargets = state.dupByHost.get(index);
    if (state.detailOnlyDuplicates && !dupTarget && !dupHostTargets) continue;
    const deleted = isPlacemarkDeleted(pm, ruleMap);
    const trimmedCount = (!deleted && Array.isArray(pm.trimmedChains) && pm.trimmedChains.length > 0)
      ? (pm.trimmedRemovedSegments || 1)
      : 0;
    const statusText = deleted ? 'Sẽ xóa' : trimmedCount > 0 ? `Cắt ${trimmedCount} đoạn đè` : 'Giữ lại';
    if (!rowMatchesSearch(pm, query, statusText)) continue;

    const row = document.createElement('tr');
    row.dataset.index = String(index);
    if (deleted) row.classList.add('deleted');
    if (state.selectedDetail.has(index)) row.classList.add('selected');

    const cIdx = document.createElement('td');
    cIdx.textContent = String(index + 1);

    const cName = document.createElement('td');
    const nameSpan = document.createElement('span');
    nameSpan.textContent = pm.name;
    cName.appendChild(nameSpan);
    if (dupTarget) {
      const tag = document.createElement('span');
      tag.className = 'dup-detail-tag';
      tag.textContent = `${dupTarget.shortBadge} (#${dupTarget.hostIndex + 1})`;
      tag.title = `${dupTarget.matchLabel} so với đối tượng #${dupTarget.hostIndex + 1} (${state.placemarks[dupTarget.hostIndex]?.name || ''})`;
      cName.appendChild(tag);
    } else if (dupHostTargets && dupHostTargets.length) {
      const tag = document.createElement('span');
      tag.className = 'dup-detail-tag is-host';
      tag.textContent = `Gốc (${dupHostTargets.length} nét trùng)`;
      tag.title = `Bản gốc giữ lại của: ${dupHostTargets.map(i => `#${i + 1}`).join(', ')}`;
      cName.appendChild(tag);
    }
    cName.title = pm.name;

    const cGeom = document.createElement('td');
    cGeom.appendChild(createGeometryBadge(pm.origType));

    const cColor = document.createElement('td');
    cColor.innerHTML = `<span class="inline-color"><span class="color-dot" style="background:${safeColor(pm.color)}"></span><code>${pm.color}</code></span>`;

    const cLt = document.createElement('td');
    const ltSpan = document.createElement('span');
    ltSpan.className = 'code-badge';
    ltSpan.textContent = pm.landType.toUpperCase();
    cLt.appendChild(ltSpan);

    const cPts = document.createElement('td');
    cPts.textContent = `${pm.coordsCount} điểm`;
    if (pm.origType === 'LineString' && pm.lineAnalysis) {
      const kTag = document.createElement('span');
      if (pm.lineAnalysis.kind === 'closed_ring') {
        kTag.className = 'line-kind-tag is-closed';
        kTag.textContent = 'Kín';
        kTag.title = 'Đường khép kín — chuyển sang Vùng hợp lệ';
      } else if (pm.lineAnalysis.kind === 'open_polyline') {
        kTag.className = 'line-kind-tag is-open';
        kTag.textContent = 'Hở';
        kTag.title = `Đường hở (khoảng hở đầu–cuối ${pm.lineAnalysis.gapM.toFixed(1)} m)`;
      } else {
        kTag.className = 'line-kind-tag is-two-pt';
        kTag.textContent = 'Thẳng';
        kTag.title = 'Nét 2 điểm hoặc thẳng hàng (0 m²) — tự động giữ nguyên dạng Đường';
      }
      cPts.appendChild(kTag);
    }

    const cStatus = document.createElement('td');
    cStatus.appendChild(createStatusBadge(deleted, trimmedCount));

    row.append(cIdx, cName, cGeom, cColor, cLt, cPts, cStatus);
    row.addEventListener('click', event => selectDetailRow(index, event));
    row.addEventListener('contextmenu', event => {
      event.preventDefault();
      if (!state.selectedDetail.has(index)) state.selectedDetail = new Set([index]);
      refreshSelectionClasses();
      openContextMenu(event.clientX, event.clientY, pm);
    });
    els.detailBody.appendChild(row);
    count += 1;
  }
  els.detailLimit.textContent = state.detailOnlyDuplicates
    ? `Đang lọc hiển thị ${count.toLocaleString('en-US')} đối tượng liên quan đến nét trùng / đè nhau (trên tổng ${state.placemarks.length.toLocaleString('en-US')} đối tượng).`
    : `Đang hiển thị đầy đủ ${count.toLocaleString('en-US')} / ${state.placemarks.length.toLocaleString('en-US')} đối tượng trong tệp.`;
}

function parseStrictFloat(value) {
  const s = String(value ?? '').trim();
  if (!s) return NaN;
  const num = Number(s);
  return Number.isFinite(num) ? num : NaN;
}

function formatSignedNumber(num) {
  if (!Number.isFinite(num) || Object.is(num, -0)) return '+0';
  return num >= 0 ? `+${num}` : `${num}`;
}

function getXyzConfig() {
  const unitRadio = $('input[name="xyz-unit"]:checked');
  const unit = unitRadio ? unitRadio.value : 'met';
  const dx = parseStrictFloat(els.xyzDx?.value);
  const dy = parseStrictFloat(els.xyzDy?.value);
  const dz = parseStrictFloat(els.xyzDz?.value);
  const safeDx = Number.isFinite(dx) ? dx : 0;
  const safeDy = Number.isFinite(dy) ? dy : 0;
  const safeDz = Number.isFinite(dz) ? dz : 0;
  const enabled = Boolean(els.xyzEnabled?.checked);
  const hasOffset = safeDx !== 0 || safeDy !== 0 || safeDz !== 0;
  return { unit, dx: safeDx, dy: safeDy, dz: safeDz, enabled, hasOffset };
}

function shiftCoordToken(token, config) {
  const parts = String(token || '').split(',');
  if (parts.length < 2) return { token, shifted: false };
  const x = parseStrictFloat(parts[0]);
  const y = parseStrictFloat(parts[1]);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return { token, shifted: false };

  let xNew;
  let yNew;
  if (config.unit === 'met') {
    const R = 6378137.0;
    yNew = y + (config.dy / R) * (180 / Math.PI);
    const cosLat = Math.cos((y * Math.PI) / 180);
    if (Math.abs(cosLat) < 1e-10) return { token, shifted: false };
    xNew = x + (config.dx / (R * cosLat)) * (180 / Math.PI);
  } else {
    xNew = x + config.dx;
    yNew = y + config.dy;
  }

  const newParts = [...parts];
  newParts[0] = xNew.toFixed(10);
  newParts[1] = yNew.toFixed(10);

  if (newParts.length >= 3) {
    const z = parseStrictFloat(newParts[2]);
    if (!Number.isFinite(z)) return { token, shifted: false };
    newParts[2] = (z + config.dz).toFixed(3);
  }

  return { token: newParts.join(','), shifted: true };
}

function shiftCoordinatesText(rawText, config) {
  const trimmed = String(rawText || '').trim();
  if (!trimmed) return { text: '', shiftedTokens: 0 };
  const tokens = trimmed.split(/\s+/);
  const newTokens = [];
  let shiftedTokens = 0;
  for (const token of tokens) {
    if (!token) continue;
    const res = shiftCoordToken(token, config);
    newTokens.push(res.token);
    if (res.shifted) shiftedTokens += 1;
  }
  return { text: newTokens.join(' '), shiftedTokens };
}

function createCoordElement(token, normalizePrecision = false) {
  const wrap = document.createElement('div');
  wrap.className = 'coord-chip-list';
  const parts = String(token || '').split(',');
  const labels = ['X', 'Y', 'Z'];
  parts.forEach((rawPart, idx) => {
    const span = document.createElement('span');
    span.className = 'coord-item';
    const b = document.createElement('b');
    b.textContent = `${labels[idx] || `C${idx + 1}`}:`;
    let valText = rawPart;
    if (normalizePrecision) {
      const n = parseStrictFloat(rawPart);
      if (Number.isFinite(n)) {
        valText = idx < 2 ? n.toFixed(10) : n.toFixed(3);
      }
    }
    span.append(b, document.createTextNode(valText));
    wrap.appendChild(span);
  });
  return wrap;
}

function updateXyzView(ruleMap = groupRuleMap()) {
  if (!els.xyzDx) return;
  const cfg = getXyzConfig();
  const unitLabel = cfg.unit === 'met' ? 'mét' : 'độ';

  $$('.xyz-xy-unit').forEach(el => { el.textContent = unitLabel; });

  els.xyzDxDesc.textContent = cfg.dx === 0 ? `Không dịch (0 ${unitLabel})` : `${cfg.dx > 0 ? 'Đông' : 'Tây'} ${Math.abs(cfg.dx)} ${unitLabel}`;
  els.xyzDyDesc.textContent = cfg.dy === 0 ? `Không dịch (0 ${unitLabel})` : `${cfg.dy > 0 ? 'Bắc' : 'Nam'} ${Math.abs(cfg.dy)} ${unitLabel}`;
  els.xyzDzDesc.textContent = cfg.dz === 0 ? 'Không dịch (0 mét)' : `${cfg.dz > 0 ? 'Lên' : 'Xuống'} ${Math.abs(cfg.dz)} mét`;

  els.xyzSumX.textContent = `${formatSignedNumber(cfg.dx)} (${cfg.unit})`;
  els.xyzSumY.textContent = `${formatSignedNumber(cfg.dy)} (${cfg.unit})`;
  els.xyzSumZ.textContent = `${formatSignedNumber(cfg.dz)} mét`;

  if (els.xyzTabBadge) {
    els.xyzTabBadge.hidden = !(cfg.enabled && cfg.hasOffset);
  }

  const outFile = state.fileName ? `chinh_XYZ_${state.fileName}` : 'chinh_XYZ_file.kml';
  if (els.xyzExportLabel) {
    els.xyzExportLabel.textContent = `Tải xuống ${outFile}`;
  }
  if (els.xyzCurrentFile) {
    els.xyzCurrentFile.textContent = state.fileName || '—';
  }

  if (!state.document) {
    if (els.xyzObjectCount) els.xyzObjectCount.textContent = '0';
    if (els.xyzVertexCount) els.xyzVertexCount.textContent = '0';
    if (els.xyzPreviewBody) els.xyzPreviewBody.replaceChildren();
    return;
  }

  let keptObjects = 0;
  let totalVertices = 0;
  for (const pm of state.placemarks) {
    if (isPlacemarkDeleted(pm, ruleMap)) continue;
    keptObjects += 1;
    totalVertices += pm.coordsCount;
  }
  if (els.xyzObjectCount) els.xyzObjectCount.textContent = keptObjects.toLocaleString('en-US');
  if (els.xyzVertexCount) els.xyzVertexCount.textContent = totalVertices.toLocaleString('en-US');

  els.xyzPreviewBody.replaceChildren();
  let previewCount = 0;
  for (let i = 0; i < state.placemarks.length; i += 1) {
    const pm = state.placemarks[i];
    if (isPlacemarkDeleted(pm, ruleMap) || !pm.rawCoords) continue;
    const firstToken = pm.rawCoords.trim().split(/\s+/)[0] || '';
    if (!firstToken) continue;
    const shifted = shiftCoordToken(firstToken, cfg);

    const tr = document.createElement('tr');
    const tdIdx = document.createElement('td');
    tdIdx.textContent = String(i + 1);

    const tdName = document.createElement('td');
    tdName.textContent = pm.name;
    tdName.title = pm.name;

    const tdGeom = document.createElement('td');
    tdGeom.appendChild(createGeometryBadge(pm.origType));

    const tdOrig = document.createElement('td');
    tdOrig.className = 'coord-cell';
    tdOrig.appendChild(createCoordElement(firstToken, true));
    tdOrig.title = firstToken;

    const tdNew = document.createElement('td');
    tdNew.className = 'coord-cell coord-new';
    tdNew.appendChild(createCoordElement(shifted.token, false));
    tdNew.title = shifted.token;

    tr.append(tdIdx, tdName, tdGeom, tdOrig, tdNew);
    els.xyzPreviewBody.appendChild(tr);
    previewCount += 1;
  }
  if (els.xyzPreviewNote) {
    els.xyzPreviewNote.textContent = previewCount > 0
      ? `Đang hiển thị đầy đủ ${previewCount.toLocaleString('en-US')} / ${keptObjects.toLocaleString('en-US')} đối tượng giữ lại (tổng ${totalVertices.toLocaleString('en-US')} đỉnh tọa độ sẽ được dịch chuyển).`
      : 'Không có tọa độ nào để xem trước.';
  }
}

function activateTab(tabName) {
  $$('.tab').forEach(item => {
    const isTarget = item.dataset.tab === tabName;
    item.classList.toggle('active', isTarget);
    item.setAttribute('aria-selected', isTarget ? 'true' : 'false');
  });
  $$('.tab-panel').forEach(panel => {
    const active = panel.id === `tab-${tabName}`;
    panel.classList.toggle('active', active);
    panel.hidden = !active;
  });
  if (tabName === 'xyz') {
    if (!state.xyzTouched && els.xyzEnabled) {
      els.xyzEnabled.checked = true;
      state.xyzTouched = true;
    }
    updateStats();
  }
}

function refreshDataViews() {
  renderGroups();
  renderDetails();
  updateStats();
  updateFilterOptions();
}

function markSelected(value) {
  if (!state.selectedDetail.size) { notify('Vui lòng chọn ít nhất một đối tượng trong bảng!'); return; }
  for (const index of state.selectedDetail) state.placemarks[index].markedDelete = value;
  renderDetails();
  updateStats();
  setCustomStatus(value ? `Đã đánh dấu xóa ${state.selectedDetail.size.toLocaleString('en-US')} đối tượng được chọn.` : `Đã hủy đánh dấu xóa cho ${state.selectedDetail.size.toLocaleString('en-US')} đối tượng được chọn.`);
}

function deleteSearchResults() {
  const query = state.search.trim().toLowerCase();
  if (!query) { notify('Vui lòng nhập từ khóa tìm kiếm trước khi chọn xóa theo kết quả!'); return; }
  const matches = state.placemarks.map((pm, index) => ({ pm, index })).filter(({ pm }) =>
    [pm.name, pm.origType, pm.landType, pm.color].some(value => value.toLowerCase().includes(query))
  );
  if (!matches.length) { notify(`Không tìm thấy đối tượng nào khớp với từ khóa '${query}'.`); return; }
  if (!window.confirm(`Tìm thấy ${matches.length.toLocaleString('en-US')} đối tượng khớp với từ khóa '${query}'.\n\nBạn có muốn đánh dấu XÓA tất cả các đối tượng này không?`)) return;
  for (const { pm } of matches) pm.markedDelete = true;
  renderDetails();
  updateStats();
  setCustomStatus(`Đã đánh dấu xóa ${matches.length.toLocaleString('en-US')} đối tượng theo từ khóa '${query}'.`);
}

function markBy(predicate, message) {
  let count = 0;
  for (const pm of state.placemarks) if (predicate(pm)) { pm.markedDelete = true; count += 1; }
  for (const control of state.groupControls) if (predicate({
    origType: control.group.orig_type,
    color: control.group.color,
    landType: control.group.land_type
  })) {
    control.delete.checked = true;
    syncGroupControl(control, false);
  }
  renderDetails();
  updateStats();
  setCustomStatus(message(count));
}

function batchDeleteByLandType(value) {
  const code = value.trim().toUpperCase();
  markBy(pm => pm.landType.toUpperCase() === code, count => `Đã đánh dấu xóa ${count.toLocaleString('en-US')} đối tượng có mã loại đất ${code}.`);
}

function batchDeleteByGeometry(value) {
  markBy(pm => pm.origType === value, count => `Đã đánh dấu xóa ${count.toLocaleString('en-US')} đối tượng kiểu hình học ${value}.`);
}

function batchDeleteByColor(value) {
  const color = value.trim().toLowerCase();
  markBy(pm => pm.color.toLowerCase() === color, count => `Đã đánh dấu xóa ${count.toLocaleString('en-US')} đối tượng có mã màu ${color}.`);
}

function clearDelete() {
  for (const pm of state.placemarks) {
    pm.markedDelete = false;
    pm.trimmedChains = null;
    pm.trimmedRemovedSegments = 0;
  }
  for (const control of state.groupControls) {
    control.delete.checked = false;
    if (control.geometry.value === DELETE_GEOM_VALUE) control.geometry.value = control.group.orig_type;
    syncGroupControl(control, false);
  }
  renderDetails();
  updateStats();
  setCustomStatus('Đã hủy bỏ toàn bộ đánh dấu xóa.');
}

function batchSetGeometry(target) {
  let changed = 0;
  for (const control of state.groupControls) {
    if (!control.lock.checked && !control.delete.checked) { control.geometry.value = target; changed += 1; }
  }
  renderDetails();
  updateStats();
  setCustomStatus(`Đã đặt ${changed} nhóm đối tượng sang kiểu ${target}.`);
}

function batchToggleGeometry() {
  let changed = 0;
  for (const control of state.groupControls) {
    if (!control.lock.checked && !control.delete.checked) {
      control.geometry.value = control.geometry.value === 'LineString' ? 'Polygon' : 'LineString';
      changed += 1;
    }
  }
  renderDetails();
  updateStats();
  setCustomStatus(`Đã đảo kiểu cho ${changed} nhóm đối tượng.`);
}

function batchLock(locked) {
  for (const control of state.groupControls) {
    control.lock.checked = locked;
    if (!control.delete.checked) setControlDisabled(control, locked);
  }
  renderDetails();
  updateStats();
  setCustomStatus(locked ? 'Đã khóa tất cả các nhóm.' : 'Đã mở khóa tất cả các nhóm.');
}

function applyBatchLandType() {
  const code = els.batchLandType.value.trim().toUpperCase();
  if (!code) return;
  let applied = 0;
  for (const control of state.groupControls) {
    if (!control.lock.checked && !control.delete.checked) {
      control.landType.value = code;
      if (STANDARD_MAPPINGS[code]) {
        control.color.value = STANDARD_MAPPINGS[code];
        control.colorPicker.value = fullColorForPicker(STANDARD_MAPPINGS[code]);
        onColorChange(control);
      }
      applied += 1;
    }
  }
  renderDetails();
  updateStats();
  setCustomStatus(`Đã gán mã loại đất ${code} cho ${applied} nhóm mở khóa.`);
}

let activeComboPopup = null;
let activeComboInput = null;

function closeComboPopup() {
  if (activeComboPopup) {
    activeComboPopup.remove();
    activeComboPopup = null;
    activeComboInput = null;
  }
}

function getAllLandCodeOptions(includeAllOption = false) {
  const fileCodes = [...new Set(state.placemarks.filter(pm => pm.landType).map(pm => pm.landType.toUpperCase()))].sort();
  const allCodes = [...new Set([...fileCodes, ...Object.keys(STANDARD_MAPPINGS)])];
  const items = [];
  if (includeAllOption) {
    items.push({ code: '(Tất cả loại đất)', color: null, desc: 'Không lọc theo mã đất' });
  }
  for (const code of allCodes) {
    items.push({
      code,
      color: STANDARD_MAPPINGS[code] || null,
      desc: LAND_DESCRIPTIONS[code] || (fileCodes.includes(code) ? 'Mã có trong tệp KML' : '')
    });
  }
  return items;
}

function getAllColorOptions() {
  const colors = [...new Set(state.placemarks.filter(pm => pm.color).map(pm => pm.color.toLowerCase()))].sort();
  const items = [{ code: '(Tất cả màu)', color: null, desc: 'Không lọc theo màu sắc' }];
  for (const c of colors) {
    items.push({ code: c, color: safeColor(c), desc: 'Màu có trong tệp KML' });
  }
  return items;
}

function openComboPopup(input, items, filterText = '') {
  if (input.disabled) return;
  closeComboPopup();
  const query = filterText.trim().toLowerCase();
  const filtered = query
    ? items.filter(item => item.code.toLowerCase().includes(query) || (item.desc && item.desc.toLowerCase().includes(query)))
    : items;
  if (!filtered.length) return;

  const popup = document.createElement('div');
  popup.className = 'combo-popup';
  const currentVal = input.value.trim().toUpperCase();
  let activeEl = null;

  for (const item of filtered) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'combo-option';
    if (item.code.toUpperCase() === currentVal) {
      btn.classList.add('is-active');
      activeEl = btn;
    }
    if (item.color) {
      const swatch = document.createElement('span');
      swatch.className = 'combo-option-swatch';
      swatch.style.backgroundColor = safeColor(item.color);
      btn.appendChild(swatch);
    }
    const codeSpan = document.createElement('span');
    codeSpan.className = 'combo-option-code';
    codeSpan.textContent = item.code;
    btn.appendChild(codeSpan);

    if (item.desc) {
      const descSpan = document.createElement('span');
      descSpan.className = 'combo-option-desc';
      descSpan.textContent = item.desc;
      btn.appendChild(descSpan);
    }

    btn.addEventListener('mousedown', event => {
      event.preventDefault();
      input.value = item.code;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
      closeComboPopup();
    });
    popup.appendChild(btn);
  }

  const host = input.closest('dialog') || document.body;
  host.appendChild(popup);
  activeComboPopup = popup;
  activeComboInput = input;

  const rect = input.getBoundingClientRect();
  const popupHeight = Math.min(280, popup.scrollHeight);
  const spaceBelow = window.innerHeight - rect.bottom - 8;
  const top = spaceBelow >= popupHeight || rect.top < popupHeight
    ? rect.bottom + 4
    : Math.max(8, rect.top - popupHeight - 4);
  const left = Math.min(rect.left, window.innerWidth - Math.max(rect.width, 260) - 8);

  popup.style.top = `${top}px`;
  popup.style.left = `${Math.max(8, left)}px`;
  popup.style.minWidth = `${Math.max(rect.width, 260)}px`;

  if (activeEl) {
    activeEl.scrollIntoView({ block: 'nearest' });
  }
}

function wireLandTypeCombo(input, toggleBtn, getItemsFn = () => getAllLandCodeOptions(false)) {
  if (!input) return;
  if (toggleBtn) {
    toggleBtn.addEventListener('mousedown', event => {
      event.preventDefault();
      event.stopPropagation();
      if (activeComboPopup && activeComboInput === input) {
        closeComboPopup();
      } else {
        input.focus();
        openComboPopup(input, getItemsFn(), '');
      }
    });
  }
  input.addEventListener('click', event => {
    event.stopPropagation();
    openComboPopup(input, getItemsFn(), '');
  });
  input.addEventListener('input', () => {
    openComboPopup(input, getItemsFn(), input.value);
  });
  input.addEventListener('keydown', event => {
    if (event.key === 'Escape' || event.key === 'Tab' || event.key === 'Enter') {
      closeComboPopup();
    } else if (event.key === 'ArrowDown' && !activeComboPopup) {
      openComboPopup(input, getItemsFn(), '');
    }
  });
}

function updateFilterOptions() {
  const landTypes = [...new Set(state.placemarks.filter(pm => pm.landType).map(pm => pm.landType.toUpperCase()))].sort();
  els.quickDeleteLandType.replaceChildren();
  const quickValues = [...new Set([...landTypes, ...Object.keys(STANDARD_MAPPINGS)])];
  for (const value of quickValues) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = LAND_DESCRIPTIONS[value] ? `${value} — ${LAND_DESCRIPTIONS[value]}` : value;
    els.quickDeleteLandType.appendChild(option);
  }
}

function fillDatalist(list, values) {
  list.replaceChildren();
  for (const value of values) {
    const option = document.createElement('option');
    option.value = value;
    list.appendChild(option);
  }
}

function getFilterMatches() {
  const geometry = els.filterGeometry.value;
  const landType = els.filterLandType.value.trim().toUpperCase();
  const color = els.filterColor.value.trim().toLowerCase();
  const name = els.filterName.value.trim().toLowerCase();
  const pointsOp = els.filterPointsOp.value;
  let pointsLimit = null;
  if (!pointsOp.startsWith('(Không')) {
    const parsed = Number.parseInt(els.filterPointsValue.value.trim(), 10);
    if (Number.isFinite(parsed)) pointsLimit = parsed;
  }
  const matches = [];
  state.placemarks.forEach((pm, index) => {
    if (geometry.startsWith('Polygon') && pm.origType !== 'Polygon') return;
    if (geometry.startsWith('LineString') && pm.origType !== 'LineString') return;
    if (geometry.startsWith('Point') && pm.origType !== 'Point') return;
    if (landType !== '(TẤT CẢ LOẠI ĐẤT)' && pm.landType.toUpperCase() !== landType) return;
    if (color !== '(tất cả màu)' && pm.color.toLowerCase() !== color) return;
    if (name && !pm.name.toLowerCase().includes(name)) return;
    if (pointsLimit !== null) {
      if (pointsOp.startsWith('<=') && !(pm.coordsCount <= pointsLimit)) return;
      if (pointsOp.startsWith('>=') && !(pm.coordsCount >= pointsLimit)) return;
      if (pointsOp.startsWith('=') && !(pm.coordsCount === pointsLimit)) return;
    }
    matches.push(index);
  });
  return matches;
}

function updateFilterMatched() {
  const matches = getFilterMatches();
  els.filterMatched.innerHTML = `${ICONS.filter}<span>Khớp điều kiện: <strong>${matches.length.toLocaleString('en-US')}</strong> / ${state.placemarks.length.toLocaleString('en-US')} đối tượng</span>`;
}

function markFilterMatches(value) {
  const matches = getFilterMatches();
  if (!matches.length) { notify('Không có đối tượng nào phù hợp với điều kiện lọc!'); return; }
  for (const index of matches) state.placemarks[index].markedDelete = value;
  const touched = new Set(matches.map(index => keyFor(state.placemarks[index].origType, state.placemarks[index].color, state.placemarks[index].landType)));
  for (const control of state.groupControls) {
    const key = keyFor(control.group.orig_type, control.group.color, control.group.land_type);
    if (!touched.has(key)) continue;
    if (value) {
      const allMarked = state.placemarks.filter(pm => keyFor(pm.origType, pm.color, pm.landType) === key).every(pm => pm.markedDelete);
      if (allMarked) control.delete.checked = true;
    } else {
      control.delete.checked = false;
      if (control.geometry.value === DELETE_GEOM_VALUE) control.geometry.value = control.group.orig_type;
    }
    syncGroupControl(control, false);
  }
  renderDetails();
  updateStats();
  notify(value ? `Đã đánh dấu XÓA thành công ${matches.length.toLocaleString('en-US')} đối tượng!\n\n(Các đối tượng sẽ được xóa khi bạn bấm lưu file)` : `Đã hủy bỏ đánh dấu xóa cho ${matches.length.toLocaleString('en-US')} đối tượng!`, value ? 'Đã đánh dấu XÓA' : 'Đã hủy XÓA');
  els.filterDialog.close();
}

function openFilter() {
  els.filterGeometry.value = '(Tất cả kiểu)';
  els.filterLandType.value = '(Tất cả loại đất)';
  els.filterColor.value = '(Tất cả màu)';
  els.filterName.value = '';
  els.filterPointsOp.value = '(Không lọc số đỉnh)';
  els.filterPointsValue.value = '2';
  updateFilterMatched();
  if (typeof els.filterDialog.showModal === 'function') els.filterDialog.showModal();
  else els.filterDialog.setAttribute('open', '');
}

function closeFilter() {
  if (els.filterDialog.open) els.filterDialog.close();
  else els.filterDialog.removeAttribute('open');
}

/* =====================================================================
   PHÁT HIỆN & LỌC XÓA NÉT TRÙNG / ĐÈ LÊN NHAU (DUPLICATE & OVERLAP ENGINE v2)
   ===================================================================== */

function getDuplicateOptions() {
  const mode = els.dupMode ? els.dupMode.value : 'all_segments';
  const actionType = els.dupActionType ? els.dupActionType.value : 'trim_and_delete';
  const scope = els.dupScope ? els.dupScope.value : 'cross_type';
  const tolRaw = els.dupTolerance ? Number(els.dupTolerance.value) : 0.3;
  const toleranceMeters = Number.isFinite(tolRaw) && tolRaw >= 0 ? tolRaw : 0.3;
  const priority = els.dupPriority ? els.dupPriority.value : 'keep_first';
  const sameLandTypeOnly = Boolean(els.dupSameLand?.checked);
  const ignoreZ = els.dupIgnoreZ ? Boolean(els.dupIgnoreZ.checked) : true;
  const cleanInternal = els.dupCleanInternal ? Boolean(els.dupCleanInternal.checked) : true;
  return { mode, actionType, scope, toleranceMeters, priority, sameLandTypeOnly, ignoreZ, cleanInternal };
}

function metricDistance(a, b, ignoreZ = true) {
  const dx = a.mx - b.mx;
  const dy = a.my - b.my;
  if (ignoreZ) return Math.hypot(dx, dy);
  const dz = a.mz - b.mz;
  return Math.hypot(dx, dy, dz);
}

function pointToSegmentDistance2D(pt, seg) {
  const dx = pt.mx - seg.a.mx;
  const dy = pt.my - seg.a.my;
  const t = Math.max(0, Math.min(seg.len, dx * seg.ux + dy * seg.uy));
  const projX = seg.a.mx + t * seg.ux;
  const projY = seg.a.my + t * seg.uy;
  return Math.hypot(pt.mx - projX, pt.my - projY);
}

function interpolatePointOnSegment(seg, ratio) {
  const r = Math.max(0, Math.min(1, ratio));
  if (r <= 1e-6) return seg.a;
  if (r >= 1 - 1e-6) return seg.b;
  const lon = seg.a.lon + r * (seg.b.lon - seg.a.lon);
  const lat = seg.a.lat + r * (seg.b.lat - seg.a.lat);
  const z = seg.a.z + r * (seg.b.z - seg.a.z);
  const mx = seg.a.mx + r * (seg.b.mx - seg.a.mx);
  const my = seg.a.my + r * (seg.b.my - seg.a.my);
  const mz = seg.a.mz + r * (seg.b.mz - seg.a.mz);
  const hasZ = seg.a.token.split(',').length >= 3;
  const token = hasZ
    ? `${lon.toFixed(10)},${lat.toFixed(10)},${z.toFixed(3)}`
    : `${lon.toFixed(10)},${lat.toFixed(10)}`;
  return { lon, lat, z, mx, my, mz, token };
}

function findReferenceOrigin(placemarks) {
  for (const pm of placemarks) {
    if (!pm.rawCoords) continue;
    const first = pm.rawCoords.trim().split(/\s+/)[0];
    if (!first) continue;
    const parts = first.split(',');
    if (parts.length < 2) continue;
    const lon = parseStrictFloat(parts[0]);
    const lat = parseStrictFloat(parts[1]);
    if (Number.isFinite(lon) && Number.isFinite(lat)) {
      return { lon0: lon, lat0: lat };
    }
  }
  return { lon0: 105.0, lat0: 16.0 };
}

function buildGeometryRecords(options) {
  const { lon0, lat0 } = findReferenceOrigin(state.placemarks);
  const R = 6378137.0;
  const cosLat0 = Math.max(0.01, Math.cos((lat0 * Math.PI) / 180));
  const degToMeterX = (Math.PI / 180) * R * cosLat0;
  const degToMeterY = (Math.PI / 180) * R;
  const vertexEps = Math.max(Math.min(options.toleranceMeters * 0.25, 0.02), 1e-4);
  const eps = Math.max(options.toleranceMeters, 1e-4);

  const records = [];
  let objectsWithIssues = 0;
  let totalDupVertices = 0;
  let totalFoldBacks = 0;

  for (let index = 0; index < state.placemarks.length; index += 1) {
    const pm = state.placemarks[index];
    const tokens = pm.rawCoords ? pm.rawCoords.trim().split(/\s+/).filter(Boolean) : [];
    const rawPts = [];
    for (const token of tokens) {
      const parts = token.split(',');
      if (parts.length < 2) continue;
      const lon = parseStrictFloat(parts[0]);
      const lat = parseStrictFloat(parts[1]);
      if (!Number.isFinite(lon) || !Number.isFinite(lat)) continue;
      const z = parts.length >= 3 ? parseStrictFloat(parts[2]) : 0;
      rawPts.push({
        lon,
        lat,
        z: Number.isFinite(z) ? z : 0,
        mx: (lon - lon0) * degToMeterX,
        my: (lat - lat0) * degToMeterY,
        mz: Number.isFinite(z) ? z : 0,
        token
      });
    }

    const dedupPts = [];
    let dupVertices = 0;
    for (const pt of rawPts) {
      if (!dedupPts.length || metricDistance(pt, dedupPts[dedupPts.length - 1], options.ignoreZ) > vertexEps) {
        dedupPts.push(pt);
      } else {
        dupVertices += 1;
      }
    }

    const pts = [];
    let foldBacks = 0;
    for (const pt of dedupPts) {
      pts.push(pt);
      while (pts.length >= 3 && metricDistance(pts[pts.length - 1], pts[pts.length - 3], options.ignoreZ) <= vertexEps) {
        pts.splice(pts.length - 2, 2);
        foldBacks += 1;
      }
    }

    if (dupVertices > 0 || foldBacks > 0) {
      objectsWithIssues += 1;
      totalDupVertices += dupVertices;
      totalFoldBacks += foldBacks;
    }

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const pt of pts) {
      if (pt.mx < minX) minX = pt.mx;
      if (pt.my < minY) minY = pt.my;
      if (pt.mx > maxX) maxX = pt.mx;
      if (pt.my > maxY) maxY = pt.my;
    }

    const hasClosingDuplicate = pts.length >= 3 && metricDistance(pts[0], pts[pts.length - 1], options.ignoreZ) <= Math.max(vertexEps, 0.05);
    const isClosed = pm.origType === 'Polygon' || (pts.length >= 4 && hasClosingDuplicate);
    const ringPts = isClosed
      ? (hasClosingDuplicate ? pts.slice(0, -1) : pts.slice())
      : [];

    const segments = [];
    let totalLen = 0;
    if (pts.length >= 2) {
      const segSource = (pm.origType === 'Polygon' && !hasClosingDuplicate && pts.length >= 3)
        ? [...pts, pts[0]]
        : pts;
      for (let i = 0; i < segSource.length - 1; i += 1) {
        const a = segSource[i];
        const b = segSource[i + 1];
        const len = Math.hypot(b.mx - a.mx, b.my - a.my);
        if (len <= 1e-4) continue;
        segments.push({
          a,
          b,
          len,
          ux: (b.mx - a.mx) / len,
          uy: (b.my - a.my) / len,
          minX: Math.min(a.mx, b.mx),
          minY: Math.min(a.my, b.my),
          maxX: Math.max(a.mx, b.mx),
          maxY: Math.max(a.my, b.my),
          ownerIndex: index,
          segIdx: segments.length,
          landType: pm.landType,
          origType: pm.origType
        });
        totalLen += len;
      }
    }

    records.push({
      index,
      pm,
      pts,
      ringPts,
      isClosed,
      segments,
      totalLen,
      minX,
      minY,
      maxX,
      maxY,
      dupVertices,
      foldBacks
    });
  }

  state.dupInternalStats = {
    objectsWithIssues,
    dupVertices: totalDupVertices,
    foldBacks: totalFoldBacks
  };

  return { records, eps };
}

function cleanCoordinatesText(rawText, origType, tolMeters = 0.01, ignoreZ = true) {
  const trimmed = String(rawText || '').trim();
  if (!trimmed) return { text: '', removedCount: 0 };
  const tokens = trimmed.split(/\s+/).filter(Boolean);
  if (tokens.length <= 2) return { text: trimmed, removedCount: 0 };

  const R = 6378137.0;
  let lon0 = null;
  let lat0 = null;
  let degToMeterX = 111319.49;
  let degToMeterY = 111319.49;
  const eps = Math.max(Math.min(tolMeters, 0.05), 1e-4);

  const parsed = [];
  for (const token of tokens) {
    const parts = token.split(',');
    const lon = parts.length >= 2 ? parseStrictFloat(parts[0]) : NaN;
    const lat = parts.length >= 2 ? parseStrictFloat(parts[1]) : NaN;
    const z = parts.length >= 3 ? parseStrictFloat(parts[2]) : 0;
    if (!Number.isFinite(lon) || !Number.isFinite(lat)) {
      return { text: trimmed, removedCount: 0 };
    }
    if (lon0 === null) {
      lon0 = lon;
      lat0 = lat;
      const cosLat0 = Math.max(0.01, Math.cos((lat0 * Math.PI) / 180));
      degToMeterX = (Math.PI / 180) * R * cosLat0;
      degToMeterY = (Math.PI / 180) * R;
    }
    parsed.push({
      token,
      mx: (lon - lon0) * degToMeterX,
      my: (lat - lat0) * degToMeterY,
      mz: Number.isFinite(z) ? z : 0
    });
  }

  const dedup = [];
  for (const pt of parsed) {
    if (!dedup.length || metricDistance(pt, dedup[dedup.length - 1], ignoreZ) > eps) {
      dedup.push(pt);
    }
  }

  const minRequired = origType === 'Polygon' ? 4 : 2;
  const cleaned = [];
  for (const pt of dedup) {
    cleaned.push(pt);
    while (
      cleaned.length >= 3 &&
      metricDistance(cleaned[cleaned.length - 1], cleaned[cleaned.length - 3], ignoreZ) <= eps
    ) {
      cleaned.splice(cleaned.length - 2, 2);
    }
  }

  if (origType === 'Polygon' && cleaned.length >= 3) {
    if (metricDistance(cleaned[0], cleaned[cleaned.length - 1], ignoreZ) > eps) {
      cleaned.push(cleaned[0]);
    } else {
      cleaned[cleaned.length - 1] = cleaned[0];
    }
  }

  if (cleaned.length < minRequired) {
    return { text: trimmed, removedCount: 0 };
  }
  const removedCount = Math.max(0, parsed.length - cleaned.length);
  return {
    text: cleaned.map(p => p.token).join(' '),
    removedCount
  };
}

function checkExactVertexMatch(gA, gB, eps, ignoreZ) {
  if (!gA.pts.length || !gB.pts.length) return null;
  if (gA.segments.length === 0 && gB.segments.length === 0) {
    if (metricDistance(gA.pts[0], gB.pts[0], ignoreZ) <= eps) {
      return { dir: 'same' };
    }
    return null;
  }

  if (Math.abs(gA.totalLen - gB.totalLen) > eps * Math.max(4, gA.segments.length + 1)) {
    return null;
  }

  if (!gA.isClosed && !gB.isClosed && gA.pts.length === gB.pts.length) {
    const n = gA.pts.length;
    let forward = true;
    for (let k = 0; k < n; k += 1) {
      if (metricDistance(gA.pts[k], gB.pts[k], ignoreZ) > eps) {
        forward = false;
        break;
      }
    }
    if (forward) return { dir: 'same' };

    let reverse = true;
    for (let k = 0; k < n; k += 1) {
      if (metricDistance(gA.pts[k], gB.pts[n - 1 - k], ignoreZ) > eps) {
        reverse = false;
        break;
      }
    }
    if (reverse) return { dir: 'reverse' };
  }

  if (gA.isClosed && gB.isClosed && gA.ringPts.length >= 3 && gA.ringPts.length === gB.ringPts.length) {
    const m = gA.ringPts.length;
    for (let s = 0; s < m; s += 1) {
      if (metricDistance(gA.ringPts[0], gB.ringPts[s], ignoreZ) > eps) continue;
      let fwd = true;
      for (let k = 1; k < m; k += 1) {
        if (metricDistance(gA.ringPts[k], gB.ringPts[(s + k) % m], ignoreZ) > eps) {
          fwd = false;
          break;
        }
      }
      if (fwd) return { dir: s === 0 ? 'same' : 'cyclic' };

      let rev = true;
      for (let k = 1; k < m; k += 1) {
        if (metricDistance(gA.ringPts[k], gB.ringPts[(s - k + m) % m], ignoreZ) > eps) {
          rev = false;
          break;
        }
      }
      if (rev) return { dir: 'reverse' };
    }
  }

  return null;
}

/**
 * Tính khoảng chiếu [u0, u1] trên đoạn s = (A -> B, dài L) bị đè bởi đoạn e = (C -> D)
 * trong phạm vi sai số khoảng cách eps (mét).
 */
function computeSegmentOverlapInterval(s, e, eps, ignoreZ = true) {
  const L = s.len;
  if (L <= 1e-4 || e.len <= 1e-4) return null;

  const dCx = e.a.mx - s.a.mx;
  const dCy = e.a.my - s.a.my;
  const dDx = e.b.mx - s.a.mx;
  const dDy = e.b.my - s.a.my;

  const tC = dCx * s.ux + dCy * s.uy;
  const tD = dDx * s.ux + dDy * s.uy;
  const pC = -dCx * s.uy + dCy * s.ux;
  const pD = -dDx * s.uy + dDy * s.ux;

  // Kiểm tra 1 (Bao lồi Capsule): cả 2 đầu mút của s đều nằm trong ống bán kính eps quanh đoạn e
  const distAtoE = pointToSegmentDistance2D(s.a, e);
  const distBtoE = pointToSegmentDistance2D(s.b, e);
  const cosTheta = Math.abs(s.ux * e.ux + s.uy * e.uy);

  if (distAtoE <= eps && distBtoE <= eps && cosTheta >= 0.85) {
    if (!ignoreZ) {
      if (Math.abs(s.a.mz - e.a.mz) > eps * 2 && Math.abs(s.a.mz - e.b.mz) > eps * 2) return null;
    }
    return [0, L];
  }

  // Kiểm tra 2: cả 2 đầu mút của e đều nằm trong ống bán kính eps quanh đoạn s
  const distCtoS = pointToSegmentDistance2D(e.a, s);
  const distDtoS = pointToSegmentDistance2D(e.b, s);
  const bothEOnS = distCtoS <= eps && distDtoS <= eps && cosTheta >= 0.85;

  // Kiểm tra hướng song song (cho phép lệch góc tới ~20 độ khi một cạnh có đỉnh gãy nhẹ như P3-P4-P5)
  if (!bothEOnS && cosTheta < 0.935 && !(Math.abs(pC) <= eps && Math.abs(pD) <= eps)) {
    return null;
  }

  // Cắt đoạn (tC, pC) -> (tD, pD) vào dải vuông góc |p| <= eps
  let r0 = 0;
  let r1 = 1;
  const dp = pD - pC;
  if (Math.abs(dp) <= 1e-9) {
    if (Math.abs(pC) > eps) return null;
  } else {
    const ra = (-eps - pC) / dp;
    const rb = (eps - pC) / dp;
    r0 = Math.max(0, Math.min(ra, rb));
    r1 = Math.min(1, Math.max(ra, rb));
    if (r1 <= r0) return null;
  }

  const dt = tD - tC;
  const t0 = tC + r0 * dt;
  const t1 = tC + r1 * dt;
  let u0 = Math.max(0, Math.min(t0, t1));
  let u1 = Math.min(L, Math.max(t0, t1));
  const rawSpan = u1 - u0;

  const minRequiredSpan = Math.min(Math.max(eps * 1.4, 0.15), L * 0.35);
  if (rawSpan <= minRequiredSpan) return null;

  if (!ignoreZ) {
    const zs0 = s.a.mz + (u0 / L) * (s.b.mz - s.a.mz);
    const zs1 = s.a.mz + (u1 / L) * (s.b.mz - s.a.mz);
    const ze0 = e.a.mz + r0 * (e.b.mz - e.a.mz);
    const ze1 = e.a.mz + r1 * (e.b.mz - e.a.mz);
    if (Math.abs(zs0 - ze0) > eps * 1.5 || Math.abs(zs1 - ze1) > eps * 1.5) return null;
  }

  // Khử sai số hở đầu mút nhỏ để không tạo mẩu vụn vài cm ở hai đầu đoạn thẳng
  const snapMargin = Math.max(eps * 2.0, 0.30);
  if (u0 <= snapMargin) u0 = 0;
  if (u1 >= L - snapMargin) u1 = L;

  return [u0, u1];
}

function stitchKeptPiecesIntoChains(keptPieces, eps, ignoreZ = true) {
  if (!keptPieces.length) return [];
  const joinTol = Math.max(eps * 1.5, 0.05);
  const pointChains = [];

  for (const piece of keptPieces) {
    if (!pointChains.length) {
      pointChains.push([piece.a, piece.b]);
      continue;
    }
    const lastChain = pointChains[pointChains.length - 1];
    const lastPt = lastChain[lastChain.length - 1];
    if (metricDistance(lastPt, piece.a, ignoreZ) <= joinTol) {
      lastChain.push(piece.b);
    } else {
      pointChains.push([piece.a, piece.b]);
    }
  }

  // Nếu hình gốc là vòng khép kín bị cắt đoạn ở giữa, nối chuỗi cuối với chuỗi đầu qua điểm khép vòng
  if (pointChains.length >= 2) {
    const firstChain = pointChains[0];
    const lastChain = pointChains[pointChains.length - 1];
    const firstPt = firstChain[0];
    const lastPt = lastChain[lastChain.length - 1];
    if (metricDistance(lastPt, firstPt, ignoreZ) <= joinTol) {
      const merged = [...lastChain, ...firstChain.slice(1)];
      pointChains[0] = merged;
      pointChains.pop();
    }
  }

  return pointChains
    .filter(chain => chain.length >= 2)
    .map(chain => chain.map(pt => pt.token).join(' '));
}

function scanDuplicateGeometries(customOptions = null) {
  if (!state.placemarks.length) {
    state.dupItems = [];
    state.dupByTarget.clear();
    state.dupByHost.clear();
    updateDuplicateBadges();
    return [];
  }

  const options = customOptions || getDuplicateOptions();
  const { records, eps } = buildGeometryRecords(options);
  const validRecords = records.filter(r => r.pts.length > 0 && Number.isFinite(r.minX));

  // Sắp xếp thứ tự ưu tiên giữ lại làm bản gốc trước khi đưa vào bể đoạn thẳng (keptPool)
  const orderedRecords = validRecords.slice().sort((a, b) => {
    if (options.scope === 'line_on_polygon') {
      if (a.pm.origType !== b.pm.origType) {
        return a.pm.origType === 'Polygon' ? -1 : 1;
      }
    }
    if (options.priority === 'keep_longest') {
      if (a.pm.origType !== b.pm.origType) {
        if (a.pm.origType === 'Polygon') return -1;
        if (b.pm.origType === 'Polygon') return 1;
      }
      if (Math.abs(b.totalLen - a.totalLen) > eps * 2) {
        return b.totalLen - a.totalLen;
      }
      if (b.pts.length !== a.pts.length) {
        return b.pts.length - a.pts.length;
      }
      return a.index - b.index;
    }
    if (options.priority === 'keep_last') {
      return b.index - a.index;
    }
    // Mặc định keep_first: nếu quét chéo mọi kiểu thì vẫn ưu tiên giữ Vùng (Polygon) trước Đường (LineString)
    if (options.scope === 'cross_type' && a.pm.origType !== b.pm.origType) {
      if (a.pm.origType === 'Polygon') return -1;
      if (b.pm.origType === 'Polygon') return 1;
    }
    return a.index - b.index;
  });

  const keptPool = [];
  const keptWholeRecords = [];
  const detectedItems = [];

  for (const rec of orderedRecords) {
    // 1. Đối tượng dạng Điểm (Point)
    if (rec.segments.length === 0) {
      let matchedHost = null;
      for (const hostRec of keptWholeRecords) {
        if (options.sameLandTypeOnly && hostRec.pm.landType !== rec.pm.landType) continue;
        if (options.scope === 'same_type' && hostRec.pm.origType !== rec.pm.origType) continue;
        if (options.scope === 'line_on_polygon') continue;
        if (metricDistance(rec.pts[0], hostRec.pts[0], options.ignoreZ) <= eps) {
          matchedHost = hostRec;
          break;
        }
      }
      if (matchedHost) {
        detectedItems.push({
          targetIndex: rec.index,
          hostIndex: matchedHost.index,
          hostIndices: [matchedHost.index],
          isFullOverlap: true,
          keptChains: [],
          keptSegmentCount: 0,
          matchType: 'exact_point',
          matchCategory: 'exact',
          matchLabel: 'Điểm trùng khít 100%',
          shortBadge: 'Trùng 100%',
          subText: `Trùng tọa độ điểm với #${matchedHost.index + 1}`,
          overlapRatio: 1,
          sharedSegments: 1,
          totalSegments: 1
        });
      } else {
        keptWholeRecords.push(rec);
      }
      continue;
    }

    // 2. Kiểm tra nhanh trùng khít 100% toàn bộ đỉnh với một đối tượng đã giữ
    let exactHost = null;
    let exactDir = 'same';
    for (const hostRec of keptWholeRecords) {
      if (options.sameLandTypeOnly && hostRec.pm.landType !== rec.pm.landType) continue;
      if (options.scope === 'same_type' && hostRec.pm.origType !== rec.pm.origType) continue;
      if (options.scope === 'line_on_polygon' && !(rec.pm.origType === 'LineString' && hostRec.pm.origType === 'Polygon')) continue;
      if (
        Math.abs(rec.minX - hostRec.minX) > eps ||
        Math.abs(rec.minY - hostRec.minY) > eps ||
        Math.abs(rec.maxX - hostRec.maxX) > eps ||
        Math.abs(rec.maxY - hostRec.maxY) > eps
      ) {
        continue;
      }
      const ex = checkExactVertexMatch(rec, hostRec, eps, options.ignoreZ);
      if (ex) {
        exactHost = hostRec;
        exactDir = ex.dir;
        break;
      }
    }

    if (exactHost) {
      const totalSegs = rec.segments.length;
      const isCross = rec.pm.origType !== exactHost.pm.origType;
      detectedItems.push({
        targetIndex: rec.index,
        hostIndex: exactHost.index,
        hostIndices: [exactHost.index],
        isFullOverlap: true,
        keptChains: [],
        keptSegmentCount: 0,
        matchType: `exact_${exactDir}`,
        matchCategory: isCross ? 'cross' : 'exact',
        matchLabel: isCross
          ? 'Đường trùng khít biên Vùng (100%)'
          : exactDir === 'reverse'
            ? 'Trùng khít 100% (Ngược chiều)'
            : exactDir === 'cyclic'
              ? 'Trùng khít 100% (Lệch đỉnh đầu)'
              : 'Trùng khít 100%',
        shortBadge: 'Trùng 100%',
        subText: `Khớp toàn bộ ${rec.pts.length} đỉnh · Xóa nguyên đối tượng`,
        overlapRatio: 1,
        sharedSegments: totalSegs,
        totalSegments: totalSegs
      });
      continue;
    }

    if (options.mode === 'exact') {
      keptWholeRecords.push(rec);
      for (const s of rec.segments) keptPool.push(s);
      continue;
    }

    // 3. Quét tích lũy từng đoạn thẳng của rec so với toàn bộ bể đoạn thẳng đã vẽ (keptPool)
    const totalSegments = rec.segments.length;
    let sharedSegments = 0;
    let totalCoveredLen = 0;
    const hostWeightByIndex = new Map();
    const keptPieces = [];
    const newlyAddedPoolSegments = [];

    for (let sIdx = 0; sIdx < totalSegments; sIdx += 1) {
      const s = rec.segments[sIdx];
      const L = s.len;
      const rawIntervals = [];

      for (const e of keptPool) {
        if (
          e.maxX < s.minX - eps ||
          e.minX > s.maxX + eps ||
          e.maxY < s.minY - eps ||
          e.minY > s.maxY + eps
        ) {
          continue;
        }
        if (options.sameLandTypeOnly && e.landType !== rec.pm.landType) continue;
        if (options.scope === 'same_type' && e.origType !== rec.pm.origType) continue;
        if (options.scope === 'line_on_polygon' && !(rec.pm.origType === 'LineString' && e.origType === 'Polygon')) continue;

        // Nếu so sánh với đoạn trước của chính cùng đối tượng rec, bỏ qua 2 đoạn kề nhau nối tiếp bình thường
        if (e.ownerIndex === rec.index) {
          const isAdjacent =
            Math.abs(sIdx - e.segIdx) <= 1 ||
            (rec.isClosed && ((sIdx === totalSegments - 1 && e.segIdx === 0) || (sIdx === 0 && e.segIdx === totalSegments - 1)));
          if (isAdjacent) {
            const dot = s.ux * e.ux + s.uy * e.uy;
            // Chỉ bắt nếu 2 đoạn kề nhau gập đè ngược lại 180 độ (dot < -0.92)
            if (dot >= -0.92) continue;
          }
        }

        const interval = computeSegmentOverlapInterval(s, e, eps, options.ignoreZ);
        if (!interval) continue;
        rawIntervals.push({ u0: interval[0], u1: interval[1], hostIndex: e.ownerIndex });
      }

      if (!rawIntervals.length) {
        keptPieces.push({ a: s.a, b: s.b, segIdx: sIdx });
        const poolSeg = { ...s };
        keptPool.push(poolSeg);
        newlyAddedPoolSegments.push(poolSeg);
        continue;
      }

      // Gộp các khoảng bị đè trên đoạn s
      rawIntervals.sort((x, y) => x.u0 - y.u0);
      for (const iv of rawIntervals) {
        const span = Math.max(0, iv.u1 - iv.u0);
        const hostIdx = iv.hostIndex;
        hostWeightByIndex.set(hostIdx, (hostWeightByIndex.get(hostIdx) || 0) + span);
      }

      const merged = [];
      let curStart = rawIntervals[0].u0;
      let curEnd = rawIntervals[0].u1;
      const gapMergeTol = Math.max(eps * 2.0, 0.30);

      for (let k = 1; k < rawIntervals.length; k += 1) {
        const next = rawIntervals[k];
        if (next.u0 <= curEnd + gapMergeTol) {
          if (next.u1 > curEnd) curEnd = next.u1;
        } else {
          merged.push([curStart, curEnd]);
          curStart = next.u0;
          curEnd = next.u1;
        }
      }
      merged.push([curStart, curEnd]);

      let covLen = 0;
      for (const [m0, m1] of merged) covLen += m1 - m0;
      covLen = Math.min(L, covLen);

      const fullSegThreshold = Math.max(L - Math.max(eps * 2.2, 0.35), L * 0.88);
      if (covLen >= fullSegThreshold) {
        sharedSegments += 1;
        totalCoveredLen += L;
        // Đoạn thẳng s bị đè 100% -> loại bỏ hoàn toàn, không thêm vào keptPieces hay keptPool
        continue;
      }

      // Đoạn thẳng s bị đè một phần -> cắt bỏ phần bị đè, chỉ giữ lại các phần [v0, v1] chưa bị đè
      totalCoveredLen += covLen;
      if (covLen >= Math.max(eps * 1.8, 0.25)) {
        sharedSegments += 1;
      }

      const uncovered = [];
      let cursor = 0;
      const minKeepPieceLen = Math.max(eps * 2.2, 0.35);
      for (const [m0, m1] of merged) {
        if (m0 - cursor > minKeepPieceLen) {
          uncovered.push([cursor, m0]);
        }
        cursor = Math.max(cursor, m1);
      }
      if (L - cursor > minKeepPieceLen) {
        uncovered.push([cursor, L]);
      }

      for (const [v0, v1] of uncovered) {
        const pStart = interpolatePointOnSegment(s, v0 / L);
        const pEnd = interpolatePointOnSegment(s, v1 / L);
        const subLen = Math.hypot(pEnd.mx - pStart.mx, pEnd.my - pStart.my);
        if (subLen <= 1e-4) continue;
        keptPieces.push({ a: pStart, b: pEnd, segIdx: sIdx });
        const poolSeg = {
          a: pStart,
          b: pEnd,
          len: subLen,
          ux: (pEnd.mx - pStart.mx) / subLen,
          uy: (pEnd.my - pStart.my) / subLen,
          minX: Math.min(pStart.mx, pEnd.mx),
          minY: Math.min(pStart.my, pEnd.my),
          maxX: Math.max(pStart.mx, pEnd.mx),
          maxY: Math.max(pStart.my, pEnd.my),
          ownerIndex: rec.index,
          segIdx: sIdx,
          landType: rec.pm.landType,
          origType: rec.pm.origType
        };
        keptPool.push(poolSeg);
        newlyAddedPoolSegments.push(poolSeg);
      }
    }

    if (sharedSegments === 0) {
      keptWholeRecords.push(rec);
      continue;
    }

    const lengthRatio = rec.totalLen > 0 ? Math.min(1, totalCoveredLen / rec.totalLen) : 1;
    const segRatio = totalSegments > 0 ? sharedSegments / totalSegments : 1;
    const isFullOverlap = keptPieces.length === 0 || lengthRatio >= 0.96;

    // Kiểm tra điều kiện lọc theo Chế độ (mode)
    let matchesMode = true;
    if (options.mode === 'all_overlap' && !isFullOverlap) matchesMode = false;
    if (options.mode === 'partial_50' && lengthRatio < 0.5 && segRatio < 0.5) matchesMode = false;
    // Với Polygon (Vùng) chưa chuyển sang Đường, không cắt cạnh vùng liền kề trừ khi trùng >= 90% hoặc người dùng chọn xóa nguyên đối tượng
    if (
      rec.pm.origType === 'Polygon' &&
      !isFullOverlap &&
      lengthRatio < 0.90 &&
      options.actionType !== 'delete_whole_object'
    ) {
      matchesMode = false;
    }

    if (!matchesMode) {
      // Khôi phục toàn bộ đoạn của rec vào keptPool vì rec không nằm trong diện lọc
      for (const added of newlyAddedPoolSegments) {
        const idx = keptPool.indexOf(added);
        if (idx !== -1) keptPool.splice(idx, 1);
      }
      for (const s of rec.segments) keptPool.push(s);
      keptWholeRecords.push(rec);
      continue;
    }

    // Nếu người dùng chọn Xóa nguyên cả đối tượng (delete_whole_object), rút các đoạn không trùng của rec ra khỏi keptPool
    if (options.actionType === 'delete_whole_object' && !isFullOverlap) {
      for (const added of newlyAddedPoolSegments) {
        const idx = keptPool.indexOf(added);
        if (idx !== -1) keptPool.splice(idx, 1);
      }
    }

    // Xác định danh sách bản gốc (hostIndices) mà rec đè lên
    const sortedHosts = Array.from(hostWeightByIndex.entries())
      .sort((a, b) => b[1] - a[1])
      .map(entry => entry[0]);
    const externalHosts = sortedHosts.filter(h => h !== rec.index);
    const primaryHost = externalHosts.length ? externalHosts[0] : rec.index;
    const hostIndices = externalHosts.length ? externalHosts : [rec.index];

    const keptChains = isFullOverlap ? [] : stitchKeptPiecesIntoChains(keptPieces, eps, options.ignoreZ);
    const pct = Math.round(lengthRatio * 100);
    const hostPm = state.placemarks[primaryHost];
    const isCross = hostPm && rec.pm.origType !== hostPm.origType;
    const isSelfOnly = externalHosts.length === 0;

    let matchCategory = 'contained';
    let matchLabel = '';
    let shortBadge = '';
    let subText = '';

    if (isFullOverlap) {
      matchCategory = isCross ? 'cross' : 'exact';
      matchLabel = isCross
        ? 'Đường đè 100% lên cạnh Vùng'
        : hostIndices.length > 1
          ? `Đè 100% lên ${hostIndices.length} nét lân cận`
          : 'Nét trùng / đè hoàn toàn (100%)';
      shortBadge = 'Đè 100%';
      subText = `Trùng toàn bộ ${totalSegments}/${totalSegments} đoạn (100%) · Sẽ XÓA nguyên đối tượng`;
    } else {
      matchCategory = isCross ? 'cross' : 'partial';
      matchLabel = isSelfOnly
        ? `Nét tự đè nội bộ (${sharedSegments}/${totalSegments} đoạn)`
        : `Đè ${sharedSegments}/${totalSegments} đoạn cạnh (${pct}%)`;
      shortBadge = `Cắt ${sharedSegments} đoạn`;
      subText = options.actionType === 'trim_and_delete'
        ? `Cắt bỏ ${sharedSegments} đoạn bị đè · Giữ lại ${keptPieces.length} đoạn không trùng (${keptChains.length} nét)`
        : `Trùng ${sharedSegments}/${totalSegments} đoạn (${pct}%) · Sẽ XÓA nguyên đối tượng`;
    }

    detectedItems.push({
      targetIndex: rec.index,
      hostIndex: primaryHost,
      hostIndices,
      isFullOverlap,
      keptChains,
      keptSegmentCount: keptPieces.length,
      matchType: isFullOverlap ? 'full_overlap' : 'segment_overlap',
      matchCategory,
      matchLabel,
      shortBadge,
      subText,
      overlapRatio: lengthRatio,
      sharedSegments,
      totalSegments
    });
  }

  const finalItems = detectedItems
    .sort((a, b) => a.targetIndex - b.targetIndex)
    .map((item, idx) => ({
      ...item,
      id: idx + 1,
      selected: true
    }));

  state.dupItems = finalItems;
  rebuildDuplicateMaps();
  updateDuplicateBadges();
  return finalItems;
}

function rebuildDuplicateMaps() {
  state.dupByTarget.clear();
  state.dupByHost.clear();
  for (const item of state.dupItems) {
    state.dupByTarget.set(item.targetIndex, item);
    const hosts = item.hostIndices && item.hostIndices.length ? item.hostIndices : [item.hostIndex];
    for (const hIdx of hosts) {
      if (hIdx === item.targetIndex) continue;
      const list = state.dupByHost.get(hIdx) || [];
      if (!list.includes(item.targetIndex)) list.push(item.targetIndex);
      state.dupByHost.set(hIdx, list);
    }
  }
}

function updateDuplicateBadges() {
  const count = state.dupItems.length;
  if (els.dupToolbarBadge) {
    els.dupToolbarBadge.hidden = !state.document;
    els.dupToolbarBadge.textContent = count.toLocaleString('en-US');
    els.dupToolbarBadge.classList.toggle('is-zero', count === 0);
  }
  if (els.detailDupCount) {
    els.detailDupCount.hidden = !state.document;
    els.detailDupCount.textContent = count.toLocaleString('en-US');
  }
  if (els.detailFilterDup) {
    els.detailFilterDup.classList.toggle('is-active', state.detailOnlyDuplicates);
  }
}

function createDupObjectCell(pmIndex, role, extraHosts = []) {
  const pm = state.placemarks[pmIndex];
  const wrap = document.createElement('div');
  wrap.className = 'dup-obj-cell';
  if (!pm) return wrap;

  const top = document.createElement('div');
  top.className = 'dup-obj-top';

  const idxBadge = document.createElement('span');
  idxBadge.className = `dup-obj-idx ${role === 'delete' ? 'is-delete' : 'is-keep'}`;
  idxBadge.textContent = `#${pmIndex + 1}`;

  const nameSpan = document.createElement('span');
  nameSpan.className = 'dup-obj-name';
  nameSpan.textContent = pm.name;
  nameSpan.title = pm.name;

  top.append(idxBadge, createGeometryBadge(pm.origType), nameSpan);

  if (extraHosts.length > 1) {
    const others = extraHosts.slice(1).map(i => `#${i + 1}`).join(', ');
    const moreBadge = document.createElement('span');
    moreBadge.className = 'code-badge';
    moreBadge.textContent = `+${extraHosts.length - 1} nét (${others})`;
    moreBadge.title = `Đè lên các đối tượng: ${extraHosts.map(i => `#${i + 1}`).join(', ')}`;
    top.appendChild(moreBadge);
  }

  const meta = document.createElement('div');
  meta.className = 'dup-obj-meta';
  meta.innerHTML = `
    <span class="code-badge">${pm.landType}</span>
    <span class="inline-color"><span class="color-dot" style="background:${safeColor(pm.color)}"></span><code>${pm.color}</code></span>
    <span>· <strong>${pm.coordsCount}</strong> đỉnh</span>
  `;

  wrap.append(top, meta);
  return wrap;
}

function updateDuplicateSummaryUI() {
  if (!els.dupSummaryStats) return;
  const total = state.dupItems.length;
  const selectedItems = state.dupItems.filter(item => item.selected);
  const selected = selectedItems.length;
  const options = getDuplicateOptions();
  const fullDeleteCount = selectedItems.filter(i => i.isFullOverlap || options.actionType === 'delete_whole_object').length;
  const trimObjCount = selected - fullDeleteCount;
  const totalOverlappingSegs = selectedItems.reduce((acc, i) => acc + i.sharedSegments, 0);

  if (total === 0) {
    els.dupSummaryStats.innerHTML = `
      <span class="dup-stat-pill is-success">${ICONS.check}<span>Không phát hiện nét trùng / đè nhau theo điều kiện hiện tại</span></span>
    `;
  } else {
    const pills = [
      `<span class="dup-stat-pill is-danger">${ICONS.duplicate}<span>Phát hiện: <strong>${total.toLocaleString('en-US')}</strong> đối tượng (${totalOverlappingSegs.toLocaleString('en-US')} đoạn đè)</span></span>`
    ];
    if (fullDeleteCount > 0) {
      pills.push(`<span class="dup-stat-pill is-danger"><span>Xóa hẳn: <strong>${fullDeleteCount.toLocaleString('en-US')}</strong> nét trùng 100%</span></span>`);
    }
    if (trimObjCount > 0) {
      pills.push(`<span class="dup-stat-pill is-indigo"><span>Cắt bỏ đoạn đè: <strong>${trimObjCount.toLocaleString('en-US')}</strong> đối tượng</span></span>`);
    }
    els.dupSummaryStats.innerHTML = pills.join('');
  }

  if (els.dupCheckAll) {
    els.dupCheckAll.checked = total > 0 && selected === total;
    els.dupCheckAll.indeterminate = selected > 0 && selected < total;
    els.dupCheckAll.disabled = total === 0;
  }

  if (els.dupApplyMarkLabel) {
    if (selected === 0) {
      els.dupApplyMarkLabel.textContent = 'Áp dụng Xóa / Cắt đoạn đè đã chọn';
    } else if (trimObjCount > 0 && fullDeleteCount > 0) {
      els.dupApplyMarkLabel.textContent = `Áp dụng: Xóa ${fullDeleteCount} nét & Cắt đoạn đè ${trimObjCount} nét`;
    } else if (trimObjCount > 0) {
      els.dupApplyMarkLabel.textContent = `Áp dụng Cắt bỏ đoạn đè (${trimObjCount.toLocaleString('en-US')} đối tượng)`;
    } else {
      els.dupApplyMarkLabel.textContent = `Đánh dấu XÓA các nét đã chọn (${fullDeleteCount.toLocaleString('en-US')})`;
    }
  }

  if (els.dupInternalNote) {
    const { objectsWithIssues, dupVertices, foldBacks } = state.dupInternalStats;
    if (objectsWithIssues > 0) {
      els.dupInternalNote.hidden = false;
      els.dupInternalNote.innerHTML = `
        <span>Phát hiện thêm <strong>${objectsWithIssues.toLocaleString('en-US')}</strong> đối tượng có <strong>${dupVertices.toLocaleString('en-US')}</strong> đỉnh trùng liên tiếp (A→A) và <strong>${foldBacks.toLocaleString('en-US')}</strong> đoạn gập đè quay đầu (A→B→A) bên trong cùng đối tượng.</span>
        <span>${els.dupCleanInternal?.checked ? '✓ Sẽ tự động làm sạch khi Lưu file' : 'Tích mục "Tự động dọn đỉnh trùng" ở trên để làm sạch khi Lưu'}</span>
      `;
    } else {
      els.dupInternalNote.hidden = true;
    }
  }
}

function renderDuplicateModal() {
  if (!els.dupTableBody) return;
  els.dupTableBody.replaceChildren();
  const options = getDuplicateOptions();

  if (!state.dupItems.length) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 5;
    td.innerHTML = `
      <div class="dup-empty-state">
        <div class="dup-empty-icon">${ICONS.check}</div>
        <strong>Không tìm thấy nét bị trùng hoặc đè lên nhau</strong>
        <span>Bạn có thể thử tăng "Sai số khoảng cách" lên 50 cm - 1 mét hoặc chọn chế độ "Tất cả nét trùng 100% & Đoạn cạnh đè nhau".</span>
      </div>
    `;
    tr.appendChild(td);
    els.dupTableBody.appendChild(tr);
    updateDuplicateSummaryUI();
    return;
  }

  for (const item of state.dupItems) {
    const tr = document.createElement('tr');
    if (item.selected) tr.classList.add('is-checked');

    const tdCheck = document.createElement('td');
    tdCheck.className = 'dup-col-check';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.className = 'danger-checkbox';
    cb.checked = item.selected;
    cb.title = 'Tích chọn để xử lý nét trùng / đoạn đè này';
    cb.addEventListener('change', () => {
      item.selected = cb.checked;
      tr.classList.toggle('is-checked', item.selected);
      updateDuplicateSummaryUI();
    });
    tdCheck.appendChild(cb);

    const tdTarget = document.createElement('td');
    tdTarget.appendChild(createDupObjectCell(item.targetIndex, 'delete'));

    const tdReason = document.createElement('td');
    const reasonWrap = document.createElement('div');
    reasonWrap.className = 'dup-reason-cell';
    const badge = document.createElement('span');
    badge.className = `dup-reason-badge is-${item.matchCategory}`;
    badge.textContent = item.matchLabel;

    const willDeleteWhole = item.isFullOverlap || options.actionType === 'delete_whole_object';
    const actionTag = document.createElement('span');
    actionTag.className = `dup-action-tag ${willDeleteWhole ? 'is-delete-all' : 'is-trim-seg'}`;
    actionTag.textContent = willDeleteWhole
      ? '✗ Xóa nguyên đối tượng'
      : `✂ Cắt bỏ ${item.sharedSegments} đoạn đè · Giữ ${item.keptSegmentCount} đoạn`;

    const sub = document.createElement('span');
    sub.className = 'dup-reason-sub';
    sub.textContent = item.subText;
    reasonWrap.append(badge, actionTag, sub);
    tdReason.appendChild(reasonWrap);

    const tdHost = document.createElement('td');
    tdHost.appendChild(createDupObjectCell(item.hostIndex, 'keep', item.hostIndices || [item.hostIndex]));

    const tdSwap = document.createElement('td');
    tdSwap.className = 'dup-col-swap';
    const swapBtn = document.createElement('button');
    swapBtn.type = 'button';
    swapBtn.className = 'dup-swap-row-btn';
    swapBtn.textContent = '⇄ Đổi';
    swapBtn.title = `Đổi giữ lại #${item.targetIndex + 1} và chuyển #${item.hostIndex + 1} sang danh sách xử lý`;
    swapBtn.addEventListener('click', () => {
      swapDuplicatePair(item);
    });
    tdSwap.appendChild(swapBtn);

    tr.append(tdCheck, tdTarget, tdReason, tdHost, tdSwap);
    els.dupTableBody.appendChild(tr);
  }

  updateDuplicateSummaryUI();
}

function swapDuplicatePair(item) {
  if (item.targetIndex === item.hostIndex) return;
  const oldTarget = item.targetIndex;
  const oldHost = item.hostIndex;
  item.targetIndex = oldHost;
  item.hostIndex = oldTarget;
  item.hostIndices = [oldTarget];

  for (const other of state.dupItems) {
    if (other !== item && other.hostIndex === oldHost) {
      other.hostIndex = oldTarget;
    }
  }
  rebuildDuplicateMaps();
  renderDuplicateModal();
  renderDetails();
}

function swapAllDuplicatePairs() {
  if (!state.dupItems.length) return;
  const currentPriority = els.dupPriority ? els.dupPriority.value : 'keep_first';
  if (els.dupPriority) {
    els.dupPriority.value = currentPriority === 'keep_last' ? 'keep_first' : 'keep_last';
  }
  scanDuplicateGeometries();
  renderDuplicateModal();
  renderDetails();
  updateStats();
  showToast('Đã đảo chiều Giữ / Xóa', 'Đã quét lại theo thứ tự ưu tiên ngược lại.');
}

function syncGroupsAfterIndividualMark(touchedKeys) {
  for (const control of state.groupControls) {
    const key = keyFor(control.group.orig_type, control.group.color, control.group.land_type);
    if (!touchedKeys.has(key)) continue;
    const groupPms = state.placemarks.filter(pm => keyFor(pm.origType, pm.color, pm.landType) === key);
    const allMarked = groupPms.length > 0 && groupPms.every(pm => pm.markedDelete);
    if (allMarked) {
      control.delete.checked = true;
    } else {
      control.delete.checked = false;
      if (control.geometry.value === DELETE_GEOM_VALUE) {
        control.geometry.value = control.group.orig_type;
      }
    }
    syncGroupControl(control, false);
  }
}

function materializeGroupDeletesIfNeeded() {
  for (const control of state.groupControls) {
    if (!control.delete.checked) continue;
    const key = keyFor(control.group.orig_type, control.group.color, control.group.land_type);
    for (const pm of state.placemarks) {
      if (keyFor(pm.origType, pm.color, pm.landType) === key) {
        pm.markedDelete = true;
      }
    }
  }
}

function applyDuplicateMarks(closeAfter = true) {
  if (!state.dupItems.length) {
    notify('Hiện không có nét trùng / đè nhau nào trong danh sách để xử lý.', 'Thông báo');
    return 0;
  }
  const selectedItems = state.dupItems.filter(item => item.selected);
  if (!selectedItems.length) {
    notify('Vui lòng tích chọn ít nhất một dòng trong bảng để xóa hoặc cắt đoạn đè.', 'Chưa chọn nét cần xử lý');
    return 0;
  }

  const options = getDuplicateOptions();
  materializeGroupDeletesIfNeeded();
  const touchedKeys = new Set();

  // Xóa trạng thái cắt cũ trước khi áp dụng mới
  for (const pm of state.placemarks) {
    pm.trimmedChains = null;
    pm.trimmedRemovedSegments = 0;
  }

  let deletedWholeCount = 0;
  let trimmedObjectCount = 0;
  let trimmedSegmentCount = 0;

  for (const item of state.dupItems) {
    const targetPm = state.placemarks[item.targetIndex];
    if (!targetPm) continue;
    touchedKeys.add(keyFor(targetPm.origType, targetPm.color, targetPm.landType));

    if (!item.selected) {
      targetPm.markedDelete = false;
      targetPm.trimmedChains = null;
      targetPm.trimmedRemovedSegments = 0;
      continue;
    }

    const shouldDeleteWhole =
      item.isFullOverlap ||
      options.actionType === 'delete_whole_object' ||
      !item.keptChains ||
      item.keptChains.length === 0;

    if (shouldDeleteWhole) {
      targetPm.markedDelete = true;
      targetPm.trimmedChains = null;
      targetPm.trimmedRemovedSegments = 0;
      deletedWholeCount += 1;
    } else {
      targetPm.markedDelete = false;
      targetPm.trimmedChains = item.keptChains;
      targetPm.trimmedRemovedSegments = item.sharedSegments;
      trimmedObjectCount += 1;
      trimmedSegmentCount += item.sharedSegments;
    }
  }

  syncGroupsAfterIndividualMark(touchedKeys);
  renderDetails();
  updateStats();

  const totalHandled = deletedWholeCount + trimmedObjectCount;
  setCustomStatus(
    `Đã xử lý ${totalHandled.toLocaleString('en-US')} đối tượng trùng/đè: Xóa hẳn ${deletedWholeCount.toLocaleString('en-US')} nét · Cắt bỏ ${trimmedSegmentCount.toLocaleString('en-US')} đoạn cạnh đè trên ${trimmedObjectCount.toLocaleString('en-US')} đối tượng.`
  );
  showToast(
    'Đã lọc nét trùng & cắt đoạn đè',
    `Xóa hẳn ${deletedWholeCount} nét · Cắt ${trimmedSegmentCount} đoạn đè trên ${trimmedObjectCount} nét`
  );

  if (closeAfter) {
    closeDuplicateFilter();
    notify(
      `Đã áp dụng lọc & loại bỏ toàn bộ nét bị trùng / đè lên nhau!\n\n` +
      `• Xóa nguyên đối tượng (trùng/đè 100%): ${deletedWholeCount.toLocaleString('en-US')} đối tượng\n` +
      `• Cắt bỏ đoạn cạnh bị đè (giữ đoạn độc lập): ${trimmedSegmentCount.toLocaleString('en-US')} đoạn trên ${trimmedObjectCount.toLocaleString('en-US')} đối tượng\n` +
      `• Sai số áp dụng: ${options.toleranceMeters} mét\n` +
      `• Dọn đỉnh trùng nội bộ (A→A): ${els.dupCleanInternal?.checked ? 'Đang bật' : 'Tắt'}\n\n` +
      `Bây giờ bạn hãy bấm "Áp dụng & Ghi đè file KML" hoặc "Lưu thành tệp KML mới…" để tải về tệp KML đã sạch 100% nét đè.`,
      'Đã lọc sạch nét trùng & đoạn đè'
    );
  }
  return totalHandled;
}

function unmarkAllDuplicates() {
  materializeGroupDeletesIfNeeded();
  const touchedKeys = new Set();
  for (const pm of state.placemarks) {
    if (pm.trimmedChains) {
      pm.trimmedChains = null;
      pm.trimmedRemovedSegments = 0;
    }
  }
  for (const item of state.dupItems) {
    const targetPm = state.placemarks[item.targetIndex];
    if (targetPm) {
      targetPm.markedDelete = false;
      touchedKeys.add(keyFor(targetPm.origType, targetPm.color, targetPm.landType));
    }
  }
  syncGroupsAfterIndividualMark(touchedKeys);
  renderDetails();
  updateStats();
  setCustomStatus('Đã hủy toàn bộ đánh dấu xóa và cắt đoạn trùng.');
  showToast('Đã khôi phục nét trùng', 'Các nét trùng và đoạn cắt đã được trả về nguyên trạng.');
}

function openDuplicateFilter() {
  if (!state.document) return;
  scanDuplicateGeometries();
  renderDuplicateModal();
  if (typeof els.duplicateDialog.showModal === 'function') {
    if (!els.duplicateDialog.open) els.duplicateDialog.showModal();
  } else {
    els.duplicateDialog.setAttribute('open', '');
  }
}

function closeDuplicateFilter() {
  if (!els.duplicateDialog) return;
  if (els.duplicateDialog.open) els.duplicateDialog.close();
  else els.duplicateDialog.removeAttribute('open');
}

function openContextMenu(x, y, pm) {
  const menu = els.contextMenu;
  menu.replaceChildren();
  const add = (icon, label, action, isDanger = false) => {
    const button = document.createElement('button');
    button.type = 'button';
    if (isDanger) button.classList.add('ctx-danger');
    const span = document.createElement('span');
    span.textContent = label;
    button.innerHTML = icon;
    button.appendChild(span);
    button.addEventListener('click', () => { action(); menu.hidden = true; });
    menu.appendChild(button);
  };
  add(ICONS.trash, `Đánh dấu xóa các dòng đang chọn (${state.selectedDetail.size})`, () => markSelected(true), true);
  add(ICONS.undo, 'Bỏ đánh dấu xóa các dòng đang chọn', () => markSelected(false));
  const hr = document.createElement('hr');
  menu.appendChild(hr);
  add(ICONS.trash, `Xóa tất cả đối tượng loại đất '${pm.landType}'`, () => batchDeleteByLandType(pm.landType), true);
  add(ICONS.trash, `Xóa tất cả đối tượng kiểu '${pm.origType}'`, () => batchDeleteByGeometry(pm.origType), true);
  add(ICONS.trash, `Xóa tất cả đối tượng màu '${pm.color}'`, () => batchDeleteByColor(pm.color), true);
  const hr2 = document.createElement('hr');
  menu.appendChild(hr2);
  add(ICONS.duplicate, `Lọc & xóa nét bị trùng / đè nhau (${state.dupItems.length})…`, () => openDuplicateFilter());
  menu.hidden = false;
  const rect = menu.getBoundingClientRect();
  menu.style.left = `${Math.min(x, window.innerWidth - rect.width - 6)}px`;
  menu.style.top = `${Math.min(y, window.innerHeight - rect.height - 6)}px`;
}

function appendNsElement(parent, localName) {
  const ns = parent.namespaceURI || parent.ownerDocument.documentElement?.namespaceURI || KML_NS;
  const child = parent.ownerDocument.createElementNS(ns, localName);
  parent.appendChild(child);
  return child;
}

function updateExtendedData(pmElement, targetColor, targetLandType) {
  let ext = directChild(pmElement, 'ExtendedData');
  if (!ext) ext = appendNsElement(pmElement, 'ExtendedData');
  for (const child of Array.from(ext.children)) {
    if (child.getAttribute('name') === 'lantypr' || child.getAttribute('name') === 'linetype') child.remove();
  }
  let colorData = Array.from(ext.children).find(child => (child.localName || child.tagName) === 'Data' && child.getAttribute('name') === 'color');
  if (!colorData) { colorData = appendNsElement(ext, 'Data'); colorData.setAttribute('name', 'color'); }
  let colorValue = directChild(colorData, 'value');
  if (!colorValue) colorValue = appendNsElement(colorData, 'value');
  colorValue.textContent = targetColor;

  let landData = Array.from(ext.children).find(child => (child.localName || child.tagName) === 'Data' && child.getAttribute('name') === 'landType');
  if (!landData) { landData = appendNsElement(ext, 'Data'); landData.setAttribute('name', 'landType'); }
  let landValue = directChild(landData, 'value');
  if (!landValue) landValue = appendNsElement(landData, 'value');
  landValue.textContent = targetLandType.toUpperCase();
}

function getLineToPolyMode() {
  return els.lineToPolyMode ? els.lineToPolyMode.value : 'safe_closed_only';
}

function analyzeLineStringGeometry(rawCoords) {
  const tokens = String(rawCoords || '').trim().split(/\s+/).filter(Boolean);
  if (tokens.length < 2) {
    return { kind: 'invalid_polygon', uniqueVertexCount: tokens.length, areaM2: 0, gapM: 0 };
  }
  const R = 6378137.0;
  let lon0 = null;
  let lat0 = null;
  let degToMeterX = 111319.49;
  let degToMeterY = 111319.49;
  const pts = [];

  for (const token of tokens) {
    const parts = token.split(',');
    if (parts.length < 2) continue;
    const lon = parseStrictFloat(parts[0]);
    const lat = parseStrictFloat(parts[1]);
    if (!Number.isFinite(lon) || !Number.isFinite(lat)) continue;
    if (lon0 === null) {
      lon0 = lon;
      lat0 = lat;
      const cosLat0 = Math.max(0.01, Math.cos((lat0 * Math.PI) / 180));
      degToMeterX = (Math.PI / 180) * R * cosLat0;
      degToMeterY = (Math.PI / 180) * R;
    }
    const mx = (lon - lon0) * degToMeterX;
    const my = (lat - lat0) * degToMeterY;
    if (!pts.length || Math.hypot(mx - pts[pts.length - 1].mx, my - pts[pts.length - 1].my) > 1e-4) {
      pts.push({ mx, my, token });
    }
  }

  if (pts.length < 2) {
    return { kind: 'invalid_polygon', uniqueVertexCount: pts.length, areaM2: 0, gapM: 0 };
  }

  const gapM = Math.hypot(pts[0].mx - pts[pts.length - 1].mx, pts[0].my - pts[pts.length - 1].my);
  const hasClosing = pts.length >= 3 && gapM <= 0.05;
  const ring = hasClosing ? pts.slice(0, -1) : pts;

  let areaSum = 0;
  if (ring.length >= 3) {
    for (let i = 0; i < ring.length; i += 1) {
      const a = ring[i];
      const b = ring[(i + 1) % ring.length];
      areaSum += a.mx * b.my - b.mx * a.my;
    }
  }
  const areaM2 = Math.abs(areaSum) * 0.5;

  if (ring.length < 3 || areaM2 < 0.05) {
    return { kind: 'invalid_polygon', uniqueVertexCount: ring.length, areaM2, gapM };
  }
  if (gapM <= 1.0) {
    return { kind: 'closed_ring', uniqueVertexCount: ring.length, areaM2, gapM };
  }
  return { kind: 'open_polyline', uniqueVertexCount: ring.length, areaM2, gapM };
}

function updateGeometry(pmInfo, pm, targetGeom, lineToPolyMode = 'safe_closed_only') {
  const points = pmInfo.rawCoords.trim() ? pmInfo.rawCoords.trim().split(/\s+/) : [];
  const altitude = pmInfo.altitudeMode;
  if (targetGeom === 'Polygon' && pmInfo.origType === 'LineString') {
    const analysis = pmInfo.lineAnalysis || analyzeLineStringGeometry(pmInfo.rawCoords);
    // Tuyệt đối không biến nét 2 điểm hoặc nét thẳng 0 m² thành Polygon vì phần mềm 3D sẽ xóa bỏ Vùng không hợp lệ
    if (analysis.kind === 'invalid_polygon') {
      return { converted: 0, actualGeom: 'LineString', skippedReason: 'invalid_polygon' };
    }
    // Ở chế độ an toàn, không tự nối chéo đường hở thành tam giác/đa giác sai hình
    if (analysis.kind === 'open_polyline' && lineToPolyMode === 'safe_closed_only') {
      return { converted: 0, actualGeom: 'LineString', skippedReason: 'open_polyline' };
    }
    if (points.length && points[0] !== points[points.length - 1]) points.push(points[0]);
    const line = directChild(pm, 'LineString');
    if (line) line.remove();
    const polygon = appendNsElement(pm, 'Polygon');
    if (altitude) {
      const alt = appendNsElement(polygon, 'altitudeMode');
      alt.textContent = altitude;
    }
    const outer = appendNsElement(polygon, 'outerBoundaryIs');
    const ring = appendNsElement(outer, 'LinearRing');
    const coords = appendNsElement(ring, 'coordinates');
    coords.textContent = points.join(' ');
    return { converted: 1, actualGeom: 'Polygon', skippedReason: null };
  }
  if (targetGeom === 'LineString' && pmInfo.origType === 'Polygon') {
    const polygon = directChild(pm, 'Polygon');
    if (polygon) polygon.remove();
    const line = appendNsElement(pm, 'LineString');
    if (altitude) {
      const alt = appendNsElement(line, 'altitudeMode');
      alt.textContent = altitude;
    }
    const coords = appendNsElement(line, 'coordinates');
    coords.textContent = pmInfo.rawCoords;
    return { converted: 1, actualGeom: 'LineString', skippedReason: null };
  }
  return { converted: 0, actualGeom: pmInfo.origType, skippedReason: null };
}

/**
 * Tái tạo Vùng khép kín từ mạng lưới đường giao nhau (Planar Face Extraction / Polygonize).
 * Tự bắt điểm chữ T, cắt tại giao điểm, trích xuất toàn bộ các thửa khép kín thực sự,
 * đồng thời giữ lại nguyên vẹn mọi nét nhánh cụt không khép kín dạng LineString.
 */
function polygonizeNetworkToPolygons(sourceItems, snapTol = 0.25) {
  if (!sourceItems.length) return { polygons: [], danglingLines: [] };

  const R = 6378137.0;
  let lon0 = null;
  let lat0 = null;
  let degToMeterX = 111319.49;
  let degToMeterY = 111319.49;

  for (const item of sourceItems) {
    const first = String(item.pmInfo.rawCoords || '').trim().split(/\s+/)[0];
    if (!first) continue;
    const parts = first.split(',');
    const lon = parts.length >= 2 ? parseStrictFloat(parts[0]) : NaN;
    const lat = parts.length >= 2 ? parseStrictFloat(parts[1]) : NaN;
    if (Number.isFinite(lon) && Number.isFinite(lat)) {
      lon0 = lon;
      lat0 = lat;
      const cosLat0 = Math.max(0.01, Math.cos((lat0 * Math.PI) / 180));
      degToMeterX = (Math.PI / 180) * R * cosLat0;
      degToMeterY = (Math.PI / 180) * R;
      break;
    }
  }
  if (lon0 === null) return { polygons: [], danglingLines: [] };

  const rawSegments = [];
  for (let sIdx = 0; sIdx < sourceItems.length; sIdx += 1) {
    const item = sourceItems[sIdx];
    const tokens = String(item.pmInfo.rawCoords || '').trim().split(/\s+/).filter(Boolean);
    const pts = [];
    for (const token of tokens) {
      const parts = token.split(',');
      if (parts.length < 2) continue;
      const lon = parseStrictFloat(parts[0]);
      const lat = parseStrictFloat(parts[1]);
      if (!Number.isFinite(lon) || !Number.isFinite(lat)) continue;
      const z = parts.length >= 3 ? parseStrictFloat(parts[2]) : 0;
      const mx = (lon - lon0) * degToMeterX;
      const my = (lat - lat0) * degToMeterY;
      if (!pts.length || Math.hypot(mx - pts[pts.length - 1].mx, my - pts[pts.length - 1].my) > 1e-4) {
        pts.push({ lon, lat, z: Number.isFinite(z) ? z : 0, mx, my, hasZ: parts.length >= 3, token });
      }
    }
    if (pts.length < 2) continue;
    if (item.pmInfo.origType === 'Polygon' && Math.hypot(pts[0].mx - pts[pts.length - 1].mx, pts[0].my - pts[pts.length - 1].my) > 1e-3) {
      pts.push(pts[0]);
    }
    for (let i = 0; i < pts.length - 1; i += 1) {
      const a = pts[i];
      const b = pts[i + 1];
      const len = Math.hypot(b.mx - a.mx, b.my - a.my);
      if (len <= 1e-4) continue;
      rawSegments.push({
        a, b, len,
        ux: (b.mx - a.mx) / len,
        uy: (b.my - a.my) / len,
        minX: Math.min(a.mx, b.mx),
        minY: Math.min(a.my, b.my),
        maxX: Math.max(a.mx, b.mx),
        maxY: Math.max(a.my, b.my),
        sourceIdx: sIdx,
        splits: [0, 1]
      });
    }
  }

  if (!rawSegments.length) return { polygons: [], danglingLines: [] };

  // 1. Thu thập tất cả các điểm đầu mút để bắt giao điểm chữ T (T-junctions)
  const endpoints = [];
  for (const seg of rawSegments) {
    endpoints.push(seg.a, seg.b);
  }

  for (const seg of rawSegments) {
    for (const pt of endpoints) {
      if (pt.mx < seg.minX - snapTol || pt.mx > seg.maxX + snapTol || pt.my < seg.minY - snapTol || pt.my > seg.maxY + snapTol) {
        continue;
      }
      const dx = pt.mx - seg.a.mx;
      const dy = pt.my - seg.a.my;
      const tProj = dx * seg.ux + dy * seg.uy;
      if (tProj <= snapTol || tProj >= seg.len - snapTol) continue;
      const perp = Math.abs(-dx * seg.uy + dy * seg.ux);
      if (perp <= snapTol) {
        seg.splits.push(tProj / seg.len);
      }
    }
  }

  // 2. Tìm tất cả các giao điểm cắt chéo giữa 2 đoạn thẳng
  for (let i = 0; i < rawSegments.length; i += 1) {
    const s1 = rawSegments[i];
    for (let j = i + 1; j < rawSegments.length; j += 1) {
      const s2 = rawSegments[j];
      if (s2.maxX < s1.minX - snapTol || s2.minX > s1.maxX + snapTol || s2.maxY < s1.minY - snapTol || s2.minY > s1.maxY + snapTol) {
        continue;
      }
      const dx1 = s1.b.mx - s1.a.mx;
      const dy1 = s1.b.my - s1.a.my;
      const dx2 = s2.b.mx - s2.a.mx;
      const dy2 = s2.b.my - s2.a.my;
      const denom = dx1 * dy2 - dy1 * dx2;
      if (Math.abs(denom) <= 1e-8) continue;

      const qpx = s2.a.mx - s1.a.mx;
      const qpy = s2.a.my - s1.a.my;
      const t = (qpx * dy2 - qpy * dx2) / denom;
      const u = (qpx * dy1 - qpy * dx1) / denom;

      const tTol = snapTol / Math.max(s1.len, 1e-3);
      const uTol = snapTol / Math.max(s2.len, 1e-3);
      if (t >= -tTol && t <= 1 + tTol && u >= -uTol && u <= 1 + uTol) {
        const tc = Math.max(0, Math.min(1, t));
        const uc = Math.max(0, Math.min(1, u));
        if (tc > 1e-5 && tc < 1 - 1e-5) s1.splits.push(tc);
        if (uc > 1e-5 && uc < 1 - 1e-5) s2.splits.push(uc);
      }
    }
  }

  // 3. Hàn cụm đỉnh trong phạm vi snapTol để tạo đồ thị phẳng sạch
  const nodes = [];
  function getOrCreateNode(pt) {
    for (let i = 0; i < nodes.length; i += 1) {
      if (Math.hypot(nodes[i].mx - pt.mx, nodes[i].my - pt.my) <= snapTol) {
        return i;
      }
    }
    const id = nodes.length;
    nodes.push({ id, mx: pt.mx, my: pt.my, lon: pt.lon, lat: pt.lat, z: pt.z, hasZ: pt.hasZ, token: pt.token });
    return id;
  }

  function interpRawPoint(seg, r) {
    if (r <= 1e-5) return seg.a;
    if (r >= 1 - 1e-5) return seg.b;
    const lon = seg.a.lon + r * (seg.b.lon - seg.a.lon);
    const lat = seg.a.lat + r * (seg.b.lat - seg.a.lat);
    const z = seg.a.z + r * (seg.b.z - seg.a.z);
    const mx = seg.a.mx + r * (seg.b.mx - seg.a.mx);
    const my = seg.a.my + r * (seg.b.my - seg.a.my);
    const hasZ = seg.a.hasZ || seg.b.hasZ;
    const token = hasZ
      ? `${lon.toFixed(10)},${lat.toFixed(10)},${z.toFixed(3)}`
      : `${lon.toFixed(10)},${lat.toFixed(10)}`;
    return { lon, lat, z, mx, my, hasZ, token };
  }

  const edgeMap = new Map();
  for (const seg of rawSegments) {
    seg.splits.sort((a, b) => a - b);
    const uniqSplits = [0];
    for (const r of seg.splits) {
      const clamped = Math.max(0, Math.min(1, r));
      if (clamped - uniqSplits[uniqSplits.length - 1] > 1e-4 / Math.max(seg.len, 1)) {
        uniqSplits.push(clamped);
      }
    }
    if (1 - uniqSplits[uniqSplits.length - 1] > 1e-5) uniqSplits.push(1);
    else uniqSplits[uniqSplits.length - 1] = 1;

    for (let k = 0; k < uniqSplits.length - 1; k += 1) {
      const p0 = interpRawPoint(seg, uniqSplits[k]);
      const p1 = interpRawPoint(seg, uniqSplits[k + 1]);
      const u = getOrCreateNode(p0);
      const v = getOrCreateNode(p1);
      if (u === v) continue;
      const a = Math.min(u, v);
      const b = Math.max(u, v);
      const key = `${a}:${b}`;
      let edge = edgeMap.get(key);
      if (!edge) {
        const len = Math.hypot(nodes[b].mx - nodes[a].mx, nodes[b].my - nodes[a].my);
        edge = { a, b, len, sources: new Set(), active: true };
        edgeMap.set(key, edge);
      }
      edge.sources.add(seg.sourceIdx);
    }
  }

  // 4. Tỉa các nhánh cụt (đỉnh bậc 1) để giữ lại nguyên vẹn dạng LineString
  const adjSet = Array.from({ length: nodes.length }, () => new Set());
  for (const edge of edgeMap.values()) {
    adjSet[edge.a].add(edge.b);
    adjSet[edge.b].add(edge.a);
  }

  const danglingEdges = [];
  const queue = [];
  for (let i = 0; i < nodes.length; i += 1) {
    if (adjSet[i].size === 1) queue.push(i);
  }
  while (queue.length) {
    const u = queue.pop();
    if (adjSet[u].size !== 1) continue;
    const v = Array.from(adjSet[u])[0];
    adjSet[u].delete(v);
    adjSet[v].delete(u);
    const key = `${Math.min(u, v)}:${Math.max(u, v)}`;
    const edge = edgeMap.get(key);
    if (edge && edge.active) {
      edge.active = false;
      danglingEdges.push(edge);
    }
    if (adjSet[v].size === 1) queue.push(v);
  }

  // 5. Duyệt mặt phẳng tối tiểu theo luật rẽ trái (Half-Edge CCW Face Extraction)
  const adjSorted = Array.from({ length: nodes.length }, (_, u) => {
    const neighbors = Array.from(adjSet[u]);
    neighbors.sort((w1, w2) => {
      const ang1 = Math.atan2(nodes[w1].my - nodes[u].my, nodes[w1].mx - nodes[u].mx);
      const ang2 = Math.atan2(nodes[w2].my - nodes[u].my, nodes[w2].mx - nodes[u].mx);
      return ang1 - ang2;
    });
    return neighbors;
  });

  const visitedHalf = new Set();
  const polygons = [];

  for (let u = 0; u < nodes.length; u += 1) {
    for (const v of adjSorted[u]) {
      const startKey = `${u}->${v}`;
      if (visitedHalf.has(startKey)) continue;

      const cycle = [];
      let curr = u;
      let next = v;
      let steps = 0;
      const maxSteps = edgeMap.size * 2 + 10;

      while (steps < maxSteps) {
        const hk = `${curr}->${next}`;
        if (visitedHalf.has(hk)) break;
        visitedHalf.add(hk);
        cycle.push(curr);

        const nbrs = adjSorted[next];
        if (!nbrs.length) { cycle.length = 0; break; }
        const idxRev = nbrs.indexOf(curr);
        if (idxRev === -1) { cycle.length = 0; break; }
        const after = nbrs[(idxRev - 1 + nbrs.length) % nbrs.length];
        curr = next;
        next = after;
        steps += 1;
        if (curr === u && next === v) break;
      }

      if (cycle.length < 3 || curr !== u || next !== v) continue;

      let signedArea = 0;
      let facePerimeter = 0;
      const sourceWeights = new Map();
      for (let i = 0; i < cycle.length; i += 1) {
        const nA = nodes[cycle[i]];
        const nB = nodes[cycle[(i + 1) % cycle.length]];
        signedArea += nA.mx * nB.my - nB.mx * nA.my;
        const segLen = Math.hypot(nB.mx - nA.mx, nB.my - nA.my);
        facePerimeter += segLen;
        const ek = `${Math.min(nA.id, nB.id)}:${Math.max(nA.id, nB.id)}`;
        const edge = edgeMap.get(ek);
        if (edge) {
          for (const sIdx of edge.sources) {
            sourceWeights.set(sIdx, (sourceWeights.get(sIdx) || 0) + edge.len);
          }
        }
      }
      signedArea *= 0.5;
      // Chỉ lấy mặt trong quay ngược chiều kim đồng hồ, bỏ mặt bao ngoài (diện tích âm) và bỏ khe hẹp siêu mảnh giữa 2 nét gần song song
      const avgWidth = facePerimeter > 0 ? (2 * signedArea) / facePerimeter : 0;
      if (signedArea <= 0.1 || avgWidth < snapTol * 0.8) continue;

      let bestSourceIdx = 0;
      let bestWeight = -1;
      for (const [sIdx, w] of sourceWeights.entries()) {
        if (w > bestWeight) {
          bestWeight = w;
          bestSourceIdx = sIdx;
        }
      }

      const ringTokens = cycle.map(id => nodes[id].token);
      ringTokens.push(nodes[cycle[0]].token);
      polygons.push({
        coordsText: ringTokens.join(' '),
        areaM2: signedArea,
        sourceIdx: bestSourceIdx
      });
    }
  }

  // Ghép các đoạn nhánh cụt nối tiếp nhau thành LineString liền mạch để không mất nét vẽ
  const danglingLines = [];
  if (danglingEdges.length) {
    const dAdj = new Map();
    const unused = new Set();
    for (let i = 0; i < danglingEdges.length; i += 1) {
      const e = danglingEdges[i];
      unused.add(i);
      if (!dAdj.has(e.a)) dAdj.set(e.a, []);
      if (!dAdj.has(e.b)) dAdj.set(e.b, []);
      dAdj.get(e.a).push({ edgeIdx: i, to: e.b });
      dAdj.get(e.b).push({ edgeIdx: i, to: e.a });
    }
    const buildChainFrom = (startNode) => {
      const path = [startNode];
      let curr = startNode;
      let firstSource = 0;
      let pickedAny = false;
      while (true) {
        const list = dAdj.get(curr) || [];
        const nextLink = list.find(item => unused.has(item.edgeIdx));
        if (!nextLink) break;
        unused.delete(nextLink.edgeIdx);
        if (!pickedAny) {
          firstSource = Array.from(danglingEdges[nextLink.edgeIdx].sources)[0] ?? 0;
          pickedAny = true;
        }
        curr = nextLink.to;
        path.push(curr);
      }
      if (path.length >= 2) {
        danglingLines.push({
          coordsText: path.map(id => nodes[id].token).join(' '),
          sourceIdx: firstSource
        });
      }
    };
    for (const [nodeId, list] of dAdj.entries()) {
      if (list.length === 1) buildChainFrom(nodeId);
    }
    for (const edgeIdx of Array.from(unused)) {
      if (!unused.has(edgeIdx)) continue;
      buildChainFrom(danglingEdges[edgeIdx].a);
    }
  }

  return { polygons, danglingLines };
}

function updateStyle(pm, targetGeom, targetColor) {
  let style = directChild(pm, 'Style');
  if (!style) style = appendNsElement(pm, 'Style');
  let lineStyle = directChild(style, 'LineStyle');
  if (!lineStyle) {
    lineStyle = appendNsElement(style, 'LineStyle');
    const width = appendNsElement(lineStyle, 'width');
    width.textContent = '3';
  }
  let lineColor = directChild(lineStyle, 'color');
  if (!lineColor) lineColor = appendNsElement(lineStyle, 'color');
  const bgr = hexToKmlBgr(targetColor);
  lineColor.textContent = `ff${bgr}`;
  let polyStyle = directChild(style, 'PolyStyle');
  if (targetGeom === 'Polygon') {
    if (!polyStyle) polyStyle = appendNsElement(style, 'PolyStyle');
    let polyColor = directChild(polyStyle, 'color');
    if (!polyColor) polyColor = appendNsElement(polyStyle, 'color');
    polyColor.textContent = `02${bgr}`;
  } else if (targetGeom === 'LineString' && polyStyle) {
    polyStyle.remove();
  }
}

function indentXml(element, level = 0, space = '  ') {
  const children = Array.from(element.childNodes);
  const elementChildren = children.filter(node => node.nodeType === Node.ELEMENT_NODE);
  if (!elementChildren.length) return;
  const hasRealText = children.some(node =>
    (node.nodeType === Node.TEXT_NODE || node.nodeType === Node.CDATA_SECTION_NODE) && node.nodeValue.trim()
  );
  if (hasRealText) return;
  const doc = element.ownerDocument;
  for (const node of children) if (node.nodeType === Node.TEXT_NODE) node.remove();
  const inner = `\n${space.repeat(level + 1)}`;
  for (const node of Array.from(element.childNodes)) {
    element.insertBefore(doc.createTextNode(inner), node);
    if (node.nodeType === Node.ELEMENT_NODE) indentXml(node, level + 1, space);
  }
  element.appendChild(doc.createTextNode(`\n${space.repeat(level)}`));
}

function serializeDocument(doc) {
  let xml = new XMLSerializer().serializeToString(doc);
  if (!/^\s*<\?xml/i.test(xml)) xml = `<?xml version="1.0" encoding="utf-8"?>\n${xml}`;
  return xml;
}

function ensureKmlFileName(name) {
  const cleaned = String(name || 'output.kml').trim().replace(/\.bak$/i, '');
  return /\.kml$/i.test(cleaned) ? cleaned : `${cleaned}.kml`;
}

function downloadText(name, text) {
  const safeName = ensureKmlFileName(name);
  const blob = new Blob([text], { type: 'application/vnd.google-earth.kml+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = safeName;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function outputBaseName() {
  return state.fileName.replace(/\.kml$/i, '') || 'output';
}

function saveKml(overwrite, options = {}) {
  const ruleMap = groupRuleMap();
  const xyzCfg = getXyzConfig();
  const applyXyz = Boolean(options.forceXyz || (xyzCfg.enabled && xyzCfg.hasOffset));
  const toDelete = new Set();
  state.placemarks.forEach((pm, index) => { if (isPlacemarkDeleted(pm, ruleMap)) toDelete.add(index); });
  const totalDeleted = toDelete.size;
  const trimmedStats = totalTrimmedStats(ruleMap);
  const remain = state.placemarks.length - totalDeleted;
  const saveName = overwrite
    ? state.fileName
    : (options.prefixChinhXyz || applyXyz)
      ? `chinh_XYZ_${state.fileName}`
      : `${outputBaseName()}_chuyen_doi.kml`;

  if (totalDeleted === state.placemarks.length) {
    if (!window.confirm('Bạn đang chọn XÓA TOÀN BỘ tất cả đối tượng trong file!\nBạn có chắc chắn muốn xóa hết không?')) return;
  } else if (totalDeleted > 0 || trimmedStats.objects > 0) {
    const trimLine = trimmedStats.objects > 0
      ? `\n• Cắt bỏ đoạn cạnh bị đè: ${trimmedStats.segments.toLocaleString('en-US')} đoạn (trên ${trimmedStats.objects.toLocaleString('en-US')} đối tượng)`
      : '';
    const message = `XÁC NHẬN LƯU & XỬ LÝ NÉT TRÙNG / XÓA:\n\n• Sẽ XÓA VĨNH VIỄN: ${totalDeleted.toLocaleString('en-US')} đối tượng${trimLine}\n• Số đối tượng gốc còn lại: ${remain.toLocaleString('en-US')} đối tượng\n• Tải xuống: ${saveName}\n\nBạn có chắc chắn muốn tiến hành lưu không?`;
    if (!window.confirm(message)) return;
  }

  showBusy('Đang xử lý dữ liệu và chuẩn bị lưu file KML…');
  window.setTimeout(() => {
    try {
      const doc = parseXmlDocument(state.sourceText);
      const freshElements = descendantsByLocalName(doc, 'Placemark');
      if (freshElements.length !== state.placemarks.length) throw new Error('Không khớp số lượng Placemark khi chuẩn bị lưu.');
      let totalConverted = 0;
      let deletedActual = 0;
      let trimmedObjActual = 0;
      let trimmedSegActual = 0;
      let splitCreatedCount = 0;
      let keptOpenLines = 0;
      let keptTwoPtLines = 0;
      let polygonizedCount = 0;
      let polygonizedDanglingCount = 0;
      const lineToPolyMode = getLineToPolyMode();

      // Nếu chọn chế độ Tự ghép mạng lưới đường giao nhau (Polygonize) và có ít nhất 1 Đường cần chuyển sang Vùng
      const polygonizeCandidates = [];
      if (lineToPolyMode === 'polygonize_network') {
        for (let index = 0; index < state.placemarks.length; index += 1) {
          if (toDelete.has(index)) continue;
          const pmInfo = state.placemarks[index];
          const rule = ruleMap.get(keyFor(pmInfo.origType, pmInfo.color, pmInfo.landType));
          if (!rule || rule.locked) continue;
          const hasTrimmedChains = Array.isArray(pmInfo.trimmedChains) && pmInfo.trimmedChains.length > 0;
          if (hasTrimmedChains) continue;
          if (rule.targetGeom === 'Polygon' && (pmInfo.origType === 'LineString' || pmInfo.origType === 'Polygon')) {
            polygonizeCandidates.push({
              index,
              pmInfo,
              rule,
              element: freshElements[index]
            });
          }
        }
      }
      const hasLineToPolyInCandidates = polygonizeCandidates.some(c => c.pmInfo.origType === 'LineString');
      const polygonizeHandledIndices = new Set();

      if (lineToPolyMode === 'polygonize_network' && hasLineToPolyInCandidates) {
        const { polygons, danglingLines } = polygonizeNetworkToPolygons(polygonizeCandidates, 0.25);
        if (polygons.length > 0) {
          const anchor = polygonizeCandidates[0].element;
          const parentContainer = anchor.parentNode;
          const refNext = anchor.nextSibling;

          for (const c of polygonizeCandidates) {
            polygonizeHandledIndices.add(c.index);
          }

          let polyNum = 1;
          for (const face of polygons) {
            const src = polygonizeCandidates[face.sourceIdx] || polygonizeCandidates[0];
            const clone = src.element.cloneNode(true);
            const oldLine = directChild(clone, 'LineString');
            if (oldLine) oldLine.remove();
            const oldPoly = directChild(clone, 'Polygon');
            if (oldPoly) oldPoly.remove();

            const nameEl = directChild(clone, 'name');
            if (nameEl) {
              nameEl.textContent = src.pmInfo.name || `Thửa ${polyNum}`;
            }
            updateExtendedData(clone, src.rule.targetColor, src.rule.targetLt);
            const polygonEl = appendNsElement(clone, 'Polygon');
            if (src.pmInfo.altitudeMode) {
              const alt = appendNsElement(polygonEl, 'altitudeMode');
              alt.textContent = src.pmInfo.altitudeMode;
            }
            const outer = appendNsElement(polygonEl, 'outerBoundaryIs');
            const ring = appendNsElement(outer, 'LinearRing');
            const coords = appendNsElement(ring, 'coordinates');
            coords.textContent = face.coordsText;
            updateStyle(clone, 'Polygon', src.rule.targetColor);

            if (parentContainer) parentContainer.insertBefore(clone, refNext);
            polygonizedCount += 1;
            polyNum += 1;
          }

          for (const dLine of danglingLines) {
            const src = polygonizeCandidates[dLine.sourceIdx] || polygonizeCandidates[0];
            const clone = src.element.cloneNode(true);
            const oldLine = directChild(clone, 'LineString');
            if (oldLine) oldLine.remove();
            const oldPoly = directChild(clone, 'Polygon');
            if (oldPoly) oldPoly.remove();

            updateExtendedData(clone, src.rule.targetColor, src.rule.targetLt);
            const lineEl = appendNsElement(clone, 'LineString');
            if (src.pmInfo.altitudeMode) {
              const alt = appendNsElement(lineEl, 'altitudeMode');
              alt.textContent = src.pmInfo.altitudeMode;
            }
            const coords = appendNsElement(lineEl, 'coordinates');
            coords.textContent = dLine.coordsText;
            updateStyle(clone, 'LineString', src.rule.targetColor);

            if (parentContainer) parentContainer.insertBefore(clone, refNext);
            polygonizedDanglingCount += 1;
          }

          for (const c of polygonizeCandidates) {
            if (c.element.parentNode) c.element.parentNode.removeChild(c.element);
          }
          totalConverted += polygonizedCount;
        }
      }

      for (let index = 0; index < state.placemarks.length; index += 1) {
        if (polygonizeHandledIndices.has(index)) continue;
        const pmInfo = state.placemarks[index];
        const element = freshElements[index];
        if (toDelete.has(index)) {
          if (element.parentNode) { element.parentNode.removeChild(element); deletedActual += 1; }
          continue;
        }
        const rule = ruleMap.get(keyFor(pmInfo.origType, pmInfo.color, pmInfo.landType));
        const hasTrimmedChains = Array.isArray(pmInfo.trimmedChains) && pmInfo.trimmedChains.length > 0;
        let finalGeom = hasTrimmedChains ? 'LineString' : pmInfo.origType;

        if (rule && !rule.locked) {
          const targetGeom = hasTrimmedChains ? 'LineString' : rule.targetGeom;
          updateExtendedData(element, rule.targetColor, rule.targetLt);
          const geomRes = updateGeometry(pmInfo, element, targetGeom, lineToPolyMode);
          totalConverted += geomRes.converted;
          finalGeom = geomRes.actualGeom;
          if (geomRes.skippedReason === 'open_polyline') keptOpenLines += 1;
          else if (geomRes.skippedReason === 'invalid_polygon') keptTwoPtLines += 1;
          updateStyle(element, finalGeom, rule.targetColor);
        } else if (hasTrimmedChains && pmInfo.origType === 'Polygon') {
          updateGeometry(pmInfo, element, 'LineString', lineToPolyMode);
          updateStyle(element, 'LineString', pmInfo.color);
          finalGeom = 'LineString';
        }

        if (hasTrimmedChains) {
          const coordEl = descendant(element, 'coordinates');
          if (coordEl) {
            coordEl.textContent = pmInfo.trimmedChains[0];
          }
          trimmedObjActual += 1;
          trimmedSegActual += pmInfo.trimmedRemovedSegments || 0;

          if (pmInfo.trimmedChains.length > 1 && element.parentNode) {
            let refNode = element.nextSibling;
            for (let cIdx = 1; cIdx < pmInfo.trimmedChains.length; cIdx += 1) {
              const clone = element.cloneNode(true);
              const cloneCoord = descendant(clone, 'coordinates');
              if (cloneCoord) {
                cloneCoord.textContent = pmInfo.trimmedChains[cIdx];
              }
              element.parentNode.insertBefore(clone, refNode);
              splitCreatedCount += 1;
            }
          }
        } else if (els.dupCleanInternal?.checked) {
          const coordEl = descendant(element, 'coordinates');
          if (coordEl && coordEl.textContent) {
            const dupOpts = getDuplicateOptions();
            const cleaned = cleanCoordinatesText(coordEl.textContent, finalGeom, dupOpts.toleranceMeters, dupOpts.ignoreZ);
            if (cleaned.removedCount > 0) {
              coordEl.textContent = cleaned.text;
            }
          }
        }
      }

      let shiftedVertices = 0;
      if (applyXyz) {
        const coordElements = descendantsByLocalName(doc, 'coordinates');
        for (const coordEl of coordElements) {
          const res = shiftCoordinatesText(coordEl.textContent, xyzCfg);
          coordEl.textContent = res.text;
          shiftedVertices += res.shiftedTokens;
        }
      }

      const finalOutputCount = polygonizeHandledIndices.size > 0
        ? (remain - polygonizeHandledIndices.size + polygonizedCount + polygonizedDanglingCount + splitCreatedCount)
        : (remain + splitCreatedCount);
      if (finalOutputCount <= 500) {
        try { indentXml(doc.documentElement); } catch (_) { /* bỏ qua như bản gốc */ }
      }
      const output = serializeDocument(doc);
      const finalSaveName = ensureKmlFileName(saveName);
      downloadText(finalSaveName, output);
      hideBusy();
      const trimReportLine = trimmedObjActual > 0
        ? `\n• Đã cắt bỏ đoạn cạnh bị đè: ${trimmedSegActual.toLocaleString('en-US')} đoạn (trên ${trimmedObjActual.toLocaleString('en-US')} đối tượng)`
        : '';
      const protectedLinesTotal = keptOpenLines + keptTwoPtLines;
      const protectLine = protectedLinesTotal > 0
        ? `\n• Tự động giữ nguyên dạng Đường (không xóa & không nối chéo sai): ${protectedLinesTotal.toLocaleString('en-US')} đối tượng (${keptOpenLines} đường hở, ${keptTwoPtLines} nét 2 điểm/thẳng)`
        : '';
      const polyNetLine = polygonizedCount > 0
        ? `\n• Đã tự ghép mạng lưới đường (Polygonize): ${polygonizedCount.toLocaleString('en-US')} Vùng khép kín` +
          (polygonizedDanglingCount > 0 ? ` + giữ nguyên ${polygonizedDanglingCount.toLocaleString('en-US')} nhánh đường lẻ` : '')
        : '';
      const xyzLine = applyXyz
        ? `\n• Dịch chuyển XYZ: X ${formatSignedNumber(xyzCfg.dx)} (${xyzCfg.unit}), Y ${formatSignedNumber(xyzCfg.dy)} (${xyzCfg.unit}), Z ${formatSignedNumber(xyzCfg.dz)} mét (${shiftedVertices.toLocaleString('en-US')} đỉnh)`
        : '';
      const hintLine = keptOpenLines > 0
        ? `\n\nMẹo: Nếu muốn tự động ghép các đường hở giao nhau thành từng thửa Vùng khép kín, hãy chọn "Đường → Vùng: Tự ghép mạng lưới đường (Polygonize)" trên thanh công cụ.`
        : '';
      notify(`Đã xử lý xong file KML.\n\n• Đã XÓA nguyên đối tượng: ${deletedActual.toLocaleString('en-US')} đối tượng${trimReportLine}\n• Đã chuyển đổi hình học: ${totalConverted.toLocaleString('en-US')} đối tượng${protectLine}${polyNetLine}\n• Tổng đối tượng trong file xuất: ${finalOutputCount.toLocaleString('en-US')} đối tượng${xyzLine}\n• Tải xuống: ${finalSaveName}${hintLine}`, 'Thành công');
      setStatus('Đã lưu file KML thành công.');
    } catch (error) {
      hideBusy();
      notify(`Đã xảy ra lỗi: ${error.message || error}`, 'Lỗi khi lưu');
    }
  }, 20);
}

function readFileAsText(file) {
  if (typeof file.text === 'function') return file.text();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error || new Error('Không thể đọc file.'));
    reader.readAsText(file, 'utf-8');
  });
}

async function loadFile(file) {
  if (!file) return;
  showBusy('Đang đọc và phân tích file KML…');
  try {
    const text = await readFileAsText(file);
    const parsed = parseKml(text, file.name);
    state.file = file;
    state.fileName = file.name;
    state.sourceText = text;
    state.document = parsed.document;
    state.placemarks = parsed.placemarks;
    state.groups = parsed.groups;
    state.selectedDetail.clear();
    state.search = '';
    state.detailOnlyDuplicates = false;
    els.fileName.textContent = file.name;
    els.workspace.hidden = false;
    els.dropZone.hidden = true;
    els.detailSearch.value = '';
    scanDuplicateGeometries();
    refreshDataViews();
    const dupCount = state.dupItems.length;
    setStatus(
      dupCount > 0
        ? `Đọc thành công ${state.placemarks.length.toLocaleString('en-US')} Placemarks (${state.groups.length} nhóm) · Phát hiện ${dupCount.toLocaleString('en-US')} nét trùng/đè nhau.`
        : `Đọc thành công ${state.placemarks.length.toLocaleString('en-US')} Placemarks (${state.groups.length} nhóm).`
    );
    if (!state.placemarks.length) notify('Không tìm thấy đối tượng (Placemark) nào trong file KML.');
  } catch (error) {
    notify(error.message || String(error), 'Lỗi đọc KML');
  } finally {
    els.fileInput.value = '';
    hideBusy();
  }
}

function closeFile() {
  state.file = null;
  state.fileName = '';
  state.sourceText = '';
  state.document = null;
  state.placemarks = [];
  state.groups = [];
  state.groupControls = [];
  state.selectedDetail.clear();
  state.dupItems = [];
  state.dupByTarget.clear();
  state.dupByHost.clear();
  state.detailOnlyDuplicates = false;
  updateDuplicateBadges();
  els.workspace.hidden = true;
  els.dropZone.hidden = false;
  els.fileInput.value = '';
  els.fileName.textContent = 'Chưa chọn tệp';
}

function wireEvents() {
  els.fileInput.addEventListener('click', () => {
    els.fileInput.value = '';
  });
  els.fileInput.addEventListener('change', event => {
    const file = event.target.files && event.target.files[0];
    if (file) loadFile(file);
  });
  for (const eventName of ['dragenter', 'dragover']) {
    els.dropZone.addEventListener(eventName, event => {
      event.preventDefault();
      els.dropZone.classList.add('dragover');
    });
  }
  for (const eventName of ['dragleave', 'drop']) {
    els.dropZone.addEventListener(eventName, event => {
      event.preventDefault();
      els.dropZone.classList.remove('dragover');
    });
  }
  window.addEventListener('dragover', event => event.preventDefault());
  window.addEventListener('drop', event => {
    event.preventDefault();
    const file = event.dataTransfer?.files?.[0];
    if (file) loadFile(file);
  });
  $$('.tab').forEach(tab => tab.addEventListener('click', () => activateTab(tab.dataset.tab)));
  const jumpXyzBtn = $('#jump-xyz-tab');
  if (jumpXyzBtn) jumpXyzBtn.addEventListener('click', () => activateTab('xyz'));

  $$('input[name="xyz-unit"]').forEach(radio => radio.addEventListener('change', () => {
    state.xyzTouched = true;
    if (els.xyzEnabled && getXyzConfig().hasOffset) els.xyzEnabled.checked = true;
    updateStats();
  }));
  [els.xyzDx, els.xyzDy, els.xyzDz].forEach(input => {
    if (!input) return;
    input.addEventListener('input', () => {
      state.xyzTouched = true;
      if (els.xyzEnabled && getXyzConfig().hasOffset) els.xyzEnabled.checked = true;
      updateStats();
    });
  });
  if (els.xyzEnabled) {
    els.xyzEnabled.addEventListener('change', () => {
      state.xyzTouched = true;
      updateStats();
    });
  }
  const xyzPresetBtn = $('#xyz-preset-default');
  if (xyzPresetBtn) {
    xyzPresetBtn.addEventListener('click', () => {
      const metRadio = $('input[name="xyz-unit"][value="met"]');
      if (metRadio) metRadio.checked = true;
      els.xyzDx.value = '-2';
      els.xyzDy.value = '1';
      els.xyzDz.value = '-2';
      els.xyzEnabled.checked = true;
      state.xyzTouched = true;
      updateStats();
      setCustomStatus('Đã đặt lại mẫu dịch chuyển mặc định: X = -2m, Y = +1m, Z = -2m.');
    });
  }
  const xyzResetBtn = $('#xyz-reset-zero');
  if (xyzResetBtn) {
    xyzResetBtn.addEventListener('click', () => {
      els.xyzDx.value = '0';
      els.xyzDy.value = '0';
      els.xyzDz.value = '0';
      els.xyzEnabled.checked = false;
      state.xyzTouched = true;
      const banner = $('#xyz-apply-banner');
      if (banner) banner.hidden = true;
      updateStats();
      setCustomStatus('Đã đặt độ lệch XYZ về 0 (tắt dịch chuyển tọa độ).');
    });
  }
  const xyzApplyBtn = $('#xyz-apply-session');
  if (xyzApplyBtn) {
    xyzApplyBtn.addEventListener('click', () => {
      const cfg = getXyzConfig();
      const banner = $('#xyz-apply-banner');
      els.xyzEnabled.checked = cfg.hasOffset;
      state.xyzTouched = true;
      updateStats();
      if (cfg.hasOffset) {
        const ruleMap = groupRuleMap();
        let keptObjects = 0;
        let totalVertices = 0;
        for (const pm of state.placemarks) {
          if (isPlacemarkDeleted(pm, ruleMap)) continue;
          keptObjects += 1;
          totalVertices += pm.coordsCount;
        }
        const summaryText = `X: ${formatSignedNumber(cfg.dx)} (${cfg.unit}) · Y: ${formatSignedNumber(cfg.dy)} (${cfg.unit}) · Z: ${formatSignedNumber(cfg.dz)} mét`;
        if (banner) {
          banner.innerHTML = `${ICONS.check}<span>Đã áp dụng vào phiên làm việc: <strong>${summaryText}</strong></span>`;
          banner.hidden = false;
        }
        setCustomStatus(`Đã áp dụng dịch chuyển XYZ (${summaryText}) cho tệp đang mở.`);
        showToast('Đã áp dụng tọa độ XYZ', summaryText);
        notify(
          `Đã áp dụng cấu hình dịch chuyển tọa độ XYZ vào phiên làm việc thành công!\n\n` +
          `• Tệp đang mở: ${state.fileName || '—'}\n` +
          `• Kinh độ (X): ${formatSignedNumber(cfg.dx)} (${cfg.unit})\n` +
          `• Vĩ độ (Y): ${formatSignedNumber(cfg.dy)} (${cfg.unit})\n` +
          `• Độ cao (Z): ${formatSignedNumber(cfg.dz)} mét\n` +
          `• Phạm vi áp dụng: ${keptObjects.toLocaleString('en-US')} đối tượng (${totalVertices.toLocaleString('en-US')} đỉnh tọa độ)\n\n` +
          `Bạn có thể chuyển qua các tab khác để chỉnh tiếp hoặc bấm Lưu file bất kỳ lúc nào.`,
          'Áp dụng XYZ thành công'
        );
      } else {
        if (banner) banner.hidden = true;
        setCustomStatus('Các thông số X, Y, Z đang bằng 0 (không dịch chuyển).');
        notify('Các thông số X, Y, Z hiện đang bằng 0 (không có độ lệch tọa độ nào để áp dụng).', 'Thông báo');
      }
    });
  }
  const xyzExportBtn = $('#xyz-export-now');
  if (xyzExportBtn) {
    xyzExportBtn.addEventListener('click', () => {
      if (els.xyzEnabled) els.xyzEnabled.checked = true;
      state.xyzTouched = true;
      updateStats();
      saveKml(false, { forceXyz: true, prefixChinhXyz: true });
    });
  }
  $('#all-to-polygon').addEventListener('click', () => batchSetGeometry('Polygon'));
  $('#all-to-line').addEventListener('click', () => batchSetGeometry('LineString'));
  $('#toggle-all-geometry').addEventListener('click', batchToggleGeometry);
  $('#unlock-all').addEventListener('click', () => batchLock(false));
  $('#lock-all').addEventListener('click', () => batchLock(true));
  $('#apply-batch-land-type').addEventListener('click', applyBatchLandType);
  $('#quick-delete').addEventListener('click', () => batchDeleteByLandType(els.quickDeleteLandType.value));
  $('#delete-all-lines').addEventListener('click', () => batchDeleteByGeometry('LineString'));
  $('#delete-all-polygons').addEventListener('click', () => batchDeleteByGeometry('Polygon'));
  $('#clear-delete').addEventListener('click', clearDelete);
  $('#open-filter').addEventListener('click', openFilter);
  const openDupBtn = $('#open-duplicate-filter');
  if (openDupBtn) openDupBtn.addEventListener('click', openDuplicateFilter);
  if (els.detailFilterDup) {
    els.detailFilterDup.addEventListener('click', () => {
      state.detailOnlyDuplicates = !state.detailOnlyDuplicates;
      updateDuplicateBadges();
      renderDetails();
    });
  }
  $$('#close-duplicate, #close-duplicate-bottom').forEach(btn => btn.addEventListener('click', closeDuplicateFilter));
  if (els.duplicateDialog) {
    els.duplicateDialog.addEventListener('click', event => {
      if (event.target === els.duplicateDialog) closeDuplicateFilter();
    });
  }
  [els.dupMode, els.dupActionType, els.dupScope, els.dupTolerance, els.dupPriority, els.dupSameLand, els.dupIgnoreZ].forEach(ctrl => {
    if (!ctrl) return;
    ctrl.addEventListener('change', () => {
      scanDuplicateGeometries();
      renderDuplicateModal();
      renderDetails();
      updateStats();
    });
  });
  if (els.dupCleanInternal) {
    els.dupCleanInternal.addEventListener('change', updateDuplicateSummaryUI);
  }
  const dupRescanBtn = $('#dup-rescan-btn');
  if (dupRescanBtn) {
    dupRescanBtn.addEventListener('click', () => {
      scanDuplicateGeometries();
      renderDuplicateModal();
      renderDetails();
      updateStats();
      showToast('Đã quét lại hình học', `Phát hiện ${state.dupItems.length.toLocaleString('en-US')} nét trùng / đè nhau.`);
    });
  }
  if (els.dupCheckAll) {
    els.dupCheckAll.addEventListener('change', () => {
      const checked = els.dupCheckAll.checked;
      for (const item of state.dupItems) item.selected = checked;
      renderDuplicateModal();
    });
  }
  const dupSelectAllBtn = $('#dup-select-all');
  if (dupSelectAllBtn) {
    dupSelectAllBtn.addEventListener('click', () => {
      for (const item of state.dupItems) item.selected = true;
      renderDuplicateModal();
    });
  }
  const dupSelectNoneBtn = $('#dup-select-none');
  if (dupSelectNoneBtn) {
    dupSelectNoneBtn.addEventListener('click', () => {
      for (const item of state.dupItems) item.selected = false;
      renderDuplicateModal();
    });
  }
  const dupSelectExactBtn = $('#dup-select-exact');
  if (dupSelectExactBtn) {
    dupSelectExactBtn.addEventListener('click', () => {
      for (const item of state.dupItems) {
        item.selected = item.matchCategory === 'exact';
      }
      renderDuplicateModal();
    });
  }
  const dupSelectLinesBtn = $('#dup-select-lines');
  if (dupSelectLinesBtn) {
    dupSelectLinesBtn.addEventListener('click', () => {
      for (const item of state.dupItems) {
        const pm = state.placemarks[item.targetIndex];
        item.selected = pm?.origType === 'LineString';
      }
      renderDuplicateModal();
    });
  }
  const dupSwapAllBtn = $('#dup-swap-all');
  if (dupSwapAllBtn) {
    dupSwapAllBtn.addEventListener('click', swapAllDuplicatePairs);
  }
  const dupApplyMarkBtn = $('#dup-apply-mark');
  if (dupApplyMarkBtn) {
    dupApplyMarkBtn.addEventListener('click', () => applyDuplicateMarks(true));
  }
  const dupExportCleanBtn = $('#dup-export-clean');
  if (dupExportCleanBtn) {
    dupExportCleanBtn.addEventListener('click', () => {
      const count = applyDuplicateMarks(false);
      if (count > 0 || state.dupItems.length === 0) {
        closeDuplicateFilter();
        saveKml(false);
      }
    });
  }
  const dupUnmarkAllBtn = $('#dup-unmark-all');
  if (dupUnmarkAllBtn) {
    dupUnmarkAllBtn.addEventListener('click', () => {
      unmarkAllDuplicates();
      closeDuplicateFilter();
    });
  }
  const dupViewInDetailsBtn = $('#dup-view-in-details');
  if (dupViewInDetailsBtn) {
    dupViewInDetailsBtn.addEventListener('click', () => {
      state.detailOnlyDuplicates = true;
      updateDuplicateBadges();
      activateTab('details');
      renderDetails();
      closeDuplicateFilter();
    });
  }
  $('#detail-search-button').addEventListener('click', () => { state.search = els.detailSearch.value; renderDetails(); });
  els.detailSearch.addEventListener('keydown', event => { if (event.key === 'Enter') { state.search = els.detailSearch.value; renderDetails(); } });
  $('#detail-show-all').addEventListener('click', () => {
    els.detailSearch.value = '';
    state.search = '';
    state.detailOnlyDuplicates = false;
    updateDuplicateBadges();
    renderDetails();
  });
  $('#mark-selected').addEventListener('click', () => markSelected(true));
  $('#unmark-selected').addEventListener('click', () => markSelected(false));
  $('#delete-search-results').addEventListener('click', deleteSearchResults);
  $('#save-overwrite').addEventListener('click', () => saveKml(true));
  $('#save-as').addEventListener('click', () => saveKml(false));
  $('#close-file').addEventListener('click', closeFile);
  $$('#close-filter, #close-filter-bottom').forEach(button => button.addEventListener('click', closeFilter));
  $$('#close-notify, #notify-ok').forEach(button => button.addEventListener('click', closeNotify));
  const notifyDlg = $('#notify-dialog');
  if (notifyDlg) {
    notifyDlg.addEventListener('click', event => {
      if (event.target === notifyDlg) closeNotify();
    });
  }
  $('#filter-mark').addEventListener('click', () => markFilterMatches(true));
  $('#filter-unmark').addEventListener('click', () => markFilterMatches(false));
  [els.filterGeometry, els.filterLandType, els.filterColor, els.filterName, els.filterPointsOp, els.filterPointsValue]
    .forEach(element => element.addEventListener('input', updateFilterMatched));
  document.addEventListener('click', event => { if (!els.contextMenu.hidden && !els.contextMenu.contains(event.target)) els.contextMenu.hidden = true; });
  wireLandTypeCombo(
    els.batchLandType,
    $('[data-combo-for="batch-land-type"]'),
    () => getAllLandCodeOptions(false)
  );
  wireLandTypeCombo(
    els.filterLandType,
    $('[data-combo-for="filter-land-type"]'),
    () => getAllLandCodeOptions(true)
  );
  wireLandTypeCombo(
    els.filterColor,
    $('[data-combo-for="filter-color"]'),
    () => getAllColorOptions()
  );
  document.addEventListener('mousedown', event => {
    if (activeComboPopup && !activeComboPopup.contains(event.target) && event.target !== activeComboInput) {
      closeComboPopup();
    }
  });
  window.addEventListener('scroll', event => {
    if (activeComboPopup && activeComboPopup.contains(event.target)) return;
    closeComboPopup();
  }, true);
  window.addEventListener('resize', () => {
    els.contextMenu.hidden = true;
    closeComboPopup();
  });
}

wireEvents();

async function initVisitorCounter() {
  const el = $('#visitor-count');
  if (!el) return;
  const storageKey = 'kml_tool_visitor_count';
  try {
    const res = await fetch('https://api.counterapi.dev/v1/nhatnguyen11111-kml-tool/visits/up', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (data && typeof data.count === 'number') {
        localStorage.setItem(storageKey, String(data.count));
        el.textContent = data.count.toLocaleString('en-US');
        return;
      }
    }
  } catch (_) {
    // Fallback below when offline or blocked
  }
  try {
    const prev = Number.parseInt(localStorage.getItem(storageKey) || '0', 10);
    const next = (Number.isFinite(prev) ? prev : 0) + 1;
    localStorage.setItem(storageKey, String(next));
    el.textContent = next.toLocaleString('en-US');
  } catch (_) {
    el.textContent = '1';
  }
}

initVisitorCounter();

/* ==========================================================================
   Bộ đếm ngược ngày có lương theo từng tháng (mốc ngày 01 hàng tháng 00:00)
   - Cập nhật chính xác từng ngày, giờ, phút, giây.
   - Bắt đầu theo dõi từ tháng hiện tại; nếu chưa xác nhận đã có lương thì báo
     và đếm thời gian trễ lương tính từ 00:00 ngày 01 của tháng chưa xác nhận.
   ========================================================================== */
function initSalaryCountdown() {
  const bar = $('#salary-bar');
  if (!bar) return;

  const STORAGE_KEY = 'kml_tool_salary_tracker_v1';
  const MAX_HISTORY_MONTHS = 120;

  const ui = {
    bar,
    barTitle: $('#salary-bar-title'),
    barMeta: $('#salary-bar-meta'),
    clockPrefix: $('#salary-clock-prefix'),
    days: $('#salary-days'),
    hours: $('#salary-hours'),
    minutes: $('#salary-minutes'),
    seconds: $('#salary-seconds'),
    paidPill: $('#salary-paid-pill'),
    paidPillText: $('#salary-paid-pill-text'),
    confirmBtn: $('#salary-confirm-btn'),
    confirmBtnLabel: $('#salary-confirm-btn-label'),
    openDialogBtn: $('#salary-open-dialog'),

    dialog: $('#salary-dialog'),
    dlgIcon: $('#salary-dlg-icon'),
    closeTop: $('#close-salary-dialog'),
    closeBottom: $('#close-salary-dialog-bottom'),
    hero: $('#salary-hero'),
    heroBadge: $('#salary-hero-badge'),
    heroTarget: $('#salary-hero-target'),
    dlgDays: $('#salary-dlg-days'),
    dlgHours: $('#salary-dlg-hours'),
    dlgMinutes: $('#salary-dlg-minutes'),
    dlgSeconds: $('#salary-dlg-seconds'),
    progressWrap: $('#salary-progress-wrap'),
    progressFill: $('#salary-progress-fill'),
    progressText: $('#salary-progress-text'),
    overdueAlert: $('#salary-overdue-alert'),
    dlgPrimaryBtn: $('#salary-dlg-primary-btn'),
    dlgUndoBtn: $('#salary-dlg-undo-btn'),
    dlgUndoLabel: $('#salary-dlg-undo-label'),
    startMonthInput: $('#salary-start-month'),
    historySummary: $('#salary-history-summary'),
    historyList: $('#salary-history-list')
  };

  function pad2(num) {
    return String(Math.max(0, Math.floor(num))).padStart(2, '0');
  }

  function toMonthKey(year, monthIndex) {
    return `${year}-${pad2(monthIndex + 1)}`;
  }

  function parseMonthKey(key) {
    if (typeof key !== 'string' || !/^\d{4}-\d{2}$/.test(key)) return null;
    const year = Number.parseInt(key.slice(0, 4), 10);
    const month = Number.parseInt(key.slice(5, 7), 10);
    if (!Number.isFinite(year) || !Number.isFinite(month) || month < 1 || month > 12) return null;
    return { year, monthIndex: month - 1 };
  }

  function formatMonthVN(key) {
    const parsed = parseMonthKey(key);
    if (!parsed) return key;
    return `${pad2(parsed.monthIndex + 1)}/${parsed.year}`;
  }

  function paydayDateFromKey(key) {
    const parsed = parseMonthKey(key);
    if (!parsed) return new Date();
    return new Date(parsed.year, parsed.monthIndex, 1, 0, 0, 0, 0);
  }

  function nextMonthKey(key) {
    const parsed = parseMonthKey(key);
    if (!parsed) return key;
    const nextM = parsed.monthIndex + 1;
    if (nextM >= 12) return toMonthKey(parsed.year + 1, 0);
    return toMonthKey(parsed.year, nextM);
  }

  function listMonthsInclusive(startKey, endKey) {
    const start = parseMonthKey(startKey);
    const end = parseMonthKey(endKey);
    if (!start || !end) return [];
    const totalStart = start.year * 12 + start.monthIndex;
    const totalEnd = end.year * 12 + end.monthIndex;
    if (totalStart > totalEnd) return [endKey];
    const clampedStart = Math.max(totalStart, totalEnd - (MAX_HISTORY_MONTHS - 1));
    const list = [];
    for (let idx = clampedStart; idx <= totalEnd; idx += 1) {
      const y = Math.floor(idx / 12);
      const m = idx % 12;
      list.push(toMonthKey(y, m));
    }
    return list;
  }

  function splitDuration(ms) {
    const totalSeconds = Math.max(0, Math.floor(ms / 1000));
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return { days, hours, minutes, seconds, totalSeconds };
  }

  function formatPaidTimestamp(isoStr) {
    const dt = new Date(isoStr);
    if (Number.isNaN(dt.getTime())) return '';
    return `${pad2(dt.getHours())}:${pad2(dt.getMinutes())} ngày ${pad2(dt.getDate())}/${pad2(dt.getMonth() + 1)}/${dt.getFullYear()}`;
  }

  function formatLateSummary(lateMs) {
    const d = splitDuration(lateMs);
    if (d.days <= 0) {
      return `đúng ngày 01 (${pad2(d.hours)}g ${pad2(d.minutes)}p sau 00:00)`;
    }
    return `trễ ${d.days} ngày ${pad2(d.hours)}g ${pad2(d.minutes)}p`;
  }

  function loadStore(now) {
    const currentKey = toMonthKey(now.getFullYear(), now.getMonth());
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          const validStart = parseMonthKey(parsed.startMonth) ? parsed.startMonth : currentKey;
          const confirmed = parsed.confirmed && typeof parsed.confirmed === 'object' ? { ...parsed.confirmed } : {};
          return { startMonth: validStart, confirmed };
        }
      }
    } catch (_) {
      // Fall back to fresh in-memory state when storage is unavailable
    }
    const fresh = { startMonth: currentKey, confirmed: {} };
    saveStore(fresh);
    return fresh;
  }

  function saveStore(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (_) {
      // Ignore storage quota or private-mode errors
    }
  }

  function computeSnapshot(now, data) {
    const curKey = toMonthKey(now.getFullYear(), now.getMonth());
    const validStart = parseMonthKey(data.startMonth) ? data.startMonth : curKey;
    const effectiveStart = validStart > curKey ? curKey : validStart;
    const dueMonths = listMonthsInclusive(effectiveStart, curKey);
    const unconfirmed = dueMonths.filter(key => !data.confirmed[key]);

    if (unconfirmed.length > 0) {
      const targetKey = unconfirmed[0];
      const targetDate = paydayDateFromKey(targetKey);
      const diffMs = Math.max(0, now.getTime() - targetDate.getTime());
      return {
        mode: 'overdue',
        curKey,
        effectiveStart,
        dueMonths,
        unconfirmed,
        targetKey,
        targetDate,
        diffMs,
        diff: splitDuration(diffMs)
      };
    }

    const nextKey = nextMonthKey(curKey);
    const targetDate = paydayDateFromKey(nextKey);
    const cycleStart = paydayDateFromKey(curKey);
    const diffMs = Math.max(0, targetDate.getTime() - now.getTime());
    const cycleTotalMs = Math.max(1, targetDate.getTime() - cycleStart.getTime());
    const elapsedCycleMs = Math.max(0, now.getTime() - cycleStart.getTime());
    const progressPct = Math.min(100, Math.max(0, (elapsedCycleMs / cycleTotalMs) * 100));
    const daysInMonth = Math.round(cycleTotalMs / 86400000);

    return {
      mode: 'countdown',
      curKey,
      effectiveStart,
      dueMonths,
      unconfirmed: [],
      targetKey: nextKey,
      targetDate,
      diffMs,
      diff: splitDuration(diffMs),
      progressPct,
      daysInMonth
    };
  }

  let store = loadStore(new Date());
  let lastSnapshot = null;
  let lastHistorySignature = '';
  let timerId = null;

  function confirmMonth(monthKey) {
    const now = new Date();
    const payday = paydayDateFromKey(monthKey);
    const lateMs = Math.max(0, now.getTime() - payday.getTime());
    store.confirmed[monthKey] = {
      paidAt: now.toISOString(),
      lateMs
    };
    saveStore(store);
    lastHistorySignature = '';
    const snap = render(now, false);
    if (snap.mode === 'countdown') {
      showToast(
        `Đã xác nhận nhận lương tháng ${formatMonthVN(monthKey)}!`,
        `Đang đếm ngược kỳ tiếp theo: 01/${formatMonthVN(snap.targetKey)}.`
      );
    } else {
      showToast(
        `Đã xác nhận nhận lương tháng ${formatMonthVN(monthKey)}`,
        `Còn ${snap.unconfirmed.length} kỳ lương chưa xác nhận (từ T${formatMonthVN(snap.targetKey)}).`
      );
    }
  }

  function unconfirmMonth(monthKey) {
    if (!store.confirmed[monthKey]) return;
    delete store.confirmed[monthKey];
    saveStore(store);
    lastHistorySignature = '';
    render(new Date(), false);
    showToast(
      `Đã hoàn tác xác nhận lương tháng ${formatMonthVN(monthKey)}`,
      `Hệ thống đã chuyển về chế độ báo & đếm ngày trễ lương từ 01/${formatMonthVN(monthKey)}.`
    );
  }

  function renderHistoryList(snap, now) {
    if (!ui.historyList) return;
    const paidCount = snap.dueMonths.length - snap.unconfirmed.length;
    ui.historySummary.textContent = `Đã xác nhận ${paidCount}/${snap.dueMonths.length} kỳ từ T${formatMonthVN(snap.effectiveStart)}`;

    const frag = document.createDocumentFragment();

    // Preview upcoming payday row when everything up to current month is confirmed
    const upcomingKey = nextMonthKey(snap.curKey);
    const upcomingRow = document.createElement('div');
    upcomingRow.className = 'salary-history-row is-upcoming';
    const upcomingInfo = document.createElement('div');
    upcomingInfo.className = 'salary-history-info';
    const upcomingTitle = document.createElement('div');
    upcomingTitle.className = 'salary-history-month';
    upcomingTitle.textContent = `Tháng ${formatMonthVN(upcomingKey)}`;
    const upcomingChip = document.createElement('span');
    upcomingChip.className = 'salary-status-chip is-upcoming';
    upcomingChip.textContent = 'Kỳ tiếp theo';
    upcomingTitle.appendChild(upcomingChip);
    const upcomingSub = document.createElement('div');
    upcomingSub.className = 'salary-history-sub';
    upcomingSub.textContent = `Mốc nhận lương: 00:00 ngày 01/${formatMonthVN(upcomingKey)}`;
    upcomingInfo.append(upcomingTitle, upcomingSub);
    upcomingRow.appendChild(upcomingInfo);
    frag.appendChild(upcomingRow);

    const reversedDue = [...snap.dueMonths].reverse();
    for (const key of reversedDue) {
      const record = store.confirmed[key];
      const isPaid = Boolean(record);
      const row = document.createElement('div');
      row.className = `salary-history-row ${isPaid ? 'is-paid' : 'is-overdue'}`;

      const info = document.createElement('div');
      info.className = 'salary-history-info';

      const title = document.createElement('div');
      title.className = 'salary-history-month';
      title.textContent = `Tháng ${formatMonthVN(key)}`;

      const chip = document.createElement('span');
      chip.className = `salary-status-chip ${isPaid ? 'is-paid' : 'is-overdue'}`;
      chip.textContent = isPaid ? 'Đã nhận lương' : 'Chưa xác nhận';
      title.appendChild(chip);

      const sub = document.createElement('div');
      sub.className = 'salary-history-sub';
      if (isPaid) {
        const ts = formatPaidTimestamp(record.paidAt);
        const lateText = typeof record.lateMs === 'number' ? ` · ${formatLateSummary(record.lateMs)}` : '';
        sub.textContent = ts ? `Xác nhận lúc ${ts}${lateText}` : `Đã xác nhận nhận lương${lateText}`;
      } else {
        const liveSpan = document.createElement('span');
        liveSpan.dataset.liveOverdueMonth = key;
        const d = splitDuration(now.getTime() - paydayDateFromKey(key).getTime());
        liveSpan.textContent = `Quá mốc 01/${formatMonthVN(key)} · Trễ ${d.days} ngày ${pad2(d.hours)}:${pad2(d.minutes)}:${pad2(d.seconds)}`;
        sub.appendChild(liveSpan);
      }

      info.append(title, sub);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `salary-row-btn ${isPaid ? '' : 'is-confirm'}`;
      btn.textContent = isPaid ? 'Hoàn tác' : 'Xác nhận';
      btn.addEventListener('click', () => {
        if (isPaid) {
          unconfirmMonth(key);
        } else {
          confirmMonth(key);
        }
      });

      row.append(info, btn);
      frag.appendChild(row);
    }

    ui.historyList.replaceChildren(frag);
  }

  function updateLiveHistoryOverdue(now) {
    if (!ui.historyList) return;
    const liveNodes = ui.historyList.querySelectorAll('[data-live-overdue-month]');
    liveNodes.forEach(node => {
      const key = node.dataset.liveOverdueMonth;
      if (!key) return;
      const d = splitDuration(now.getTime() - paydayDateFromKey(key).getTime());
      node.textContent = `Quá mốc 01/${formatMonthVN(key)} · Trễ ${d.days} ngày ${pad2(d.hours)}:${pad2(d.minutes)}:${pad2(d.seconds)}`;
    });
  }

  function render(now, allowTransitionToast) {
    const snap = computeSnapshot(now, store);
    const isOverdue = snap.mode === 'overdue';
    const prevMode = lastSnapshot ? lastSnapshot.mode : null;

    if (allowTransitionToast && prevMode === 'countdown' && isOverdue) {
      showToast(
        `Đã đến ngày có lương tháng ${formatMonthVN(snap.targetKey)}!`,
        'Bấm "Xác nhận đã có lương" khi nhận được lương; nếu chưa xác nhận hệ thống sẽ đếm thời gian trễ lương.'
      );
    }

    lastSnapshot = snap;

    // 1. Slim live strip below header
    ui.bar.classList.toggle('is-overdue', isOverdue);
    ui.bar.classList.toggle('is-countdown', !isOverdue);

    const dayStr = snap.diff.days >= 100 ? String(snap.diff.days) : pad2(snap.diff.days);
    ui.days.textContent = dayStr;
    ui.hours.textContent = pad2(snap.diff.hours);
    ui.minutes.textContent = pad2(snap.diff.minutes);
    ui.seconds.textContent = pad2(snap.diff.seconds);

    if (isOverdue) {
      const targetVN = formatMonthVN(snap.targetKey);
      if (snap.unconfirmed.length > 1) {
        ui.barTitle.textContent = `Chưa có lương ${snap.unconfirmed.length} kỳ (từ T${targetVN})`;
        ui.barMeta.textContent = `Mốc 01/${targetVN}`;
      } else if (snap.diff.days === 0) {
        ui.barTitle.textContent = `Đến ngày lương T${targetVN} — Chưa xác nhận`;
        ui.barMeta.textContent = `Mốc 01/${targetVN} · 00:00`;
      } else {
        ui.barTitle.textContent = `Trễ lương tháng ${targetVN} — Chưa xác nhận`;
        ui.barMeta.textContent = `Quá hạn từ 01/${targetVN}`;
      }
      ui.clockPrefix.textContent = 'Trễ';
      ui.paidPill.hidden = true;
      ui.confirmBtn.hidden = false;
      ui.confirmBtnLabel.textContent = `Đã có lương T${targetVN}`;
    } else {
      const nextVN = formatMonthVN(snap.targetKey);
      const curVN = formatMonthVN(snap.curKey);
      ui.barTitle.textContent = `Đếm ngược lương tháng ${nextVN}`;
      ui.barMeta.textContent = `Ngày 01/${nextVN} · 00:00`;
      ui.clockPrefix.textContent = 'Còn';
      ui.paidPill.hidden = false;
      ui.paidPillText.textContent = `Đã nhận T${curVN}`;
      ui.confirmBtn.hidden = true;
    }

    // 2. Detail modal (only sync modal elements when open)
    if (ui.dialog && ui.dialog.open) {
      ui.dlgIcon.classList.toggle('is-overdue', isOverdue);
      ui.dlgIcon.classList.toggle('is-countdown', !isOverdue);
      ui.hero.classList.toggle('is-overdue', isOverdue);
      ui.hero.classList.toggle('is-countdown', !isOverdue);

      ui.dlgDays.textContent = dayStr;
      ui.dlgHours.textContent = pad2(snap.diff.hours);
      ui.dlgMinutes.textContent = pad2(snap.diff.minutes);
      ui.dlgSeconds.textContent = pad2(snap.diff.seconds);

      if (ui.startMonthInput) {
        ui.startMonthInput.max = snap.curKey;
        if (ui.startMonthInput.value !== snap.effectiveStart) {
          ui.startMonthInput.value = snap.effectiveStart;
        }
      }

      if (isOverdue) {
        const targetVN = formatMonthVN(snap.targetKey);
        ui.heroBadge.textContent = snap.diff.days === 0
          ? 'Đến ngày trả lương · Chờ xác nhận'
          : `Cảnh báo trễ lương (${snap.diff.days} ngày)`;
        ui.heroTarget.textContent = `Quá mốc 01/${targetVN} lúc 00:00:00`;
        ui.progressWrap.hidden = true;
        ui.overdueAlert.hidden = false;
        const multiNote = snap.unconfirmed.length > 1
          ? ` Hiện có ${snap.unconfirmed.length} kỳ lương chưa được xác nhận (${snap.unconfirmed.map(k => `T${formatMonthVN(k)}`).join(', ')}).`
          : '';
        ui.overdueAlert.textContent = `Chưa xác nhận đã có lương tháng ${targetVN}. Bộ đếm đang tính thời gian trễ lương kể từ 00:00 ngày 01/${targetVN}: ${snap.diff.days} ngày ${pad2(snap.diff.hours)} giờ ${pad2(snap.diff.minutes)} phút ${pad2(snap.diff.seconds)} giây.${multiNote}`;
        ui.dlgPrimaryBtn.hidden = false;
        ui.dlgPrimaryBtn.className = 'primary-button is-confirm-ok';
        ui.dlgPrimaryBtn.textContent = `✓ Xác nhận đã nhận lương tháng ${targetVN}`;
        ui.dlgUndoBtn.hidden = true;
      } else {
        const nextVN = formatMonthVN(snap.targetKey);
        const curVN = formatMonthVN(snap.curKey);
        ui.heroBadge.textContent = 'Đang đếm ngược kỳ lương tiếp theo';
        ui.heroTarget.textContent = `Mốc có lương: 01/${nextVN} lúc 00:00:00`;
        ui.progressWrap.hidden = false;
        ui.progressFill.style.width = `${snap.progressPct.toFixed(2)}%`;
        ui.progressText.textContent = `Đã qua ${snap.progressPct.toFixed(1)}% chu kỳ tháng ${curVN} (${snap.daysInMonth} ngày) · Còn ${snap.diff.days} ngày ${pad2(snap.diff.hours)} giờ ${pad2(snap.diff.minutes)} phút ${pad2(snap.diff.seconds)} giây`;
        ui.overdueAlert.hidden = true;
        ui.dlgPrimaryBtn.hidden = true;
        ui.dlgUndoBtn.hidden = false;
        ui.dlgUndoLabel.textContent = `Hoàn tác xác nhận T${curVN}`;
      }

      const historySig = `${snap.effectiveStart}|${snap.curKey}|${JSON.stringify(store.confirmed)}`;
      if (historySig !== lastHistorySignature) {
        renderHistoryList(snap, now);
        lastHistorySignature = historySig;
      } else {
        updateLiveHistoryOverdue(now);
      }
    }

    return snap;
  }

  function scheduleNextTick() {
    window.clearTimeout(timerId);
    const delay = Math.max(50, 1005 - (Date.now() % 1000));
    timerId = window.setTimeout(tick, delay);
  }

  function tick() {
    render(new Date(), true);
    scheduleNextTick();
  }

  function openSalaryDialog() {
    if (!ui.dialog) return;
    lastHistorySignature = '';
    if (!ui.dialog.open) ui.dialog.showModal();
    render(new Date(), false);
  }

  function closeSalaryDialog() {
    if (ui.dialog && ui.dialog.open) ui.dialog.close();
  }

  ui.confirmBtn.addEventListener('click', () => {
    if (lastSnapshot && lastSnapshot.mode === 'overdue') {
      confirmMonth(lastSnapshot.targetKey);
    }
  });

  ui.openDialogBtn.addEventListener('click', openSalaryDialog);
  if (ui.closeTop) ui.closeTop.addEventListener('click', closeSalaryDialog);
  if (ui.closeBottom) ui.closeBottom.addEventListener('click', closeSalaryDialog);
  if (ui.dialog) {
    ui.dialog.addEventListener('click', event => {
      if (event.target === ui.dialog) closeSalaryDialog();
    });
  }

  if (ui.dlgPrimaryBtn) {
    ui.dlgPrimaryBtn.addEventListener('click', () => {
      if (lastSnapshot && lastSnapshot.mode === 'overdue') {
        confirmMonth(lastSnapshot.targetKey);
      }
    });
  }

  if (ui.dlgUndoBtn) {
    ui.dlgUndoBtn.addEventListener('click', () => {
      if (lastSnapshot && lastSnapshot.mode === 'countdown') {
        unconfirmMonth(lastSnapshot.curKey);
      }
    });
  }

  if (ui.startMonthInput) {
    ui.startMonthInput.addEventListener('change', () => {
      const val = ui.startMonthInput.value;
      if (!parseMonthKey(val)) return;
      const curKey = toMonthKey(new Date().getFullYear(), new Date().getMonth());
      store.startMonth = val > curKey ? curKey : val;
      saveStore(store);
      lastHistorySignature = '';
      render(new Date(), false);
      showToast(
        `Đã cập nhật tháng bắt đầu theo dõi: T${formatMonthVN(store.startMonth)}`,
        'Các kỳ chưa xác nhận từ tháng này trở đi sẽ tự động báo và đếm ngày trễ lương.'
      );
    });
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) tick();
  });

  window.addEventListener('storage', event => {
    if (event.key === STORAGE_KEY) {
      store = loadStore(new Date());
      lastHistorySignature = '';
      render(new Date(), false);
    }
  });

  tick();
}

initSalaryCountdown();
