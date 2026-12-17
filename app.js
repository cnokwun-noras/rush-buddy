'use strict';
/* ===== 趕路拍檔 Rush Buddy ===== */
const $ = s => document.querySelector(s);
const LS = {
  get(k, d) { try { const v = localStorage.getItem('rb_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { localStorage.setItem('rb_' + k, JSON.stringify(v)); }
};
const uid = () => Math.random().toString(36).slice(2, 9);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const svg = (p, cls = 'ico-sm') => `<svg class="${cls}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const ICO = {
  clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>'),
  bell: svg('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>'),
  bellOff: svg('<path d="M8.7 3A6 6 0 0 1 18 8a21.3 21.3 0 0 0 .6 5"/><path d="M17 17H3s3-2 3-9a4.67 4.67 0 0 1 .3-1.7"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/><path d="m2 2 20 20"/>'),
  play: svg('<polygon points="6 3 20 12 6 21 6 3"/>'),
  check: svg('<polyline points="20 6 9 17 4 12"/>'),
  skip: svg('<polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/>'),
  door: svg('<path d="M13 4h3a2 2 0 0 1 2 2v14"/><path d="M2 20h3"/><path d="M13 20h9"/><path d="M10 12v.01"/><path d="M13 4.562v16.157a1 1 0 0 1-1.242.97L5 20V5.562a2 2 0 0 1 1.515-1.94l4-1A2 2 0 0 1 13 4.561Z"/>'),
  route: svg('<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>'),
  list: svg('<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>'),
  flag: svg('<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>'),
  plus: svg('<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>'),
  up: svg('<polyline points="18 15 12 9 6 15"/>'),
  down: svg('<polyline points="6 9 12 15 18 9"/>'),
  x: svg('<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>'),
  zap: svg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>'),
  trash: svg('<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>'),
  sparkles: svg('<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>'),
  arrowR: svg('<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>'),
  arrowL: svg('<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>'),
  grip: svg('<circle cx="9" cy="6" r="1.2"/><circle cx="15" cy="6" r="1.2"/><circle cx="9" cy="12" r="1.2"/><circle cx="15" cy="12" r="1.2"/><circle cx="9" cy="18" r="1.2"/><circle cx="15" cy="18" r="1.2"/>'),
  save: svg('<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>'),
  edit: svg('<path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>'),
};

/* ---------- 預設資料 ---------- */
const DEFAULT_SETTINGS = {
  dest: '公司', arrive: '09:00', snooze: 10, useCustomTotal: false, customTotal: 45,
  importance: 'normal', tolerance: 10, roast: 1, rain: false, voice: true, onboarded: false, activePlanId: 'p_work',
};
const QUICK_ITEMS = [
  { name: '洗頭吹頭', est: 12, cat: 'shrink', fast: 6 },
  { name: '剃鬚', est: 5, cat: 'shrink', fast: 3 },
  { name: '整頭髮', est: 8, cat: 'shrink', fast: 3 },
  { name: '搽護膚/防曬', est: 4, cat: 'shrink', fast: 2 },
  { name: '戴隱形眼鏡', est: 3, cat: 'must', fast: 2 },
  { name: '揀衫', est: 8, cat: 'shrink', fast: 3 },
  { name: '帶飯/水壺', est: 3, cat: 'skip', fast: 0 },
  { name: '餵寵物', est: 5, cat: 'must', fast: 3 },
  { name: '湊仔出門', est: 15, cat: 'must', fast: 10 },
  { name: '出門前Check嘢', est: 2, cat: 'must', fast: 1 },
  { name: '買早餐', est: 5, cat: 'move', fast: 3 },
  { name: '煮咖啡', est: 5, cat: 'skip', fast: 0 },
  { name: '沖涼', est: 10, cat: 'shrink', fast: 6 },
  { name: '化妝', est: 10, cat: 'shrink', fast: 5 },
];
const DEFAULT_STEPS = [
  { id: 's1', name: '刷牙洗面', est: 5, cat: 'must', fast: 3, on: true },
  { id: 's2', name: '沖涼', est: 10, cat: 'shrink', fast: 6, on: true },
  { id: 's3', name: '化妝', est: 10, cat: 'shrink', fast: 5, on: true },
  { id: 's4', name: '著衫', est: 5, cat: 'must', fast: 3, on: true },
  { id: 's5', name: '早餐', est: 15, cat: 'move', fast: 5, on: true },
  { id: 's6', name: '煮咖啡', est: 5, cat: 'skip', fast: 0, on: false },
  { id: 's7', name: '執袋出門', est: 3, cat: 'must', fast: 2, on: true },
];
const DEFAULT_ROUTES = [
  {
    id: 'r1', name: '穿梭巴士',
    legs: [
      { id: 'l1', type: 'walk', name: '行去穿梭巴士站', walk: 6, run: 3 },
      { id: 'l2', type: 'fixed', name: '穿梭巴士', times: '07:50,08:05,08:20,08:35', ride: 35 },
      { id: 'l2b', type: 'walk', name: '落車行去目的地', walk: 3, run: 1 },
    ],
  },
  {
    id: 'r2', name: '港鐵 + 小巴',
    legs: [
      { id: 'l3', type: 'walk', name: '行去港鐵站', walk: 8, run: 4 },
      { id: 'l4', type: 'transit', name: '港鐵', wait: 3, ride: 24 },
      { id: 'l5', type: 'walk', name: '出閘行去小巴站', walk: 4, run: 2 },
      { id: 'l6', type: 'transit', name: '專線小巴', wait: 8, ride: 8 },
      { id: 'l6b', type: 'walk', name: '落小巴短跑去目的地', walk: 5, run: 2 },
    ],
  },
  {
    id: 'r3', name: '的士（應急）',
    legs: [
      { id: 'l7', type: 'transit', name: '的士', wait: 5, ride: 30 },
    ],
  },
];
const PREP_SPONTANEOUS = [
  { name: '沖涼', est: 10 },
  { name: '洗頭吹頭', est: 12 },
  { name: '搵鎖匙/執嘢', est: 3 },
  { name: '去廁所', est: 5 },
  { name: '補妝', est: 5 },
  { name: '換衫', est: 5 },
];
const LEG_TYPES = { walk: '🚶 行路', fixed: '🚐 固定班次（穿梭巴/渡輪）', transit: '🚇 公共交通（港鐵/巴士/小巴/的士）' };
const POP_DEFAULT = { 刷牙洗面: 5, 沖涼: 10, 化妝: 10, 著衫: 5, 早餐: 15, 執袋出門: 3 };
const CATS = { must: '🔒 必須', shrink: '✂️ 可縮短', move: '🚚 可外移', skip: '❌ 可略過' };
const IMPORTANCE = {
  critical: { label: '✈️ 絕對唔可以遲（飛機 / 考試）', short: '✈️ 絕對唔遲', pct: 0.99, buffer: 30, tol: 0, roastRush: false },
  important: { label: '❤️ 重要（約會 / 見客）', short: '❤️ 重要', pct: 0.95, buffer: 10, tol: 0, roastRush: false },
  normal: { label: '🙂 一般（返工 / 上堂）', short: '🙂 一般', pct: 0.8, buffer: 0, tol: 3, roastRush: true },
  chill: { label: '😌 可遲少少', short: '😌 可遲少少', pct: 0.5, buffer: 0, tol: null, roastRush: true },
};
const LEVEL_NAME = ['正常', '🟡 Lv1 略過次要', '🟠 Lv2 縮短 + 外移', '🔴 Lv3 只做必須'];

const LINES = {
  nag600: ['仲有 10 分鐘要出門 🙂', '仲有 10 分鐘要出門啦，著好鞋未呀？', '你仲喺廁所碌緊 IG？班車司機已經熱緊車喇！', '10 分鐘後出門，建議你諗定藉口：肚痛定屋企爆水喉？'],
  nag300: ['仲有 5 分鐘要出門', '5 分鐘！執定袋喇', '5 分鐘！袋執好未？定係又要搵鎖匙？', '5 分鐘，老闆已經開始望住你個空位 👀'],
  nag0: ['夠鐘出門喇！', '夠鐘出門喇！快啲！', '仲唔出門？架車唔會等你㗎！', '而家仲唔出門，不如直接寫埋辭職信？'],
  wake: ['今日遲咗起身，聽日早啲瞓 🫂', '鬧鐘響咗咁耐，你當佢唱歌俾你聽？', '你同張床係咪拍緊拖？分唔開？', '你個鬧鐘係裝飾嚟㗎？不如送俾有需要嘅人'],
  step: ['「{s}」用多咗 {m} 分鐘，唔緊要', '「{s}」用多咗 {m} 分鐘，你係咪喺度發夢？', '「{s}」超時 {m} 分鐘，你以為自己拍緊廣告？', '「{s}」超時 {m} 分鐘，建議你聽日直接唔好做'],
  leave: ['遲咗 {m} 分鐘出門，下次早一分鐘就舒服好多', '出門遲咗 {m} 分鐘，對鞋唔會自己著㗎', '遲 {m} 分鐘出門，架車唔等人，佢準時走咗喇 👋', '遲 {m} 分鐘先出門，你以為公司等你開工？'],
  bus: ['今日等車等得耐，辛苦晒', '上唔到車？早啲到站咪得囉', '人哋迫得上你迫唔上，係咪要練下肌肉？', '上唔到車都怪得自己，你一早就應該出咗門'],
  ontime: ['準時到達 🎉 做得好！', '準時？太陽打西邊出 ☀️', '準時到？我要截圖做紀念 📸', '竟然準時，係咪有人幫你起身？'],
};
const EXTERNAL_LINE = '今日真係唔關你事，交通太慘 🫂';

/* ---------- 舊路線資料自動升級為多程混合交通 ---------- */
function migrateRoutes(arr) {
  if (!Array.isArray(arr) || !arr.length) return DEFAULT_ROUTES;
  return arr.map(r => {
    if (Array.isArray(r.legs) && r.legs.length) return r;
    const legs = [];
    if (Number(r.walk) > 0) legs.push({ id: uid(), type: 'walk', name: '行去車站', walk: Number(r.walk) || 5, run: Number(r.run) || 3 });
    if (String(r.times || '').trim()) legs.push({ id: uid(), type: 'fixed', name: r.name || '穿梭巴士', times: r.times, ride: Number(r.ride) || 30 });
    else legs.push({ id: uid(), type: 'transit', name: r.name || '交通', wait: Number(r.wait) || 5, ride: Number(r.ride) || 30 });
    return { id: r.id || uid(), name: r.name || '路線', legs };
  });
}

/* ---------- 狀態 ---------- */
const clone = x => JSON.parse(JSON.stringify(x));
let S = { ...DEFAULT_SETTINGS, ...LS.get('settings', {}) };
let STEPS = LS.get('steps', DEFAULT_STEPS);
let ROUTES = migrateRoutes(LS.get('routes', DEFAULT_ROUTES));
let PLANS = LS.get('plans', null);
if (!Array.isArray(PLANS) || !PLANS.length) {
  PLANS = [{
    id: 'p_work', name: '💼 返工（平日）',
    dest: S.dest, arrive: S.arrive, snooze: S.snooze, importance: S.importance,
    tolerance: S.tolerance, rain: S.rain, useCustomTotal: S.useCustomTotal, customTotal: S.customTotal,
    steps: clone(STEPS), routes: clone(ROUTES),
  }];
  S.activePlanId = 'p_work';
}
let RECORDS = LS.get('records', []);
let LOGS = LS.get('logs', []);
let SESSION = LS.get('session', null);
let ALARM = LS.get('alarm', { on: false, fired: '', snoozeUntil: 0 });
let tab = 'today';
let wizStep = S.onboarded ? 0 : 1; // 1..4 = 問答模式, 0 = 關閉
let quickOpen = false;
let prepAddOpen = false;
let wakeLock = null;
const saveAll = () => { LS.set('settings', S); LS.set('steps', STEPS); LS.set('routes', ROUTES); LS.set('plans', PLANS); LS.set('records', RECORDS); LS.set('logs', LOGS); LS.set('session', SESSION); LS.set('alarm', ALARM); };

async function syncWakeLock() {
  const need = Boolean(SESSION && (SESSION.phase === 'prep' || SESSION.phase === 'rush'));
  if (!('wakeLock' in navigator)) return;
  try {
    if (need && !wakeLock) {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    } else if (!need && wakeLock) {
      await wakeLock.release();
      wakeLock = null;
    }
  } catch (e) { /* 瀏覽器未允許時靜默忽略 */ }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') syncWakeLock(); });

function toast(msg, undoFn) {
  let el = $('#toast');
  if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.innerHTML = `<span>${esc(msg)}</span>${undoFn ? '<button type="button" class="toast-undo" id="toastUndoBtn">復原</button>' : ''}`;
  if (undoFn) {
    const b = $('#toastUndoBtn');
    if (b) b.onclick = () => { el.classList.remove('show'); undoFn(); };
  }
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), undoFn ? 4500 : 2200);
}
function announce(msg) {
  let el = $('#srLive');
  if (!el) { el = document.createElement('div'); el.id = 'srLive'; el.className = 'sr-only'; el.setAttribute('aria-live', 'polite'); document.body.appendChild(el); }
  el.textContent = '';
  setTimeout(() => { el.textContent = msg; }, 20);
}
function moveStepBy(id, delta) {
  const i = STEPS.findIndex(s => s.id === id);
  const ni = i + delta;
  if (i < 0 || ni < 0 || ni >= STEPS.length) return;
  const prevOrder = STEPS.map(s => s.id);
  const st = STEPS[i];
  [STEPS[i], STEPS[ni]] = [STEPS[ni], STEPS[i]];
  saveAll(); renderToday();
  announce(`已將「${st.name}」移到第 ${ni + 1} 位（共 ${STEPS.length} 項）`);
  toast(`已調動「${st.name}」順序`, () => {
    STEPS.sort((a, b) => prevOrder.indexOf(a.id) - prevOrder.indexOf(b.id));
    saveAll(); renderToday(); toast('已復原順序 ✓');
  });
}
function snapshotPlan(id, name) {
  return {
    id, name,
    dest: S.dest, arrive: S.arrive, snooze: S.snooze, importance: S.importance,
    tolerance: S.tolerance, rain: S.rain, useCustomTotal: S.useCustomTotal, customTotal: S.customTotal,
    steps: clone(STEPS), routes: clone(ROUTES),
  };
}
function loadPlan(id) {
  const pl = PLANS.find(x => x.id === id); if (!pl) return;
  S.activePlanId = pl.id;
  Object.assign(S, { dest: pl.dest, arrive: pl.arrive, snooze: pl.snooze, importance: pl.importance, tolerance: pl.tolerance ?? 10, rain: !!pl.rain, useCustomTotal: !!pl.useCustomTotal, customTotal: pl.customTotal ?? 45 });
  STEPS = clone(pl.steps || DEFAULT_STEPS);
  ROUTES = migrateRoutes(clone(pl.routes || DEFAULT_ROUTES));
  saveAll(); render(); toast(`已切換至「${pl.name}」`);
}
function saveCurrentPlan() {
  const idx = PLANS.findIndex(x => x.id === S.activePlanId);
  if (idx >= 0) {
    PLANS[idx] = snapshotPlan(PLANS[idx].id, PLANS[idx].name);
    saveAll(); toast(`已儲存「${PLANS[idx].name}」✓`);
  } else saveAsNewPlan();
}
function saveAsNewPlan() {
  const suggested = S.dest ? `${S.dest}（${S.arrive}）` : '新計劃';
  const name = prompt('輸入新計劃名稱（例如：返工、趕飛機、約會）：', suggested);
  if (!name || !name.trim()) return;
  const id = 'p_' + uid();
  PLANS.push(snapshotPlan(id, name.trim()));
  S.activePlanId = id;
  saveAll(); render(); toast(`已另存「${name.trim()}」✓`);
}
function renameCurrentPlan() {
  const pl = PLANS.find(x => x.id === S.activePlanId); if (!pl) return;
  const name = prompt('更改計劃名稱：', pl.name);
  if (!name || !name.trim()) return;
  pl.name = name.trim();
  saveAll(); render(); toast(`已改名為「${pl.name}」`);
}
function deleteCurrentPlan() {
  if (PLANS.length <= 1) return toast('至少要保留一個計劃');
  const pl = PLANS.find(x => x.id === S.activePlanId); if (!pl) return;
  if (!confirm(`確定刪除計劃「${pl.name}」？`)) return;
  PLANS = PLANS.filter(x => x.id !== pl.id);
  loadPlan(PLANS[0].id);
  toast(`已刪除「${pl.name}」`);
}

/* ---------- 時間與基本工具 ---------- */
const toMin = s => { const [h, m] = String(s).trim().split(':').map(Number); return h * 60 + (m || 0); };
const fmt = m => { if (!isFinite(m)) return '--:--'; m = ((Math.round(m) % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
const fmtSec = s => { const neg = s < 0; s = Math.abs(Math.round(s)); return (neg ? '-' : '') + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60 + d.getMilliseconds() / 60000; };
const today = () => new Date().toLocaleDateString('sv-SE');
const avg = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
const imp = () => IMPORTANCE[S.importance] || IMPORTANCE.normal;
const tolerance = () => imp().tol ?? Number(S.tolerance || 0);
const target = () => toMin(S.arrive) - imp().buffer;
const roastLv = () => Number(S.roast || 0);
const line = (key, vars = {}, lv = roastLv()) => { let t = LINES[key][lv] || LINES[key][0]; for (const k in vars) t = t.replace('{' + k + '}', vars[k]); return t; };
const parseDeps = s => String(s || '').split(/[,，\s]+/).filter(x => /^\d{1,2}:\d{2}$/.test(x)).map(toMin).sort((a, b) => a - b);

function speak(t) {
  if (!S.voice || !('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(t.replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu, ''));
  u.lang = 'zh-HK'; speechSynthesis.cancel(); speechSynthesis.speak(u);
}

/* ---------- 計算引擎（支援混合多程交通） ---------- */
function stepBase(step) {
  const recs = RECORDS.filter(r => r.stepId === step.id).map(r => r.min).sort((a, b) => a - b);
  const n = recs.length; let min, conf, note = '';
  if (n === 0) {
    let est = Number(step.est) || 1; const pop = POP_DEFAULT[step.name];
    if (pop && est < pop) { est = pop; note = `你估 ${step.est} 分鐘？大部分人要 ${pop} 分鐘，證明到你快先減`; }
    min = est * 1.2; conf = '⚪ 預設';
  } else if (n < 5) { min = avg(recs) * 1.1; conf = `🟡 初步(${n})`; }
  else { min = recs[Math.min(n - 1, Math.ceil(imp().pct * n) - 1)]; conf = n >= 30 ? `🔵 好準(${n})` : `🟢 準確(${n})`; }
  if (new Date().getDay() === 1) min *= 1.05;
  return { min, conf, note, n, ratio: n ? avg(recs) / (Number(step.est) || 1) : null };
}
function stepTime(step, level) {
  const base = stepBase(step).min;
  if (level >= 3 && step.cat !== 'must') return 0;
  if (level >= 1 && step.cat === 'skip') return 0;
  if (level >= 2 && step.cat === 'move') return 0;
  if (level >= 2 && step.cat === 'shrink') return Math.min(base, Number(step.fast) || 0);
  return base;
}
function stepTag(step, level) {
  if (level >= 3 && step.cat !== 'must') return step.cat === 'move' ? '🚚 改喺路上做' : '❌ 今日唔做';
  if (level >= 1 && step.cat === 'skip') return '❌ 今日唔做';
  if (level >= 2 && step.cat === 'move') return '🚚 改喺路上做';
  if (level >= 2 && step.cat === 'shrink') return '✂️ 快速版';
  return '';
}
function legMetrics(leg) {
  const k = S.rain ? 1.2 : 1, kw = S.rain ? 1.3 : 1;
  return {
    type: leg.type,
    walk: (Number(leg.walk) || 0) * k,
    run: (Number(leg.run) || 0) * k,
    wait: Math.max((Number(leg.wait) || 0) * kw, leg.type === 'transit' ? 1 : 0),
    ride: Number(leg.ride) || 0,
    deps: leg.type === 'fixed' ? parseDeps(leg.times) : [],
  };
}
/* 由最後一程倒推最遲出門時間 */
function latestLeave(route, tgt) {
  const legs = route.legs || [];
  if (!legs.length) return null;
  let t = tgt;
  for (let i = legs.length - 1; i >= 0; i--) {
    const m = legMetrics(legs[i]);
    if (m.type === 'walk') t -= m.walk;
    else if (m.type === 'transit') t -= (m.ride + m.wait);
    else if (m.type === 'fixed') {
      const ok = m.deps.filter(d => d + m.ride <= t);
      if (!ok.length) return null;
      t = ok[ok.length - 1];
    }
  }
  return t;
}
/* 由出發時間順推每一程到最後到達時間 */
function arrivalFromLeg(route, startIdx, startTime, runFirst = false, minDep = 0, extraWait = 0) {
  const legs = route.legs || [];
  let t = startTime;
  for (let i = startIdx; i < legs.length; i++) {
    const m = legMetrics(legs[i]);
    if (m.type === 'walk') t += (runFirst && i === startIdx ? m.run : m.walk);
    else if (m.type === 'transit') t += m.wait + (i === startIdx ? extraWait : 0) + m.ride;
    else if (m.type === 'fixed') {
      const d = m.deps.find(x => x >= Math.max(t, i === startIdx ? minDep : 0));
      if (d == null) return { arr: Infinity };
      t = d + m.ride;
    }
  }
  return { arr: t };
}
const arrival = (route, leave, run = false) => arrivalFromLeg(route, 0, leave, run);
const routeSummaryText = rt => (rt.legs || []).map(l => l.name).join(' → ');

const activeSteps = () => STEPS.filter(s => s.on !== false);
function basePlan() {
  const tgt = target();
  const act = activeSteps();
  const rawSum = act.reduce((s, st) => s + stepTime(st, 0), 0);
  const need = S.useCustomTotal ? Math.max(0, Number(S.customTotal) || 0) : rawSum;
  const snooze = Math.max(0, Number(S.snooze) || 0);
  for (const rt of ROUTES) {
    const ll = latestLeave(rt, tgt);
    if (ll != null) {
      const getUp = ll - need;
      const wake = getUp - snooze;
      return { route: rt, leaveBy: ll, need, rawSum, snooze, getUp, wake, commute: tgt - ll };
    }
  }
  return null;
}
function replan(now, remaining, curElapsed) {
  const tgt = target();
  const needAt = lvl => remaining.reduce((s, st, i) => s + (i === 0 && curElapsed != null ? Math.max(stepTime(st, 0) - curElapsed, 0.5) : stepTime(st, lvl)), 0);
  const tryR = (rt, lvl) => { const ll = latestLeave(rt, tgt); const need = needAt(lvl); return ll != null && now + need <= ll ? { route: rt, level: lvl, leaveBy: ll, need } : null; };
  if (!ROUTES.length) return null;
  for (let l = 0; l <= 2; l++) { const r = tryR(ROUTES[0], l); if (r) return r; }
  for (let l = 0; l <= 3; l++) for (const rt of ROUTES.slice(1)) { const r = tryR(rt, l); if (r) return r; }
  const r0 = tryR(ROUTES[0], 3); if (r0) return r0;
  const need = needAt(3); let best = null;
  for (const rt of ROUTES) { const a = arrival(rt, now + need).arr; if (!best || a < best.arr) best = { route: rt, level: 3, leaveBy: now + need, need, arr: a, late: true }; }
  return best;
}

/* ---------- 流程控制 ---------- */
function startSession() {
  const p = basePlan(); const now = nowMin();
  const act = activeSteps();
  const scale = (S.useCustomTotal && p && p.rawSum > 0) ? (p.need / p.rawSum) : 1;
  SESSION = {
    date: today(), phase: 'prep', wakeAt: now, plannedWake: p ? p.getUp : now, plannedLeave: p ? p.leaveBy : now,
    idx: 0, stepStart: now, order: act.map(s => s.id), actual: {}, paused: {}, adhoc: {},
    planned: Object.fromEntries(act.map(s => [s.id, stepTime(s, 0) * scale])),
    skipped: [], sig: '', banner: '', nags: {},
  };
  prepAddOpen = false;
  if (p && now - p.getUp > 1) SESSION.banner = `你遲咗 ${Math.round(now - p.getUp)} 分鐘起身，我已經自動幫你重排計劃`;
  stopAlarm(); saveAll(); syncWakeLock(); render();
}
const findSessionStep = id => STEPS.find(s => s.id === id) || (SESSION && SESSION.adhoc && SESSION.adhoc[id]);
const remSteps = () => SESSION.order.slice(SESSION.idx).map(findSessionStep).filter(Boolean);
function insertPrepItem(name, est) {
  if (!SESSION || SESSION.phase !== 'prep') return;
  const now = nowMin();
  const cur = remSteps()[0];
  // 暫停原本做緊嗰步並保留已用時間
  if (cur) {
    SESSION.paused = SESSION.paused || {};
    SESSION.paused[cur.id] = (SESSION.paused[cur.id] || 0) + (now - SESSION.stepStart);
  }
  const existing = STEPS.find(s => s.name === name);
  const id = existing ? existing.id : ('ad_' + uid());
  const minEst = Math.max(1, Number(est) || 5);
  if (!existing) {
    SESSION.adhoc = SESSION.adhoc || {};
    SESSION.adhoc[id] = { id, name, est: minEst, cat: 'must', fast: minEst, on: true };
  }
  SESSION.planned[id] = minEst;
  SESSION.order.splice(SESSION.idx, 0, id);
  SESSION.stepStart = now;
  SESSION.banner = `臨時加入「${name}」（${minEst} 分鐘），即刻開始計時並已重新計死線`;
  prepAddOpen = false;
  saveAll(); render();
  speak(`臨時加入${name}，即刻計時`);
}
function finishStep(skip) {
  const now = nowMin(); const cur = remSteps()[0]; if (!cur) return;
  const prevPaused = (SESSION.paused && SESSION.paused[cur.id]) || 0;
  const el = prevPaused + (now - SESSION.stepStart);
  if (SESSION.paused) delete SESSION.paused[cur.id];
  if (!skip && el > 0.15) { SESSION.actual[cur.id] = el; RECORDS.push({ d: today(), stepId: cur.id, name: cur.name, min: el }); }
  else SESSION.skipped.push(cur.id);
  SESSION.idx++;
  while (SESSION.idx < SESSION.order.length) {
    const rem = remSteps(); if (!rem.length) break;
    const P = replan(now, rem, null);
    if (P && stepTime(rem[0], P.level) === 0) { SESSION.skipped.push(rem[0].id); SESSION.idx++; } else break;
  }
  SESSION.stepStart = now; saveAll(); render();
}
function leaveHome() {
  const now = nowMin();
  const P = replan(now, [], null);
  remSteps().forEach(s => SESSION.skipped.push(s.id));
  const rt = P ? P.route : ROUTES[0];
  Object.assign(SESSION, {
    phase: 'rush', leftAt: now, routeId: rt.id, legIdx: 0, legStart: now, rushLegs: clone(rt.legs || []),
    sub: (rt.legs[0] && rt.legs[0].type === 'walk') ? 'walking' : 'waiting',
    minDep: 0, extraWait: 0, missed: 0, totalWait: 0, switches: 0, lastStatus: '', banner: '', legLogs: [],
  });
  prepAddOpen = false;
  saveAll(); syncWakeLock(); render();
}
function insertTransferLeg() {
  if (!SESSION || SESSION.phase !== 'rush') return;
  const now = nowMin();
  const legs = SESSION.rushLegs || [];
  const newLeg = { id: 'tr_' + uid(), type: 'transit', name: '轉車 / 突發等車', wait: 4, ride: 10 };
  legs.splice(SESSION.legIdx + 1, 0, newLeg);
  SESSION.rushLegs = legs;
  SESSION.legIdx++;
  SESSION.legStart = now;
  SESSION.sub = 'waiting';
  SESSION.minDep = 0; SESSION.extraWait = 0;
  SESSION.banner = '已插入「轉車 / 突發等車」，開始精準計時';
  saveAll(); render();
}
function rushAction(a) {
  const now = nowMin();
  const rt = ROUTES.find(r => r.id === SESSION.routeId) || ROUTES[0];
  const legs = SESSION.rushLegs || rt.legs || [];
  const leg = legs[SESSION.legIdx];
  if (!leg) return arrive();
  const m = legMetrics(leg);
  if (a === 'nextLeg') {
    SESSION.legLogs = SESSION.legLogs || [];
    SESSION.legLogs.push({ name: leg.name, min: now - SESSION.legStart });
    if (SESSION.legIdx + 1 >= legs.length) return arrive();
    SESSION.legIdx++; SESSION.legStart = now; SESSION.minDep = 0; SESSION.extraWait = 0; SESSION.lastStatus = '';
    SESSION.sub = legs[SESSION.legIdx].type === 'walk' ? 'walking' : 'waiting';
  }
  if (a === 'board') {
    SESSION.totalWait = (SESSION.totalWait || 0) + (now - SESSION.legStart);
    SESSION.sub = 'riding'; SESSION.boardAt = now;
  }
  if (a === 'missed') {
    SESSION.missed++;
    if (m.type === 'fixed') {
      const d = m.deps.find(x => x >= Math.max(now - 1, SESSION.minDep));
      SESSION.minDep = (d ?? now) + 0.01;
    } else SESSION.extraWait += Math.max(m.wait / 2, 3);
    SESSION.banner = `上唔到車（第 ${SESSION.missed} 次），已經重新計`;
  }
  if (a === 'arrive') return arrive();
  saveAll(); render();
}
function arrive() {
  const now = nowMin();
  const late = now - toMin(S.arrive);
  const ok = late <= tolerance();
  const cands = [];
  cands.push({ k: 'wake', m: SESSION.wakeAt - SESSION.plannedWake });
  for (const id in SESSION.actual) { const st = STEPS.find(s => s.id === id); cands.push({ k: 'step', m: SESSION.actual[id] - (SESSION.planned[id] || 0), s: st ? st.name : '某步驟' }); }
  cands.push({ k: 'leave', m: SESSION.leftAt - SESSION.plannedLeave });
  if (SESSION.missed) cands.push({ k: 'bus', m: SESSION.missed * 5 + (SESSION.totalWait || 0) });
  cands.sort((a, b) => b.m - a.m);
  const cause = cands[0] && cands[0].m > 0.5 ? cands[0] : null;
  const rt = ROUTES.find(r => r.id === SESSION.routeId);
  const log = { d: today(), target: S.arrive, arr: now, late, ok, cause, ext: false, importance: S.importance, route: rt ? rt.name : '', wait: SESSION.totalWait || 0, missed: SESSION.missed || 0, wakeLate: SESSION.wakeAt - SESSION.plannedWake };
  LOGS.push(log);
  SESSION.phase = 'done'; SESSION.logIdx = LOGS.length - 1;
  saveAll(); syncWakeLock(); render();
  speak(resultMsg(log));
}
function resultMsg(log) {
  if (log.late <= 0) return line('ontime');
  if (log.ok) return `遲咗 ${Math.round(log.late)} 分鐘，但喺你嘅容忍範圍內 😌`;
  if (log.ext) return EXTERNAL_LINE;
  const c = log.cause; if (!c) return line('wake', {}, 0);
  return line(c.k, { s: c.s || '', m: Math.max(1, Math.round(c.m)) });
}

/* ---------- 鬧鐘 ---------- */
let audioCtx = null, beepTimer = null;
function unlockAudio() { try { audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); audioCtx.resume(); } catch (e) { } }
function beep() {
  if (!audioCtx) return; const o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.frequency.value = 880; o.connect(g); g.connect(audioCtx.destination); g.gain.value = 0.3; o.start(); o.stop(audioCtx.currentTime + 0.35);
}
function ringAlarm() {
  $('#alarm').hidden = false;
  const now = nowMin();
  const p = basePlan();
  const snoozeLeft = p ? Math.round(p.getUp - (now + 5)) : 0;
  const P = replan(now + 5, activeSteps(), null);
  $('#alarmMsg').textContent = snoozeLeft >= 0
    ? `再賴 5 分鐘都仲喺賴床額度內（仲剩 ${snoozeLeft} 分鐘 😴）`
    : (P ? (P.late ? `爆賴床額度！再賴 5 分鐘 → 預計遲 ${Math.round(P.arr - toMin(S.arrive))} 分鐘 😱` : `爆賴床額度！再賴 5 分鐘 → 計劃會變成：${LEVEL_NAME[P.level]}`) : '');
  if (!beepTimer) beepTimer = setInterval(beep, 1000);
  if ('Notification' in window && Notification.permission === 'granted') new Notification('⏰ 趕路拍檔：起身！');
}
function stopAlarm() { $('#alarm').hidden = true; clearInterval(beepTimer); beepTimer = null; ALARM.fired = today(); ALARM.snoozeUntil = 0; LS.set('alarm', ALARM); }
function checkAlarm() {
  if (!ALARM.on || (SESSION && SESSION.date === today()) || !$('#alarm').hidden) return;
  const now = nowMin();
  if (ALARM.snoozeUntil) { if (now >= ALARM.snoozeUntil) ringAlarm(); return; }
  const p = basePlan();
  if (p && ALARM.fired !== today() && now >= p.wake && now < p.wake + 60) ringAlarm();
}

/* ---------- 首次 / 聽日計劃問答流程 (Wizard) ---------- */
function setPrepPreset(key, mode) {
  const findOrAdd = (id, name, est, cat, fast) => {
    let s = STEPS.find(x => x.id === id || x.name === name);
    if (!s) { s = { id, name, est, cat, fast, on: true }; STEPS.push(s); }
    return s;
  };
  if (key === 'shower') {
    const s = findOrAdd('s2', '沖涼', 10, 'shrink', 6);
    if (mode === 'no') s.on = false;
    else if (mode === 'body') { s.on = true; s.est = 10; s.fast = 6; }
    else if (mode === 'hair') { s.on = true; s.est = 18; s.fast = 8; }
  }
  if (key === 'makeup') {
    const s = findOrAdd('s3', '化妝', 10, 'shrink', 5);
    if (mode === 'no') s.on = false;
    else if (mode === 'light') { s.on = true; s.est = 10; s.fast = 5; }
    else if (mode === 'full') { s.on = true; s.est = 25; s.fast = 8; }
  }
  if (key === 'breakfast') {
    const s = findOrAdd('s5', '早餐', 15, 'move', 5);
    if (mode === 'no') s.on = false;
    else if (mode === 'home') { s.on = true; s.est = 15; s.cat = 'move'; }
    else if (mode === 'buy') { s.on = true; s.est = 5; s.cat = 'move'; }
  }
  S.useCustomTotal = false;
  saveAll();
  renderToday();
}
function getPrepState() {
  const s2 = STEPS.find(x => x.id === 's2' || x.name === '沖涼');
  const s3 = STEPS.find(x => x.id === 's3' || x.name === '化妝');
  const s5 = STEPS.find(x => x.id === 's5' || x.name === '早餐');
  return {
    shower: (!s2 || s2.on === false) ? 'no' : (s2.est >= 15 ? 'hair' : 'body'),
    makeup: (!s3 || s3.on === false) ? 'no' : (s3.est >= 20 ? 'full' : 'light'),
    breakfast: (!s5 || s5.on === false) ? 'no' : (s5.est <= 8 ? 'buy' : 'home'),
  };
}
function renderRouteEditorCards() {
  return ROUTES.map((rt, ri) => {
    const ll = latestLeave(rt, target());
    const legsHtml = (rt.legs || []).map((lg, li) => `
      <div class="leg-card">
        <div class="leg-head">
          <span class="leg-badge">第 ${li + 1} 程 · ${LEG_TYPES[lg.type] || lg.type}</span>
          ${rt.legs.length > 1 ? `<button class="btn small ghost" aria-label="刪除呢程" data-del-leg="${rt.id}|${lg.id}">${ICO.x}</button>` : ''}
        </div>
        <div class="grid2">
          <div><label>名稱</label><input data-leg="${rt.id}|${lg.id}" data-f="name" value="${esc(lg.name)}"></div>
          <div><label>類型</label><select data-leg="${rt.id}|${lg.id}" data-f="type">${Object.entries(LEG_TYPES).map(([k, v]) => `<option value="${k}" ${lg.type === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
        </div>
        ${lg.type === 'walk' ? `<div class="grid2">
          <div><label>正常行（分鐘）</label><input type="number" min="1" data-leg="${rt.id}|${lg.id}" data-f="walk" value="${lg.walk || 5}"></div>
          <div><label>趕時間跑（分鐘）</label><input type="number" min="1" data-leg="${rt.id}|${lg.id}" data-f="run" value="${lg.run || 3}"></div>
        </div>` : ''}
        ${lg.type === 'fixed' ? `
          <label>固定班次（逗號分隔，如 07:50,08:05）</label><input data-leg="${rt.id}|${lg.id}" data-f="times" value="${esc(lg.times || '')}">
          <label>車程（分鐘）</label><input type="number" min="1" data-leg="${rt.id}|${lg.id}" data-f="ride" value="${lg.ride || 30}">` : ''}
        ${lg.type === 'transit' ? `<div class="grid2">
          <div><label>平均等車（分鐘）</label><input type="number" min="1" data-leg="${rt.id}|${lg.id}" data-f="wait" value="${lg.wait || 5}"></div>
          <div><label>車程（分鐘）</label><input type="number" min="1" data-leg="${rt.id}|${lg.id}" data-f="ride" value="${lg.ride || 20}"></div>
        </div>` : ''}
      </div>`).join('');
    return `<div class="card">
      <div class="row" style="border-bottom:none;padding:0 0 4px">
        <div><b>${ri === 0 ? '🅰️ 主路線' : '🅱️ 後備路線 ' + ri}</b> <span class="muted">${ll == null ? '· 趕唔切' : '· 最遲 ' + fmt(ll) + ' 出門'}</span></div>
        <span class="inline">${ri ? `<button class="btn small ghost" aria-label="調高優先" data-up-route="${rt.id}">${ICO.up}</button>` : ''}${ROUTES.length > 1 ? `<button class="btn small ghost" aria-label="刪除路線" data-del-route="${rt.id}">${ICO.x}</button>` : ''}</span>
      </div>
      <input aria-label="路線名稱" data-route="${rt.id}" data-f="name" value="${esc(rt.name)}">
      <div class="leg-chain">${(rt.legs || []).map(l => `<span class="leg-chip">${esc(l.name)}</span>`).join('<span>→</span>')}</div>
      ${legsHtml}
      <div class="choice-row" style="margin-top:10px">
        <button class="btn small ghost" data-add-leg="${rt.id}|walk">${ICO.plus} 行路 / 最後短跑</button>
        <button class="btn small ghost" data-add-leg="${rt.id}|fixed">${ICO.plus} 固定班次</button>
        <button class="btn small ghost" data-add-leg="${rt.id}|transit">${ICO.plus} 轉車 / 港鐵 / 小巴</button>
      </div>
    </div>`;
  }).join('');
}

function viewWizard() {
  const dots = [1, 2, 3, 4].map(n => `<div class="wiz-dot ${n < wizStep ? 'done' : n === wizStep ? 'active' : ''}"></div>`).join('');
  if (wizStep === 1) {
    return `
    <div class="wiz-dots">${dots}</div>
    <div class="card">
      <div class="pill indigo" style="margin-bottom:10px">問題 1 / 4 · 聽日目標</div>
      <h2 class="wiz-q">聽日要去邊度？幾點要到？</h2>
      <p class="wiz-sub">話我知目的地同死線，我幫你倒推幾點響鬧鐘。</p>
      <label for="wizDest">目的地</label>
      <input id="wizDest" data-k="dest" value="${esc(S.dest)}" placeholder="例如：公司、機場、尖沙咀">
      <div class="grid2" style="margin-top:8px">
        <div><label for="wizArrive">幾點要到</label><input id="wizArrive" type="time" data-k="arrive" value="${esc(S.arrive)}"></div>
        <div><label for="wizSnooze">想預留幾耐賴床（分）</label><input id="wizSnooze" type="number" min="0" max="60" data-k="snooze" value="${Number(S.snooze || 0)}"></div>
      </div>
      <div class="q-group" style="margin-top:14px">
        <span class="q-label">聽日呢件事有幾重要？</span>
        <div class="choice-row">
          ${Object.entries(IMPORTANCE).map(([k, v]) => `<button type="button" class="choice-btn ${S.importance === k ? 'selected' : ''}" data-set-imp="${k}">${v.short}</button>`).join('')}
        </div>
      </div>
      <label class="chk"><input type="checkbox" data-k="rain" ${S.rain ? 'checked' : ''}>聽朝預計會落雨（自動加行路同候車時間）</label>
    </div>
    <button class="btn primary" data-wiz="2">下一步：揀準備步驟 ${ICO.arrowR}</button>
    ${S.onboarded ? `<button class="btn ghost" data-wiz="0">返回主頁</button>` : ''}`;
  }
  if (wizStep === 2) {
    const ps = getPrepState();
    const p = basePlan();
    const others = STEPS.filter(s => !['s2', 's3', 's5'].includes(s.id) && !['沖涼', '化妝', '早餐'].includes(s.name));
    return `
    <div class="wiz-dots">${dots}</div>
    <div class="card">
      <div class="pill indigo" style="margin-bottom:10px">問題 2 / 4 · 朝早準備</div>
      <h2 class="wiz-q">聽朝打算點樣準備？</h2>
      <p class="wiz-sub">按你聽朝實際需要揀，之後隨時可以微調。</p>
      <div class="q-group">
        <span class="q-label">🚿 聽朝沖唔沖涼？</span>
        <div class="choice-row">
          <button type="button" class="choice-btn ${ps.shower === 'no' ? 'selected' : ''}" data-preset="shower|no">唔沖</button>
          <button type="button" class="choice-btn ${ps.shower === 'body' ? 'selected' : ''}" data-preset="shower|body">沖涼唔洗頭 (10分)</button>
          <button type="button" class="choice-btn ${ps.shower === 'hair' ? 'selected' : ''}" data-preset="shower|hair">沖涼+洗頭 (18分)</button>
        </div>
      </div>
      <div class="q-group">
        <span class="q-label">💄 聽朝化唔化妝？</span>
        <div class="choice-row">
          <button type="button" class="choice-btn ${ps.makeup === 'no' ? 'selected' : ''}" data-preset="makeup|no">唔化</button>
          <button type="button" class="choice-btn ${ps.makeup === 'light' ? 'selected' : ''}" data-preset="makeup|light">淡妝 (10分)</button>
          <button type="button" class="choice-btn ${ps.makeup === 'full' ? 'selected' : ''}" data-preset="makeup|full">全妝 (25分)</button>
        </div>
      </div>
      <div class="q-group">
        <span class="q-label">🍳 聽朝食唔食早餐？</span>
        <div class="choice-row">
          <button type="button" class="choice-btn ${ps.breakfast === 'no' ? 'selected' : ''}" data-preset="breakfast|no">唔食</button>
          <button type="button" class="choice-btn ${ps.breakfast === 'home' ? 'selected' : ''}" data-preset="breakfast|home">屋企食 (15分)</button>
          <button type="button" class="choice-btn ${ps.breakfast === 'buy' ? 'selected' : ''}" data-preset="breakfast|buy">路上買 (5分)</button>
        </div>
      </div>
      <div class="q-group">
        <span class="q-label">🧴 其他會做嘅項目</span>
        ${others.map(st => {
          const on = st.on !== false;
          return `<div class="row">
            <label class="chk"><input type="checkbox" data-toggle-step="${st.id}" ${on ? 'checked' : ''}><span class="${on ? '' : 'cut'}">${esc(st.name)}</span></label>
            <span class="inline"><input type="number" min="1" aria-label="${esc(st.name)}分鐘" data-step="${st.id}" data-f="est" value="${st.est}" ${on ? '' : 'disabled'}><span class="muted">分</span></span>
          </div>`;
        }).join('')}
        <button class="btn small ghost" style="margin-top:8px" data-act="toggleQuick">${quickOpen ? ICO.x + ' 收埋常備項目' : ICO.plus + ' 加更多常備項目'}</button>
        ${quickAddShelfHtml()}
      </div>
      <div class="q-group">
        <span class="q-label">😴 預留幾多賴床時間？</span>
        <div class="choice-row">
          ${[0, 5, 10, 15].map(m => `<button type="button" class="choice-btn ${Number(S.snooze) === m ? 'selected' : ''}" data-set-snooze="${m}">${m === 0 ? '唔賴床' : m + ' 分鐘'}</button>`).join('')}
        </div>
      </div>
      <div class="small-note" style="color:var(--primary);font-weight:600">目前準備需時（含緩衝）：約 ${p ? Math.round(p.need) : 0} 分鐘 · 賴床 ${Number(S.snooze || 0)} 分鐘</div>
    </div>
    <div class="grid2">
      <button class="btn ghost" data-wiz="1">${ICO.arrowL} 上一步</button>
      <button class="btn primary" data-wiz="3">下一步：交通路線 ${ICO.arrowR}</button>
    </div>`;
  }
  if (wizStep === 3) {
    return `
    <div class="wiz-dots">${dots}</div>
    <div class="card">
      <div class="pill indigo" style="margin-bottom:10px">問題 3 / 4 · 交通路線</div>
      <h2 class="wiz-q">聽朝點樣去？可以混合多程交通</h2>
      <p class="wiz-sub">每條路線可以逐程砌（例如：行路 → 港鐵 → 行路 → 小巴），亦可加後備路線。</p>
    </div>
    ${renderRouteEditorCards()}
    <button class="btn ghost" data-act="addRoute">${ICO.plus} 加後備路線</button>
    <div class="grid2">
      <button class="btn ghost" data-wiz="2">${ICO.arrowL} 上一步</button>
      <button class="btn primary" data-wiz="4">睇聽朝鬧鐘時間 ${ICO.arrowR}</button>
    </div>`;
  }
  const p = basePlan();
  return `
  <div class="wiz-dots">${dots}</div>
  <div class="card">
    <div class="pill amber" style="margin-bottom:10px">問題 4 / 4 · 聽朝計劃完成</div>
    <h2 class="wiz-q">幫你計好聽朝時間表！</h2>
    <p class="wiz-sub">目的地：${esc(S.dest)}（${esc(S.arrive)} 要到）· ${imp().short}</p>
  </div>
  ${homeHeroHtml(p)}
  <div class="card">
    <h3>${ICO.list} 已選準備項目（${activeSteps().length} 項）</h3>
    <div class="leg-chain">${activeSteps().map(s => `<span class="leg-chip">${esc(s.name)} ${s.est}分</span>`).join('')}</div>
  </div>
  <div class="card">
    <h3>${ICO.route} 路線安排</h3>
    ${homeRoutesHtml()}
  </div>
  <button class="btn primary" data-wiz="done">${ICO.check} 確認並儲存計劃</button>
  <button class="btn accent" data-act="saveAsNew">${ICO.save} 另存為新常用計劃</button>
  <button class="btn ghost" data-wiz="3">${ICO.arrowL} 返回修改路線</button>`;
}

/* ---------- 畫面：今日 ---------- */
function savedPlansCardHtml() {
  const pills = PLANS.map(pl => `<button type="button" class="plan-pill ${pl.id === S.activePlanId ? 'active' : ''}" data-load-plan="${pl.id}">${esc(pl.name)} <span class="muted">${esc(pl.arrive)}</span></button>`).join('');
  return `<div class="card">
    <div class="row" style="border-bottom:none;padding:0 0 8px">
      <h3 style="margin:0">${ICO.save} 常用計劃（一撳切換）</h3>
      <button class="btn small ghost" data-wiz="1">${ICO.sparkles} 問聽日計劃</button>
    </div>
    <div class="plans-bar">${pills}</div>
    <div class="plan-actions">
      <button class="btn small primary" data-act="savePlan">${ICO.save} 儲存改動</button>
      <button class="btn small ghost" data-act="saveAsNew">${ICO.plus} 另存新計劃</button>
      <button class="btn small ghost" data-act="renamePlan">${ICO.edit} 改名</button>
      ${PLANS.length > 1 ? `<button class="btn small ghost" data-act="deletePlan">${ICO.trash} 刪除</button>` : ''}
    </div>
  </div>`;
}
function quickAddShelfHtml() {
  if (!quickOpen) return '';
  const existing = new Set(STEPS.map(s => s.name));
  const chips = QUICK_ITEMS.filter(q => !existing.has(q.name))
    .map((q, i) => `<button type="button" class="q-chip" data-quick-add="${esc(q.name)}">${ICO.plus} ${esc(q.name)} (${q.est}分)</button>`).join('');
  return `<div class="quick-shelf">
    <div class="muted" style="font-weight:600">一撳即加（唔使打字）：</div>
    <div class="quick-chips">
      ${chips}
      <button type="button" class="q-chip" style="border-color:var(--primary);color:#FCD34D" data-act="addStep">${ICO.plus} 自訂新項目</button>
    </div>
  </div>`;
}
function homeHeroHtml(p) {
  return p ? `
  <div class="card hero-card">
    <h3>${ICO.bell} 建議鬧鐘時間（已包 ${p.snooze} 分鐘賴床）</h3>
    <div class="huge">${fmt(p.wake)}</div>
    <div class="timeline">
      <div class="tl-item highlight"><span class="tl-label">鬧鐘響</span><span class="tl-val">${fmt(p.wake)}</span></div>
      <div class="tl-item"><span class="tl-label">最遲落床</span><span class="tl-val">${fmt(p.getUp)}</span></div>
      <div class="tl-item"><span class="tl-label">出門死線</span><span class="tl-val">${fmt(p.leaveBy)}</span></div>
      <div class="tl-item"><span class="tl-label">預計到達</span><span class="tl-val">${esc(S.arrive)}</span></div>
    </div>
  </div>` : `<div class="card r"><h3>冇路線趕得切</h3>所有路線都到唔切 ${esc(S.arrive)}，請去「設定」檢查班次時間。</div>`;
}
function homeRoutesHtml() {
  return ROUTES.map((rt, i) => {
    const ll = latestLeave(rt, target());
    return `<div class="row" style="flex-direction:column;align-items:stretch;gap:4px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <span><b>${esc(rt.name)}</b>${i === 0 ? ' <span class="tag">主路線</span>' : ''}</span>
        <span class="${ll == null ? 'muted' : ''}">${ll == null ? '趕唔切' : '最遲 ' + fmt(ll) + ' 出門'}</span>
      </div>
      <div class="muted" style="font-size:12px">${esc(routeSummaryText(rt))}</div>
    </div>`;
  }).join('');
}
function homeActionsHtml(p) {
  return p ? `<button class="btn primary" data-act="start">${ICO.play} 我起身咗，開始準備</button>
  <button class="btn ${ALARM.on ? 'danger' : 'ghost'}" data-act="toggleAlarm">${ALARM.on ? ICO.bellOff + ' 取消鬧鐘' : ICO.bell + ' 設定 ' + fmt(p.wake) + ' 網頁鬧鐘'}</button>
  <div class="small-note">網頁版鬧鐘要保持頁面開住先會響，建議同時用手機鬧鐘做後備。</div>` : '';
}
function updateHomeSummary() {
  const hero = $('#homeHero');
  if (!hero) return;
  const p = basePlan();
  hero.innerHTML = homeHeroHtml(p);
  const pt = $('#homePrepTotal'); if (pt) pt.textContent = p ? Math.round(p.need) : 0;
  const hr = $('#homeRoutes'); if (hr) hr.innerHTML = homeRoutesHtml();
  const ha = $('#homeActions'); if (ha) ha.innerHTML = homeActionsHtml(p);
  STEPS.forEach(st => {
    const on = st.on !== false;
    const b = stepBase(st);
    const lbl = document.querySelector(`[data-step-label="${st.id}"]`);
    if (lbl) lbl.className = on ? '' : 'cut';
    const inp = document.querySelector(`#today input[data-step="${st.id}"][data-f="est"]`);
    if (inp) { inp.disabled = !on; if (document.activeElement !== inp) inp.value = st.est; }
    document.querySelectorAll(`#today [data-step-delta^="${st.id}|"]`).forEach(btn => btn.disabled = !on);
    const calc = document.querySelector(`[data-step-calc="${st.id}"]`);
    if (calc) calc.textContent = `分${Math.round(b.min) !== Number(st.est) ? ` (計 ${Math.round(b.min)})` : ''}`;
    const note = document.querySelector(`[data-step-note="${st.id}"]`);
    if (note) { note.textContent = on && b.note ? b.note : ''; note.hidden = !(on && b.note); }
  });
  const ct = document.querySelector('#today input[data-k="customTotal"]');
  if (ct) ct.disabled = !S.useCustomTotal;
}
function viewHome() {
  const p = basePlan();
  const steps = STEPS.map((st, idx) => {
    const on = st.on !== false;
    const b = stepBase(st);
    return `<div class="step-item" data-step-row="${st.id}">
      <button type="button" class="drag-handle" data-drag-step="${st.id}" title="拖拉排序（或按空白鍵用方向鍵移動）" aria-label="拖拉排序 ${esc(st.name)}，目前第 ${idx + 1} 位，共 ${STEPS.length} 項">${ICO.grip}</button>
      <div style="flex:1;min-width:0">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
          <label class="chk" style="min-height:38px"><input type="checkbox" data-toggle-step="${st.id}" ${on ? 'checked' : ''}><span data-step-label="${st.id}" class="${on ? '' : 'cut'}">${esc(st.name)}</span></label>
          <span class="stepper">
            <button type="button" class="step-btn" aria-label="減少1分鐘" data-step-delta="${st.id}|-1" ${on ? '' : 'disabled'}>−</button>
            <input type="number" min="1" aria-label="${esc(st.name)}分鐘" data-step="${st.id}" data-f="est" value="${st.est}" ${on ? '' : 'disabled'}>
            <button type="button" class="step-btn" aria-label="增加1分鐘" data-step-delta="${st.id}|1" ${on ? '' : 'disabled'}>+</button>
          </span>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;padding-left:30px;gap:6px">
          <span class="muted" style="font-size:11px" data-step-calc="${st.id}">分${Math.round(b.min) !== Number(st.est) ? ` (計 ${Math.round(b.min)})` : ''}</span>
          <span class="small-note" style="margin:0;flex:1" data-step-note="${st.id}" ${on && b.note ? '' : 'hidden'}>${on && b.note ? esc(b.note) : ''}</span>
          <span class="move-btns">
            <button type="button" class="move-mini" aria-label="上移 ${esc(st.name)}" data-move-step="${st.id}|-1" ${idx === 0 ? 'disabled' : ''}>${ICO.up}</button>
            <button type="button" class="move-mini" aria-label="下移 ${esc(st.name)}" data-move-step="${st.id}|1" ${idx === STEPS.length - 1 ? 'disabled' : ''}>${ICO.down}</button>
          </span>
        </div>
      </div>
    </div>`;
  }).join('');
  return `
  ${savedPlansCardHtml()}
  <div class="card">
    <h3>${ICO.flag} 今日目標 · ${esc(S.dest)}</h3>
    <div class="grid2">
      <div><label for="inArrive">幾點要到</label><input id="inArrive" type="time" data-k="arrive" value="${esc(S.arrive)}"></div>
      <div><label for="inSnooze">預留賴床（分鐘）</label><input id="inSnooze" type="number" min="0" max="60" data-k="snooze" value="${Number(S.snooze || 0)}"></div>
    </div>
    <div style="margin-top:10px;display:flex;flex-wrap:wrap;gap:6px">
      <span class="pill indigo">${imp().label}</span>
      ${imp().buffer ? `<span class="pill amber">緩衝 ${imp().buffer} 分鐘</span>` : ''}
      ${S.rain ? `<span class="pill amber">落雨加時</span>` : ''}
    </div>
  </div>
  <div id="homeHero">${homeHeroHtml(p)}</div>
  <div class="card">
    <div class="row" style="border-bottom:none;padding:0 0 6px">
      <h3 style="margin:0">${ICO.list} 準備項目（共 <span id="homePrepTotal">${p ? Math.round(p.need) : 0}</span> 分鐘 · 可拖拉排序）</h3>
      <button class="btn small" data-act="toggleQuick">${quickOpen ? ICO.x + ' 收埋' : ICO.plus + ' 加項目'}</button>
    </div>
    ${quickAddShelfHtml()}
    <div id="prepList">${steps}</div>
    <div class="row" style="margin-top:8px;border-top:1px solid var(--border);padding-top:10px">
      <label class="chk"><input type="checkbox" data-k="useCustomTotal" ${S.useCustomTotal ? 'checked' : ''}>直接自訂準備總時間</label>
      <span class="inline"><input type="number" min="0" aria-label="準備總時間" data-k="customTotal" value="${Number(S.customTotal || 45)}" ${S.useCustomTotal ? '' : 'disabled'}><span class="muted">分鐘</span></span>
    </div>
  </div>
  <div class="card"><h3>${ICO.route} 混合交通路線比較</h3><div id="homeRoutes">${homeRoutesHtml()}</div></div>
  <div id="homeActions">${homeActionsHtml(p)}</div>`;
}

function viewPrep() {
  const now = nowMin(); const rem = remSteps(); const cur = rem[0];
  const prevPaused = (cur && SESSION.paused && SESSION.paused[cur.id]) || 0;
  const el = cur ? prevPaused + (now - SESSION.stepStart) : null;
  const P = replan(now, rem, el); if (!P) return '<div class="card">請先設定路線</div>';
  const sig = P.level + '|' + P.route.id;
  if (sig !== SESSION.sig) {
    if (SESSION.sig) {
      const cuts = rem.slice(1).map(s => stepTag(s, P.level) && `${s.name} ${stepTag(s, P.level)}`).filter(Boolean);
      const prevRoute = SESSION.sig.split('|')[1];
      SESSION.banner = `自動重排：${LEVEL_NAME[P.level]}${prevRoute !== P.route.id ? `，改行 ${P.route.name}` : ''}${cuts.length ? '。' + cuts.join('、') : ''}`;
      speak(SESSION.banner);
    }
    SESSION.sig = sig; LS.set('session', SESSION);
  }
  const secLeft = (P.leaveBy - now) * 60;
  for (const [t, key] of [[600, 'nag600'], [300, 'nag300'], [0, 'nag0']]) {
    if (secLeft <= t && secLeft > t - 30 && !SESSION.nags[t]) { SESSION.nags[t] = 1; LS.set('session', SESSION); speak(line(key, {}, imp().roastRush ? roastLv() : 0)); }
  }
  const color = P.late ? 'r blink' : secLeft > 300 ? 'g' : secLeft > 120 ? 'y' : 'r blink';
  const statusText = P.late ? '已經超時' : secLeft > 300 ? '時間安全' : secLeft > 120 ? '加快腳步' : '最後死線';
  const totalPrepSpan = Math.max(1, (P.leaveBy - SESSION.wakeAt) * 60);
  const pctLeft = Math.max(0, Math.min(100, (secLeft / totalPrepSpan) * 100));
  const planned = cur ? (SESSION.planned[cur.id] || stepTime(cur, 0)) : 0; const over = cur ? el - planned : 0;
  const upcoming = rem.slice(1).map(s => { const t = stepTime(s, P.level), tag = stepTag(s, P.level); return `<div class="row"><span class="${t ? '' : 'cut'}">${esc(s.name)}</span><span>${tag ? `<span class="tag">${tag}</span> ` : ''}${t ? Math.round(t) + ' 分' : ''}</span></div>`; }).join('') || '<div class="muted">冇喇，可以出門！</div>';
  const spontaneousDrawer = prepAddOpen ? `<div class="quick-shelf">
    <div class="muted" style="font-weight:600">突然想做啲咩？一撳即刻開始計時：</div>
    <div class="quick-chips">
      ${PREP_SPONTANEOUS.map(x => `<button type="button" class="q-chip" data-insert-prep="${esc(x.name)}|${x.est}">${ICO.plus} ${esc(x.name)} (${x.est}分)</button>`).join('')}
    </div>
    <div class="inline-form">
      <input type="text" id="adhocName" placeholder="自訂項目（例如：熨衫）">
      <input type="number" id="adhocMin" min="1" value="5" aria-label="分鐘">
      <button type="button" class="btn small primary" data-act="insertCustomPrep">開始計時</button>
    </div>
  </div>` : '';
  return `
  ${SESSION.banner ? `<div class="banner">${esc(SESSION.banner)}</div>` : ''}
  <div class="card ${color}">
    <div class="row" style="border-bottom:none;padding:0 0 6px">
      <h3 style="margin:0">${ICO.door} 出門死線 ${fmt(P.leaveBy)}</h3>
      <span class="inline">${wakeLock ? '<span class="wake-pill">螢幕常亮</span>' : ''}<span class="pill">${statusText}</span></span>
    </div>
    <div class="huge">${fmtSec(secLeft)}</div>
    <div class="muted" style="margin-top:4px;color:var(--text)">${P.late ? `預計遲 ${Math.round(P.arr - toMin(S.arrive))} 分鐘 → 建議 ${esc(P.route.name)}` : `再唔出門就會錯過 ${esc(P.route.name)}`}</div>
    <div class="progress-track" aria-hidden="true"><div class="progress-fill" style="width:${pctLeft}%"></div></div>
  </div>
  ${cur ? `<div class="card ${over > 0 ? 'o' : ''}">
    <div class="row" style="border-bottom:none;padding:0 0 4px">
      <h3 style="margin:0">${ICO.clock} 而家做緊</h3>
      <button type="button" class="btn small ghost" data-act="togglePrepAdd">${prepAddOpen ? ICO.x + ' 收埋' : ICO.plus + ' 臨時加項目'}</button>
    </div>
    <div class="big">${esc(cur.name)}</div>
    <div class="muted" style="margin-top:6px;color:var(--text)">已用 ${fmtSec(el * 60)} / 預計 ${Math.round(planned)}:00 ${over > 0 ? `· 超時 ${fmtSec(over * 60)}，後面已自動壓縮` : ''}</div>
    ${spontaneousDrawer}
  </div>`
      : `<div class="card g">
    <div class="row" style="border-bottom:none;padding:0 0 4px"><div class="big">準備完成</div><button type="button" class="btn small ghost" data-act="togglePrepAdd">${ICO.plus} 臨時加項目</button></div>
    <div class="muted" style="color:var(--text)">可以出門喇！</div>${spontaneousDrawer}</div>`}
  <div class="card"><h3>${ICO.list} 之後步驟（${LEVEL_NAME[P.level]}）</h3>${upcoming}</div>
  <div class="sticky-cta">
    ${cur ? `<div class="grid2"><button class="btn primary" style="margin-top:0" data-act="done">${ICO.check} 完成「${esc(cur.name)}」</button><button class="btn ghost" style="margin-top:0" data-act="skip">${ICO.skip} 跳過</button></div>` : ''}
    <button class="btn ${cur ? 'accent' : 'primary'}" data-act="leave">${ICO.door} 我出門喇！</button>
  </div>`;
}

function viewRush() {
  const now = nowMin();
  const rt = ROUTES.find(r => r.id === SESSION.routeId) || ROUTES[0];
  const legs = SESSION.rushLegs || rt.legs || [];
  const activeRoute = { ...rt, legs };
  const leg = legs[SESSION.legIdx];
  if (!leg) return arrive();
  const m = legMetrics(leg);
  const nextLeg = legs[SESSION.legIdx + 1];
  const isLast = SESSION.legIdx === legs.length - 1;
  const arriveT = toMin(S.arrive);
  const el = now - SESSION.legStart;
  let status = 'g', msg = '', eta, subInfo = '';

  if (leg.type === 'walk') {
    const remWalk = Math.max(m.walk - el, 0);
    const remRun = Math.max(m.run - el * (m.run / (m.walk || 1)), 0);
    if (isLast) {
      // 落車後最後衝刺雷達（Final Sprint Meter）
      const slack = arriveT - now;
      if (slack >= remWalk + 1) { status = 'g'; msg = `落車慢慢行都準時（約 ${Math.ceil(remWalk)} 分鐘）🚶`; eta = now + remWalk; }
      else if (slack >= remWalk) { status = 'y'; msg = `行快兩步就準時（剩 ${fmtSec(slack * 60)}）🚶💨`; eta = now + remWalk; }
      else if (slack >= remRun) { status = 'o'; msg = `落車短跑！跑 ${Math.ceil(remRun)} 分鐘趕得切 🏃💨`; eta = now + remRun; }
      else { status = 'r'; msg = `跑都遲少少，安全第一（剩 ${fmtSec(slack * 60)}）`; eta = now + remRun; }
      subInfo = `最後衝刺 · 已行 ${fmtSec(el * 60)}`;
    } else if (nextLeg && nextLeg.type === 'fixed') {
      const nm = legMetrics(nextLeg);
      const d1 = nm.deps.find(d => d >= Math.max(now, SESSION.minDep));
      if (d1 == null) { status = 'r'; msg = `${nextLeg.name} 今日冇班次喇`; eta = Infinity; }
      else {
        const slack = d1 - now;
        if (slack >= remWalk + 1) { status = 'g'; msg = '慢慢行，唔使急 🚶'; eta = arrivalFromLeg(activeRoute, SESSION.legIdx + 1, now + remWalk).arr; }
        else if (slack >= remWalk) { status = 'y'; msg = '行快少少就趕到 🚶💨'; eta = arrivalFromLeg(activeRoute, SESSION.legIdx + 1, now + remWalk).arr; }
        else if (slack >= remRun) { status = 'o'; msg = `跑！${Math.round(slack * 60)} 秒內要到站 🏃💨`; eta = arrivalFromLeg(activeRoute, SESSION.legIdx + 1, now + remRun).arr; }
        else { status = 'r'; msg = '追唔切啦，唔好跑，行慢啲'; eta = arrivalFromLeg(activeRoute, SESSION.legIdx + 1, now + remWalk).arr; }
        subInfo = `下一班 ${nextLeg.name} ${fmt(d1)} · 已行 ${fmtSec(el * 60)}`;
      }
    } else {
      msg = `行去「${nextLeg ? nextLeg.name : '下一個站'}」，仲有約 ${Math.ceil(remWalk)} 分鐘`;
      eta = arrivalFromLeg(activeRoute, SESSION.legIdx + 1, now + remWalk).arr;
      subInfo = `已行 ${fmtSec(el * 60)}`;
    }
  } else if (SESSION.sub === 'riding') {
    const rideEl = now - SESSION.boardAt;
    const leftRide = Math.max(m.ride - rideEl, 0);
    msg = `搭緊 ${leg.name}，仲有約 ${Math.ceil(leftRide)} 分鐘`;
    subInfo = `已搭 ${fmtSec(rideEl * 60)}${nextLeg ? ' · 落車後：' + nextLeg.name : ''}`;
    eta = arrivalFromLeg(activeRoute, SESSION.legIdx + 1, now + leftRide).arr;
  } else if (leg.type === 'fixed') {
    const d1 = m.deps.find(d => d >= Math.max(now, SESSION.minDep));
    if (d1 == null) { status = 'r'; msg = '今日冇班次喇'; eta = Infinity; }
    else { msg = `等緊 ${leg.name}，${fmt(d1)} 開（仲有 ${fmtSec((d1 - now) * 60)}）`; eta = arrivalFromLeg(activeRoute, SESSION.legIdx, now, false, SESSION.minDep).arr; }
    subInfo = `已等 ${fmtSec(el * 60)}`;
  } else {
    msg = `等緊 ${leg.name}…`;
    subInfo = `已等 ${fmtSec(el * 60)}`;
    eta = arrivalFromLeg(activeRoute, SESSION.legIdx, now, false, 0, SESSION.extraWait).arr;
  }

  // B 計劃自動切換（第 1 程行路時如果趕唔切主路線）
  if (SESSION.legIdx === 0 && leg.type === 'walk' && SESSION.switches < 2 && (status === 'r' || eta > arriveT + tolerance())) {
    let alt = null;
    for (const o of ROUTES) {
      if (o.id === rt.id) continue;
      const a = arrival(o, now).arr;
      if (a <= arriveT + tolerance()) { alt = { o, a }; break; }
      if (!alt || a < alt.a) alt = { o, a };
    }
    if (alt && alt.a + 3 < eta) {
      SESSION.switches++; SESSION.routeId = alt.o.id; SESSION.rushLegs = clone(alt.o.legs || []); SESSION.legIdx = 0; SESSION.legStart = now; SESSION.minDep = 0; SESSION.lastStatus = '';
      SESSION.sub = (alt.o.legs[0] && alt.o.legs[0].type === 'walk') ? 'walking' : 'waiting';
      SESSION.banner = `轉 B 計劃：${alt.o.name}（${routeSummaryText(alt.o)}），預計 ${fmt(alt.a)} 到`;
      speak(SESSION.banner); LS.set('session', SESSION);
      return viewRush();
    }
  }
  if (status !== SESSION.lastStatus && leg.type === 'walk') { SESSION.lastStatus = status; LS.set('session', SESSION); if (status !== 'g') speak(msg); }

  const lateBy = eta - arriveT;
  const etaColor = !isFinite(eta) || lateBy > tolerance() ? 'r' : lateBy > 0 ? 'y' : 'g';
  const chain = legs.map((l, i) => `<span class="leg-chip ${i < SESSION.legIdx ? 'done' : i === SESSION.legIdx ? 'active' : ''}">${i + 1}. ${esc(l.name)}</span>`).join('<span>→</span>');

  let btns = '';
  if (leg.type === 'walk') btns = `<button class="btn primary" style="margin-top:0" data-act="nextLeg">${isLast ? ICO.check + ' 到達目的地！' : ICO.arrowR + ' 到站，進入「' + esc(nextLeg.name) + '」'}</button>`;
  else if (SESSION.sub === 'waiting') btns = `<div class="grid2"><button class="btn primary" style="margin-top:0" data-act="board">${ICO.check} 上咗車</button><button class="btn danger" style="margin-top:0" data-act="missed">${ICO.x} 上唔到</button></div>`;
  else btns = `<button class="btn primary" style="margin-top:0" data-act="nextLeg">${isLast ? ICO.check + ' 落車，到達目的地' : ICO.arrowR + ' 落車！開始「' + esc(nextLeg.name) + '」'}</button>`;

  return `
  ${SESSION.banner ? `<div class="banner">${esc(SESSION.banner)}</div>` : ''}
  <div class="card">
    <div class="row" style="border-bottom:none;padding:0 0 6px">
      <h3 style="margin:0">${ICO.route} ${esc(rt.name)}（第 ${SESSION.legIdx + 1}/${legs.length} 程）</h3>
      ${wakeLock ? '<span class="wake-pill">螢幕常亮</span>' : ''}
    </div>
    <div class="leg-chain">${chain}</div>
  </div>
  <div class="card ${status}${status === 'o' || status === 'r' ? ' blink' : ''}">
    <h3>${esc(leg.name)}${subInfo ? ' · ' + esc(subInfo) : ''}</h3>
    <div class="big">${esc(msg)}</div>
  </div>
  <div class="card ${etaColor}"><h3>${ICO.flag} 預計到達</h3><div class="huge">${fmt(eta)}</div>
    <div class="muted" style="color:var(--text);margin-top:4px">${!isFinite(eta) ? '冇車喇，考慮的士 🚕' : lateBy > 0 ? `遲 ${Math.round(lateBy)} 分鐘${lateBy > tolerance() ? ' 😰 要唔要通知人？' : '（容忍範圍內）'}` : `早 ${Math.round(-lateBy)} 分鐘 ✅`}</div></div>
  <div class="sticky-cta">
    ${btns}
    <div class="grid2" style="margin-top:6px">
      <button class="btn small ghost" style="width:100%" data-act="insertTransfer">${ICO.plus} 臨時轉車 / 等車</button>
      ${!isLast ? `<button class="btn small ghost" style="width:100%" data-act="arrive">${ICO.check} 直接到達</button>` : `<button class="btn small ghost" style="width:100%" data-act="reset">取消行程</button>`}
    </div>
  </div>`;
}

function viewDone() {
  const log = LOGS[SESSION.logIdx]; if (!log) return '';
  const late = log.late;
  const color = late <= 0 ? 'g' : log.ok ? 'y' : 'r';
  return `
  <div class="card ${color}"><h3>${esc(S.dest)} · 目標 ${esc(log.target)}</h3>
    <div class="huge">${late <= 0 ? '準時 ✅' : `遲 ${fmtSec(late * 60)}`}</div>
    <div>實際 ${fmt(log.arr)} 到 · ${esc(log.route)}${log.missed ? ` · 上唔到車 ${log.missed} 次` : ''}</div></div>
  <div class="card"><div class="big" style="font-size:22px">${esc(resultMsg(log))}</div>
    ${log.cause && !log.ok ? `<div class="small-note">主要原因：${{ wake: '😴 遲起身', step: '🧴 ' + esc(log.cause.s || '') + ' 超時', leave: '🚪 遲出門', bus: '🚌 等車 / 上唔到車' }[log.cause.k]}（${Math.round(log.cause.m)} 分鐘）</div>` : ''}</div>
  ${!log.ok && !log.ext ? `<button class="btn ghost" data-act="external">其實係外部原因（延誤 / 天氣）</button>` : ''}
  <button class="btn primary" data-act="reset">返主頁</button>`;
}

function renderToday() {
  let html;
  if (wizStep > 0 && (!SESSION || SESSION.phase === 'done')) html = viewWizard();
  else if (!SESSION || (SESSION.date !== today() && SESSION.phase === 'done')) html = viewHome();
  else html = { prep: viewPrep, rush: viewRush, done: viewDone }[SESSION.phase]();
  $('#today').innerHTML = html;
}

/* ---------- 畫面：設定 ---------- */
function renderSettings() {
  const impOpts = Object.entries(IMPORTANCE).map(([k, v]) => `<option value="${k}" ${S.importance === k ? 'selected' : ''}>${v.label}</option>`).join('');
  const catOpts = c => Object.entries(CATS).map(([k, v]) => `<option value="${k}" ${c === k ? 'selected' : ''}>${v}</option>`).join('');
  const steps = STEPS.map(s => `<tr>
    <td><input aria-label="步驟名稱" data-step="${s.id}" data-f="name" value="${esc(s.name)}"></td>
    <td><input aria-label="估計分鐘" data-step="${s.id}" data-f="est" type="number" min="1" value="${s.est}" style="width:58px"></td>
    <td><select aria-label="步驟分類" data-step="${s.id}" data-f="cat">${catOpts(s.cat)}</select></td>
    <td><input aria-label="快速版分鐘" data-step="${s.id}" data-f="fast" type="number" min="0" value="${s.fast}" style="width:52px"></td>
    <td><button class="btn small ghost" aria-label="刪除${esc(s.name)}" data-del-step="${s.id}">${ICO.x}</button></td></tr>`).join('');
  $('#settings').innerHTML = `
  <div class="card"><h3>${ICO.flag} 行程設定</h3>
    <label>目的地</label><input data-k="dest" value="${esc(S.dest)}">
    <div class="grid2">
      <div><label>幾點要到</label><input data-k="arrive" type="time" value="${esc(S.arrive)}"></div>
      <div><label>預留賴床（分鐘）</label><input data-k="snooze" type="number" min="0" max="60" value="${Number(S.snooze || 0)}"></div>
    </div>
    <label>重要程度</label><select data-k="importance">${impOpts}</select>
    ${S.importance === 'chill' ? `<label>可以遲幾多分鐘</label><input data-k="tolerance" type="number" value="${S.tolerance}">` : ''}
    <label>串嘴程度</label><select data-k="roast">${['😊 溫柔（唔串）', '🌶️ 微辣', '🌶️🌶️ 中辣', '🌶️🌶️🌶️ 地獄級毒舌'].map((t, i) => `<option value="${i}" ${Number(S.roast) === i ? 'selected' : ''}>${t}</option>`).join('')}</select>
    <div style="margin-top:8px">
      <label class="chk"><input type="checkbox" data-k="rain" ${S.rain ? 'checked' : ''}>今日落雨（行路 +20%、等車 +30%）</label>
      <label class="chk"><input type="checkbox" data-k="voice" ${S.voice ? 'checked' : ''}>廣東話語音提示</label>
    </div>
  </div>
  <div class="card"><h3>${ICO.list} 準備步驟（估計 · 分類 · 快速版）</h3>
    <div class="table-wrap"><table><tr><th>步驟</th><th>估計</th><th>分類</th><th>快速</th><th></th></tr>${steps}</table></div>
    <button class="btn ghost" data-act="addStep">${ICO.plus} 加步驟</button></div>
  <h3 style="color:var(--muted);font-size:13px;margin:16px 0 8px;display:flex;align-items:center;gap:6px">${ICO.route} 混合交通路線（由上至下優先）</h3>
  ${renderRouteEditorCards()}
  <button class="btn ghost" data-act="addRoute">${ICO.plus} 加後備路線</button>
  <div class="card" style="margin-top:14px"><h3>${ICO.zap} 試玩與資料</h3>
    <button class="btn accent" data-act="demo">${ICO.zap} 試玩：當 60 分鐘後要到，即刻開始</button>
    <button class="btn danger" data-act="wipe">${ICO.trash} 清除所有資料（重開首次問答）</button></div>`;
}

/* ---------- 畫面：報告 ---------- */
function renderReport() {
  const ym = today().slice(0, 7);
  const logs = LOGS.filter(l => l.d.slice(0, 7) === ym);
  const lates = logs.filter(l => !l.ok);
  const totalLate = lates.reduce((s, l) => s + Math.max(l.late, 0), 0);
  const equiv = totalLate < 1 ? '' : totalLate < 45 ? `≈ ${Math.round(totalLate / 22 * 10) / 10} 集劇 📺` : `≈ ${Math.round(totalLate / 110 * 10) / 10} 套電影 🎬`;
  let streak = 0; for (let i = LOGS.length - 1; i >= 0 && LOGS[i].ok; i--) streak++;
  const hole = {};
  RECORDS.filter(r => r.d.slice(0, 7) === ym).forEach(r => hole[r.name] = (hole[r.name] || 0) + r.min);
  const waitT = logs.reduce((s, l) => s + (l.wait || 0), 0); if (waitT) hole['🚏 等車'] = waitT;
  const snooze = logs.reduce((s, l) => s + Math.max(l.wakeLate || 0, 0), 0); if (snooze) hole['😴 賴床 / 遲起身'] = snooze;
  const holeArr = Object.entries(hole).sort((a, b) => b[1] - a[1]); const maxH = holeArr[0] ? holeArr[0][1] : 1;
  const selfLate = lates.filter(l => !l.ext);
  const suggest = selfLate.length ? Math.ceil(avg(selfLate.map(l => l.late))) : 0;
  const conf = STEPS.map(st => { const b = stepBase(st); return b.ratio ? `<div class="row"><span>${esc(st.name)}</span><span>你估 ${st.est} 分 → 實際 ${Math.round(b.ratio * st.est)} 分 · <b>${b.ratio.toFixed(1)}x</b></span></div>` : ''; }).join('');
  const recent = LOGS.slice(-10).reverse().map(l => `<div class="row"><span>${l.d.slice(5)} ${esc(l.route)}</span><span>${l.late <= 0 ? '✅ 準時' : (l.ok ? '😌 ' : l.ext ? '🚌 ' : '❌ ') + '遲 ' + Math.round(l.late) + ' 分'}</span></div>`).join('');
  $('#report').innerHTML = `
  <div class="grid2">
    <div class="card"><h3>本月遲到</h3><div class="big">${lates.length} 次</div></div>
    <div class="card"><h3>準時連勝</h3><div class="big">${streak} 🔥</div></div>
  </div>
  <div class="card"><h3>⏳ 本月總共遲咗</h3><div class="big">${Math.round(totalLate)} 分鐘</div><div>${equiv}</div></div>
  <div class="card"><h3>🕳️ 時間黑洞（本月）</h3>${holeArr.map(([k, v]) => `<div class="row"><span style="min-width:96px">${esc(k)}</span><div class="bar-track"><div class="bar" style="width:${v / maxH * 100}%"></div></div><span style="min-width:44px;text-align:right">${Math.round(v)} 分</span></div>`).join('') || '<div class="muted">未有紀錄</div>'}</div>
  ${suggest ? `<div class="card y"><h3>💡 建議</h3>你自己衰嘅遲到平均 ${suggest} 分鐘，下個月鬧鐘調早 <b>${suggest}</b> 分鐘啦。</div>` : ''}
  <div class="card"><h3>😏 自信指數（實際 ÷ 你估）</h3>${conf || '<div class="muted">記錄多幾次就會顯示</div>'}</div>
  <div class="card"><h3>📅 最近紀錄</h3>${recent || '<div class="muted">未有紀錄</div>'}</div>`;
}

/* ---------- 事件 ---------- */
function render() {
  document.querySelectorAll('nav button').forEach(b => {
    const active = b.dataset.tab === tab;
    b.classList.toggle('active', active);
    b.setAttribute('aria-selected', String(active));
  });
  ['today', 'settings', 'report'].forEach(t => $('#' + t).hidden = t !== tab);
  if (tab === 'today') renderToday(); else if (tab === 'settings') renderSettings(); else renderReport();
}
document.querySelector('nav').addEventListener('click', e => {
  const b = e.target.closest('button[data-tab]');
  if (b) { tab = b.dataset.tab; render(); }
});
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act],[data-wiz],[data-preset],[data-set-imp],[data-set-snooze],[data-load-plan],[data-quick-add],[data-insert-prep],[data-step-delta],[data-move-step],[data-del-step],[data-del-route],[data-up-route],[data-add-leg],[data-del-leg]');
  if (!t) return;
  unlockAudio();
  if (t.dataset.insertPrep) { const [n, m] = t.dataset.insertPrep.split('|'); return insertPrepItem(n, Number(m)); }
  if (t.dataset.moveStep) { const [sid, d] = t.dataset.moveStep.split('|'); return moveStepBy(sid, Number(d)); }
  if (t.dataset.loadPlan) return loadPlan(t.dataset.loadPlan);
  if (t.dataset.quickAdd) {
    const q = QUICK_ITEMS.find(x => x.name === t.dataset.quickAdd);
    if (q) { STEPS.push({ id: uid(), ...q, on: true }); saveAll(); toast(`已加入「${q.name}」`); return render(); }
  }
  if (t.dataset.stepDelta) {
    const [sid, d] = t.dataset.stepDelta.split('|');
    const st = STEPS.find(x => x.id === sid);
    if (st) { st.est = Math.max(1, Number(st.est || 1) + Number(d)); saveAll(); return updateHomeSummary(); }
  }
  if (t.dataset.wiz !== undefined) {
    if (t.dataset.wiz === 'done') { S.onboarded = true; wizStep = 0; saveCurrentPlan(); }
    else wizStep = Number(t.dataset.wiz);
    tab = 'today'; return render();
  }
  if (t.dataset.preset) { const [k, m] = t.dataset.preset.split('|'); return setPrepPreset(k, m); }
  if (t.dataset.setImp) { S.importance = t.dataset.setImp; saveAll(); return renderToday(); }
  if (t.dataset.setSnooze !== undefined) { S.snooze = Number(t.dataset.setSnooze); saveAll(); return renderToday(); }
  if (t.dataset.delStep) { STEPS = STEPS.filter(s => s.id !== t.dataset.delStep); saveAll(); return render(); }
  if (t.dataset.delRoute) { if (ROUTES.length > 1) ROUTES = ROUTES.filter(r => r.id !== t.dataset.delRoute); saveAll(); return render(); }
  if (t.dataset.upRoute) { const i = ROUTES.findIndex(r => r.id === t.dataset.upRoute); if (i > 0) [ROUTES[i - 1], ROUTES[i]] = [ROUTES[i], ROUTES[i - 1]]; saveAll(); return render(); }
  if (t.dataset.addLeg) {
    const [rid, type] = t.dataset.addLeg.split('|');
    const rt = ROUTES.find(r => r.id === rid);
    if (rt) {
      const def = { walk: { name: '行路', walk: 5, run: 3 }, fixed: { name: '穿梭巴士', times: '08:00,08:15', ride: 25 }, transit: { name: '巴士 / 港鐵', wait: 5, ride: 20 } }[type];
      rt.legs.push({ id: uid(), type, ...def }); saveAll(); return render();
    }
  }
  if (t.dataset.delLeg) {
    const [rid, lid] = t.dataset.delLeg.split('|');
    const rt = ROUTES.find(r => r.id === rid);
    if (rt && rt.legs.length > 1) { rt.legs = rt.legs.filter(l => l.id !== lid); saveAll(); return render(); }
  }
  const a = t.dataset.act;
  if (a === 'savePlan') return saveCurrentPlan();
  if (a === 'saveAsNew') return saveAsNewPlan();
  if (a === 'renamePlan') return renameCurrentPlan();
  if (a === 'deletePlan') return deleteCurrentPlan();
  if (a === 'toggleQuick') { quickOpen = !quickOpen; return render(); }
  if (a === 'togglePrepAdd') { prepAddOpen = !prepAddOpen; return render(); }
  if (a === 'insertCustomPrep') {
    const n = ($('#adhocName')?.value || '').trim();
    const m = Number($('#adhocMin')?.value || 5);
    if (!n) return toast('請輸入項目名稱');
    return insertPrepItem(n, m);
  }
  if (a === 'insertTransfer') return insertTransferLeg();
  if (a === 'start') startSession();
  if (a === 'done') finishStep(false);
  if (a === 'skip') finishStep(true);
  if (a === 'leave') leaveHome();
  if (['nextLeg', 'missed', 'board', 'arrive'].includes(a)) rushAction(a);
  if (a === 'external') { const l = LOGS[SESSION.logIdx]; l.ext = true; saveAll(); render(); speak(EXTERNAL_LINE); }
  if (a === 'reset') { SESSION = null; saveAll(); syncWakeLock(); render(); }
  if (a === 'toggleAlarm') {
    ALARM.on = !ALARM.on; ALARM.fired = ''; ALARM.snoozeUntil = 0; LS.set('alarm', ALARM);
    if (ALARM.on && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission();
    render();
  }
  if (a === 'addStep') { STEPS.push({ id: uid(), name: '新步驟', est: 5, cat: 'shrink', fast: 2, on: true }); saveAll(); render(); }
  if (a === 'addRoute') {
    ROUTES.push({ id: uid(), name: '新後備路線', legs: [{ id: uid(), type: 'walk', name: '行去車站', walk: 5, run: 3 }, { id: uid(), type: 'transit', name: '巴士 / 小巴', wait: 6, ride: 25 }] });
    saveAll(); render();
  }
  if (a === 'demo') { S.arrive = fmt(nowMin() + 60); S.onboarded = true; wizStep = 0; SESSION = null; saveAll(); tab = 'today'; startSession(); }
  if (a === 'wipe' && confirm('確定清除所有資料？')) { localStorage.clear(); location.reload(); }
});

function handleFieldUpdate(e) {
  const t = e.target;
  if (t.dataset.toggleStep) { const s = STEPS.find(x => x.id === t.dataset.toggleStep); if (s) s.on = t.checked; }
  else if (t.dataset.k) {
    if (t.type === 'time' && !t.value) return;
    S[t.dataset.k] = t.type === 'checkbox' ? t.checked : (t.type === 'number' ? Number(t.value) : t.value);
  }
  else if (t.dataset.step) { const s = STEPS.find(x => x.id === t.dataset.step); if (s) s[t.dataset.f] = t.type === 'number' ? Number(t.value) : t.value; }
  else if (t.dataset.route) { const r = ROUTES.find(x => x.id === t.dataset.route); if (r) r[t.dataset.f] = t.type === 'number' ? Number(t.value) : t.value; }
  else if (t.dataset.leg) {
    const [rid, lid] = t.dataset.leg.split('|');
    const rt = ROUTES.find(r => r.id === rid);
    const lg = rt && rt.legs.find(l => l.id === lid);
    if (lg) {
      lg[t.dataset.f] = t.type === 'number' ? Number(t.value) : t.value;
      saveAll();
      if (t.dataset.f === 'type') return render();
      return;
    }
  }
  else return;
  saveAll();
  if (tab === 'today' && wizStep === 0) updateHomeSummary();
  else if (e.type === 'change' && t.dataset.k === 'importance' && tab === 'settings') renderSettings();
}
document.addEventListener('change', handleFieldUpdate);
document.addEventListener('input', e => {
  if (tab === 'today' && wizStep === 0 && (e.target.type === 'time' || e.target.type === 'number')) handleFieldUpdate(e);
});

/* ---------- Drag-and-Drop UX (Vitaly Friedman Best Practices) ----------
   1. 44x44px grab handle + grab/grabbing cursors
   2. Elevated floating compact preview (shadow + slight tilt) + dashed magnetic drop placeholder
   3. Center-out reshuffling + viewport edge auto-scroll + haptic bump
   4. Immediate Undo toast safety net
   5. Full keyboard support (Space/Enter pick up, ArrowUp/Down move, Space/Enter drop, Esc cancel) + ARIA live
*/
let dragState = null;
let kbGrab = null;

document.addEventListener('pointerdown', e => {
  const handle = e.target.closest('[data-drag-step]');
  if (!handle || e.button > 0) return;
  const row = handle.closest('[data-step-row]');
  const list = $('#prepList');
  if (!row || !list) return;
  e.preventDefault();
  handle.setPointerCapture(e.pointerId);
  const rect = row.getBoundingClientRect();
  const st = STEPS.find(x => x.id === handle.dataset.dragStep);
  const ghost = document.createElement('div');
  ghost.className = 'drag-floating';
  ghost.style.width = rect.width + 'px';
  ghost.style.left = rect.left + 'px';
  ghost.style.top = (e.clientY - 26) + 'px';
  ghost.innerHTML = `<span style="display:inline-flex;align-items:center;gap:8px;font-weight:700">${ICO.grip} ${esc(st ? st.name : '')}</span><span class="pill amber">${st ? st.est : 0} 分鐘</span>`;
  document.body.appendChild(ghost);
  document.body.classList.add('is-dragging');
  row.classList.add('dragging-source');
  if (navigator.vibrate) navigator.vibrate(15);
  dragState = {
    row, list, ghost, id: handle.dataset.dragStep, name: st ? st.name : '',
    pid: e.pointerId, prevOrder: STEPS.map(s => s.id),
  };
});

document.addEventListener('pointermove', e => {
  if (!dragState || e.pointerId !== dragState.pid) return;
  const { row, list, ghost } = dragState;
  const ghostH = ghost.offsetHeight || 52;
  ghost.style.top = (e.clientY - ghostH / 2) + 'px';

  // Auto-scroll near viewport top/bottom edges
  if (e.clientY < 72) window.scrollBy(0, -10);
  else if (e.clientY > window.innerHeight - 72) window.scrollBy(0, 10);

  // Center-out magnetic reshuffling
  const centerY = e.clientY;
  const rows = [...list.querySelectorAll('[data-step-row]')];
  for (const r of rows) {
    if (r === row) continue;
    const rect = r.getBoundingClientRect();
    const mid = rect.top + rect.height / 2;
    if (centerY < mid && row.compareDocumentPosition(r) & Node.DOCUMENT_POSITION_PRECEDING) {
      list.insertBefore(row, r);
      if (navigator.vibrate) navigator.vibrate(8);
      break;
    }
    if (centerY > mid && row.compareDocumentPosition(r) & Node.DOCUMENT_POSITION_FOLLOWING) {
      list.insertBefore(row, r.nextSibling);
      if (navigator.vibrate) navigator.vibrate(8);
      break;
    }
  }
});

function endDrag(e) {
  if (!dragState || (e && e.pointerId !== dragState.pid)) return;
  const { row, list, ghost, prevOrder, name } = dragState;
  ghost.remove();
  document.body.classList.remove('is-dragging');
  row.classList.remove('dragging-source');
  const order = [...list.querySelectorAll('[data-step-row]')].map(r => r.dataset.stepRow);
  dragState = null;
  const changed = order.some((id, idx) => id !== prevOrder[idx]);
  if (changed) {
    STEPS.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
    saveAll();
    renderToday();
    const newPos = order.indexOf(row.dataset.stepRow) + 1;
    announce(`已將「${name}」放到第 ${newPos} 位`);
    toast(`已調動「${name}」順序`, () => {
      STEPS.sort((a, b) => prevOrder.indexOf(a.id) - prevOrder.indexOf(b.id));
      saveAll(); renderToday(); toast('已復原順序 ✓');
    });
  }
}
document.addEventListener('pointerup', endDrag);
document.addEventListener('pointercancel', endDrag);

// Full keyboard drag-and-drop (Space/Enter pick up -> ArrowUp/Down move -> Space/Enter drop, Esc cancel)
document.addEventListener('keydown', e => {
  const handle = e.target.closest('[data-drag-step]');
  if (!handle) return;
  const id = handle.dataset.dragStep;
  const st = STEPS.find(x => x.id === id);
  if (!st) return;
  if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
    if (!kbGrab) {
      kbGrab = { id, prevOrder: STEPS.map(s => s.id) };
      handle.closest('[data-step-row]')?.classList.add('kb-grabbed');
      announce(`已拿起「${st.name}」，請用上下方向鍵移動，再按空白鍵放下，按 Esc 取消`);
    } else {
      const prevOrder = kbGrab.prevOrder;
      const changed = STEPS.some((s, i) => s.id !== prevOrder[i]);
      kbGrab = null;
      saveAll(); renderToday();
      document.querySelector(`[data-drag-step="${id}"]`)?.focus();
      announce(`已放下「${st.name}」`);
      if (changed) {
        toast(`已調動「${st.name}」順序`, () => {
          STEPS.sort((a, b) => prevOrder.indexOf(a.id) - prevOrder.indexOf(b.id));
          saveAll(); renderToday(); toast('已復原順序 ✓');
        });
      }
    }
  } else if (kbGrab && kbGrab.id === id && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
    e.preventDefault();
    const i = STEPS.findIndex(s => s.id === id);
    const ni = i + (e.key === 'ArrowUp' ? -1 : 1);
    if (ni >= 0 && ni < STEPS.length) {
      [STEPS[i], STEPS[ni]] = [STEPS[ni], STEPS[i]];
      renderToday();
      const newHandle = document.querySelector(`[data-drag-step="${id}"]`);
      newHandle?.closest('[data-step-row]')?.classList.add('kb-grabbed');
      newHandle?.focus();
      announce(`「${st.name}」目前第 ${ni + 1} 位，共 ${STEPS.length} 項`);
    }
  } else if (kbGrab && e.key === 'Escape') {
    e.preventDefault();
    const prevOrder = kbGrab.prevOrder;
    kbGrab = null;
    STEPS.sort((a, b) => prevOrder.indexOf(a.id) - prevOrder.indexOf(b.id));
    renderToday();
    document.querySelector(`[data-drag-step="${id}"]`)?.focus();
    announce('已取消排序');
  }
});

$('#btnWake').onclick = () => { unlockAudio(); startSession(); tab = 'today'; render(); };
$('#btnSnooze').onclick = () => { $('#alarm').hidden = true; clearInterval(beepTimer); beepTimer = null; ALARM.snoozeUntil = nowMin() + 5; LS.set('alarm', ALARM); };

setInterval(() => {
  checkAlarm();
  const typing = document.activeElement && ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName);
  if (tab === 'today' && SESSION && (SESSION.phase === 'prep' || SESSION.phase === 'rush') && !typing) renderToday();
}, 1000);
syncWakeLock();
render();
