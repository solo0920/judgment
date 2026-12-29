/* =====================================================================
   JUDICIAL OBSERVATORY — v1 interactive prototype
   Static HTML + ECharts + pre-aggregated real data exported read-only from MBP.
   No build step. Works from file://.
   ===================================================================== */
(function () {
  'use strict';

  function mount(root) {
  if (!root) return function () {};
  const D = window.OBS_DATA;
  const E = window.echarts;
  if (!D || !E) {
    root.innerHTML = '<div class="fatal">無法載入資料或圖表引擎（data/obs_data.js、assets/echarts.min.js）。</div>';
    return function () {};
  }

  /* ---------------------------------------------------------------- constants */
  const FONT = "'Microsoft JhengHei UI','Microsoft JhengHei','Noto Sans TC','PingFang TC',sans-serif";
  const NUMF = "Bahnschrift,'Segoe UI',sans-serif";
  const C = {
    blue: '#3B82F6', cyan: '#22D3EE', amber: '#F59E0B', violet: '#8B5CF6', rose: '#F43F5E',
    green: '#10B981', slate: '#64748B', text: '#DCEBFF', muted: '#7F96B3', dim: '#536A86',
    grid: 'rgba(98,148,218,.09)', axis: 'rgba(98,148,218,.28)'
  };
  const L1 = D.meta.l1_order;
  const L1COLOR = { 民事: '#3B82F6', 刑事: '#F43F5E', 行政: '#8B5CF6', 非訟: '#F59E0B', 其他: '#64748B' };
  const L1SOFT = { 民事: 'rgba(59,130,246,.30)', 刑事: 'rgba(244,63,94,.30)', 行政: 'rgba(139,92,246,.32)', 非訟: 'rgba(245,158,11,.30)', 其他: 'rgba(100,116,139,.32)' };
  const L1KEYS = { 民事: 'civil', 刑事: 'crim', 行政: 'admin', 非訟: 'non', 其他: 'other' };
  const KW_GROUP_COLOR = { '行為類型': '#3B82F6', '犯罪手段': '#22D3EE', '物品名稱': '#F59E0B', '法律爭點': '#8B5CF6', '證據種類': '#10B981', '程序／處遇': '#F43F5E' };
  const KW_GROUP_ORDER = ['行為類型', '犯罪手段', '物品名稱', '法律爭點', '證據種類', '程序／處遇'];
  const COLOR_PALETTE = ['#3B82F6', '#F43F5E', '#F59E0B', '#22D3EE', '#8B5CF6', '#10B981', '#EC4899', '#94A3B8', '#84CC16', '#FB923C', '#38BDF8'];
  const LEVEL_COLOR = { '地方法院': '#3B82F6', '高等法院': '#22D3EE', '最高法院': '#F59E0B', '行政法院': '#8B5CF6', '其他司法機關': '#94A3B8' };
  const LEVEL_TAG = { '地方法院': '', '高等法院': 'cyan', '最高法院': 'amber', '行政法院': 'violet', '專業法院': 'green', '憲法法庭': 'rose', '懲戒法院': 'slate', '其他司法機關': 'slate', '未對應': 'slate' };

  const PAGES = [
    { id: '00', name: '司法總覽', en: 'Overview', desc: 'KPI、趨勢總覽' },
    { id: '01', name: '時間趨勢', en: 'Time Intelligence', desc: '年、季、月趨勢' },
    { id: '02', name: '法院與地理', en: 'Geographic Intelligence', desc: '法院地圖、區域比較' },
    { id: '03', name: '案件類型', en: 'Case Intelligence', desc: '案件分類、占比、排名' },
    { id: '04', name: '法規與法條', en: 'Legal Evolution', desc: '法規、法條、修法時間軸' },
    { id: '05', name: '裁判結果', en: 'Judgment Outcomes', desc: '裁判結果、刑度、金額' },
    { id: '06', name: '判決全文與語意', en: 'Text Intelligence', desc: '關鍵字、證據、行為' },
    { id: '07', name: '資料品質與欄位', en: 'Data Observatory', desc: 'JSON 欄位、完整度、資料品質' },
    { id: '08', name: '判決探索', en: 'Judgment Explorer', desc: '單筆判決明細及全文連結' }
  ];

  /* ---------------------------------------------------------------- tiny utils */
  const $ = (s, r) => (r || root).querySelector(s);
  const $$ = (s, r) => Array.from((r || root).querySelectorAll(s));
  const sum = a => a.reduce((x, y) => x + (Number(y) || 0), 0);
  const fmt = n => (n == null || isNaN(n)) ? '—' : Math.round(Number(n)).toLocaleString('en-US');
  const fmt1 = n => (n == null || isNaN(n)) ? '—' : Number(n).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const pct = (a, b, d) => b ? (a / b * 100).toFixed(d == null ? 1 : d) + '%' : '—';
  const pctNum = (a, b) => b ? a / b * 100 : 0;
  const signPct = (v, d) => (v == null || isNaN(v)) ? '—' : (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(d == null ? 1 : d) + '%';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function compact(n) {
    n = Number(n) || 0; const a = Math.abs(n);
    if (a >= 1e9) return (n / 1e9).toFixed(1).replace(/\.0$/, '') + 'B';
    if (a >= 1e6) return (n / 1e6).toFixed(a >= 1e7 ? 1 : 2).replace(/\.0+$/, '') + 'M';
    if (a >= 1e3) return (n / 1e3).toFixed(a >= 1e5 ? 0 : 1).replace(/\.0$/, '') + 'K';
    return String(Math.round(n));
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function hexToRgb(h) { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
  function mixHex(a, b, t) {
    const A = hexToRgb(a), B = hexToRgb(b); t = clamp(t, 0, 1);
    return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',') + ')';
  }
  function shortCourt(n) {
    if (!n) return '—';
    let s = String(n).replace(/^臺灣/, '').replace(/^福建/, '');
    s = s.replace(/地方法院/g, '地院');
    return s;
  }
  function shortLaw(l) { return l; }
  function fmtDate8(s) { s = String(s || ''); return s.length === 8 ? s.slice(0, 4) + '-' + s.slice(4, 6) + '-' + s.slice(6, 8) : (s || '—'); }
  function relDate(s) { return String(s || '').replace(/-/g, '/'); }
  function levelGroup(name) {
    if (name === '未對應') return '未對應';
    if (name.indexOf('地方法院') >= 0) return '地方法院';
    if (name.indexOf('高等法院') >= 0) return '高等法院';
    if (name === '最高法院' || name === '最高行政法院') return '最高法院';
    if (name.indexOf('行政法院') >= 0) return '行政法院';
    return '其他司法機關';
  }
  function legalCompletenessFix() { }

  /* ---------------------------------------------------------------- states */
  const state = { page: '00', from: 1996, to: 2026 };
  let P1, P2, P3, P4, P6, P8;
  function initStates() {
    P1 = { heatMode: 'abs', stackMode: 'abs', drillYear: null, drillQ: null };
    P2 = { metric: '非訟', mode: 'share', court: '臺灣臺北地方法院' };
    P3 = { tree: [], pending: null };
    P4 = { law: '民法' };
    P6 = {};
    P8 = { preset: null, y: '', l1: '', court: '', title: '', law: '', q: '', page: 1, size: 15 };
  }
  const cache = new Map();
  const rkey = () => state.from + '-' + state.to;
  function memo(key, fn) { if (!cache.has(key)) cache.set(key, fn()); return cache.get(key); }

  /* ---------------------------------------------------------------- static maps */
  const YEARS = D.years.map(r => r.y);
  const YEAR_BY = new Map(D.years.map(r => [r.y, r]));
  const TITLE_L1 = new Map(D.title_list.map(t => [t.t, t.l1]));
  const TITLE_N = new Map(D.title_list.map(t => [t.t, t.n]));
  const COURT_MAP = new Map(D.courts.map(c => [c.name, c]));
  const KWS = D.keywords;
  const KW_N = D.keyword_year.reduce((s, r) => s + r.n, 0);
  const KW_TOT = KWS.map((_, i) => D.keyword_year.reduce((s, r) => s + (r.counts[i] || 0), 0));
  const KW_RATE = KW_TOT.map(v => KW_N ? v / KW_N * 100 : 0);
  const MA5 = new Map();
  D.years.forEach((r, i) => {
    const sl = D.years.slice(Math.max(0, i - 4), i + 1);
    MA5.set(r.y, Math.round(sum(sl.map(x => x.n)) / sl.length));
  });
  const YM = new Map();
  for (const [y, m, n] of D.year_month) YM.set(y + '|' + m, n);
  const TITLE_YEAR = new Map();
  for (const [y, t, n] of D.title_year) TITLE_YEAR.set(y + '|' + t, n);
  const YCL_MAP = new Map(), YCL_ALL = new Map();
  for (const [y, c, l, n] of D.year_court_l1) {
    YCL_MAP.set(y + '|' + c + '|' + l, n);
    YCL_ALL.set(y + '|' + c, (YCL_ALL.get(y + '|' + c) || 0) + n);
  }
  const YC_BY_COURT = new Map();
  for (const [y, c, t, n] of D.yc_title) {
    if (!YC_BY_COURT.has(c)) YC_BY_COURT.set(c, []);
    YC_BY_COURT.get(c).push([y, t, n]);
  }
  const YOY = new Map();
  YEARS.forEach((y, i) => {
    if (i === 0) return;
    if (y === '2026') {
      let cur = 0, prev = 0;
      for (let m = 1; m <= 9; m++) {
        const mm = String(m).padStart(2, '0');
        cur += YM.get('2026|' + mm) || 0; prev += YM.get('2025|' + mm) || 0;
      }
      YOY.set(y, { pct: prev ? (cur - prev) / prev * 100 : null, cur, prev, period: '1–9 月同期' });
    } else {
      const cur = YEAR_BY.get(y).n, prev = YEAR_BY.get(YEARS[i - 1]).n;
      YOY.set(y, { pct: prev ? (cur - prev) / prev * 100 : null, cur, prev, period: '全年' });
    }
  });

  /* ---------------------------------------------------------------- aggregations (range aware) */
  function rangeYears() { return YEARS.filter(y => +y >= state.from && +y <= state.to); }
  function yRows() { return rangeYears().map(y => YEAR_BY.get(y)); }
  function totalInRange() { return sum(yRows().map(r => r.n)); }
  function l1Totals() {
    return memo('l1:' + rkey(), () => {
      const t = {}; L1.forEach(l => t[l] = 0);
      for (const r of yRows()) for (const l of L1) t[l] += (r.l1[l] || 0);
      return t;
    });
  }
  function titleAgg() {
    return memo('ta:' + rkey(), () => {
      const m = new Map();
      for (const [y, t, n] of D.title_year) {
        const yy = +y; if (yy < state.from || yy > state.to) continue;
        m.set(t, (m.get(t) || 0) + n);
      }
      return m;
    });
  }
  function topTitles(n) {
    const arr = [];
    for (const [t, v] of titleAgg()) {
      if (t === '__OTHER__' || !t || !String(t).trim()) continue;
      arr.push({ t, n: v, l1: TITLE_L1.get(t) || '其他' });
    }
    arr.sort((a, b) => b.n - a.n);
    return arr.slice(0, n);
  }
  function courtAgg() {
    return memo('ca:' + rkey(), () => {
      const m = new Map();
      const ensure = c => {
        if (!m.has(c)) m.set(c, { name: c, n: 0, l1: {}, years: {}, titles: new Map(), div: 0, top: [] });
        return m.get(c);
      };
      for (const [y, c, l, n] of D.year_court_l1) {
        const yy = +y; if (yy < state.from || yy > state.to) continue;
        const a = ensure(c); a.n += n; a.l1[l] = (a.l1[l] || 0) + n; a.years[y] = (a.years[y] || 0) + n;
      }
      for (const [y, c, t, n] of D.yc_title) {
        const yy = +y; if (yy < state.from || yy > state.to) continue;
        if (t === '__OTHER__') continue;
        const a = ensure(c); a.titles.set(t, (a.titles.get(t) || 0) + n);
      }
      for (const a of m.values()) {
        a.div = a.titles.size;
        a.top = Array.from(a.titles.entries()).sort((x, y) => y[1] - x[1]).slice(0, 3);
      }
      return m;
    });
  }
  function namedCourts() {
    return Array.from(courtAgg().values()).filter(a => a.name !== '未對應' && a.n > 0).sort((a, b) => b.n - a.n);
  }
  function allCourtsRanked() {
    return Array.from(courtAgg().values()).filter(a => a.n > 0).sort((a, b) => b.n - a.n);
  }
  function kwStats() {
    return memo('kw:' + rkey(), () => {
      const yrs = rangeYears();
      const rows = D.keyword_year.filter(r => +r.y >= state.from && +r.y <= state.to);
      const nByYear = new Map(rows.map(r => [r.y, r.n]));
      const tot = KWS.map((_, i) => rows.reduce((s, r) => s + (r.counts[i] || 0), 0));
      const n = sum(rows.map(r => r.n));
      const rate = tot.map(v => n ? v / n * 100 : 0);
      return { years: yrs, rows, nByYear, tot, n, rate };
    });
  }
  function yoYText(y) {
    const yy = YOY.get(String(y)); if (!yy || yy.pct == null) return '—';
    return (yy.pct >= 0 ? '+' : '−') + Math.abs(yy.pct).toFixed(1) + '%';
  }
  function bwDateNow() { return D.meta.exported_at; }

  /* ---------------------------------------------------------------- chart helpers */
  let charts = [];
  let resizeTimer = null;
  let resizeHandler = null;
  const disposers = [];
  function mount(id, option) {
    const el = root.getElementById(id);
    if (!el) return null;
    const c = E.init(el, null, { renderer: 'canvas' });
    c.setOption(option);
    charts.push(c);
    return c;
  }
  function disposeCharts() {
    charts.forEach(c => { try { c.dispose(); } catch (e) { /* noop */ } });
    charts = [];
  }
  function aBase(extra) {
    return Object.assign({
      axisLine: { lineStyle: { color: C.axis } }, axisTick: { show: false },
      axisLabel: { color: C.muted, fontSize: 10 }, splitLine: { lineStyle: { color: C.grid } },
      nameTextStyle: { color: C.dim, fontSize: 10 }
    }, extra || {});
  }
  function tBase(extra) {
    return Object.assign({
      confine: true, backgroundColor: 'rgba(6,15,28,.96)', borderColor: 'rgba(92,150,220,.38)', borderWidth: 1,
      padding: [8, 11], textStyle: { color: '#DCEBFF', fontSize: 11, fontFamily: FONT },
      extraCssText: 'border-radius:9px;box-shadow:0 10px 24px rgba(0,0,0,.45);'
    }, extra || {});
  }
  function trow(color, label, val, valColor) {
    return '<div style="display:flex;align-items:center;gap:6px;margin-top:3px;font-size:11px"><i style="width:6px;height:6px;border-radius:50%;background:' + color + ';display:inline-block;flex:0 0 6px"></i><span style="color:#9FB8D3">' + label + '</span><b style="margin-left:auto;padding-left:14px;font-family:' + NUMF + ';color:' + (valColor || '#EAF4FF') + '">' + val + '</b></div>';
  }
  function sparkSvg(vals, color, w, h) {
    color = color || '#22D3EE'; w = w || 78; h = h || 26;
    const v = vals.filter(x => x != null && !isNaN(x));
    if (v.length < 2) return '';
    const min = Math.min.apply(null, v), max = Math.max.apply(null, v), span = (max - min) || 1;
    const pts = v.map((x, i) => [(i / (v.length - 1)) * (w - 2) + 1, h - 3 - ((x - min) / span) * (h - 6)]);
    const line = pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
    const area = '1,' + (h - 1) + ' ' + line + ' ' + (w - 1) + ',' + (h - 1);
    const id = 'sg' + Math.random().toString(36).slice(2, 9);
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" preserveAspectRatio="none"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + color + '" stop-opacity=".38"/><stop offset="1" stop-color="' + color + '" stop-opacity="0"/></linearGradient></defs><polygon points="' + area + '" fill="url(#' + id + ')"/><polyline points="' + line + '" fill="none" stroke="' + color + '" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/></svg>';
  }
  function kpiCard(o) {
    return '<div class="kpi ' + (o.cls || '') + '" style="--accent:' + (o.accent || C.blue) + '">' +
      '<div class="label">' + o.label + (o.tag ? '<span class="badge ' + (o.tagCls || '') + '" style="margin-left:3px">' + o.tag + '</span>' : '') + '</div>' +
      '<div class="val">' + o.value + (o.unit ? '<small>' + o.unit + '</small>' : '') + '</div>' +
      '<div class="sub">' + (o.sub || '') + '</div>' +
      (o.spark ? '<div class="spark">' + o.spark + '</div>' : '') + '</div>';
  }
  function pageHead(id, name, en, desc, badges) {
    return '<div class="page-head"><div><h2>' + id + ' ' + name + '<em>' + en + '</em></h2><p>' + desc + '</p></div>' +
      '<div class="head-badges">' + (badges || []).map(b => b).join('') + '</div></div>';
  }
  function noteCard(text) { return '<div class="callout small"><span class="ico">i</span><div>' + text + '</div></div>'; }
  function warnCard(text) { return '<div class="callout small"><span class="ico">!</span><div>' + text + '</div></div>'; }
  function ghostKpiCard(label, accent) {
    return kpiCard({ cls: 'ghost', label: label, value: '—', unit: '待 P3', sub: '尚未抽取／驗收，不顯示推估數字', accent: accent || C.slate });
  }
  function segBtns(act, current, items) {
    return '<div class="seg">' + items.map(it => '<button class="' + (it.v === current ? 'active' : '') + '" data-act="' + act + '" data-v="' + it.v + '">' + it.label + '</button>').join('') + '</div>';
  }

  /* ---------- shared chart option builders ---------- */
  function hbarOption(items, o) {
    o = o || {};
    const rev = items.slice().reverse();
    const colors = o.color || '#3B82F6';
    return {
      textStyle: { fontFamily: FONT }, animationDuration: 420,
      grid: { left: o.left == null ? 8 : o.left, right: o.right == null ? 66 : o.right, top: 6, bottom: 6, containLabel: true },
      tooltip: tBase({ trigger: 'item', formatter: p => o.tip ? o.tip(p) : ('<b>' + esc(p.name) + '</b><br>' + fmt(p.value)) }),
      xAxis: aBase({ type: 'value', show: false }),
      yAxis: aBase({ type: 'category', data: rev.map(x => x.name), axisLabel: { color: o.yColor || '#B9CDE5', fontSize: o.fontSize || 10.5, width: o.labelWidth || 92, overflow: 'truncate' }, splitLine: { show: false } }),
      series: [{
        type: 'bar', barMaxWidth: o.barWidth || 13, showBackground: true, backgroundStyle: { color: 'rgba(98,148,218,.06)', borderRadius: 3 },
        data: rev.map(x => ({ value: x.value, itemStyle: { color: typeof colors === 'function' ? colors(x) : (x.color || colors), borderRadius: [0, 3, 3, 0] } })),
        label: { show: true, position: 'right', color: '#C9DDF5', fontSize: 10, fontFamily: NUMF, formatter: p => o.fmt ? o.fmt(p.value) : compact(p.value) }
      }]
    };
  }
  function gradientH(colorA, colorB) {
    return new E.graphic.LinearGradient(0, 0, 1, 0, [{ offset: 0, color: colorA || '#1D4ED8' }, { offset: 1, color: colorB || '#22D3EE' }]);
  }
  function trendOption(o) {
    o = o || {};
    const rows = yRows(); const years = rows.map(r => r.y); const data = rows.map(r => r.n); const ma = rows.map(r => MA5.get(r.y));
    const showZoom = years.length > 10 && o.zoom !== false;
    return {
      textStyle: { fontFamily: FONT }, animationDuration: 450,
      grid: { left: 62, right: 24, top: 36, bottom: showZoom ? 52 : 26 },
      legend: { right: 16, top: 6, itemWidth: 14, itemHeight: 8, icon: 'roundRect', textStyle: { color: '#8FAECF', fontSize: 10 }, data: ['年度判決數', '5 年移動平均'] },
      tooltip: tBase({
        trigger: 'axis', axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(59,130,246,.08)' } },
        formatter: function (ps) {
          const y = ps[0].axisValue; const r = YEAR_BY.get(y); const yy = YOY.get(y);
          let h = '<div style="min-width:168px"><b style="font-size:12px;color:#fff">' + y + ' 年' + (y === '2026' ? '（1–9 月）' : '') + '</b>';
          h += trow('#3B82F6', '年度判決數', fmt(r.n));
          h += trow('#F59E0B', '5 年移動平均', fmt(MA5.get(y)));
          if (yy) h += trow('#94A3B8', '年增率（' + yy.period + '）', signPct(yy.pct), yy.pct >= 0 ? '#5EE0B0' : '#FF8A9D');
          return h + '</div>';
        }
      }),
      xAxis: aBase({ type: 'category', data: years, boundaryGap: true, axisLabel: { color: C.muted, fontSize: 10, hideOverlap: true } }),
      yAxis: aBase({ type: 'value', axisLabel: { color: C.muted, fontSize: 10, formatter: v => compact(v) } }),
      ...(showZoom ? {
        dataZoom: [{ type: 'inside' }, {
          type: 'slider', height: 14, bottom: 8, borderColor: 'transparent', backgroundColor: 'rgba(47,128,237,.08)',
          fillerColor: 'rgba(47,128,237,.22)', handleStyle: { color: '#22D3EE' }, textStyle: { color: '#6F8CAC', fontSize: 9 },
          dataBackground: { lineStyle: { color: 'rgba(98,148,218,.3)' }, areaStyle: { color: 'rgba(98,148,218,.1)' } }
        }]
      } : {}),
      series: [
        {
          name: '年度判決數', type: 'bar', data: data, barMaxWidth: 20,
          itemStyle: { borderRadius: [3, 3, 0, 0], color: new E.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: '#3B82F6' }, { offset: 1, color: 'rgba(59,130,246,.18)' }]) }
        },
        { name: '5 年移動平均', type: 'line', data: ma, smooth: true, symbol: 'none', lineStyle: { color: '#F59E0B', width: 2.2 }, itemStyle: { color: '#F59E0B' } }
      ]
    };
  }
  function l1DonutOption(l1t, centerLabel) {
    const total = sum(L1.map(l => l1t[l] || 0));
    return {
      textStyle: { fontFamily: FONT }, animationDuration: 450,
      tooltip: tBase({ trigger: 'item', formatter: p => '<b>' + p.name + '</b><br>' + fmt(p.value) + ' 筆 · ' + p.percent.toFixed(1) + '%' }),
      series: [{
        type: 'pie', radius: ['62%', '84%'], center: ['50%', '50%'], avoidLabelOverlap: true,
        itemStyle: { borderColor: '#0B1626', borderWidth: 2 }, label: { show: false }, labelLine: { show: false },
        emphasis: { scale: true, scaleSize: 4 },
        data: L1.map(l => ({ name: l, value: l1t[l] || 0, itemStyle: { color: L1COLOR[l] } }))
      }],
      graphic: [
        { type: 'text', left: 'center', top: '42%', style: { text: fmt(total), fill: '#F1F8FF', font: '700 17px ' + NUMF, textAlign: 'center' } },
        { type: 'text', left: 'center', top: '55%', style: { text: centerLabel || '判決數', fill: '#7F96B3', font: '10px ' + FONT, textAlign: 'center' } }
      ]
    };
  }
  function structureOption(mode, years) {
    const rows = years.map(y => YEAR_BY.get(y));
    const pctMode = mode === 'pct';
    const series = L1.map(l => ({
      name: l, type: 'line', stack: 'total', smooth: false, symbol: 'none',
      lineStyle: { width: 0.8, color: L1COLOR[l] },
      areaStyle: { color: L1COLOR[l], opacity: pctMode ? 0.72 : 0.5 },
      emphasis: { focus: 'series' },
      data: rows.map(r => pctMode ? +pctNum(r.l1[l] || 0, r.n).toFixed(2) : (r.l1[l] || 0))
    }));
    return {
      textStyle: { fontFamily: FONT }, animationDuration: 420,
      grid: { left: 52, right: 18, top: 34, bottom: 26 },
      legend: { top: 4, left: 4, itemWidth: 10, itemHeight: 8, icon: 'roundRect', textStyle: { color: '#8FAECF', fontSize: 10 }, data: L1 },
      tooltip: tBase({
        trigger: 'axis', formatter: function (ps) {
          const y = ps[0].axisValue; const r = YEAR_BY.get(y);
          let h = '<div style="min-width:160px"><b style="color:#fff">' + y + (y === '2026' ? '（1–9 月）' : '') + '</b>';
          ps.slice().reverse().forEach(p => { const l = p.seriesName; h += trow(L1COLOR[l], l, fmt(r.l1[l] || 0) + ' · ' + pct(r.l1[l] || 0, r.n)); });
          return h + '</div>';
        }
      }),
      xAxis: aBase({ type: 'category', data: years, boundaryGap: false, axisLabel: { color: C.muted, fontSize: 10, hideOverlap: true } }),
      yAxis: aBase({ type: 'value', max: pctMode ? 100 : null, axisLabel: { color: C.muted, fontSize: 10, formatter: v => pctMode ? v + '%' : compact(v) } }),
      series: series
    };
  }
  function l1ListHtml(l1t, total, withBar) {
    return L1.map(l => {
      const n = l1t[l] || 0, p = pctNum(n, total);
      return '<div class="pf-bar-row" style="grid-template-columns:60px 1fr 70px 46px"><span><i class="dot" style="background:' + L1COLOR[l] + '"></i>' + l + '</span>' +
        (withBar === false ? '' : '<span class="b"><i style="width:' + Math.max(1.5, p).toFixed(1) + '%;background:' + L1COLOR[l] + '"></i></span>') +
        '<span class="v">' + fmt(n) + '</span><span class="v" style="color:#7F96B3">' + p.toFixed(1) + '%</span></div>';
    }).join('');
  }

  /* ================================================================ PAGE 00 — OVERVIEW */
  const CAPS = [
    { page: '01', key: 'chart', title: 'Historical Analytics', zh: '30 年司法趨勢統計', sub: '31 年度 · 369 個月 · 5 年移動平均' },
    { page: '02', key: 'map', title: 'Geographic Intelligence', zh: '法院及區域比較', sub: '44 所法院 · 泡泡地圖 × 熱力矩陣' },
    { page: '04', key: 'graph', title: 'Legal Knowledge Graph', zh: '法規與判決關聯', sub: '11,809 法規 · 8,585,192 引用物件' },
    { page: '07', key: 'db', title: 'Data Observatory', zh: '司法資料品質與演變', sub: '8 欄位完整率 · 496 筆快照對帳' }
  ];
  const CAP_ICONS = {
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="#8FD8FF" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18"/><path d="M5 16l4-5 4 3 6-8"/><circle cx="19" cy="6" r="1.6"/></svg>',
    map: '<svg viewBox="0 0 24 24" fill="none" stroke="#8FD8FF" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-5.2 7-11a7 7 0 1 0-14 0c0 5.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.4"/></svg>',
    graph: '<svg viewBox="0 0 24 24" fill="none" stroke="#8FD8FF" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="2.2"/><circle cx="18" cy="7" r="2.2"/><circle cx="12" cy="18" r="2.2"/><path d="M7.8 7.2l8.2.4M7.2 8l3.6 8.2M16.8 9l-3.6 7"/></svg>',
    db: '<svg viewBox="0 0 24 24" fill="none" stroke="#8FD8FF" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5.5" rx="7" ry="2.8"/><path d="M5 5.5v6c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-6"/><path d="M5 11.5v6c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-6"/></svg>'
  };
  const COMPARISONS = [
    ['01', '年度 × 案件', '01'], ['02', '月份 × 案件', '01'], ['03', '法院 × 案件', '02'], ['04', '法院 × 年度', '02'], ['05', '法院 × 法條', '04'],
    ['06', '年度 × 法條', '04'], ['07', '修法 × 判決', '04'], ['08', '案件 × 結果', '05'], ['09', '法院 × 結果', '05'], ['10', '案件 × 金額', '05'],
    ['11', '年度 × 關鍵字', '06'], ['12', '證據 × 案件', '06'], ['13', '法條 × 法條', '04'], ['14', 'JCASE × JTITLE', '03'], ['15', '年度 × JSON 欄位', '07']
  ];
  const CMP_STATUS = { '01': '已建置', '02': '部分', '03': '已建置', '04': '已建置', '05': '已建置', '06': '已建置', '07': '關聯觀察', '08': '待 P3', '09': '待 P3', '10': '待 P3', '11': '抽樣', '12': '待 P3', '13': '已建置', '14': '雙軌', '15': '已建置' };

  function render00(view) {
    const rows = yRows(); const total = totalInRange();
    const latest = rows[rows.length - 1]; const yoy = YOY.get(latest.y);
    const l1t = l1Totals(); const cs = namedCourts(); const topTitle = topTitles(1)[0];
    const top10 = topTitles(10); const top10sum = sum(top10.map(x => x.n));
    const top5con = total ? sum(cs.slice(0, 5).map(a => a.n)) / total * 100 : 0;
    const o = D.meta.overall;
    const sparkTotal = sparkSvg(D.years.map(r => +r.y >= state.from && +r.y <= state.to ? r.n : null), '#22D3EE');
    const sparkL1 = sparkSvg(D.years.map(r => +r.y >= state.from && +r.y <= state.to ? (r.l1['非訟'] || 0) : null), '#F59E0B');
    const topLaws = D.laws.ranking.slice(0, 8).map(l => ({ name: l.law, value: l.n }));
    const capHtml = CAPS.map(c => '<button class="cap" data-act="go" data-page="' + c.page + '"><span class="ic">' + CAP_ICONS[c.key] + '</span><span class="t"><b>' + c.title + '</b><span>' + c.zh + ' · ' + c.sub + '</span></span><span class="arr">→</span></button>').join('');
    const cmpHtml = COMPARISONS.map(c => '<button class="cmp-chip" data-act="go" data-page="' + c[2] + '"><i>' + c[0] + '</i><span>' + c[1] + '</span><em>' + CMP_STATUS[c[0]] + '</em></button>').join('');

    view.innerHTML = '<div class="page">' +
      '<div class="hero-head">' +
        '<div class="hero-copy"><div class="eyebrow">JUDICIAL OBSERVATORY · TAIWAN</div>' +
          '<h1>JUDICIAL <span>OBSERVATORY</span></h1>' +
          '<div class="hero-sub">臺灣司法判決演變與統計觀測平台 <span>30 YEARS OF JUDICIAL DATA INTELLIGENCE</span></div>' +
          '<div class="hero-tags"><span class="badge cyan">30 YEARS</span><span class="badge">8 大分析模組</span><span class="badge">9 頁導覽</span><span class="badge">Star Schema × DAX 對應</span><span class="badge amber">v1 PROTOTYPE · READ-ONLY</span></div>' +
        '</div>' +
        '<div class="hero-meta">' +
          '<div class="hero-chip"><small>主母體 · 051 CURRENT</small><b>22,734,700<em>筆</em></b></div>' +
          '<div class="hero-chip"><small>目前範圍 ' + state.from + '–' + state.to + '（' + rows.length + ' 年度）</small><b>' + fmt(total) + '<em>筆</em></b></div>' +
          '<div class="hero-chip"><small>資料期間 · 資料截止 2026-09-30</small><b>369<em>個月（2026 僅 1–9 月）</em></b></div>' +
          '<div class="hero-chip"><small>法規比對覆蓋 · LEGACY</small><b>20.74%<em>4,715,019 筆</em></b></div>' +
        '</div>' +
      '</div>' +
      '<div class="kpi-row k6">' +
        kpiCard({ label: '累計判決數', tag: '範圍', value: fmt(total), unit: '筆', accent: '#3B82F6', sub: '全期 22,734,700・占全期 ' + pct(total, 22734700), spark: sparkTotal }) +
        kpiCard({ label: '年度判決數', tag: latest.y, value: fmt(latest.n), unit: '筆', accent: '#22D3EE', sub: '年增率 ' + (yoy ? signPct(yoy.pct) + '（' + yoy.period + '）' : '—'), spark: sparkSvg(rows.map(r => r.n), '#22D3EE') }) +
        kpiCard({ label: '法院數量', tag: '44 所', value: '44', unit: '所', accent: '#8B5CF6', sub: '＋未對應 ' + fmt(o.court_blank) + ' 筆（0.004%）' }) +
        kpiCard({ label: '案件類型數', tag: '雙軌', value: fmt(o.distinct_jcase), unit: '字別', accent: '#F59E0B', sub: '案由 JTITLE ' + fmt(o.distinct_title) + ' 種 · Top 1 ' + (topTitle ? topTitle.t : '—') }) +
        kpiCard({ label: '法條引用數', value: fmt(o.cit_objs), unit: '物件', accent: '#10B981', sub: '4,715,019 筆文件（20.74%）· 5,049,928 法規次數' }) +
        kpiCard({ label: '資料完整度', value: '99.77%', unit: 'JTITLE', accent: '#F43F5E', sub: 'JID/JCASE/JDATE 100% · JPDF 26.59%' }) +
      '</div>' +
      '<div class="grid">' +
        '<div class="card span8"><div class="card-head"><h3>30 年判決數量趨勢<span class="sub">年度判決數 × 5 年移動平均｜' + state.from + '–' + state.to + '</span></h3><div class="card-tools"><span class="badge cyan">底部滑桿可縮放</span><span class="badge amber">2026 僅 1–9 月</span></div></div><div id="c-ov-trend" class="chart h340"></div></div>' +
        '<div class="card span4"><div class="card-head"><h3>法律領域占比<span class="sub">L1 規則推估 v0.1</span></h3><div class="card-tools"><span class="badge">' + esc(D.meta.l1_rule_version.split('（')[0]) + '</span></div></div><div id="c-ov-donut" class="chart" style="height:196px;flex:0 0 196px"></div><div style="padding:2px 15px 12px">' + l1ListHtml(l1t, total, true) + '</div></div>' +
      '</div>' +
      '<div class="grid mt14">' +
        '<div class="card span5"><div class="card-head"><h3>法院所在地分布<span class="sub">泡泡＝判決數・顏色＝非訟占比</span></h3><div class="card-tools"><button class="btn sm" data-act="go" data-page="02">Geographic Intelligence →</button></div></div>' +
          '<div class="map-wrap" style="height:372px"><div id="c-ov-map" class="chart"></div><div class="map-legend"><span class="lg-chip"><i style="width:15px;height:15px"></i>圓圈大小＝判決數</span><span class="lg-chip"><i style="width:18px;height:8px;border-radius:4px;background:linear-gradient(90deg,#1D4ED8,#0EA5E9,#22D3EE)"></i>顏色＝非訟占比（深藍低 → 亮青高）</span></div><div class="map-note">法院所在地 ≠ 案件發生地<br>金門／連江未繪於主圖</div></div></div>' +
        '<div class="card span4"><div class="card-head"><h3>案件類型 Top 10<span class="sub">Top 10 占 ' + pct(top10sum, total) + '（全期 49.4%）</span></h3><div class="card-tools"><button class="btn sm" data-act="go" data-page="03">Case Intelligence →</button></div></div><div id="c-ov-titles" class="chart h372"></div></div>' +
        '<div class="card span3"><div class="card-head"><h3>法院判決量排行<span class="sub">Top 8 · 點選看明細</span></h3></div>' + courtRankHtml(cs, 8, cs[0] ? cs[0].n : 1) + '<div class="card-note" style="margin-top:auto">Top 5 集中度 <b>' + top5con.toFixed(1) + '%</b>｜點選法院 → 判決探索（drill-through）</div></div>' +
      '</div>' +
      '<div class="grid mt14">' +
        '<div class="card span4"><div class="card-head"><h3>法規引用排行 Top 8<span class="sub">legacy matched_laws・可複選</span></h3></div><div id="c-ov-laws" class="chart h300"></div><div class="card-note">法規比對僅覆蓋 <b>4,715,019</b> 筆（20.74%，金融子集為主）；點選法規 → 判決探索。</div></div>' +
        '<div class="card span4"><div class="card-head"><h3>案件結構變化 1996–2026<span class="sub">100% 堆疊面積｜L1</span></h3></div><div id="c-ov-struct" class="chart h300"></div><div class="card-note"><b>案件數量增加 ≠ 案件比例增加</b>：同時看絕對值與占比，才不會把整體收錄量變化解讀為結構改變。</div></div>' +
        '<div class="card span4"><div class="card-head"><h3>資料品質摘要<span class="sub">051 current・已實測</span></h3><div class="card-tools"><button class="btn sm" data-act="go" data-page="07">Data Observatory →</button></div></div><div class="dq-list" style="padding-top:4px">' +
          dqRow('案由 JTITLE 完整率', '99.77%', 99.77, '', '缺 51,693') +
          dqRow('裁判日期 JDATE 完整率', '100%', 100, '') +
          dqRow('JPDF 欄位有值率', '26.59%', 26.59, 'warn', '6,045,155 筆') +
          dqRow('法條抽取成功率', '20.74%', 20.74, 'warn', '4,715,019 筆') +
          dqRow('JYEAR × JDATE 一致率', '87.65%', 87.65, 'warn', '不一致 2,807,351') +
          dqRow('法院名稱可識別率', '99.996%', 100, 'ok', '未對應 971') +
        '</div></div>' +
      '</div>' +
      '<div class="cap-row">' + capHtml + '</div>' +
      '<div class="card mt14"><div class="card-head"><h3>15 種進階比較分析<span class="sub">原提案全數保留｜絕對值／相對值／結構變化分開呈現</span></h3><div class="card-tools"><span class="badge green">已建置 8</span><span class="badge cyan">部分／抽樣 3</span><span class="badge amber">待 P3／P4 4</span></div></div><div class="cmp-grid">' + cmpHtml + '</div></div>' +
      '<div class="page-foot"><b>資料來源</b>：MBP PostgreSQL <code>judgment</code> 唯讀匯出（' + esc(bwDateNow()) + '）· <b>母體</b> 051 current 22,734,700 筆（1996-01-01–2026-09-30）· 052（803 筆）／053（26 筆）／054（0 筆）不合併 · <b>L1</b> 以 title 規則推估 v0.1，待法務驗收；本頁為可互動原型，非正式 Power BI 報表。</div>' +
      '</div>';

    mount('c-ov-trend', trendOption());
    mount('c-ov-donut', l1DonutOption(l1t));

    const mapChart = mount('c-ov-map', geoMapOption('非訟', true));
    if (mapChart) mapChart.on('click', p => { if (p && p.name && courtAgg().get(p.name)) P2.court = p.name; go('02'); });

    const tc = mount('c-ov-titles', hbarOption(top10.map(x => ({ name: x.t, value: x.n, l1: x.l1 })), {
      color: x => L1COLOR[x.l1] || '#64748B', labelWidth: 92, tip: p => '<b>' + esc(p.name) + '</b><br>' + fmt(p.value) + ' 筆 · ' + pct(p.value, total)
    }));
    if (tc) tc.on('click', p => openExplorer({ type: 'title', value: p.name }));

    const lc = mount('c-ov-laws', hbarOption(topLaws, {
      color: x => gradientH('#1D4ED8', '#22D3EE'), labelWidth: 96, tip: p => '<b>' + esc(p.name) + '</b><br>法規比對 ' + fmt(p.value) + ' 次（可複選）'
    }));
    if (lc) lc.on('click', p => openExplorer({ type: 'law', value: p.name }));

    mount('c-ov-struct', structureOption('pct', rangeYears()));
  }

  function dqRow(label, value, widthPct, status, sub) {
    return '<div class="dq-row ' + (status || 'ok') + '"><div class="lb"><i class="dot" style="background:' + (status === 'warn' ? '#F59E0B' : status === 'bad' ? '#F43F5E' : '#22D3EE') + '"></i>' + label + (sub ? '<span style="color:#536A86;font-size:10px;margin-left:4px">' + sub + '</span>' : '') + '</div><div class="vl">' + value + '</div><div class="bar"><i style="width:' + clamp(widthPct, 2, 100) + '%"></i></div></div>';
  }
  function courtRankHtml(cs, k, maxN) {
    return '<div class="rank-list">' + cs.slice(0, k).map((a, i) => '<button class="rank-row" data-act="explorer" data-type="court" data-value="' + esc(a.name) + '" title="' + esc(a.name) + '"><span class="rk">' + String(i + 1).padStart(2, '0') + '</span><span class="nm">' + esc(shortCourt(a.name)) + '</span><span class="b"><i style="width:' + Math.max(2, a.n / maxN * 100).toFixed(1) + '%"></i></span><span class="v">' + compact(a.n) + '</span></button>').join('') + '</div>';
  }

  /* ---------------------------------------------------------------- geo map option (shared) */
  function geoShareDomain(metric) {
    let mn = 100, mx = 0;
    for (const a of courtAgg().values()) {
      const c = COURT_MAP.get(a.name); if (!c || c.lat == null || !a.n) continue;
      const s = (a.l1[metric] || 0) / a.n * 100; mn = Math.min(mn, s); mx = Math.max(mx, s);
    }
    return { mn: mn === 100 ? 0 : mn, mx: mx || 1 };
  }
  function geoMapOption(metric, compact) {
    const agg = courtAgg(); const dom = geoShareDomain(metric);
    const pts = []; let maxN = 1;
    const named = Array.from(agg.values()).filter(a => a.n > 0).sort((a, b) => b.n - a.n);
    const preferred = compact ? ['臺灣臺北地方法院', '臺灣臺中地方法院', '臺灣高雄地方法院'] : ['臺灣臺北地方法院', '臺灣臺中地方法院', '臺灣臺南地方法院', '臺灣高雄地方法院', '臺灣花蓮地方法院', '臺灣臺東地方法院'];
    const labelSet = new Set(preferred.filter(n => agg.has(n)));
    for (const a of named) {
      const c = COURT_MAP.get(a.name); if (!c || c.lat == null) continue;
      const share = a.n ? (a.l1[metric] || 0) / a.n * 100 : 0;
      const t = dom.mx > dom.mn ? (share - dom.mn) / (dom.mx - dom.mn) : 0.5;
      maxN = Math.max(maxN, a.n);
      pts.push({
        name: a.name, value: [c.lng, c.lat, +share.toFixed(2), a.n, c.level], raw: a, share: share,
        itemStyle: { color: mixHex('#1D4ED8', '#22D3EE', Math.pow(t, 0.7)), opacity: 0.82, borderColor: 'rgba(214,236,255,.55)', borderWidth: 0.7 }
      });
    }
    return {
      textStyle: { fontFamily: FONT }, animationDuration: 450,
      tooltip: tBase({
        trigger: 'item', formatter: function (p) {
          const a = p.data.raw; if (!a) return '';
          let h = '<div style="min-width:196px;max-width:260px"><b style="font-size:12px;color:#fff">' + esc(a.name) + '</b>';
          h += trow('#22D3EE', '判決數', fmt(a.n));
          h += trow('#94A3B8', '期間占比', pct(a.n, totalInRange()));
          h += trow('#F59E0B', metric + '占比', Number(p.value[2]).toFixed(1) + '%');
          h += trow('#8B5CF6', '層級', esc(levelGroup(a.name)));
          if (a.top && a.top.length) {
            h += '<div style="margin-top:6px;padding-top:5px;border-top:1px dashed rgba(98,148,218,.22);font-size:10.5px;color:#9FB8D3">Top 案由</div>';
            a.top.forEach(t => { h += trow(L1COLOR[TITLE_L1.get(t[0]) || '其他'], esc(t[0]), fmt(t[1])); });
          }
          return h + '</div>';
        }
      }),
      geo: {
        map: 'tw', roam: false, aspectScale: 1.16, layoutCenter: ['50%', '53%'], layoutSize: compact ? '98%' : '100%', silent: true,
        itemStyle: { areaColor: '#0B1F38', borderColor: 'rgba(94,150,220,.42)', borderWidth: 0.65 },
        emphasis: { disabled: true }, select: { disabled: true }
      },
      series: [{
        type: 'scatter', coordinateSystem: 'geo', data: pts, z: 5,
        symbolSize: function (v) { return (compact ? 6 : 8) + (compact ? 22 : 40) * Math.sqrt(v[3] / maxN); },
        label: {
          show: true, position: 'top', distance: 4, color: '#D6E9FF', fontSize: compact ? 9 : 10, fontWeight: 600,
          textBorderColor: '#050A14', textBorderWidth: 2.2,
          formatter: p => labelSet.has(p.name) ? shortCourt(p.name) : ''
        },
        emphasis: { scale: 1.12, itemStyle: { opacity: 1 } }
      }]
    };
  }

  /* ================================================================ PAGE 01 — TIME INTELLIGENCE */
  function peakMonth() {
    let best = null;
    for (const [y, m, n] of D.year_month) {
      const yy = +y; if (yy < state.from || yy > state.to) continue;
      if (!best || n > best.n) best = { y, m, n };
    }
    return best;
  }
  function monthsOfYear(y) {
    return Array.from({ length: 12 }, (_, i) => { const mm = String(i + 1).padStart(2, '0'); return YM.get(y + '|' + mm) || 0; });
  }
  function monthHeatOption(mode) {
    const years = rangeYears(); const data = [];
    years.forEach((y, yi) => {
      const arr = monthsOfYear(y); const tot = sum(arr) || 1;
      arr.forEach((n, mi) => {
        if (!n) return;
        const v = mode === 'share' ? +(n / tot * 100).toFixed(2) : n;
        data.push([mi, yi, v, n, tot]);
      });
    });
    const maxV = data.reduce((m, d) => Math.max(m, d[2]), 1);
    const maxPct = data.reduce((m, d) => Math.max(m, mode === 'pct' ? d[3] / years.length / 1000 : 0), 0);
    return {
      textStyle: { fontFamily: FONT }, animationDuration: 400,
      grid: { left: 44, right: 16, top: 10, bottom: 54 },
      tooltip: tBase({
        trigger: 'item', formatter: function (p) {
          const yi = p.value[1], mi = p.value[0]; const y = years[yi]; const n = p.value[3], tot = p.value[4];
          return '<b>' + y + ' 年 ' + (mi + 1) + ' 月</b><br>' + trow('#22D3EE', '判決數', fmt(n)) + trow('#94A3B8', '占該年', pct(n, tot));
        }
      }),
      xAxis: aBase({ type: 'category', data: Array.from({ length: 12 }, (_, i) => (i + 1) + '月'), splitArea: { show: false }, axisLabel: { color: C.muted, fontSize: 10 } }),
      yAxis: aBase({ type: 'category', data: years, inverse: true, axisLabel: { color: C.muted, fontSize: 9.5 }, splitLine: { show: false } }),
      visualMap: {
        min: 0, max: maxV, calculable: false, orient: 'horizontal', left: 'center', bottom: 8, itemWidth: 10, itemHeight: 120, dimension: 2,
        text: mode === 'share' ? ['占比高', '低'] : ['判決數多', '少'], textStyle: { color: '#6F8CAC', fontSize: 9.5 },
        inRange: { color: ['#08182C', '#0F2A52', '#1D4ED8', '#0EA5E9', '#22D3EE', '#FDE68A'] },
        formatter: v => mode === 'share' ? (+v).toFixed(1) + '%' : compact(v)
      },
      series: [{
        type: 'heatmap', data: data, progressive: 0,
        itemStyle: { borderColor: 'rgba(7,16,30,.85)', borderWidth: 1, borderRadius: 2 },
        emphasis: { itemStyle: { borderColor: '#DDF8FF', borderWidth: 1.2, shadowBlur: 8, shadowColor: 'rgba(34,211,238,.5)' } }
      }]
    };
  }
  function yoyOption() {
    const years = rangeYears().filter(y => +y >= 2001);
    const vals = years.map(y => { const yy = YOY.get(y); return yy && yy.pct != null ? +yy.pct.toFixed(2) : null; });
    return {
      textStyle: { fontFamily: FONT }, animationDuration: 420,
      grid: { left: 52, right: 16, top: 24, bottom: 26 },
      tooltip: tBase({
        trigger: 'axis', axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(59,130,246,.08)' } }, formatter: function (ps) {
          const y = ps[0].axisValue; const yy = YOY.get(y); if (!yy) return y;
          return '<b>' + y + ' 年</b><br>' + trow('#22D3EE', '年增率（' + yy.period + '）', signPct(yy.pct), yy.pct >= 0 ? '#5EE0B0' : '#FF8A9D') + trow('#94A3B8', '本期', fmt(yy.cur)) + trow('#94A3B8', '前期', fmt(yy.prev));
        }
      }),
      xAxis: aBase({ type: 'category', data: years, axisLabel: { color: C.muted, fontSize: 10, hideOverlap: true } }),
      yAxis: aBase({ type: 'value', axisLabel: { color: C.muted, fontSize: 10, formatter: v => v + '%' } }),
      series: [{
        type: 'bar', barMaxWidth: 14,
        data: vals.map(v => ({ value: v, itemStyle: { color: v >= 0 ? '#22D3EE' : '#F43F5E', borderRadius: v >= 0 ? [3, 3, 0, 0] : [0, 0, 3, 3], opacity: 0.85 } })),
        markLine: { silent: true, symbol: 'none', lineStyle: { color: 'rgba(148,163,184,.4)', type: 'dashed', width: 1 }, label: { show: false }, data: [{ yAxis: 0 }] }
      }]
    };
  }
  function smallMultipleL1() {
    const years = rangeYears();
    L1.forEach((l, i) => {
      const el = root.getElementById('sm-' + i); if (!el) return;
      const vals = years.map(y => YEAR_BY.get(y).l1[l] || 0);
      const rows = years.map(y => YEAR_BY.get(y));
      const c = E.init(el, null, { renderer: 'canvas' });
      c.setOption({
        textStyle: { fontFamily: FONT }, animationDuration: 380,
        grid: { left: 38, right: 8, top: 8, bottom: 18 },
        tooltip: tBase({ trigger: 'axis', formatter: ps => { const y = ps[0].axisValue; const r = YEAR_BY.get(y); return '<b>' + y + '</b><br>' + trow(L1COLOR[l], l, fmt(r.l1[l] || 0) + ' · ' + pct(r.l1[l] || 0, r.n)); } }),
        xAxis: aBase({ type: 'category', data: years, boundaryGap: false, axisLabel: { color: C.muted, fontSize: 9, interval: Math.max(0, Math.floor(years.length / 4) - 1), hideOverlap: true }, axisLine: { lineStyle: { color: 'rgba(98,148,218,.2)' } } }),
        yAxis: aBase({ type: 'value', axisLabel: { color: C.muted, fontSize: 9, formatter: v => compact(v) }, splitNumber: 2, splitLine: { lineStyle: { color: 'rgba(98,148,218,.07)' } } }),
        series: [{
          type: 'line', data: vals, smooth: true, symbol: 'none', lineStyle: { color: L1COLOR[l], width: 1.8 },
          areaStyle: { color: new E.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: L1COLOR[l] + '66' }, { offset: 1, color: L1COLOR[l] + '05' }]) }
        }]
      });
      charts.push(c);
    });
  }
  function timeDrill(view) {
    const years = rangeYears();
    const y = (P1.drillYear && years.indexOf(P1.drillYear) >= 0) ? P1.drillYear : years[years.length - 1];
    const yi = years.indexOf(y);
    const r = YEAR_BY.get(y); const months = monthsOfYear(y); const tot = sum(months) || r.n;
    const qs = [0, 1, 2, 3].map(q => sum(months.slice(q * 3, q * 3 + 3)));
    const yy = YOY.get(y); const q = P1.drillQ;
    const titleRows = [];
    for (const [ty, t, n] of D.title_year) { if (ty === y && t !== '__OTHER__') titleRows.push([t, n]); }
    titleRows.sort((a, b) => b[1] - a[1]);
    const wrap = $('#time-drill');
    if (!wrap) return;
    wrap.innerHTML =
      '<div class="drill-grid" style="padding-top:4px">' +
        '<div>' +
          '<div class="lbl" style="font-size:10.5px;color:#7F96B3;letter-spacing:.05em">Drill-down 年度 → 季 → 月</div>' +
          '<div style="display:flex;align-items:center;gap:8px;margin:5px 0 9px"><button class="btn sm" data-act="p1-year-step" data-dir="-1" ' + (yi <= 0 ? 'disabled' : '') + '>‹</button><div class="drill-stat"><div class="big">' + y + '</div></div><button class="btn sm" data-act="p1-year-step" data-dir="1" ' + (yi >= years.length - 1 ? 'disabled' : '') + '>›</button><span class="badge cyan">' + (y === '2026' ? '1–9 月' : '全年') + '</span></div>' +
          '<div class="drill-q">' +
            '<div><span>年度判決數</span><b>' + compact(r.n) + '</b></div>' +
            '<div><span>年增率</span><b style="color:' + (yy && yy.pct >= 0 ? '#5EE0B0' : '#FF8A9D') + '">' + (yy ? signPct(yy.pct) : '—') + '</b></div>' +
            '<div><span>5 年移動平均</span><b>' + compact(MA5.get(y)) + '</b></div>' +
            '<div><span>占期間</span><b>' + pct(r.n, totalInRange()) + '</b></div>' +
          '</div>' +
          '<div class="chip-row" style="margin-top:11px">' + years.map(yy2 => '<button class="chip ' + (yy2 === y ? 'active' : '') + '" data-act="p1-year" data-year="' + yy2 + '">' + yy2 + '</button>').join('') + '</div>' +
          '<button class="btn sm" data-act="explorer-year" data-year="' + y + '" style="margin-top:10px">以 ' + y + ' 年開啟判決清單（drill-through）→</button>' +
          '<div class="card-note" style="padding:10px 0 0">日粒度（JDATE 可切至日）待 v2 匯出。JDATE 是裁判日期，不是行為日期；年度判決數下降可能來自收錄未完整。</div>' +
        '</div>' +
        '<div>' +
          '<div class="pf-sec"><h5>季度 <em>點選高亮該季月份</em></h5><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px">' +
            qs.map((n, qi) => {
              const on = q === qi;
              const noData = n === 0 && y === '2026' && qi === 3;
              if (noData) return '<button class="q-card" disabled><span class="q-top"><em>Q' + (qi + 1) + '</em><span>—</span></span><b>—</b><span class="q-bar"><i style="width:0%"></i></span><span class="q-sub">2026 僅 1–9 月，無 Q4 資料</span></button>';
              return '<button class="q-card ' + (on ? 'active' : '') + '" data-act="p1-q" data-q="' + qi + '"><span class="q-top"><em>Q' + (qi + 1) + '</em><span>' + pct(n, tot) + '</span></span><b>' + fmt(n) + '</b><span class="q-bar"><i style="width:' + Math.max(2, pctNum(n, tot)).toFixed(1) + '%"></i></span><span class="q-sub">' + (qi * 3 + 1) + '–' + (qi * 3 + 3) + ' 月・占該年 ' + pct(n, tot) + '</span></button>';
            }).join('') +
          '</div></div>' +
          '<div class="pf-sec" style="margin-top:11px"><h5>該年熱門案由 <em>Top 4</em></h5>' +
            (titleRows.length ? '<div style="display:flex;flex-direction:column;gap:4px">' + titleRows.slice(0, 4).map(t => '<div style="display:flex;align-items:center;gap:6px;font-size:11px;color:#BFD3EA"><i style="width:6px;height:6px;border-radius:50%;background:' + L1COLOR[TITLE_L1.get(t[0]) || '其他'] + '"></i><span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(t[0]) + '</span><b class="mono" style="font-size:10.5px;color:#E2EFFE">' + fmt(t[1]) + '</b><span class="mono" style="font-size:10px;color:#7F96B3;width:42px;text-align:right">' + pct(t[1], r.n) + '</span></div>').join('') + '</div>' : '<div class="card-note" style="padding:0">此年度無 Top 500 案由資料</div>') +
          '</div>' +
          '<div class="pf-sec" style="margin-top:11px"><h5>該年法律領域占比</h5>' + l1ListHtml(r.l1, r.n, true) + '</div>' +
        '</div>' +
        '<div><div id="c-drill-month" class="chart" style="height:228px"></div><div class="note-line" style="padding:0 0 4px">' + (q == null ? '12 個月判決數（全部月份）；點左側季度可高亮。' : '高亮 Q' + (q + 1) + '（' + (q * 3 + 1) + '–' + (q * 3 + 3) + ' 月）；其餘月份淡化。') + '</div></div>' +
      '</div>';

    const mc = mount('c-drill-month', {
      textStyle: { fontFamily: FONT }, animationDuration: 350,
      grid: { left: 46, right: 12, top: 16, bottom: 26 },
      tooltip: tBase({ trigger: 'axis', axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(59,130,246,.08)' } }, formatter: ps => { const mi = +ps[0].dataIndex; return '<b>' + y + ' 年 ' + (mi + 1) + ' 月</b><br>' + trow('#22D3EE', '判決數', fmt(months[mi])) + trow('#94A3B8', '占該年', pct(months[mi], tot)) + trow('#F59E0B', 'Q' + (Math.floor(mi / 3) + 1), pct(months[mi], qs[Math.floor(mi / 3)])); } }),
      xAxis: aBase({ type: 'category', data: Array.from({ length: 12 }, (_, i) => (i + 1) + '月'), axisLabel: { color: C.muted, fontSize: 10 } }),
      yAxis: aBase({ type: 'value', axisLabel: { color: C.muted, fontSize: 10, formatter: v => compact(v) } }),
      series: [{
        type: 'bar', barMaxWidth: 16,
        data: months.map((n, mi) => {
          const inQ = q == null || Math.floor(mi / 3) === q;
          return { value: n, itemStyle: { color: inQ ? new E.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: '#22D3EE' }, { offset: 1, color: 'rgba(34,211,238,.25)' }]) : 'rgba(100,116,139,.35)', borderRadius: [3, 3, 0, 0] } };
        }),
        label: { show: true, position: 'top', color: '#9FB8D3', fontSize: 9, fontFamily: NUMF, formatter: p => p.value ? compact(p.value) : '' }
      }]
    });
    if (mc) mc.on('click', p => { P1.drillQ = Math.floor(p.dataIndex / 3); softRender(); });
  }

  function render01(view) {
    const rows = yRows(); const years = rows.map(r => r.y); const total = totalInRange();
    const latest = rows[rows.length - 1]; const yoyL = YOY.get(latest.y);
    const avg = total / Math.max(1, rows.length); const peak = peakMonth();
    const l1t = l1Totals();
    const smHtml = L1.map((l, i) => '<div class="sm-item"><div class="sm-head"><b data-act="explorer" data-type="l1" data-value="' + l + '" style="cursor:pointer">' + l + '</b><span>' + compact(l1t[l] || 0) + '<small>' + pct(l1t[l] || 0, total) + '</small></span></div><div id="sm-' + i + '" class="sm-chart" style="height:128px"></div></div>').join('');

    view.innerHTML = '<div class="page">' +
      pageHead('01', '時間趨勢', 'Time Intelligence', '年、季、月趨勢；同時呈現絕對值、相對值（占比）與年增率，區分「案件數量增加」與「案件比例增加」。', [
        '<span class="badge cyan">Drill-down 年 → 季 → 月</span>', '<span class="badge amber">JDATE＝裁判日期</span>'
      ]) +
      noteCard('<b>口徑提醒</b>：JDATE 為裁判日期，不代表違法行為發生日期；2026 年僅收錄 1–9 月，年增率以 <b>2025 年同期</b>比較；2000 年以前收錄筆數偏低（1996 年 12,416 筆），年增率與占比波動大。') +
      '<div class="kpi-row k5">' +
        kpiCard({ label: '期間判決數', value: fmt(total), unit: '筆', accent: '#3B82F6', sub: state.from + '–' + state.to + '・' + rows.length + ' 個年度', spark: sparkSvg(rows.map(r => r.n), '#3B82F6') }) +
        kpiCard({ label: '最新年度判決數', tag: latest.y + (latest.y === '2026' ? ' 1–9 月' : ''), value: fmt(latest.n), unit: '筆', accent: '#22D3EE', sub: '年增率 ' + (yoyL ? signPct(yoyL.pct) + '（' + yoyL.period + '）' : '—') }) +
        kpiCard({ label: '年均判決數', value: fmt(avg), unit: '筆', accent: '#8B5CF6', sub: '5 年移動平均（' + latest.y + '）' + fmt(MA5.get(latest.y)) }) +
        kpiCard({ label: '年增率（最新）', value: yoyL ? signPct(yoyL.pct) : '—', accent: yoyL && yoyL.pct >= 0 ? '#10B981' : '#F43F5E', sub: (yoyL ? yoyL.period + '｜前期 ' + fmt(yoyL.prev) : '—') }) +
        kpiCard({ label: '單月最高', value: peak ? (+peak.m) + ' 月' : '—', unit: peak ? peak.y : '', accent: '#F59E0B', sub: peak ? fmt(peak.n) + ' 筆（期間內）' : '—' }) +
      '</div>' +
      '<div class="grid">' +
        '<div class="card span8"><div class="card-head"><h3>年度判決數 × 5 年移動平均<span class="sub">' + state.from + '–' + state.to + '</span></h3><div class="card-tools"><span class="badge">5 年移動平均＝含當年度前 5 年平均</span></div></div><div id="c-t-trend" class="chart h330"></div></div>' +
        '<div class="card span4"><div class="card-head"><h3>判決年增率<span class="sub">同期比較｜2001 年起繪</span></h3></div><div id="c-t-yoy" class="chart h330"></div><div class="card-note">2000 年 +1,101.8% 係收錄起點基期過低，不繪入；2006 年 +66.8% 亦與收錄擴充有關，不可逕解讀為訴訟暴增。</div></div>' +
      '</div>' +
      '<div class="card mt14"><div class="card-head"><h3>年度 × 月份 熱圖<span class="sub">12 個月比較矩陣｜' + (state.from === 1996 && state.to === 2026 ? '369 個月' : rangeYears().length + ' 年度') + '</span></h3><div class="card-tools">' + segBtns('p1-heatMode', P1.heatMode, [{ v: 'abs', label: '絕對值（判決數）' }, { v: 'share', label: '每月占該年 %' }]) + '<span class="badge cyan">年度 × 月份</span></div></div><div id="c-t-heat" class="chart" style="height:' + Math.max(380, 66 + rangeYears().length * 17) + 'px"></div><div class="card-note">橫軸 1–12 月、縱軸年度；2026 年僅 1–9 月。月份分布是「裁判月份」，受結案季節性、收錄批次影響。</div></div>' +
      '<div class="grid mt14">' +
        '<div class="card span7"><div class="card-head"><h3>年度 × 法律領域<span class="sub">L1 堆疊面積｜數量 × 比例</span></h3><div class="card-tools">' + segBtns('p1-stackMode', P1.stackMode, [{ v: 'abs', label: '絕對值' }, { v: 'pct', label: '100% 占比' }]) + '</div></div><div id="c-t-stack" class="chart h320"></div><div class="card-note"><b>案件數量增加 ≠ 案件比例增加</b>：切換「絕對值／100% 占比」檢視是整體量放大，還是結構真的位移。</div></div>' +
        '<div class="card span5"><div class="card-head"><h3>Small Multiples<span class="sub">各法律領域獨立趨勢</span></h3></div><div class="small-grid" style="grid-template-columns:repeat(5,minmax(0,1fr));padding-top:8px">' + smHtml + '</div><div class="card-note">每格獨自 Y 軸；點擊領域名稱 → 判決探索。</div></div>' +
      '</div>' +
      '<div class="card mt14"><div class="card-head"><h3>Drill-down｜年度 → 季度 → 月份<span class="sub">點選年度或季度</span></h3><div class="card-tools"><span class="badge cyan">年 → 季 → 月</span><span class="badge">日粒度待 v2 匯出</span></div></div><div id="time-drill"></div></div>' +
      '<div class="page-foot"><b>對應原提案</b>：02 Time Intelligence（年、季、月趨勢）；<b>對應 DAX</b>：判決總數、年度判決數、判決年增率、月份占比、五年移動平均。<b>月份占比</b>＝該月判決數 ÷ 該年判決數（REMOVEFILTERS(DimDate[Month])）；2026 為部分年度。</div>' +
      '</div>';

    mount('c-t-trend', trendOption());
    mount('c-t-yoy', yoyOption());
    mount('c-t-heat', monthHeatOption(P1.heatMode));
    mount('c-t-stack', structureOption(P1.stackMode, years));
    smallMultipleL1();
    timeDrill();
  }

  /* ================================================================ PAGE 02 — GEOGRAPHIC INTELLIGENCE */
  function courtHeatOption(mode) {
    const cs = namedCourts().slice(0, 16);
    const data = []; let maxShare = 1, maxN = 1;
    const rev = cs.slice().reverse();
    rev.forEach((a, ci) => {
      L1.forEach((l, li) => {
        const n = a.l1[l] || 0; const sh = a.n ? n / a.n * 100 : 0;
        maxShare = Math.max(maxShare, sh); maxN = Math.max(maxN, n);
        data.push([li, ci, mode === 'share' ? +sh.toFixed(1) : n, n, +sh.toFixed(1)]);
      });
    });
    const maxV = mode === 'share' ? maxShare : Math.log10(maxN + 1);
    return {
      textStyle: { fontFamily: FONT }, animationDuration: 380,
      grid: { left: 96, right: 14, top: 6, bottom: 24 },
      tooltip: tBase({ trigger: 'item', formatter: p => { const a = rev[p.value[1]], l = L1[p.value[0]]; return '<b>' + esc(a.name) + '</b><br>' + trow(L1COLOR[l], l, fmt(p.value[3]) + ' 筆 · 占 ' + p.value[4] + '%'); } }),
      xAxis: aBase({ type: 'category', data: L1, splitArea: { show: false }, axisLabel: { color: '#B9CDE5', fontSize: 10.5 } }),
      yAxis: aBase({ type: 'category', data: rev.map(a => shortCourt(a.name)), axisLabel: { color: '#9FB8D3', fontSize: 10 }, splitLine: { show: false } }),
      visualMap: { show: false, min: 0, max: maxV, dimension: 2, inRange: { color: ['#0A1C33', '#123C78', '#1D4ED8', '#0EA5E9', '#22D3EE', '#FDE68A'] } },
      series: [{
        type: 'heatmap',
        data: data.map(d => ({ value: [d[0], d[1], mode === 'share' ? d[2] : Math.log10(d[3] + 1), d[3], d[4]] })),
        itemStyle: { borderColor: 'rgba(7,16,30,.9)', borderWidth: 1.5, borderRadius: 3 },
        label: { show: true, color: 'rgba(240,248,255,.9)', fontSize: 9.5, fontFamily: NUMF, formatter: p => mode === 'share' ? (p.value[4] >= 0.5 ? p.value[4].toFixed(p.value[4] >= 10 ? 0 : 1) + '%' : '') : (p.value[3] >= 1000 ? compact(p.value[3]) : '') },
        emphasis: { itemStyle: { borderColor: '#DDF8FF', borderWidth: 1.2 } }
      }]
    };
  }
  function courtScatterOption() {
    const cs = namedCourts().filter(a => { const c = COURT_MAP.get(a.name); return c && c.lat != null; });
    const groups = ['地方法院', '高等法院', '最高法院', '行政法院', '其他司法機關'];
    const labelNames = new Set(['臺灣臺北地方法院', '臺灣桃園地方法院', '臺灣臺中地方法院', '臺灣臺南地方法院', '臺灣高雄地方法院']);
    const maxN = cs[0] ? cs[0].n : 1;
    const series = groups.map(g => ({
      name: g, type: 'scatter', data: cs.filter(a => levelGroup(a.name) === g).map(a => ({ name: a.name, value: [a.n, a.div, a.n], raw: a, itemStyle: { color: LEVEL_COLOR[g], opacity: 0.8, borderColor: 'rgba(255,255,255,.3)', borderWidth: 0.6 } })),
      symbolSize: v => 6 + 26 * Math.sqrt(v[2] / maxN),
      label: { show: true, position: 'top', distance: 4, color: '#C7DCF3', fontSize: 9.5, textBorderColor: '#050A14', textBorderWidth: 2, formatter: p => labelNames.has(p.name) ? shortCourt(p.name) : '' },
      emphasis: { scale: 1.15, itemStyle: { opacity: 1 } }
    }));
    return {
      textStyle: { fontFamily: FONT }, animationDuration: 420,
      grid: { left: 62, right: 22, top: 38, bottom: 38 },
      legend: { top: 2, right: 4, itemWidth: 8, itemHeight: 8, icon: 'circle', textStyle: { color: '#8FAECF', fontSize: 10 }, data: groups },
      tooltip: tBase({
        trigger: 'item', formatter: p => {
          const a = p.data.raw; let h = '<div style="min-width:190px"><b style="color:#fff">' + esc(a.name) + '</b>';
          h += trow('#22D3EE', '判決數', fmt(a.n)) + trow('#94A3B8', '期間占比', pct(a.n, totalInRange())) + trow('#F59E0B', '案由多樣性（Top 案由樣本）', a.div + ' 種');
          return h + '</div>';
        }
      }),
      xAxis: aBase({ type: 'log', logBase: 10, name: '判決數（對數尺度）', nameLocation: 'middle', nameGap: 24, nameTextStyle: { color: C.dim, fontSize: 10 }, axisLabel: { color: C.muted, fontSize: 9.5, formatter: v => compact(v) }, minorSplitLine: { show: false } }),
      yAxis: aBase({ type: 'value', name: '案由多樣性（種）', nameTextStyle: { color: C.dim, fontSize: 10, align: 'left' }, axisLabel: { color: C.muted, fontSize: 9.5 }, splitNumber: 4 }),
      series: series
    };
  }
  function courtProfileHtml(a) {
    const csAll = allCourtsRanked(); const rank = csAll.findIndex(x => x.name === a.name) + 1;
    const yrKeys = Object.keys(a.years).sort();
    const c = COURT_MAP.get(a.name) || {}; const lg = levelGroup(a.name);
    return '<div class="profile">' +
      '<div class="pf-top"><div><div class="pf-name">' + esc(a.name) + '</div><div class="pf-sub"><span class="tag ' + (LEVEL_TAG[c.level] || '') + '" style="margin-right:6px">' + esc(c.level || '—') + '</span>' + (yrKeys.length ? yrKeys[0] + '–' + yrKeys[yrKeys.length - 1] + ' 收錄' : '') + '</div></div><div class="pf-rank">#' + rank + ' / ' + csAll.length + '</div></div>' +
      '<div class="pf-stats"><div class="pf-stat"><b>' + compact(a.n) + '</b><span>期間判決數</span></div><div class="pf-stat"><b>' + pct(a.n, totalInRange()) + '</b><span>占全部判決</span></div><div class="pf-stat"><b>' + a.div + ' 種</b><span>Top 案由樣本</span></div></div>' +
      '<div class="pf-sec"><h5>法律領域占比 <em>L1 規則推估</em></h5>' + l1ListHtml(a.l1, a.n, true) + '</div>' +
      '<div class="pf-sec"><h5>年度趨勢 <em>' + state.from + '–' + state.to + '</em></h5><div id="c-pf-trend" class="mini-chart" style="height:86px"></div></div>' +
      '<div class="pf-sec"><h5>最常見案由 <em>Top 3・Top 案由樣本</em></h5>' +
        (a.top.length ? a.top.map(t => '<div style="display:flex;gap:7px;align-items:center;font-size:11px;color:#C1D5EB;padding:2px 0"><i style="width:6px;height:6px;border-radius:50%;background:' + L1COLOR[TITLE_L1.get(t[0]) || '其他'] + '"></i><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(t[0]) + '</span><b class="mono" style="font-size:10.5px">' + fmt(t[1]) + '</b><span class="mono" style="font-size:10px;color:#7F96B3">' + pct(t[1], a.n) + '</span></div>').join('') : '<div class="card-note" style="padding:0">無資料</div>') +
      '</div>' +
      '<div style="display:flex;gap:8px;margin-top:auto;padding-top:4px"><button class="btn primary sm" data-act="explorer" data-type="court" data-value="' + esc(a.name) + '">查看判決清單 →</button><button class="btn sm" data-act="p2-map-focus" data-court="' + esc(a.name) + '">在地圖上選取</button></div>' +
      '</div>';
  }

  function render02(view) {
    const cs = namedCourts(); const total = totalInRange(); const l1t = l1Totals(); const agg = courtAgg();
    if (!agg.get(P2.court)) P2.court = cs[0] ? cs[0].name : '';
    const sel = agg.get(P2.court) || cs[0];
    const top5con = total ? sum(cs.slice(0, 5).map(a => a.n)) / total * 100 : 0;
    const missingCoord = cs.filter(a => { const c = COURT_MAP.get(a.name); return !c || c.lat == null; });
    const top16 = cs.slice(0, 16); const top20 = cs.slice(0, 20);
    const maxN = top20[0] ? top20[0].n : 1;
    const rowsHtml = top20.map((a, i) => {
      const c = COURT_MAP.get(a.name) || {};
      const top = a.top[0] ? '<span style="color:#D5E6F8">' + esc(a.top[0][0]) + '</span> <span class="mono" style="color:#7F96B3;font-size:10px">' + compact(a.top[0][1]) + '</span>' : '—';
      return '<tr class="clickable ' + (a.name === P2.court ? 'sel' : '') + '" data-act="p2-court" data-court="' + esc(a.name) + '"><td class="num" style="color:#5F7DA0">' + String(i + 1).padStart(2, '0') + '</td><td>' + esc(a.name) + '</td><td><span class="tag ' + (LEVEL_TAG[c.level] || '') + '">' + esc(c.level || '—') + '</span></td><td class="num">' + fmt(a.n) + '</td><td style="min-width:110px"><div style="display:flex;align-items:center;gap:7px"><div class="bar-cell" style="flex:1"><i style="width:' + Math.max(2, a.n / maxN * 100).toFixed(1) + '%"></i></div><span class="mono" style="font-size:10.5px;color:#9FB8D3;width:42px;text-align:right">' + pct(a.n, total) + '</span></div></td><td>' + top + '</td><td class="num">' + a.div + '</td><td><button class="btn sm" data-act="explorer" data-type="court" data-value="' + esc(a.name) + '">判決清單 →</button></td></tr>';
    }).join('');

    view.innerHTML = '<div class="page">' +
      pageHead('02', '法院與地理', 'Geographic Intelligence', '以法院所在地作為地理維度：泡泡大小＝判決數、顏色深淺＝案件比例；並比較各法院的案件結構與案由多樣性。', [
        '<span class="badge cyan">法院 × 案件 熱力矩陣</span>', '<span class="badge">Scatter / Bubble</span>'
      ]) +
      noteCard('<b>重要口徑</b>：<b>法院所在地 ≠ 案件發生地</b>。地圖座標為法院所在地近似值（行政區中心）；金門、連江法院未繪於主圖，仍列入排行與表格。法院庭別為獨立組織識別，不把簡易庭當地院；庭別層級待 v2 以 court 原始欄位解析（D-11）。') +
      '<div class="kpi-row k4">' +
        kpiCard({ label: '法院數量', tag: '有對應', value: '44', unit: '所', accent: '#3B82F6', sub: '另有未對應 ' + fmt(D.meta.overall.court_blank) + ' 筆（0.004%）' }) +
        kpiCard({ label: '期間判決數', value: fmt(total), unit: '筆', accent: '#22D3EE', sub: state.from + '–' + state.to + '・' + namedCourts().length + ' 所法院有判決' }) +
        kpiCard({ label: 'Top 5 法院集中度', value: top5con.toFixed(1) + '%', accent: '#F59E0B', sub: cs.slice(0, 5).map(a => shortCourt(a.name)).join('、') }) +
        kpiCard({ label: '非訟占比', value: pct(l1t['非訟'] || 0, total), accent: '#8B5CF6', sub: '民事 ' + pct(l1t['民事'] || 0, total) + '・刑事 ' + pct(l1t['刑事'] || 0, total) + '・行政 ' + pct(l1t['行政'] || 0, total) }) +
      '</div>' +
      '<div class="grid">' +
        '<div class="card span7"><div class="card-head"><h3>法院所在地泡泡地圖<span class="sub">圓圈＝判決數・顏色＝' + P2.metric + '占比</span></h3><div class="card-tools">' + segBtns('p2-metric', P2.metric, [{ v: '非訟', label: '非訟占比' }, { v: '刑事', label: '刑事占比' }, { v: '民事', label: '民事占比' }]) + '</div></div>' +
          '<div class="map-wrap" style="height:540px"><div id="c-g-map" class="chart"></div><div class="map-legend"><span class="lg-chip"><i style="width:16px;height:16px"></i>圓圈大小＝判決數（sqrt 比例）</span><span class="lg-chip"><i style="width:18px;height:8px;border-radius:4px;background:linear-gradient(90deg,#1D4ED8,#0EA5E9,#22D3EE)"></i>顏色＝' + P2.metric + '占比（深藍低 → 亮青高）</span><span class="lg-chip" style="color:#F6CC85">法院所在地 ≠ 案件發生地</span></div><div class="map-note">點選泡泡 → 顯示法院側寫・可 drill-through 至判決清單<br>' + (missingCoord.length ? '未繪：' + missingCoord.map(a => shortCourt(a.name)).join('、') + '（缺座標／對應）' : '座標為法院所在地近似值；金門、連江未繪') + '</div></div>' +
          '<div class="card-note">Tooltip：判決數、占比、' + P2.metric + '占比、層級、Top 3 案由。<b>平均裁判金額</b> Tooltip 屬 P3 裁判結果抽取範圍，尚未驗收，未顯示。</div></div>' +
        '<div class="card span5"><div class="card-head"><h3>法院側寫<span class="sub">點選地圖泡泡、表格或右側泡泡圖</span></h3><div class="card-tools"><span class="badge cyan">Drill-through</span></div></div>' + courtProfileHtml(sel) + '</div>' +
      '</div>' +
      '<div class="grid mt14">' +
        '<div class="card span7"><div class="card-head"><h3>法院 × 法律領域 熱力矩陣<span class="sub">Top 16 法院（依期間判決數）</span></h3><div class="card-tools">' + segBtns('p2-mode', P2.mode, [{ v: 'share', label: '法院內占比' }, { v: 'abs', label: '絕對值' }]) + '</div></div><div id="c-g-heat" class="chart h440"></div><div class="card-note">占比模式＝該法院期間判決數中，各 L1 占比（每列合計 100%）；絕對值模式以對數色階呈現。L1 為 title 規則推估 v0.1。</div></div>' +
        '<div class="card span5"><div class="card-head"><h3>Scatter / Bubble<span class="sub">案件量 × 案由多樣性</span></h3></div><div id="c-g-scatter" class="chart h440"></div><div class="card-note">X＝判決數（對數）、Y＝案由多樣性（各法院 Top 案由樣本中出現的相異案由數）、泡泡大小＝判決數。裁判結果差異待 P3。</div></div>' +
      '</div>' +
      '<div class="card mt14"><div class="card-head"><h3>法院判決量排行<span class="sub">Top 20・期間 ' + state.from + '–' + state.to + '・點選列可切換法院側寫</span></h3><div class="card-tools"><span class="badge">共 ' + cs.length + ' 所法院有判決</span></div></div><div class="table-wrap" style="max-height:520px"><table class="tbl"><thead><tr><th>#</th><th>法院</th><th>層級</th><th class="num">判決數</th><th>占比</th><th>最多案由</th><th class="num">案由數</th><th></th></tr></thead><tbody>' + rowsHtml + '</tbody></table></div></div>' +
      '<div class="page-foot"><b>對應原提案</b>：03 Geographic Analytics（法院所在地地圖、法院層級、法院×案件類型熱力矩陣、drill-down 地區→法院→庭別、drill-through 法院→判決清單）。法院層級：最高法院／高等法院及分院／地方法院及簡易庭／其他法院（專業、行政、懲戒、憲法法庭）。</div>' +
      '</div>';

    const map = mount('c-g-map', geoMapOption(P2.metric, false));
    if (map) map.on('click', p => { if (p && p.name) { P2.court = p.name; softRender(); } });

    const pf = mount('c-pf-trend', {
      textStyle: { fontFamily: FONT }, animationDuration: 300,
      grid: { left: 4, right: 6, top: 8, bottom: 16 },
      tooltip: tBase({ trigger: 'axis', formatter: ps => { const y = ps[0].axisValue; return '<b>' + y + ' 年</b><br>' + trow('#22D3EE', shortCourt(sel.name), fmt(ps[0].value)); } }),
      xAxis: aBase({ type: 'category', data: rangeYears(), boundaryGap: false, axisLabel: { color: C.muted, fontSize: 9, interval: Math.max(0, Math.floor(rangeYears().length / 5) - 1), hideOverlap: true } }),
      yAxis: aBase({ type: 'value', show: false, splitLine: { show: false } }),
      series: [{ type: 'line', data: rangeYears().map(y => sel.years[y] || 0), smooth: true, symbol: 'none', lineStyle: { color: '#22D3EE', width: 1.8 }, areaStyle: { color: new E.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(34,211,238,.4)' }, { offset: 1, color: 'rgba(34,211,238,.02)' }]) } }]
    });

    mount('c-g-heat', courtHeatOption(P2.mode));
    const sc = mount('c-g-scatter', courtScatterOption());
    if (sc) sc.on('click', p => { if (p && p.name) { P2.court = p.name; softRender(); } });
  }

  /* ---------------------------------------------------------------- placeholder pages (filled below) */
  function stubPage(id) {
    return '<div class="page">' + pageHead(id, '建置中', '', '', []) + '</div>';
  }
  /* ================================================================ PAGE 03 — CASE INTELLIGENCE */
  const DIM_LABEL = { l1: '法律領域', court: '法院', year: '年度', title: '案由' };
  function truncText(s, n) { const a = Array.from(String(s == null ? '' : s)); return a.length > n ? a.slice(0, n).join('') + '…' : a.join(''); }
  function filtersFromTree(path) {
    const f = {};
    path.forEach(e => { if (e && e.value) f[e.dim] = e.value; });
    return f;
  }
  function treeValue(f) {
    const from = state.from, to = state.to;
    if (f.title) {
      if (f.court) {
        let n = 0; const rows = YC_BY_COURT.get(f.court) || [];
        for (const [y, t, v] of rows) {
          const yy = +y; if (yy < from || yy > to) continue;
          if (t !== f.title) continue;
          if (f.year && y !== f.year) continue;
          if (f.l1 && TITLE_L1.get(t) !== f.l1) continue;
          n += v;
        }
        return n;
      }
      if (f.year) return TITLE_YEAR.get(f.year + '|' + f.title) || 0;
      return titleAgg().get(f.title) || 0;
    }
    if (f.court) {
      if (f.year) {
        if (f.l1) return YCL_MAP.get(f.year + '|' + f.court + '|' + f.l1) || 0;
        return YCL_ALL.get(f.year + '|' + f.court) || 0;
      }
      const a = courtAgg().get(f.court);
      if (!a) return 0;
      return f.l1 ? (a.l1[f.l1] || 0) : a.n;
    }
    if (f.year) {
      const r = YEAR_BY.get(f.year); if (!r) return 0;
      return f.l1 ? (r.l1[f.l1] || 0) : r.n;
    }
    if (f.l1) return l1Totals()[f.l1] || 0;
    return totalInRange();
  }
  function titleTreeNodes(f) {
    const total = treeValue(f); const m = new Map();
    if (f.court) {
      const rows = YC_BY_COURT.get(f.court) || [];
      for (const [y, t, n] of rows) {
        if (t === '__OTHER__' || !t || !String(t).trim()) continue;
        const yy = +y; if (yy < state.from || yy > state.to) continue;
        if (f.year && y !== f.year) continue;
        if (f.l1 && TITLE_L1.get(t) !== f.l1) continue;
        m.set(t, (m.get(t) || 0) + n);
      }
    } else if (f.year) {
      for (const [y, t, n] of D.title_year) {
        if (y !== f.year || t === '__OTHER__' || !t || !String(t).trim()) continue;
        if (f.l1 && TITLE_L1.get(t) !== f.l1) continue;
        m.set(t, n);
      }
    } else {
      for (const [t, n] of titleAgg()) {
        if (t === '__OTHER__' || !t || !String(t).trim()) continue;
        if (f.l1 && TITLE_L1.get(t) !== f.l1) continue;
        m.set(t, n);
      }
    }
    const arr = Array.from(m.entries()).map(([t, n]) => ({ value: t, label: t, n: n })).filter(x => x.n > 0).sort((a, b) => b.n - a.n);
    const top = arr.slice(0, 8);
    const shown = sum(top.map(x => x.n));
    const rest = Math.max(0, total - shown);
    if (rest > 0) top.push({ value: '__OTHER__', label: '其他案由', n: rest, bucket: true });
    return top;
  }
  function treeBreakdown(f, dim) {
    let arr = [];
    if (dim === 'year') {
      arr = rangeYears().map(y => ({ value: y, label: y, n: treeValue(Object.assign({}, f, { year: y })) })).filter(x => x.n > 0);
    } else if (dim === 'l1') {
      arr = L1.map(l => ({ value: l, label: l, n: treeValue(Object.assign({}, f, { l1: l })) })).filter(x => x.n > 0);
    } else if (dim === 'court') {
      arr = Array.from(courtAgg().keys()).map(c => ({ value: c, label: shortCourt(c), full: c, n: treeValue(Object.assign({}, f, { court: c })) })).filter(x => x.n > 0);
    } else if (dim === 'title') {
      return titleTreeNodes(f);
    }
    arr.sort((a, b) => b.n - a.n);
    if (arr.length > 8) {
      const top = arr.slice(0, 8); const rest = sum(arr.slice(8).map(x => x.n));
      if (rest > 0) top.push({ value: '__OTHER__', label: '其他', n: rest, bucket: true });
      return top;
    }
    return arr;
  }
  function allowedTreeDims(f) {
    if (f.title) return [];
    return ['l1', 'court', 'year', 'title'].filter(d => !f[d]);
  }
  function treeLinkFor(f) {
    let primary = null;
    if (f.title) primary = { type: 'title', value: f.title };
    else if (f.court) primary = { type: 'court', value: f.court };
    else if (f.l1) primary = { type: 'l1', value: f.l1 };
    else if (f.year) primary = { type: 'year', value: f.year };
    if (!primary) return '';
    primary.extra = { court: f.court || '', title: f.title || '', l1: f.l1 || '', y: f.year || '' };
    return '<button class="dt-add" style="border-style:solid;border-color:rgba(34,211,238,.4);color:#CFF4FF" data-act="explorer" data-type="' + primary.type + '" data-value="' + esc(primary.value) + '" data-extra="' + esc(JSON.stringify(primary.extra)) + '">→ 以目前條件開啟判決清單</button>';
  }
  function treeColNodes(dim, nodes, opts) {
    const parentTotal = opts.parentTotal || 1; const max = Math.max.apply(null, nodes.map(n => n.n).concat([1]));
    const head = '依 ' + DIM_LABEL[dim] + ' <em style="font-style:normal;font-weight:400;color:#536A86;font-family:' + NUMF + '">父層 ' + compact(parentTotal) + '</em>';
    return '<div class="dt-col"><h5>' + head + '</h5>' + nodes.map(n => {
      const p = parentTotal ? n.n / parentTotal * 100 : 0;
      const active = !n.bucket && opts.selected === n.value;
      const fillStyle = dim === 'l1' ? 'background:linear-gradient(90deg,' + (L1SOFT[n.value] || 'rgba(47,128,237,.28)') + ',rgba(8,19,33,0))' : '';
      return '<button class="dt-node ' + (n.bucket ? 'bucket ' : '') + (active ? 'active selected' : '') + '" data-act="tree-pick" data-where="' + (opts.pending ? 'pending' : 'col') + '" data-col="' + opts.col + '" data-dim="' + dim + '" data-value="' + esc(n.value) + '" data-bucket="' + (n.bucket ? '1' : '0') + '" title="' + esc(n.full || n.label) + '"><span class="fill" style="width:' + clamp(n.n / max * 100, 2, 100).toFixed(1) + '%;' + fillStyle + '"></span><span>' + esc(n.label) + '</span><b>' + compact(n.n) + '</b><span class="pct">' + (p >= 0.05 ? p.toFixed(1) + '%' : '<0.1%') + '</span></button>';
    }).join('') + '</div>';
  }
  function treeHtml() {
    const path = P3.tree; let html = '';
    html += '<div class="dt-col" style="flex:0 0 192px;min-width:184px;border-right:1px dashed rgba(98,148,218,.15)"><h5>根節點</h5>' +
      '<div class="dt-root"><small>判決總數</small><b>' + fmt(treeValue({})) + '</b><small>' + state.from + '–' + state.to + '｜051 current</small></div>' +
      '<div class="dt-add" style="cursor:default;border-style:solid;border-color:rgba(98,148,218,.2)">' + (path.length ? '已選 ' + path.length + ' 層：' + path.map(e => DIM_LABEL[e.dim]).join(' → ') : '尚未分解') + '</div>' +
      '<button class="dt-add" data-act="tree-reset" style="margin-top:2px">↺ 重設分解</button></div>';
    for (let i = 0; i < path.length; i++) {
      const pre = filtersFromTree(path.slice(0, i));
      html += treeColNodes(path[i].dim, treeBreakdown(pre, path[i].dim), { col: i, selected: path[i].value, parentTotal: treeValue(pre), pending: false });
    }
    const fAll = filtersFromTree(path);
    if (P3.pending) {
      html += treeColNodes(P3.pending, treeBreakdown(fAll, P3.pending), { col: -1, selected: null, parentTotal: treeValue(fAll), pending: true });
    } else {
      const allowed = allowedTreeDims(fAll);
      html += '<div class="dt-col" style="flex:0 0 176px"><h5>＋ 新增維度</h5><div class="dt-add-col">' +
        (allowed.length ? allowed.map(d => '<button class="dt-add" data-act="tree-add" data-dim="' + d + '">＋ 依 ' + DIM_LABEL[d] + '</button>').join('') : '<div class="dt-add" style="cursor:default;border-style:solid;border-color:rgba(98,148,218,.2)">已到底層</div>') +
        treeLinkFor(fAll) + '</div></div>';
    }
    return html;
  }
  function buildRibbonSvg() {
    const years = rangeYears().filter(y => +y >= 2000);
    if (years.length < 3) return { html: '<div class="empty" style="width:100%"><b>Ribbon Chart 需要至少 3 個年度</b>請將年度範圍設為 2000 年以後（例如 2000–2026）。</div>', has: false };
    const by = new Map(years.map(y => [y, []]));
    for (const [y, t, n] of D.title_year) { if (by.has(y) && t !== '__OTHER__') by.get(y).push({ t: t, n: n }); }
    const ranks = new Map(); let maxShare = 0;
    for (const y of years) {
      const tot = YEAR_BY.get(y).n;
      const list = by.get(y).sort((a, b) => b.n - a.n).slice(0, 10).map((it, i) => ({ t: it.t, n: it.n, rank: i, l1: TITLE_L1.get(it.t) || '其他', share: tot ? it.n / tot * 100 : 0 }));
      list.forEach(it => { if (it.share > maxShare) maxShare = it.share; });
      ranks.set(y, list);
    }
    const W = 1040, H = 372, padL = 16, padR = 218, top = 16, rowH = 33;
    const X = i => padL + (years.length <= 1 ? 0 : i * (W - padL - padR) / (years.length - 1));
    const CY = r => top + r * rowH + rowH / 2;
    const half = sh => clamp(3.2 + (sh / (maxShare || 1)) * 11.6, 3.2, 14.6);
    let bands = '';
    for (let i = 0; i < years.length - 1; i++) {
      const a = ranks.get(years[i]), b = ranks.get(years[i + 1]); const x0 = X(i), x1 = X(i + 1), mx = (x0 + x1) / 2;
      const list = [];
      a.forEach(it => {
        const nb = b.find(z => z.t === it.t); if (!nb) return;
        const y0 = CY(it.rank), y1 = CY(nb.rank), h0 = half(it.share), h1 = half(nb.share);
        const d = 'M' + x0.toFixed(1) + ',' + (y0 - h0).toFixed(1) + ' C' + mx.toFixed(1) + ',' + (y0 - h0).toFixed(1) + ' ' + mx.toFixed(1) + ',' + (y1 - h1).toFixed(1) + ' ' + x1.toFixed(1) + ',' + (y1 - h1).toFixed(1) + ' L' + x1.toFixed(1) + ',' + (y1 + h1).toFixed(1) + ' C' + mx.toFixed(1) + ',' + (y1 + h1).toFixed(1) + ' ' + mx.toFixed(1) + ',' + (y0 + h0).toFixed(1) + ' ' + x0.toFixed(1) + ',' + (y0 + h0).toFixed(1) + ' Z';
        list.push({ d: d, order: it.rank + nb.rank, color: L1COLOR[it.l1] || '#64748B', title: it.t, y0: years[i], y1: years[i + 1], n0: it.n, n1: nb.n, sh0: it.share, sh1: nb.share, r0: it.rank, r1: nb.rank });
      });
      list.sort((p, q) => q.order - p.order);
      list.forEach(bd => {
        const tip = '<b>' + esc(bd.title) + '</b><br>' + bd.y0 + ' → ' + bd.y1 + '｜排名 #' + (bd.r0 + 1) + ' → #' + (bd.r1 + 1) + '<br>' + fmt(bd.n0) + ' → ' + fmt(bd.n1) + ' 筆・占比 ' + bd.sh0.toFixed(1) + '% → ' + bd.sh1.toFixed(1) + '%';
        bands += '<path class="band" d="' + bd.d + '" fill="' + bd.color + '" fill-opacity=".58" data-title="' + esc(bd.title) + '" data-tip="' + esc(tip) + '"></path>';
      });
    }
    for (let i = 1; i < years.length; i++) {
      const prev = ranks.get(years[i - 1]).map(z => z.t); const cur = ranks.get(years[i]);
      cur.forEach(it => {
        if (prev.indexOf(it.t) < 0) {
          bands += '<circle cx="' + X(i).toFixed(1) + '" cy="' + CY(it.rank).toFixed(1) + '" r="' + Math.max(2.4, half(it.share) * 0.55).toFixed(1) + '" fill="' + (L1COLOR[it.l1] || '#64748B') + '" fill-opacity=".9"><title>' + esc(it.t + ' 進入 Top 10') + '</title></circle>';
        }
      });
    }
    let grid = '';
    years.forEach((y, i) => {
      if (i === 0 || i === years.length - 1 || ((+y % 5 === 0) && (years.length - 1 - i) > 2)) {
        const x = X(i).toFixed(1);
        grid += '<line x1="' + x + '" y1="' + (top - 4) + '" x2="' + x + '" y2="' + (H - 22) + '" stroke="rgba(98,148,218,.13)" stroke-width="1"/>';
        grid += '<text x="' + x + '" y="' + (H - 5) + '" text-anchor="middle" font-size="10" fill="#7F96B3" font-family="' + FONT + '">' + y + '</text>';
      }
    });
    const last = ranks.get(years[years.length - 1]);
    let labels = '';
    last.forEach(it => {
      const yc = CY(it.rank);
      labels += '<g><rect x="' + (W - padR + 4) + '" y="' + (yc - 9.5) + '" width="' + (padR - 8) + '" height="19" rx="4.5" fill="rgba(8,19,34,.72)" stroke="rgba(98,148,218,.15)"/>' +
        '<circle cx="' + (W - padR + 14) + '" cy="' + yc + '" r="3.1" fill="' + (L1COLOR[it.l1] || '#64748B') + '"/>' +
        '<text x="' + (W - padR + 22) + '" y="' + (yc + 3.6) + '" font-size="10.5" fill="#D2E4F8" font-family="' + FONT + '">' + String(it.rank + 1).padStart(2, '0') + ' ' + esc(truncText(it.t, 9)) + '</text>' +
        '<text x="' + (W - 14) + '" y="' + (yc + 3.6) + '" text-anchor="end" font-size="10" fill="#8FAECF" font-family="' + NUMF + '">' + compact(it.n) + '</text></g>';
    });
    return {
      html: '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Top 10 案由排名變遷 Ribbon Chart">' + grid + bands + labels + '</svg><div class="ribbon-tip"></div>', has: true
    };
  }
  function attachRibbon(wrap) {
    const tip = wrap.querySelector('.ribbon-tip'); if (!tip) return;
    wrap.querySelectorAll('path.band').forEach(function (path) {
      path.addEventListener('mousemove', function (e) {
        tip.innerHTML = path.dataset.tip; tip.style.display = 'block';
        const r = wrap.getBoundingClientRect(); let x = e.clientX - r.left + 14, y = e.clientY - r.top + 14;
        if (x + tip.offsetWidth > r.width - 6) x = e.clientX - r.left - tip.offsetWidth - 12;
        tip.style.left = Math.max(4, x) + 'px'; tip.style.top = Math.max(4, y) + 'px';
      });
      path.addEventListener('mouseleave', function () { tip.style.display = 'none'; });
      path.addEventListener('click', function () { openExplorer({ type: 'title', value: path.dataset.title }); });
    });
  }
  const TILE_ALIAS = {
    '毒品危害防制條例': '毒品條例', '違反毒品危害防制條例': '違反毒品', '侵權行為損害賠償': '侵權損賠',
    '聲請定其應執行刑': '定應執行刑', '消債之前置協商認可事件': '消債協商', '消債之前置協商認可': '消債協商'
  };
  function caseTreemapOption(total, topAll) {
    const top = topAll.slice(0, 15); const other = Math.max(0, total - sum(top.map(x => x.n)));
    const data = top.map(x => ({ name: x.t, value: x.n, l1: x.l1, leafTitle: true, itemStyle: { color: L1COLOR[x.l1] } }));
    if (other > 0) data.push({ name: '其他', value: other, l1: '其他', isOther: true, itemStyle: { color: '#273B54' } });
    return {
      textStyle: { fontFamily: FONT }, animationDuration: 450,
      tooltip: tBase({
        trigger: 'item', formatter: p => {
          const d = p.data || {}; const l1 = d.l1 || '其他';
          if (d.isOther) return '<b>其他案由</b><br>' + trow('#94A3B8', '判決數', fmt(p.value)) + trow('#94A3B8', '占全部', pct(p.value, total)) + '<div style="margin-top:4px;color:#7F96B3;font-size:10px">Top 15 案由以外（Top 500 內外合計）</div>';
          return '<b>' + esc(p.name) + '</b><br>' + trow(L1COLOR[l1] || '#3B82F6', '判決數', fmt(p.value)) + trow('#94A3B8', '占全部', pct(p.value, total)) + trow('#94A3B8', 'L1 領域（推估）', l1);
        }
      }),
      series: [{
        type: 'treemap', roam: false, nodeClick: false, breadcrumb: { show: false }, width: '97.5%', height: '97%', left: '1.2%', top: '1.5%',
        label: {
          show: true, position: 'insideTopLeft', padding: [5, 6], color: '#FFFFFF', fontSize: 10.5, lineHeight: 14, fontWeight: 500, overflow: 'truncate',
          formatter: p => {
            const d = p.data || {}; const sh = pctNum(p.value, total);
            if (d.isOther) return '其他案由（Top 15 以外）\n' + sh.toFixed(1) + '%';
            if (sh < 1.3) return '';
            const nm = TILE_ALIAS[p.name] || p.name;
            return nm + (sh >= 1.6 ? '\n' + sh.toFixed(1) + '%' : '');
          }
        },
        upperLabel: { show: false },
        itemStyle: { borderColor: '#07111F', borderWidth: 2, gapWidth: 2, borderRadius: 4 },
        emphasis: { itemStyle: { borderColor: '#DDF8FF', borderWidth: 1.2 }, label: { color: '#FFFFFF' } },
        data: data
      }]
    };
  }
  function titleStructureOption(total, top6) {
    const years = rangeYears();
    const series = top6.map((x, i) => ({
      name: x.t, type: 'line', stack: 't', smooth: false, symbol: 'none', lineStyle: { width: 0.8, color: COLOR_PALETTE[i] },
      areaStyle: { color: COLOR_PALETTE[i], opacity: 0.68 }, emphasis: { focus: 'series' },
      data: years.map(y => { const r = YEAR_BY.get(y); const n = TITLE_YEAR.get(y + '|' + x.t) || 0; return +pctNum(n, r.n).toFixed(2); })
    }));
    series.push({
      name: '其他', type: 'line', stack: 't', smooth: false, symbol: 'none', lineStyle: { width: 0.8, color: '#334B68' },
      areaStyle: { color: '#334B68', opacity: 0.5 }, emphasis: { focus: 'series' },
      data: years.map(y => { const r = YEAR_BY.get(y); const s = sum(top6.map(x => TITLE_YEAR.get(y + '|' + x.t) || 0)); return +Math.max(0, pctNum(r.n - s, r.n)).toFixed(2); })
    });
    return {
      textStyle: { fontFamily: FONT }, animationDuration: 420,
      grid: { left: 46, right: 16, top: 44, bottom: 26 },
      legend: { type: 'scroll', top: 4, left: 4, right: 8, itemWidth: 10, itemHeight: 8, icon: 'roundRect', textStyle: { color: '#8FAECF', fontSize: 10 }, data: top6.map(x => x.t).concat(['其他']), pageIconColor: '#22D3EE', pageIconInactiveColor: '#33465E', pageTextStyle: { color: '#7F96B3', fontSize: 9 } },
      tooltip: tBase({
        trigger: 'axis', formatter: function (ps) {
          const y = ps[0].axisValue; const r = YEAR_BY.get(y); let h = '<div style="min-width:170px"><b style="color:#fff">' + y + (y === '2026' ? '（1–9 月）' : '') + '</b>';
          ps.slice().reverse().forEach(p => { const idx = top6.findIndex(x => x.t === p.seriesName); const n = idx >= 0 ? (TITLE_YEAR.get(y + '|' + p.seriesName) || 0) : Math.max(0, r.n - sum(top6.map(x => TITLE_YEAR.get(y + '|' + x.t) || 0))); h += trow(p.color, truncText(p.seriesName, 12), p.value.toFixed(1) + '%・' + compact(n)); });
          return h + '</div>';
        }
      }),
      xAxis: aBase({ type: 'category', data: years, boundaryGap: false, axisLabel: { color: C.muted, fontSize: 10, hideOverlap: true } }),
      yAxis: aBase({ type: 'value', max: 100, axisLabel: { color: C.muted, fontSize: 10, formatter: v => v + '%' } }),
      series: series
    };
  }

  function render03(view) {
    const total = totalInRange(); const l1t = l1Totals();
    const o = D.meta.overall; const topAll = topTitles(500); const top10 = topAll.slice(0, 10);
    const top1 = topAll[0] || { t: '—', n: 0, l1: '其他', l1share: 0 };
    const top10sum = sum(top10.map(x => x.n)); const top6 = topAll.slice(0, 6);
    const years = rangeYears(); const firstY = years[0], lastY = years[years.length - 1];
    const first = YEAR_BY.get(firstY), last = YEAR_BY.get(lastY);
    const ry = rangeYears().filter(y => +y >= 2000);

    const structRows = L1.map(l => {
      const a = first.l1[l] || 0, b = last.l1[l] || 0; const sa = pctNum(a, first.n), sb = pctNum(b, last.n), d = sb - sa;
      const cls = d > 0.5 ? 'miniup' : d < -0.5 ? 'minidown' : '';
      const arrow = d > 0.5 ? '▲' : d < -0.5 ? '▼' : '■';
      return '<tr><td><i class="dot" style="background:' + L1COLOR[l] + '"></i>' + l + '</td><td class="num">' + compact(a) + '</td><td class="num">' + sa.toFixed(1) + '%</td><td class="num">' + compact(b) + '</td><td class="num">' + sb.toFixed(1) + '%</td><td class="num ' + cls + '">' + arrow + ' ' + (d >= 0 ? '+' : '') + d.toFixed(1) + ' pp</td></tr>';
    }).join('');
    const smHtml = top6.map((x, i) => '<div class="sm-item"><div class="sm-head"><b data-act="explorer" data-type="title" data-value="' + esc(x.t) + '" title="' + esc(x.t) + '">' + esc(truncText(x.t, 7)) + '</b><span>' + compact(x.n) + '<small>' + pct(x.n, total) + '</small></span></div><div id="sm-t-' + i + '" class="sm-chart" style="height:126px"></div></div>').join('');

    const rb = buildRibbonSvg();

    view.innerHTML = '<div class="page">' +
      pageHead('03', '案件類型', 'Case Intelligence', '30 年來，臺灣司法處理的案件結構有何改變？以「原始案件字別 JCASE ＋ 標準化案件分類」雙軌分析案由、領域占比、排名變遷與結構分解。', [
        '<span class="badge cyan">Treemap</span>', '<span class="badge cyan">Ribbon Chart</span>', '<span class="badge cyan">Decomposition Tree</span>'
      ]) +
      noteCard('<b>口徑</b>：L1 法律領域為 <b>title 規則推估 v0.1（待法務驗收）</b>；JCASE 是案件字別，不等於完整法律領域分類。Top 500 案由占全部判決 <b>93.4%</b>，長尾 92,800 案由占 6.6%。<b>案件數量增加 ≠ 案件比例增加</b>——同時閱讀絕對值與占比。') +
      '<div class="kpi-row k5">' +
        kpiCard({ label: '案由種類 JTITLE', value: fmt(o.distinct_title), unit: '種', accent: '#3B82F6', sub: 'Top 500 占 93.4%・Top 10 占 49.4%' }) +
        kpiCard({ label: '案件字別 JCASE', value: fmt(o.distinct_jcase), unit: '種', accent: '#8B5CF6', sub: '原始字別 × 標準化分類雙軌' }) +
        kpiCard({ label: '最大案由', tag: top1.l1, value: compact(top1.n), unit: '筆', accent: L1COLOR[top1.l1] || '#F59E0B', sub: esc(top1.t) + '・占 ' + pct(top1.n, total) }) +
        kpiCard({ label: 'Top 10 案由集中度', value: pct(top10sum, total), accent: '#22D3EE', sub: '全期 49.4%・Top 50 70.5%・Top 100 79.9%' }) +
        kpiCard({ label: '非訟占比', value: pct(l1t['非訟'] || 0, total), accent: '#F59E0B', sub: '民事 ' + pct(l1t['民事'] || 0, total) + '・刑事 ' + pct(l1t['刑事'] || 0, total) + '・行政 ' + pct(l1t['行政'] || 0, total) }) +
      '</div>' +
      '<div class="grid">' +
        '<div class="card span5"><div class="card-head"><h3>案件類型 Treemap<span class="sub">Top 15 案由＋其他｜' + state.from + '–' + state.to + '</span></h3><div class="card-tools"><span class="badge cyan">點案由→判決清單</span></div></div>' +
          '<div class="rb-legend" style="padding-top:6px">' + L1.map(l => '<span><i style="background:' + L1COLOR[l] + '"></i>' + l + '</span>').join('') + '<span><i style="background:#273B54"></i>其他</span></div>' +
          '<div id="c-c-treemap" class="chart" style="height:386px"></div><div class="card-note">方塊面積＝判決數占全部比例；Top 15 案由合計約 ' + pct(sum(topAll.slice(0, 15).map(x => x.n)), total) + '，其餘 ' + pct(total - sum(topAll.slice(0, 15).map(x => x.n)), total) + ' 集中於「其他案由」。長案由以簡稱顯示，Tooltip 為全名；L1 為規則推估。</div></div>' +
        '<div class="card span7"><div class="card-head"><h3>Ribbon Chart｜Top 10 案由排名變遷<span class="sub">' + (ry.length ? ry[0] + '–' + ry[ry.length - 1] : '2000 年以後') + '・頻寬≈該年占比</span></h3><div class="card-tools"><span class="badge cyan">Ribbon Chart</span><span class="badge">點緞帶→判決清單</span></div></div>' +
          '<div class="rb-legend">' + L1.map(l => '<span><i style="background:' + L1COLOR[l] + '"></i>' + l + '</span>').join('') + '<span style="color:#536A86">│ 右側：末年 Top 10 案由與判決數；圓點＝新進入 Top 10</span></div>' +
          '<div class="ribbon-wrap" id="c-ribbon" style="height:372px;flex:none;margin-bottom:2px">' + rb.html + '</div>' +
          '<div class="card-note">排名依各年度判決數；1996–1999 年收錄量低（1.2–2.0 萬筆／年），未列入 Ribbon 起始年。排名變動只能視為案由結構觀察，不能直接推論為社會犯罪率變化。</div></div>' +
      '</div>' +
      '<div class="grid mt14">' +
        '<div class="card span7"><div class="card-head"><h3>Top 6 案由 × 其他<span class="sub">100% 堆疊面積｜占全部判決比例</span></h3><div class="card-tools"><span class="badge">同 100% Stacked Area</span></div></div><div id="c-c-struct" class="chart h330"></div><div class="card-note">Top 6 案由為：' + top6.map(x => esc(x.t)).join('、') + '。長尾（其他）占比自高點逐步被稀釋，代表案件組成更加分散。</div></div>' +
        '<div class="card span5"><div class="card-head"><h3>絕對值 × 相對值 × 結構變化<span class="sub">' + firstY + ' → ' + lastY + (lastY === '2026' ? '（1–9 月）' : '') + '</span></h3></div><div class="table-wrap" style="padding:4px 10px 8px"><table class="tbl compact"><thead><tr><th>L1 領域</th><th class="num">' + firstY + ' 筆數</th><th class="num">占比</th><th class="num">' + lastY + ' 筆數</th><th class="num">占比</th><th class="num">占比變化</th></tr></thead><tbody>' + structRows + '</tbody></table></div><div class="card-note">三種比較分開看：<b>絕對值</b>（筆數變化）、<b>相對值</b>（占比變化）、<b>結構變化</b>（占比 ± 百分點）。† ' + lastY + (lastY === '2026' ? ' 僅 1–9 月，占比可與全年比，筆數不宜與全年直接比。' : ' 為全年。') + '</div></div>' +
      '</div>' +
      '<div class="card mt14"><div class="card-head"><h3>Small Multiples｜Top 6 案由年度趨勢<span class="sub">各自 Y 軸・點名稱→判決清單</span></h3><div class="card-tools"><span class="badge cyan">Small Multiples</span></div></div><div class="small-grid" style="grid-template-columns:repeat(6,minmax(0,1fr));padding-top:6px">' + smHtml + '</div><div class="card-note">各小圖為單一案由年度判決數；單一案由的增減需對照同期全部判決數（上方 KPI 與堆疊圖）。</div></div>' +
      '<div class="card mt14"><div class="card-head"><h3>Decomposition Tree｜判決總數 逐層分解<span class="sub">法律領域 / 法院 / 年度 / 案由｜點「＋ 依 …」再選節點</span></h3><div class="card-tools"><span class="badge cyan">Decomposition Tree</span><span class="badge">互動式</span></div></div><div class="dt-wrap" id="dt-wrap">' + treeHtml() + '</div><div class="card-note">節點值皆為 cube 實際彙總：法院×案由來自各法院 Top 案由樣本＋其他；L1×案由之「其他案由」＝L1 總數 − Top 案由，為實際剩餘。點「以目前條件開啟判決清單」可帶多條件 drill-through 至 08。</div></div>' +
      '<div class="page-foot"><b>對應原提案</b>：04 Case Analytics（四層分類、原始 JCASE ＋ 標準化分類雙軌、案件類型占比、Top 10 排名變化、案件關聯）。四層分類 L1 法律領域 → L2 案件類別 → L3 具體類型 → L4 行為／爭點 中，本版以 JTITLE 作為 L2 案由；L3／L4 待 P3 全文抽取（NLP）後填入。</div>' +
      '</div>';

    const tm = mount('c-c-treemap', caseTreemapOption(total, topAll));
    if (tm) tm.on('click', p => { if (p && p.data && p.data.leafTitle) openExplorer({ type: 'title', value: p.name }); });
    if (rb.has) attachRibbon($('#c-ribbon'));
    mount('c-c-struct', titleStructureOption(total, top6));
    top6.forEach((x, i) => {
      const el = root.getElementById('sm-t-' + i); if (!el) return;
      const c = E.init(el, null, { renderer: 'canvas' }); charts.push(c);
      c.setOption({
        textStyle: { fontFamily: FONT }, animationDuration: 360,
        grid: { left: 34, right: 6, top: 8, bottom: 16 },
        tooltip: tBase({ trigger: 'axis', formatter: ps => { const y = ps[0].axisValue; return '<b>' + y + '</b><br>' + trow(L1COLOR[x.l1] || '#3B82F6', esc(truncText(x.t, 12)), fmt(ps[0].value) + ' 筆'); } }),
        xAxis: aBase({ type: 'category', data: years, boundaryGap: false, axisLabel: { color: C.muted, fontSize: 9, interval: Math.max(0, Math.floor(years.length / 4) - 1), hideOverlap: true } }),
        yAxis: aBase({ type: 'value', splitNumber: 2, axisLabel: { color: C.muted, fontSize: 9, formatter: v => compact(v) }, splitLine: { lineStyle: { color: 'rgba(98,148,218,.07)' } } }),
        series: [{ type: 'line', data: years.map(y => TITLE_YEAR.get(y + '|' + x.t) || 0), smooth: true, symbol: 'none', lineStyle: { color: L1COLOR[x.l1] || '#3B82F6', width: 1.8 }, areaStyle: { color: new E.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: (L1COLOR[x.l1] || '#3B82F6') + '55' }, { offset: 1, color: (L1COLOR[x.l1] || '#3B82F6') + '05' }]) } }]
      });
      c.on('click', () => openExplorer({ type: 'title', value: x.t }));
    });
  }
  /* ================================================================ PAGE 04 — LEGAL EVOLUTION */
  function lawYearHeatOption() {
    const laws = D.laws.top_laws.slice(0, 10); const years = rangeYears();
    const rev = laws.slice().reverse(); const yIdx = new Map(rev.map((l, i) => [l, i]));
    const citByYear = new Map(D.years.map(r => [r.y, r.cit]));
    const data = []; let maxLog = 1;
    for (const [y, law, n] of D.laws.law_year) {
      if (!yIdx.has(law)) continue; const yi = yIdx.get(law); const xi = years.indexOf(y); if (xi < 0 || n <= 0) continue;
      const lg = Math.log10(n + 1); if (lg > maxLog) maxLog = lg;
      data.push([xi, yi, +lg.toFixed(3), n, +pctNum(n, citByYear.get(y) || 0).toFixed(1)]);
    }
    return {
      textStyle: { fontFamily: FONT }, animationDuration: 380,
      grid: { left: 106, right: 14, top: 8, bottom: 50 },
      tooltip: tBase({ trigger: 'item', formatter: p => { const y = years[p.value[0]], law = rev[p.value[1]]; return '<b>' + esc(law) + ' × ' + y + '</b><br>' + trow('#22D3EE', '法規比對次數', fmt(p.value[3])) + trow('#94A3B8', '占有引用文件', p.value[4] + '%') + '<div style="margin-top:4px;color:#7F96B3;font-size:10px">同一判決可複選多法規，占比合計可 &gt;100%</div>'; } }),
      xAxis: aBase({ type: 'category', data: years, axisLabel: { color: C.muted, fontSize: 9.5, hideOverlap: true }, splitArea: { show: false } }),
      yAxis: aBase({ type: 'category', data: rev, axisLabel: { color: '#B9CDE5', fontSize: 10.5 }, splitLine: { show: false } }),
      visualMap: { show: false, min: 0, max: maxLog, dimension: 2, inRange: { color: ['#08182C', '#0F2A52', '#1D4ED8', '#0EA5E9', '#22D3EE', '#FDE68A'] } },
      series: [{ type: 'heatmap', data: data, itemStyle: { borderColor: 'rgba(7,16,30,.9)', borderWidth: 1, borderRadius: 2 }, emphasis: { itemStyle: { borderColor: '#DDF8FF', borderWidth: 1.2 } } }]
    };
  }
  const LAW_SHORT = { '強制汽車責任保險法': '強制車險', '金融機構合併法': '金融合併法' };
  function courtLawHeatOption() {
    const laws = D.laws.top_laws.slice(0, 8);
    const courtTotals = new Map();
    for (const [c, law, n] of D.laws.court_law) courtTotals.set(c, (courtTotals.get(c) || 0) + n);
    const courts = Array.from(courtTotals.entries()).sort((a, b) => b[1] - a[1]).slice(0, 12).map(x => x[0]);
    const rev = courts.slice().reverse(); const yIdx = new Map(rev.map((c, i) => [c, i]));
    const data = [];
    for (const [c, law, n] of D.laws.court_law) {
      if (!yIdx.has(c)) continue; const li = laws.indexOf(law); if (li < 0) continue;
      const tot = courtTotals.get(c) || 1; const sh = n / tot * 100;
      data.push([li, yIdx.get(c), +sh.toFixed(2), n]);
    }
    return {
      textStyle: { fontFamily: FONT }, animationDuration: 380,
      grid: { left: 92, right: 18, top: 6, bottom: 34 },
      tooltip: tBase({ trigger: 'item', formatter: p => { const c = rev[p.value[1]], law = laws[p.value[0]]; return '<b>' + esc(c) + '</b><br>' + trow('#22D3EE', law + ' 比對次數', fmt(p.value[3])) + trow('#94A3B8', '占該院法規比對', p.value[2].toFixed(1) + '%'); } }),
      xAxis: aBase({ type: 'category', data: laws.map(l => LAW_SHORT[l] || l), axisLabel: { color: '#B9CDE5', fontSize: 10, interval: 0, rotate: 18 }, splitArea: { show: false } }),
      yAxis: aBase({ type: 'category', data: rev.map(shortCourt), axisLabel: { color: '#B9CDE5', fontSize: 10 }, splitLine: { show: false } }),
      visualMap: { show: false, min: 0, max: 100, dimension: 2, inRange: { color: ['#08182C', '#0F2A52', '#1D4ED8', '#0EA5E9', '#22D3EE', '#FDE68A'] } },
      series: [{
        type: 'heatmap', data: data, itemStyle: { borderColor: 'rgba(7,16,30,.9)', borderWidth: 1, borderRadius: 2 },
        label: { show: true, color: 'rgba(240,248,255,.88)', fontSize: 9, fontFamily: NUMF, formatter: p => p.value[2] >= 1.5 ? p.value[2].toFixed(p.value[2] >= 10 ? 0 : 1) + '%' : '' },
        emphasis: { itemStyle: { borderColor: '#DDF8FF', borderWidth: 1.2 } }
      }]
    };
  }
  function legalSankeyOption() {
    const s = D.sankey;
    const nodes = s.nodes.map(n => {
      const isTitle = n.kind === 'title'; const raw = n.name.replace(/^(案件|法規)｜/, '');
      const l1 = isTitle ? (TITLE_L1.get(raw) || '其他') : null;
      return { name: n.name, itemStyle: { color: isTitle ? L1COLOR[l1] : '#22D3EE', borderColor: 'rgba(255,255,255,.25)', borderWidth: 0.5 } };
    });
    const links = s.links.map(l => ({ source: l.source, target: l.target, value: Math.max(1, Math.round(Math.sqrt(l.value))), real: l.value }));
    return {
      textStyle: { fontFamily: FONT }, animationDuration: 500,
      tooltip: tBase({
        trigger: 'item', formatter: p => {
          if (p.dataType === 'edge') return '<b>' + esc(p.data.source.replace(/^(案件|法規)｜/, '')) + ' → ' + esc(p.data.target.replace(/^(案件|法規)｜/, '')) + '</b><br>' + trow('#22D3EE', '比對次數', fmt(p.data.real != null ? p.data.real : p.data.value)) + '<div style="margin-top:4px;color:#7F96B3;font-size:10px">頻寬＝√次數（為平衡視覺）</div>';
          const nm = p.name.replace(/^(案件|法規)｜/, ''); const isTitle = p.name.indexOf('案件｜') === 0;
          return '<b>' + esc(nm) + '</b><br>' + trow(isTitle ? (L1COLOR[TITLE_L1.get(nm) || '其他']) : '#22D3EE', isTitle ? '案由' : '法規', isTitle ? (TITLE_L1.get(nm) || '其他') : 'legacy 法規比對');
        }
      }),
      series: [{
        type: 'sankey', left: 8, right: 122, top: 8, bottom: 8, nodeWidth: 11, nodeGap: 10, layoutIterations: 24, data: nodes, links: links,
        label: { color: '#C6DAF1', fontSize: 10.5, fontFamily: FONT, formatter: p => p.name.replace(/^(案件|法規)｜/, '') },
        lineStyle: { color: 'gradient', opacity: 0.3, curveness: 0.5 }, emphasis: { focus: 'adjacency', lineStyle: { opacity: 0.55 } }, itemStyle: { borderWidth: 0 }
      }]
    };
  }
  function lawTimelineOption() {
    const years = rangeYears(); const map = new Map(D.laws.events_yearly.map(e => [e.y, e]));
    const kinds = ['制定', '修正', '廢止', '其他']; const colors = { '制定': '#22D3EE', '修正': '#3B82F6', '廢止': '#F43F5E', '其他': '#64748B' };
    const rows = years.map(y => YEAR_BY.get(y));
    return {
      textStyle: { fontFamily: FONT }, animationDuration: 450, axisPointer: { link: [{ xAxisIndex: 'all' }] },
      legend: { top: 4, left: 4, itemWidth: 12, itemHeight: 8, icon: 'roundRect', textStyle: { color: '#8FAECF', fontSize: 10 }, data: kinds.concat(['年度判決數']) },
      tooltip: tBase({
        trigger: 'axis', formatter: ps => {
          const y = ps[0].axisValue; const e = map.get(y) || {}; let h = '<div style="min-width:170px"><b>' + y + ' 年</b>';
          kinds.forEach(k => { if (e[k]) h += trow(colors[k], k + '事件', fmt(e[k])); });
          h += trow('#F59E0B', '年度判決數', fmt(YEAR_BY.get(y).n)); return h + '</div>';
        }
      }),
      grid: [{ left: 58, right: 22, top: 42, height: '25%' }, { left: 58, right: 22, top: '53%', bottom: 34 }],
      xAxis: [
        aBase({ type: 'category', gridIndex: 0, data: years, axisLabel: { show: false }, axisTick: { show: false } }),
        aBase({ type: 'category', gridIndex: 1, data: years, axisLabel: { color: C.muted, fontSize: 10, hideOverlap: true } })
      ],
      yAxis: [
        aBase({ type: 'value', gridIndex: 0, splitNumber: 2, axisLabel: { color: C.muted, fontSize: 9.5, formatter: v => compact(v) }, name: '修法事件', nameTextStyle: { color: C.dim, fontSize: 9.5, align: 'left' } }),
        aBase({ type: 'value', gridIndex: 1, axisLabel: { color: C.muted, fontSize: 10, formatter: v => compact(v) }, name: '年度判決數', nameTextStyle: { color: C.dim, fontSize: 9.5, align: 'left' } })
      ],
      series: kinds.map(k => ({
        name: k, type: 'bar', stack: 'ev', xAxisIndex: 0, yAxisIndex: 0, barMaxWidth: 12, itemStyle: { color: colors[k] },
        data: years.map(y => { const e = map.get(y); return e ? (e[k] || 0) : 0; })
      })).concat([{
        name: '年度判決數', type: 'line', xAxisIndex: 1, yAxisIndex: 1, smooth: true, symbol: 'none',
        lineStyle: { color: '#F59E0B', width: 2.2 },
        areaStyle: { color: new E.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(245,158,11,.26)' }, { offset: 1, color: 'rgba(245,158,11,.01)' }]) },
        data: rows.map(r => r.n)
      }])
    };
  }
  function render04(view) {
    const o = D.meta.overall; const L = D.laws;
    const hp = L.history_parse; const profs = L.profiles; const lawsList = profs.map(p => p.law);
    const selLaw = L.events_top[P4.law] ? P4.law : (lawsList[0] || '');
    const selProf = profs.filter(p => p.law === selLaw)[0] || {};
    const evAll = L.events_top[selLaw] || []; const evIn = evAll.filter(e => e.year >= state.from && e.year <= state.to);
    const lawCounts = {}; L.levels.forEach(([lv, n]) => lawCounts[lv] = n);
    const topLaws = L.ranking.slice(0, 12).map(x => ({ name: x.law, value: x.n }));
    const articles = L.citations.slice(0, 15).map(c => ({ name: c.law + ' ' + c.article, value: c.n }));
    const pairs = L.pairs.slice(0, 10); const pmax = pairs[0] ? pairs[0][2] : 1;
    const pairsHtml = pairs.map((p, i) => '<div style="display:flex;align-items:center;gap:7px;padding:4.5px 0"><span class="mono" style="width:17px;color:#5F7DA0;font-size:10px;flex:0 0 17px">' + String(i + 1).padStart(2, '0') + '</span><span class="tag" style="background:rgba(34,211,238,.08);border-color:rgba(34,211,238,.22);color:#B5ECFA;flex:0 0 auto">' + esc(p[0]) + '</span><span style="color:#536A86;flex:0 0 auto">×</span><span class="tag" style="background:rgba(59,130,246,.1);border-color:rgba(59,130,246,.25);color:#A7CEFF;flex:0 0 auto">' + esc(p[1]) + '</span><span style="flex:1;min-width:24px;height:4px;background:rgba(120,150,190,.12);border-radius:4px;overflow:hidden"><i style="display:block;height:100%;width:' + (p[2] / pmax * 100).toFixed(1) + '%;background:linear-gradient(90deg,#3B82F6,#22D3EE);border-radius:4px"></i></span><b class="mono" style="font-size:10.5px;color:#E7F2FF;flex:0 0 50px;text-align:right">' + fmt(p[2]) + '</b></div>').join('');
    const kindTag = k => k === '制定' ? 'green' : k === '廢止' ? 'rose' : k === '修正' ? '' : 'slate';
    const evHtml = evIn.length ? evIn.map(e => '<div class="ev"><div class="yr">' + e.year + '</div><div><span class="tag ' + kindTag(e.kind) + '">' + e.kind + '</span></div><div class="tx">' + esc(e.text) + '</div></div>').join('') : '<div class="empty" style="padding:22px 10px"><b>此期間無沿革事件</b>' + esc(selLaw) + ' 的法規沿革在 ' + state.from + '–' + state.to + ' 無新增事件（最近異動 ' + fmtDate8(selProf.modified) + '）。</div>';
    const profRows = profs.map(p => '<tr class="clickable ' + (p.law === selLaw ? 'sel' : '') + '" data-act="p4-law" data-law="' + esc(p.law) + '"><td>' + esc(p.law) + '</td><td><span class="tag slate">' + esc(p.level) + '</span></td><td class="num">' + fmt(p.articles) + '</td><td class="num">' + fmtDate8(p.modified) + '</td><td class="num">' + p.events + '</td><td class="num">' + p.events_1996_2026 + '</td></tr>').join('');
    const verRows = L.versions.map(v => '<tr><td class="num">' + v.id + '</td><td>' + (v.source_type === 'law' ? '法律' : '命令') + '</td><td class="num">' + relDate(v.update_date) + '</td><td class="num">' + fmt(v.law_count) + '</td><td class="num">' + fmt(v.article_count) + '</td><td>' + (v.is_current ? '<span class="tag green">現行</span>' : '<span class="tag slate">歷史</span>') + '</td><td class="mono" style="color:#9FB8D3">' + esc(v.version_code) + '</td></tr>').join('');

    view.innerHTML = '<div class="page">' +
      pageHead('04', '法規與法條', 'Legal Evolution', '最具研究價值的模組：法條引用排行、法規引用年度變化、法院引用差異、修法 × 判決時間軸與法規沿革。', [
        '<span class="badge amber">legacy 法規比對 20.74%</span>', '<span class="badge cyan">Timeline</span>', '<span class="badge">Sankey</span>'
      ]) +
      warnCard('<b>重要限制（已實測）</b>：可用的法規欄位 <code>matched_laws</code>／<code>citations</code> 僅覆蓋 <b>4,715,019 筆（20.74%）</b>，以金融子集（is_financial）為主，<b>不代表全部 30 年判決</b>；<code>citations</code> 條號為原文未正規化（第14條／第十四條並存）；<code>matched_laws_text</code> 全量非空但不可靠，未使用；無 30 年逐條生效版本。修法前後僅能視為<b>關聯性觀察</b>，不能宣稱因果；不能只用判決日期判斷適用法規版本。') +
      '<div class="kpi-row k5">' +
        kpiCard({ label: '法規總數', value: fmt(L.total_laws), unit: '部', accent: '#3B82F6', sub: '法律 ' + fmt(lawCounts['法律'] || 0) + '・命令 ' + fmt(lawCounts['命令'] || 0) + '・憲法 ' + fmt(lawCounts['憲法'] || 0) }) +
        kpiCard({ label: '法規比對覆蓋', value: '20.74%', accent: '#F59E0B', sub: '4,715,019 筆（matched_laws 非空）・81 法規名稱', tag: 'LEGACY' }) +
        kpiCard({ label: '條文引用物件', value: fmt(o.cit_objs), unit: '筆', accent: '#22D3EE', sub: 'citations 陣列展開・4,715,019 筆文件' }) +
        kpiCard({ label: '法規沿革事件', value: '12,149', unit: '筆', accent: '#8B5CF6', sub: 'law_change_events・條文事件 281・條文版本 762,381' }) +
        kpiCard({ label: '法規沿革解析', value: '1,351 / 1,351', accent: '#10B981', sub: '解析事件 ' + fmt(hp.events_total) + ' 筆（法律 1,342＋憲法 9）' }) +
      '</div>' +
      '<div class="grid">' +
        '<div class="card span5"><div class="card-head"><h3>法規引用排行 Top 12<span class="sub">matched_laws・可複選</span></h3><div class="card-tools"><span class="badge">全期</span></div></div><div id="c-l-rank" class="chart" style="height:376px"></div><div class="card-note">法規比對次數（非判決數）；同一判決可同時比對多部法規。點選法規 → 判決探索。僅覆蓋 20.74% 文件。</div></div>' +
        '<div class="card span7"><div class="card-head"><h3>年度 × 法規 熱圖<span class="sub">Top 10 法規 × ' + state.from + '–' + state.to + '</span></h3><div class="card-tools"><span class="badge">對數色階</span><span class="badge cyan">比較 #6</span></div></div><div id="c-l-year" class="chart" style="height:388px"></div><div class="card-note">顏色＝對數比對次數；Tooltip 顯示「占該年有引用文件比例」。2000 年代初期比值驟升反映的是金融子集匹配欄位的資料分布，<b>不可解讀為法規引用行為的實質變化</b>。</div></div>' +
      '</div>' +
      '<div class="grid mt14">' +
        '<div class="card span7"><div class="card-head"><h3>案件類型 → 法規 Sankey<span class="sub">Top 案由 × matched_laws｜legacy 法規比對</span></h3><div class="card-tools"><span class="badge cyan">Sankey</span><span class="badge">可複選流向</span></div></div><div id="c-l-sankey" class="chart" style="height:360px"></div><div class="card-note">只呈現有 matched_laws 的前 5 名案由與 7 部最常比對法規；<b>頻寬採 √次數</b>（避免單一巨量流向壓縮其他流向），Tooltip 為實際次數。續予收容→民法 等流向源自 legacy 自動比對，可能含比對雜訊，待 P3 重建法條抽取後再驗收。</div></div>' +
        '<div class="card span5"><div class="card-head"><h3>法規 × 法規 共同出現 Top 10<span class="sub">同一判決 matched_laws 同時含兩法規</span></h3><div class="card-tools"><span class="badge cyan">比較 #13</span></div></div><div style="padding:6px 15px 10px">' + pairsHtml + '</div><div class="card-note" style="margin-top:auto">配對次數（僅計 20.74% 有法規比對文件）。保險法 × 民法 78,059 為最高；此關聯僅代表文件比對共現，非法律上之引用關係。</div></div>' +
      '</div>' +
      '<div class="grid mt14">' +
        '<div class="card span6"><div class="card-head"><h3>條文引用熱點 Top 15<span class="sub">citations：law_name × article_no</span></h3><div class="card-tools"><span class="badge amber">條號未正規化</span></div></div><div id="c-l-articles" class="chart" style="height:396px"></div><div class="card-note">票據法第 123 條 1,792,051 次、民法第 184 條 358,624 次。條號保留原文，第14條與第十四條並存（洗錢防制法第14條 184,873＋第十四條 66,711 應合併後再比較）。項／款／目尚未拆分。</div></div>' +
        '<div class="card span6"><div class="card-head"><h3>法院 × 法規 熱圖<span class="sub">Top 12 法院 × Top 8 法規｜占該院法規比對次數</span></h3><div class="card-tools"><span class="badge cyan">比較 #5</span></div></div><div id="c-l-court" class="chart" style="height:396px"></div><div class="card-note">每列合計 100%（該法院 matched_laws 全部比對次數）；金門、連江未進入前 12 名故未顯示。法院母體為 legacy 比對文件，非全部判決。</div></div>' +
      '</div>' +
      '<div class="card mt14"><div class="card-head"><h3>修法 × 判決 Timeline<span class="sub">上：法規沿革事件（制定／修正／廢止／其他）｜下：年度判決數</span></h3><div class="card-tools"><span class="badge cyan">Timeline</span><span class="badge amber">僅關聯性觀察</span></div></div><div id="c-l-timeline" class="chart" style="height:360px"></div><div class="card-note">上圖事件解析自 1,351 部法律／憲法之 <code>law_histories</code>（共 6,729 筆，1996–2026 共 4,547 筆），不代表所有法規命令；事件年份為公布／修正年份，非生效日。下圖判決數受收錄完整度影響。兩者並列僅供探索修法與判決量的時間關聯，<b>不可宣稱修法造成判決增加或減少</b>。</div></div>' +
      '<div class="grid mt14">' +
        '<div class="card span5"><div class="card-head"><h3>法規沿革｜' + esc(selLaw) + '<span class="sub">' + state.from + '–' + state.to + ' 事件</span></h3><div class="card-tools"><span class="badge">' + (evIn.length) + ' / ' + evAll.length + ' 筆</span><span class="badge">條文 ' + fmt(selProf.articles || 0) + '</span></div></div>' +
          '<div style="padding:9px 15px 4px" class="chip-row">' + profs.map(p => '<button class="chip ' + (p.law === selLaw ? 'active' : '') + '" data-act="p4-law" data-law="' + esc(p.law) + '">' + esc(p.law) + '</button>').join('') + '</div>' +
          '<div class="ev-list" style="max-height:318px">' + evHtml + '</div>' +
          '<div class="card-note">最近異動 ' + fmtDate8(selProf.modified) + '；沿革解析 ' + (selProf.events_1996_2026 || 0) + ' 筆落在 1996–2026。法規沿革僅供版本脈絡，尚非逐條生效版本表（DimLegalVersion 之生效／失效日期待 P4）。</div></div>' +
        '<div class="card span7"><div class="card-head"><h3>法規版本與沿革概況<span class="sub">Top 10 法規（依引用量與代表性入選）</span></h3><div class="card-tools"><span class="badge cyan">點列切換左側沿革</span></div></div><div class="table-wrap" style="max-height:420px"><table class="tbl compact"><thead><tr><th>法規</th><th>層級</th><th class="num">條文數</th><th class="num">最近異動</th><th class="num">沿革事件</th><th class="num">1996–2026</th></tr></thead><tbody>' + profRows + '</tbody></table></div><div class="card-note">條文數為現行 law_documents 條文數；「最近異動」為 law_modified_date；「沿革事件」解析自 law_histories（38 筆民法事件中 31 筆在 1996–2026）。</div></div>' +
      '</div>' +
      '<div class="card mt14"><div class="card-head"><h3>法規資料集版本<span class="sub">law_dataset_versions（7 筆）</span></h3><div class="card-tools"><span class="badge green">現行 2 筆</span><span class="badge">法規 11,809 部</span></div></div><div class="table-wrap"><table class="tbl compact"><thead><tr><th class="num">版本 ID</th><th>來源類型</th><th class="num">更新日期</th><th class="num">法規數</th><th class="num">條文數</th><th>狀態</th><th>version_code</th></tr></thead><tbody>' + verRows + '</tbody></table></div><div class="card-note">法規資料集（law_documents current：法律 1,342、命令 10,458、憲法 9）與判決母體獨立；版本表僅為資料集快照，非逐條生效版本。</div></div>' +
      '<div class="page-foot"><b>對應原提案</b>：05 Legal Evolution（法條引用排行、法規引用年度變化、修法與判決變化時間軸、法規版本表、Sankey 案件→法條）。<b>Neo4j</b> 法規知識圖譜（判決→引用法條→法規版本）列為 P4，本原型以 PostgreSQL 預聚合＋ECharts Sankey 呈現已知關聯。</div>' +
      '</div>';

    const lr = mount('c-l-rank', hbarOption(topLaws, {
      color: x => gradientH('#1D4ED8', '#22D3EE'), labelWidth: 104, tip: p => '<b>' + esc(p.name) + '</b><br>法規比對 ' + fmt(p.value) + ' 次 · 占 matched 文件 ' + pct(p.value, L.matched_docs) + '（可複選）'
    }));
    if (lr) lr.on('click', p => openExplorer({ type: 'law', value: p.name }));
    mount('c-l-year', lawYearHeatOption());
    mount('c-l-sankey', legalSankeyOption());
    const ac = mount('c-l-articles', hbarOption(articles, {
      color: x => (x.name.indexOf('票據法') === 0 ? '#F59E0B' : x.name.indexOf('民法') === 0 ? '#3B82F6' : x.name.indexOf('洗錢') === 0 ? '#22D3EE' : '#8B5CF6'), labelWidth: 118, fontSize: 10, fmt: v => compact(v),
      tip: p => '<b>' + esc(p.name) + '</b><br>引用 ' + fmt(p.value) + ' 次'
    }));
    if (ac) ac.on('click', p => { const law = p.name.split(' ')[0]; openExplorer({ type: 'law', value: law }); });
    mount('c-l-court', courtLawHeatOption());
    mount('c-l-timeline', lawTimelineOption());
  }
  /* ================================================================ PAGE 05 — JUDGMENT OUTCOMES */
  function render05(view) {
    const total = totalInRange(); const l1t = l1Totals(); const top = topTitles(10);
    const PROGS = [
      { name: '刑事｜通常審判程序', en: 'CRIMINAL · ORDINARY', color: '#F43F5E', desc: '實體審理被告有罪與否；不得與簡易判決、聲請裁定混算。', tags: ['判決結果：有罪／無罪／免訴／不受理', '處分：主刑・從刑・緩刑', '刑度：月／年', '沒收：類型與數量'] },
      { name: '刑事｜簡易判決・聲請裁定', en: 'CRIMINAL · SUMMARY / MOTION', color: '#FB7185', desc: '簡易判決、定應執行刑、觀察勒戒、撤銷緩刑、沒入保證金。', tags: ['結果：准許／駁回／准予易科罰金', '合併刑期', '保證金沒入'] },
      { name: '民事｜訴訟（通常・簡易・小額）', en: 'CIVIL · LITIGATION', color: '#3B82F6', desc: '實體財產與身分爭訟；不含支付命令、本票裁定等非訟事件。', tags: ['結果：勝訴／敗訴／一部勝訴', '金額：訴訟標的・判准金額・利息', '上訴結果：維持／撤銷／廢棄'] },
      { name: '民事｜非訟・督促・執行', en: 'CIVIL · NON-CONTENTIOUS', color: '#F59E0B', desc: '支付命令、本票裁定、拍賣抵押物、公示催告、消債更生／清算。', tags: ['結果：准許／駁回／異議', '金額：請求金額・票面金額', '不套用訴訟勝敗'] },
      { name: '行政｜訴訟・交通裁決・收容', en: 'ADMINISTRATIVE', color: '#8B5CF6', desc: '撤銷訴訟、課予義務訴訟、交通裁決、續予收容等。', tags: ['結果：駁回／撤銷／部分撤銷', '罰鍰：原處分 vs 裁罰', '收容：准否／期間'] },
      { name: '其他｜憲法法庭・懲戒・補償', en: 'OTHERS', color: '#94A3B8', desc: '憲法法庭、懲戒法院、刑事補償／冤獄賠償。', tags: ['結果：不受理／駁回／撤銷', '補償金額', '懲戒處分'] }
    ];
    const progHtml = PROGS.map(p => '<div class="prog-card" style="border-left:3px solid ' + p.color + '"><h4>' + p.name + '<em>' + p.en + '</em></h4><p>' + p.desc + '</p><div class="tags">' + p.tags.map(t => '<span class="tag slate" style="text-transform:none">' + t + '</span>').join('') + '</div></div>').join('');
    const steps = [
      ['STEP 01', '定位', '以 JID 切分 JFULL：主文、事實、理由、據上論結；保留字元起訖位置。'],
      ['STEP 02', '規則抽取', '程序別、主文欄位、刑度／金額以 regex 抽取；命中即附原文 span 與信心值 1.0。'],
      ['STEP 03', 'AI 輔助分類', '僅在規則未命中時使用；輸出信心值與證據位置，不得單獨作為法院認定（D-08 待決）。'],
      ['STEP 04', '人工驗收', '分程序抽樣，結果欄位一致率 ≥98% 才可寫入 Mart；差異案例回饋規則與模型。'],
      ['STEP 05', '寫入 Mart', 'FactJudgmentOutcome／DimResult；JID 為鍵，不覆蓋 Raw/Clean 原始全文。']
    ];
    const fields = [
      ['判決結果', '有罪／無罪／免訴／不受理／駁回／准許／撤銷…', '各程序獨立詞表'],
      ['處分類型', '主刑（死刑／無期／有期徒刑／拘役／罰金）、從刑、保安處分、罰鍰、沒入…', '刑事／行政／社維法'],
      ['刑度', '有期徒刑月數、拘役日數、併科罰金；數罪併罰合併刑期', '刑事'],
      ['罰鍰金額', '名目金額、CPI 調整後實質金額（基期待定）、平均／中位數／P25–P75', '刑事罰金・行政罰鍰・社維法'],
      ['緩刑', '有無、期間（年）、附條件', '刑事'],
      ['上訴結果', '駁回上訴（維持）／撤銷改判／撤銷發回／其他', '二審以上'],
      ['沒收／沒入', '沒收物類型、數量、金額；保證金沒入', '刑事・行政'],
      ['證據位置', 'char_start、char_end、抽取方法、信心值、人工驗收註記', '全程序']
    ];
    const fieldRows = fields.map(f => '<tr><td><b style="color:#DCEBFF;font-weight:600">' + f[0] + '</b></td><td>' + f[1] + '</td><td><span class="tag slate">' + f[2] + '</span></td><td class="num">char span＋信心</td><td><span class="tag amber">待 P3</span></td></tr>').join('');
    const sk = (arr) => '<div class="g-skel">' + arr.map(h => '<i style="height:' + h + '%"></i>').join('') + '</div>';
    const ghosts = [
      ['年度平均罰鍰：名目 vs CPI 實質', '需 DimResult 金額欄位＋CPI 基期（主計總處）；跨 30 年須同時顯示名目與實質。', [40, 55, 48, 62, 57, 70, 66, 80]],
      ['罰鍰中位數與 P25–P75', '平均數易受極端值影響；須同時提供中位數、四分位距與樣本數 n。', [35, 45, 42, 55, 50, 60, 58, 68, 64, 74]],
      ['法院 × 案件 處分差異', 'Small Multiples 各法院／案由；小樣本（n < 門檻）以「—」呈現（D-10 待決）。', [30, 48, 38, 62, 45, 70, 52, 78]],
      ['修法前後處分差異', 'Timeline × 處分；僅關聯觀察，需排除法案適用過渡期與行為日差異。', [58, 50, 46, 40, 36, 35, 38, 42]]
    ];
    const ghostHtml = ghosts.map(g => '<div class="ghost-panel"><b>' + g[0] + '<span class="g-tag">待 P3 資料</span></b>' + sk(g[2]) + '<span>' + g[1] + '</span></div>').join('');
    const explains = [
      ['程序別不可混算', '社會秩序維護法簡易裁定、支付命令、本票裁定沒有「有罪／無罪」；程序分類詞表不同，不得合併計算單一「勝率」或「有罪率」。'],
      ['小樣本不公開', '各程序／法院／案由交叉後樣本可能 <30；低樣本以「—」呈現，避免極端比例被誤讀（門檻 D-10 待法務確認）。'],
      ['金額必須處理通膨', '名目金額與 CPI 實質金額並列；CPI 基期、資料來源與調整公式待 D-06 確認；罰金與罰鍰不可加總。'],
      ['可追溯、非法院認定', '每個抽取值附原文位置、抽取方法與信心值；AI 分類僅供輔助，爭議值須人工複核，不得寫成「法院認定事實」。']
    ];
    const gk = [
      ['判決結果抽取覆蓋率', '全量 JFULL 中成功抽出程序別結果的比例'],
      ['平均罰鍰（名目／CPI 實質）', '依程序別分開；CPI 基期待 D-06 確認'],
      ['緩刑比例', '僅刑事程序；附條件與期間另列'],
      ['上訴維持率', '僅二審以上；維持／撤銷／改判分列']
    ];
    const gkHtml = '<div class="ghost-grid" style="grid-template-columns:repeat(2,minmax(0,1fr));padding:0 14px 8px;gap:8px">' + gk.map(g => '<div class="ghost-panel" style="min-height:84px;gap:4px"><b>' + g[0] + '<span class="g-tag">待 P3</span></b><span style="font-family:' + NUMF + ';font-size:22px;color:#5B7392;letter-spacing:.04em">—</span><span>' + g[1] + '</span></div>').join('') + '</div>';
    const expHtml = explains.map(e => '<div class="explain"><b>' + e[0] + '</b><span>' + e[1] + '</span></div>').join('');

    view.innerHTML = '<div class="page">' +
      pageHead('05', '裁判結果', 'Judgment Outcomes', '法院最後如何處理案件：判決結果、處分類型、刑度、罰鍰金額、緩刑、上訴結果、沒收／沒入——依程序別分開。', [
        '<span class="badge amber">P3 待建置／待驗收</span>', '<span class="badge rose">本頁不顯示未驗收結果比例</span>'
      ]) +
      warnCard('<b>第一版狀態</b>：JFULL 裁判結果抽取（P3）尚未建置與驗收，因此本頁<b>不顯示任何有罪率、罰鍰平均、刑度或緩刑比例</b>。以下呈現：① 真實可得的程序母體（L1 與案由）；② 依程序別分離的結果分類體系與抽取規格；③ 資料到位後的視覺設計稿（標示待 P3）。') +
      '<div class="kpi-row k6">' +
        kpiCard({ label: '程序母體｜全部', value: compact(total), unit: '筆', accent: '#3B82F6', sub: state.from + '–' + state.to + '・051 current' }) +
        kpiCard({ label: '刑事', value: compact(l1t['刑事'] || 0), unit: '筆', accent: '#F43F5E', sub: '占 ' + pct(l1t['刑事'] || 0, total) + '・L1 規則推估' }) +
        kpiCard({ label: '民事', value: compact(l1t['民事'] || 0), unit: '筆', accent: '#3B82F6', sub: '占 ' + pct(l1t['民事'] || 0, total) + '・訴訟與非訟混合' }) +
        kpiCard({ label: '非訟', value: compact(l1t['非訟'] || 0), unit: '筆', accent: '#F59E0B', sub: '占 ' + pct(l1t['非訟'] || 0, total) + '・支付命令／本票裁定為主' }) +
        kpiCard({ label: '行政', value: compact(l1t['行政'] || 0), unit: '筆', accent: '#8B5CF6', sub: '占 ' + pct(l1t['行政'] || 0, total) + '・含交通裁決／收容' }) +
        kpiCard({ label: '其他', value: compact(l1t['其他'] || 0), unit: '筆', accent: '#94A3B8', sub: '占 ' + pct(l1t['其他'] || 0, total) + '・社維法／憲法／懲戒' }) +
      '</div>' +
      '<div class="grid">' +
        '<div class="card span7"><div class="card-head"><h3>程序別分離｜結果分類體系<span class="sub">設計稿・不同程序不共用結果分類</span></h3><div class="card-tools"><span class="badge amber">規格</span></div></div><div class="prog-grid">' + progHtml + '</div></div>' +
        '<div class="card span5"><div class="card-head"><h3>真實可得的程序訊號<span class="sub">案由 Top 10（' + state.from + '–' + state.to + '）</span></h3><div class="card-tools"><span class="badge green">已實測</span></div></div><div id="c-o5-titles" class="chart" style="height:352px"></div><div class="card-note">僅為<b>案由層級</b>的程序線索（例：支付命令屬非訟督促程序、定應執行刑屬刑事聲請裁定），<b>不是裁判結果</b>。點選案由 → 判決探索。</div></div>' +
      '</div>' +
      '<div class="card mt14"><div class="card-head"><h3>P3 抽取管線與欄位規格<span class="sub">FactJudgmentOutcome／DimResult 之建置規格</span></h3><div class="card-tools"><span class="badge amber">待 P3</span><span class="badge">D-06・D-08・D-10 待決</span></div></div>' +
        '<div class="flow-steps">' + steps.map(s => '<div class="flow-step"><span class="fn">' + s[0] + '</span><b>' + s[1] + '</b><span>' + s[2] + '</span></div>').join('') + '</div>' +
        '<div class="table-wrap" style="padding:0 14px 10px"><table class="tbl compact"><thead><tr><th>抽取欄位</th><th>抽取內容</th><th>適用程序</th><th>追溯資訊</th><th>狀態</th></tr></thead><tbody>' + fieldRows + '</tbody></table></div>' +
        '<div class="card-note">對應原提案 06 Judgment Outcome：判決結果、處分類型、刑度、罰鍰金額、緩刑、上訴結果、沒收／沒入；以及 FactJudgmentOutcome（依處分項目／結果事件獨立粒度）與 DimResult（程序別結果分類）。</div></div>' +
      '<div class="grid mt14">' +
        '<div class="card span7"><div class="card-head"><h3>視覺設計稿｜罰鍰與刑度的年度變化<span class="sub">待 P3 資料到位後填入真實數值</span></h3><div class="card-tools"><span class="badge amber">示意骨架・非真實數據</span></div></div><div class="ghost-grid">' + ghostHtml + '</div></div>' +
        '<div class="card span5"><div class="card-head"><h3>驗收門檻與風險控管<span class="sub">P3 進入報表前的必要條件</span></h3></div><div class="explain-grid" style="grid-template-columns:repeat(2,minmax(0,1fr))">' + expHtml + '</div>' + gkHtml + '<div class="card-note">四項 ghost KPI（判決結果抽取覆蓋率、平均罰鍰、緩刑比例、上訴維持率）目前<strong>尚無數字</strong>，僅保留版面規格。待 D-06 決定優先程序與 DimResult 分類後啟動 P3；D-08（AI 用量）、D-10（小樣本門檻）未確認前不得填入推估值。</div></div>' +
      '</div>' +
      '<div class="page-foot"><b>對應原提案</b>：06 Judgment Outcome（判決結果、處分、刑度、罰鍰、緩刑、上訴、沒收；程序別分離；金額 CPI 調整；罰鍰與刑度年度變化）。<b>比較 #8–#10</b>（案件×結果、法院×結果、案件×金額）全部依賴 P3，現標示待驗收；不以估計值替代。</div>' +
      '</div>';

    const tc = mount('c-o5-titles', hbarOption(top.map(x => ({ name: x.t, value: x.n, l1: x.l1 })), {
      color: x => L1COLOR[x.l1] || '#64748B', labelWidth: 102,
      tip: p => { const it = top.filter(x => x.t === p.name)[0] || {}; return '<b>' + esc(p.name) + '</b><br>' + fmt(p.value) + ' 筆 · ' + pct(p.value, total) + ' · L1（推估）' + (it.l1 || '—'); }
    }));
    if (tc) tc.on('click', p => openExplorer({ type: 'title', value: p.name }));
  }
  /* ================================================================ PAGE 06 — TEXT INTELLIGENCE */
  const KW_ORDER = (function () {
    const idx = KWS.map((k, i) => ({ i: i, term: k.term, group: k.group, rate: KW_RATE[i] }));
    const out = [];
    KW_GROUP_ORDER.forEach(g => { idx.filter(x => x.group === g).sort((a, b) => b.rate - a.rate).forEach(x => out.push(x)); });
    idx.forEach(x => { if (KW_GROUP_ORDER.indexOf(x.group) < 0) out.push(x); });
    return out;
  })();
  function kwHeatOption(ks) {
    const years = ks.years; const data = []; let maxRate = 0.1;
    KW_ORDER.forEach((kw, ri) => {
      ks.rows.forEach((row, xi) => {
        const c = row.counts[kw.i] || 0; const n = row.n || 0; const rate = n ? c / n * 100 : 0;
        if (rate > maxRate) maxRate = rate;
        data.push([xi, ri, +Math.sqrt(rate).toFixed(3), +rate.toFixed(2), c, n]);
      });
    });
    return {
      textStyle: { fontFamily: FONT }, animationDuration: 380,
      grid: { left: 78, right: 14, top: 8, bottom: 54 },
      tooltip: tBase({
        trigger: 'item', formatter: p => {
          const kw = KW_ORDER[p.value[1]], y = years[p.value[0]];
          return '<b>' + esc(kw.term) + '</b> <span style="color:#7F96B3">· ' + kw.group + '</span><br>' + trow(KW_GROUP_COLOR[kw.group] || '#22D3EE', '存在率', p.value[3].toFixed(2) + '%') + trow('#94A3B8', '含關鍵字 / 抽樣', fmt(p.value[4]) + ' / ' + fmt(p.value[5]));
        }
      }),
      xAxis: aBase({ type: 'category', data: years, axisLabel: { color: C.muted, fontSize: 9.5, hideOverlap: true, interval: years.length > 24 ? 2 : 'auto' }, splitArea: { show: false } }),
      yAxis: aBase({ type: 'category', data: KW_ORDER.map(k => k.term), inverse: true, axisLabel: { color: '#C3D8EF', fontSize: 10 }, splitLine: { show: false } }),
      visualMap: { min: 0, max: +Math.sqrt(maxRate).toFixed(2), dimension: 2, orient: 'horizontal', left: 'center', bottom: 8, itemWidth: 10, itemHeight: 120, text: ['高', '低'], textStyle: { color: '#6F8CAC', fontSize: 9.5 }, inRange: { color: ['#08182C', '#0F2A52', '#1D4ED8', '#0EA5E9', '#22D3EE', '#FDE68A'] }, formatter: v => (v * v).toFixed(0) + '%' },
      series: [{ type: 'heatmap', data: data, itemStyle: { borderColor: 'rgba(7,16,30,.9)', borderWidth: 1, borderRadius: 2 }, emphasis: { itemStyle: { borderColor: '#DDF8FF', borderWidth: 1.2 } } }]
    };
  }
  function kwTrendOption(ks) {
    const top = KWS.map((k, i) => ({ i: i, term: k.term, group: k.group, rate: ks.rate[i] })).sort((a, b) => b.rate - a.rate).slice(0, 8);
    const rows2000 = ks.rows.filter(r => +r.y >= 2000); const useRows = rows2000.length ? rows2000 : ks.rows; const yrs = useRows.map(r => r.y);
    const series = top.map((kw, si) => ({
      name: kw.term, type: 'line', smooth: true, symbol: 'circle', symbolSize: 4, showSymbol: false,
      lineStyle: { width: 1.9, color: COLOR_PALETTE[si] }, itemStyle: { color: COLOR_PALETTE[si] },
      emphasis: { focus: 'series' },
      data: useRows.map(row => +(((row.counts[kw.i] || 0) / (row.n || 1)) * 100).toFixed(2))
    }));
    return {
      textStyle: { fontFamily: FONT }, animationDuration: 420,
      grid: { left: 46, right: 16, top: 46, bottom: 26 },
      legend: { type: 'scroll', top: 4, left: 4, right: 8, itemWidth: 12, itemHeight: 8, icon: 'roundRect', textStyle: { color: '#9FB8D3', fontSize: 10 }, data: top.map(k => k.term), pageIconColor: '#22D3EE', pageIconInactiveColor: '#33465E', pageTextStyle: { color: '#7F96B3', fontSize: 9 } },
      tooltip: tBase({
        trigger: 'axis', formatter: function (ps) {
          const y = ps[0].axisValue; const row = useRows.filter(r => r.y === y)[0]; if (!row) return '';
          let h = '<div style="min-width:190px"><b style="color:#fff">' + y + ' 年</b> <span style="color:#7F96B3">抽樣 ' + fmt(row.n) + ' 筆</span>';
          ps.slice().sort((a, b) => b.value - a.value).forEach(p => { const kw = top[p.seriesIndex]; h += trow(p.color, kw.term, p.value.toFixed(1) + '%（' + fmt(row.counts[kw.i] || 0) + '）'); });
          return h + '</div>';
        }
      }),
      xAxis: aBase({ type: 'category', data: yrs, boundaryGap: false, axisLabel: { color: C.muted, fontSize: 9.5, hideOverlap: true } }),
      yAxis: aBase({ type: 'value', axisLabel: { color: C.muted, fontSize: 9.5, formatter: v => v + '%' } }),
      series: series
    };
  }
  function kwGroupOption(ks) {
    const totalHits = sum(ks.tot) || 1;
    const groups = KW_GROUP_ORDER.map(g => ({ name: g, value: sum(KWS.map((k, i) => k.group === g ? ks.tot[i] : 0)), color: KW_GROUP_COLOR[g] })).sort((a, b) => b.value - a.value);
    return hbarOption(groups, {
      color: x => x.color, labelWidth: 74, fontSize: 10, fmt: v => pct(v, totalHits, 1),
      tip: p => '<b>' + p.name + '</b><br>命中 ' + fmt(p.value) + ' 次 · 占 ' + pct(p.value, totalHits)
    });
  }
  function render06(view) {
    const ks = kwStats(); const o = D.meta.overall;
    const topKw = KWS.map((k, i) => ({ term: k.term, group: k.group, rate: ks.rate[i], tot: ks.tot[i] })).sort((a, b) => b.rate - a.rate)[0] || { term: '—', rate: 0, tot: 0 };
    const maxRate = Math.max.apply(null, ks.rate.concat([0.1]));
    const cloud = KW_ORDER.map(kw => { const r = ks.rate[kw.i] || 0; const fs = clamp(12 + Math.sqrt(r / maxRate) * 33, 12, 45); return '<span class="k" style="font-size:' + fs.toFixed(1) + 'px;color:' + (KW_GROUP_COLOR[kw.group] || '#22D3EE') + '" title="' + kw.group + '｜存在率 ' + r.toFixed(2) + '%（' + fmt(ks.tot[kw.i]) + ' 次 / 抽樣 ' + fmt(ks.n) + ' 筆）">' + kw.term + '</span>'; }).join('');
    const legend = KW_GROUP_ORDER.map(g => '<span><i style="background:' + KW_GROUP_COLOR[g] + '"></i>' + g + '</span>').join('');
    const sampleNote = ks.rows.map(r => r.y + ':' + r.n).slice(0, 4).join('、');

    view.innerHTML = '<div class="page">' +
      pageHead('06', '判決全文與語意', 'Text Intelligence', '從 JFULL 觀察 30 年社會議題、犯罪手段、證據與法律爭點的演變：年度 × 關鍵字熱度矩陣、存在率趨勢、類別結構。', [
        '<span class="badge cyan">TABLESAMPLE 0.5%</span>', '<span class="badge amber">抽樣估計・待 P3 全量驗收</span>'
      ]) +
      warnCard('<b>抽樣口徑</b>：PostgreSQL <code>TABLESAMPLE SYSTEM (0.5%)</code> 抽樣全文共 <b>' + fmt(D.keyword_sample_total) + '</b> 筆（逐年在 JS 依所選年度加總，全期 ' + fmt(D.keyword_sample_total) + ' 筆）；存在率＝含關鍵字文件數 ÷ 該年抽樣數。關鍵字為<b>字典規則比對（strpos）</b>，未區分否定語境（「無自白」也會計入）、未加權、非語意模型。<b>此頁為抽樣估計，待 P3 全量抽取驗收</b>；1996–1999 每年樣本僅數十筆，率值波動大。') +
      '<div class="kpi-row k5">' +
        kpiCard({ label: '抽樣全文', value: fmt(ks.n), unit: '筆', accent: '#3B82F6', sub: '期間 ' + state.from + '–' + state.to + '・約全量 0.5%' }) +
        kpiCard({ label: '關鍵字詞表', value: '24', unit: '詞', accent: '#22D3EE', sub: '6 類：行為4・手段4・物品4・爭點4・證據5・程序3' }) +
        kpiCard({ label: '最高存在率', tag: topKw.group, value: topKw.rate.toFixed(2) + '%', accent: '#F59E0B', sub: '「' + topKw.term + '」' + fmt(topKw.tot) + ' 次 / 抽樣 ' + fmt(ks.n) + ' 筆' }) +
        kpiCard({ label: '抽樣覆蓋年度', value: String(ks.years.length), unit: '年度', accent: '#8B5CF6', sub: '每年抽樣 ' + compact(Math.min.apply(null, ks.rows.map(r => r.n))) + '–' + compact(Math.max.apply(null, ks.rows.map(r => r.n))) + ' 筆' }) +
        kpiCard({ label: '全文平均長度', value: (o.sum_len / o.docs).toLocaleString('en-US', { maximumFractionDigits: 1 }), unit: '字', accent: '#10B981', sub: '全量 22.7M 筆・中位數 1,055 字・總計 533.5 億字' }) +
      '</div>' +
      '<div class="grid">' +
        '<div class="card span7"><div class="card-head"><h3>年度 × 關鍵字 熱度矩陣<span class="sub">存在率（%）＝含關鍵字文件 ÷ 該年抽樣數</span></h3><div class="card-tools"><span class="badge cyan">年度 × 關鍵字</span><span class="badge amber">抽樣</span></div></div><div id="c-x-heat" class="chart" style="height:580px"></div><div class="card-note">縱軸依 6 類分組（行為類型→犯罪手段→物品名稱→法律爭點→證據種類→程序／處遇），組內依全期存在率排序；可觀察如「網路」「金融帳戶」等詞何時開始大量出現。1996–1999 抽樣僅 38–98 筆／年，僅供參考。</div></div>' +
        '<div class="card span5"><div class="card-head"><h3>關鍵字雲 × 類別結構<span class="sub">存在率加權・抽樣 ' + fmt(ks.n) + ' 筆</span></h3><div class="card-tools"><span class="badge">字級＝存在率</span></div></div>' +
          '<div style="height:238px;flex:none;overflow:hidden"><div class="cloud" style="height:100%">' + cloud + '</div></div>' +
          '<div class="cloud-legend">' + legend + '</div>' +
          '<div class="pf-sec" style="padding:0 15px"><h5>類別命中結構 <em>同一文件可命中多詞</em></h5></div>' +
          '<div id="c-x-group" class="chart" style="height:172px;flex:none"></div>' +
          '<div class="card-note">類別占比＝該類所有詞命中次數 ÷ 全部命中次數；總命中 ' + fmt(sum(ks.tot)) + ' 次。Hit 數不代表案件數。</div></div>' +
      '</div>' +
      '<div class="grid mt14">' +
        '<div class="card span7"><div class="card-head"><h3>Top 8 關鍵字存在率趨勢<span class="sub">依全期存在率排序｜2000 年起繪</span></h3><div class="card-tools"><span class="badge cyan">抽樣趨勢</span></div></div><div id="c-x-trend" class="chart h330"></div><div class="card-note">2000 年起繪（1996–1999 每年僅 38–98 筆樣本，率值變異過大）。Tooltip 顯示存在率與抽樣命中數／抽樣數。趨勢變化同時受抽樣誤差與判決組成影響，不能直接當作社會現象的因果證據。</div></div>' +
        '<div class="card span5"><div class="card-head"><h3>統計 × 圖譜 × 語意分工<span class="sub">原提案 P4 架構</span></h3><div class="card-tools"><span class="badge amber">P4 待建置</span></div></div>' +
          '<div class="prog-grid" style="grid-template-columns:1fr;gap:8px;padding-top:8px">' +
            '<div class="prog-card" style="border-left:3px solid #3B82F6"><h4>Power BI × PostgreSQL analytics<span class="badge-soft" style="color:#8EE6C3;border-color:rgba(16,185,129,.3)">本原型已呈現實作</span></h4><p>關鍵字存在率、年度熱度、類別結構等統計量測；正式版由 analytics schema 供 Power BI，本原型以預聚合＋ECharts 重現。</p></div>' +
            '<div class="prog-card" style="border-left:3px solid #8B5CF6"><h4>Neo4j 法規知識圖譜<span class="badge-soft" style="color:#F6CC85;border-color:rgba(245,158,11,.3)">待 P4</span></h4><p>判決→引用法條→法規版本、判決→案件類型→法律爭點、判決→其他判決引用；以 <b>JID</b> 與<b>法條 ID</b> 串接；Power BI 統計、Neo4j 關聯探索。</p></div>' +
            '<div class="prog-card" style="border-left:3px solid #22D3EE"><h4>Qdrant 語意檢索<span class="badge-soft" style="color:#F6CC85;border-color:rgba(245,158,11,.3)">待 P4</span></h4><p>段落與判決語意相似檢索；<b>不直接作為 Power BI 的統計來源</b>。本頁目前為字典存在率，不是 Qdrant 語意模型輸出。</p></div>' +
          '</div>' +
          '<div class="card-note">等 P3 完成 24 詞全量與語意標註、P4 接入 Neo4j 後，始可將「年度 × 關鍵字」「證據 × 案件」「案件關聯」由抽樣升級為全量關聯分析。</div></div>' +
      '</div>' +
      '<div class="page-foot"><b>對應原提案</b>：07 判決全文與語意分析 Text Analytics（行為類型、犯罪手段、物品名稱、法律爭點、證據種類、當事人角色去識別；年度 × 關鍵字熱力矩陣；Neo4j 法規關聯）。當事人角色（去識別化分類）尚未抽取，列 P3；本頁僅呈現關鍵字存在率抽樣。</div>' +
      '</div>';

    mount('c-x-heat', kwHeatOption(ks));
    mount('c-x-group', kwGroupOption(ks));
    mount('c-x-trend', kwTrendOption(ks));
  }
  /* ================================================================ PAGE 07 — DATA OBSERVATORY */
  function dqCheck(status, title, desc, value) {
    return '<div class="dq-check ' + status + '"><div class="ic">' + (status === 'ok' ? '✓' : status === 'bad' ? '✕' : '!') + '</div><div><b>' + title + '</b><span>' + desc + '</span></div><div class="v">' + value + '</div></div>';
  }
  function completenessOption() {
    const fields = ['JID', 'JYEAR', 'JCASE', 'JNO', 'JDATE', 'JTITLE', 'JFULL', 'JPDF'];
    const revFields = fields.slice().reverse(); const data = [];
    revFields.forEach((f, yi) => {
      D.years.forEach((r, xi) => {
        let pv = 100;
        if (f === 'JTITLE') pv = (r.n - r.title_blank) / r.n * 100;
        else if (f === 'JFULL') pv = (r.n - r.ft_empty) / r.n * 100;
        else if (f === 'JPDF') pv = r.pdf / r.n * 100;
        data.push([xi, yi, +pv.toFixed(2)]);
      });
    });
    return {
      textStyle: { fontFamily: FONT }, animationDuration: 380,
      grid: { left: 60, right: 14, top: 6, bottom: 52 },
      tooltip: tBase({
        trigger: 'item', formatter: p => {
          const f = revFields[p.value[1]], r = D.years[p.value[0]], pv = p.value[2];
          let cnt = r.n; if (f === 'JTITLE') cnt = r.n - r.title_blank; else if (f === 'JFULL') cnt = r.n - r.ft_empty; else if (f === 'JPDF') cnt = r.pdf;
          let extra = '';
          if (f === 'JYEAR') extra = '<div style="margin-top:4px;color:#F6CC85;font-size:10px;line-height:1.5">非空 100%，但 jyear 與 jdate 民國年不一致 ' + fmt(r.jy_mismatch) + ' 筆（' + pct(r.jy_mismatch, r.n) + '）</div>';
          return '<b>' + f + ' × ' + r.y + '</b><br>' + trow('#22D3EE', '完整率', pv.toFixed(2) + '%') + trow('#94A3B8', '有值筆數', fmt(cnt) + ' / ' + fmt(r.n)) + extra;
        }
      }),
      xAxis: aBase({ type: 'category', data: D.years.map(r => r.y), splitArea: { show: false }, axisLabel: { color: C.muted, fontSize: 9.5, hideOverlap: true } }),
      yAxis: aBase({ type: 'category', data: revFields, axisLabel: { color: '#C9DDF5', fontSize: 10.5, fontFamily: NUMF }, splitLine: { show: false } }),
      visualMap: { min: 0, max: 100, dimension: 2, orient: 'horizontal', left: 'center', bottom: 8, itemWidth: 10, itemHeight: 120, text: ['100%', '0%'], textStyle: { color: '#6F8CAC', fontSize: 9.5 }, inRange: { color: ['#5B1A26', '#B45309', '#1D4ED8', '#0EA5E9', '#22D3EE'] }, formatter: v => (+v).toFixed(0) + '%' },
      series: [{
        type: 'heatmap', data: data, itemStyle: { borderColor: 'rgba(7,16,30,.9)', borderWidth: 1.2, borderRadius: 2 },
        label: { show: true, color: 'rgba(240,248,255,.92)', fontSize: 8.5, fontFamily: NUMF, formatter: p => { const v = p.value[2]; if (v >= 99.95) return ''; return v >= 99 ? v.toFixed(2) + '%' : v >= 10 ? v.toFixed(0) + '%' : v.toFixed(1) + '%'; } },
        emphasis: { itemStyle: { borderColor: '#DDF8FF', borderWidth: 1.2 } }
      }]
    };
  }
  function annualBarsOption() {
    return {
      textStyle: { fontFamily: FONT }, animationDuration: 420,
      grid: { left: 58, right: 20, top: 18, bottom: 30 },
      tooltip: tBase({
        trigger: 'axis', axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(59,130,246,.08)' } }, formatter: ps => {
          const y = ps[0].axisValue; const r = YEAR_BY.get(y); const yy = YOY.get(y);
          let h = '<div style="min-width:170px"><b>' + y + ' 年' + (y === '2026' ? '（1–9 月）' : '') + '</b>';
          h += trow('#22D3EE', '判決數', fmt(r.n));
          if (yy) h += trow('#94A3B8', '年增率（' + yy.period + '）', signPct(yy.pct), yy.pct >= 0 ? '#5EE0B0' : '#FF8A9D');
          h += trow('#F59E0B', 'JPDF 有值率', pct(r.pdf, r.n));
          return h + '</div>';
        }
      }),
      xAxis: aBase({ type: 'category', data: D.years.map(r => r.y), axisLabel: { color: C.muted, fontSize: 9.5, hideOverlap: true } }),
      yAxis: aBase({ type: 'value', axisLabel: { color: C.muted, fontSize: 10, formatter: v => compact(v) } }),
      series: [{
        type: 'bar', barMaxWidth: 18,
        data: D.years.map(r => {
          const yy = +r.y; const cols = yy <= 1999 ? ['#F59E0B', 'rgba(245,158,11,.25)'] : yy === 2026 ? ['#22D3EE', 'rgba(34,211,238,.25)'] : ['#3B82F6', 'rgba(59,130,246,.2)'];
          return { value: r.n, itemStyle: { color: new E.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: cols[0] }, { offset: 1, color: cols[1] }]), borderRadius: [3, 3, 0, 0] } };
        })
      }]
    };
  }
  function firstYearOption() {
    const first = new Map();
    for (const [y, c] of D.year_court) { if (c === '未對應') continue; if (!first.has(c) || +y < +first.get(c)) first.set(c, y); }
    const byYear = new Map(); const namesByYear = new Map();
    for (const [c, y] of first) {
      byYear.set(y, (byYear.get(y) || 0) + 1);
      if (!namesByYear.has(y)) namesByYear.set(y, []);
      namesByYear.get(y).push(shortCourt(c));
    }
    const ys = Array.from(byYear.keys()).sort();
    return {
      textStyle: { fontFamily: FONT }, animationDuration: 380,
      grid: { left: 40, right: 16, top: 26, bottom: 8, containLabel: true },
      tooltip: tBase({
        trigger: 'axis', axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(59,130,246,.08)' } }, formatter: ps => {
          const y = ps[0].axisValue; const names = namesByYear.get(y) || [];
          return '<div style="max-width:300px;white-space:normal"><b>' + y + ' 年首次出現：' + names.length + ' 所</b><br><span style="color:#9FB8D3;font-size:10.5px;line-height:1.6">' + names.map(esc).join('、') + '</span></div>';
        }
      }),
      xAxis: aBase({ type: 'category', data: ys, axisLabel: { color: C.muted, fontSize: 9, interval: 0, hideOverlap: false, rotate: 0 } }),
      yAxis: aBase({ type: 'value', minInterval: 1, axisLabel: { color: C.muted, fontSize: 10 } }),
      series: [{
        type: 'bar', barMaxWidth: 16,
        label: { show: true, position: 'top', distance: 2, color: '#9FB8D3', fontSize: 9.5, fontFamily: NUMF, formatter: p => p.value > 0 ? p.value : '' },
        data: ys.map(y => ({ value: byYear.get(y), itemStyle: { color: y === '1996' ? '#3B82F6' : '#F59E0B', borderRadius: [3, 3, 0, 0] } }))
      }]
    };
  }
  function render07(view) {
    const o = D.meta.overall; const sn = D.meta.snapshots; const lc = sn.latest_current || {};
    const srcs = D.meta.sources.slice(); if (!srcs.some(s => s.source === '054')) srcs.push({ source: '054', n: 0, min: '', max: '' });
    const srcRows = srcs.map(s => {
      const merged = s.source === '051'; const range = s.min ? fmtDate8(s.min) + ' – ' + fmtDate8(s.max) : '—';
      return '<tr><td><span class="tag ' + (merged ? 'green' : 'slate') + '">' + s.source + '</span></td><td class="num">' + fmt(s.n) + '</td><td class="num" style="font-size:10px;color:#9FB8D3">' + range + '</td><td>' + (merged ? '<span class="tag green">併入主母體</span>' : '<span class="tag slate">不併入</span>') + '</td></tr>';
    }).join('');
    const first = new Map();
    for (const [y, c] of D.year_court) { if (c === '未對應') continue; if (!first.has(c) || +y < +first.get(c)) first.set(c, y); }
    const late = Array.from(first.entries()).filter(x => x[1] !== '1996').sort((a, b) => (+a[1]) - (+b[1]) || a[0].localeCompare(b[0]));
    const lateByYear = new Map(); late.forEach(([c, y]) => { if (!lateByYear.has(y)) lateByYear.set(y, []); lateByYear.get(y).push(shortCourt(c)); });
    const lateText = Array.from(lateByYear.entries()).map(([y, arr]) => '<b style="color:#D7E6F7;font-weight:600">' + y + '</b> ' + arr.map(esc).join('、')).join('；');
    const verRows = D.laws.versions.map(v => '<tr><td class="num">' + v.id + '</td><td>' + (v.source_type === 'law' ? '法律' : '命令') + '</td><td class="num">' + relDate(v.update_date) + '</td><td class="num">' + fmt(v.law_count) + '</td><td class="num">' + fmt(v.article_count) + '</td><td>' + (v.is_current ? '<span class="tag green">現行</span>' : '<span class="tag slate">歷史</span>') + '</td><td class="mono" style="color:#9FB8D3">' + esc(v.version_code) + '</td></tr>').join('');

    view.innerHTML = '<div class="page">' +
      pageHead('07', '資料品質與欄位', 'Data Observatory', '司法公開資料本身如何演變：JSON 欄位逐年完整率、資料品質指標、快照與來源對帳、收錄涵蓋範圍、法規資料集版本。', [
        '<span class="badge cyan">全期固定口徑</span>', '<span class="badge amber">DQ 實測 vs 待實測 分開標示</span>'
      ]) +
      warnCard('<b>收錄範圍警訊</b>：年度判決數的跳升／驟降可能來自收錄不完整或格式改變，<b>不可直接解讀為司法案件趨勢</b>。1996–1999 每年僅 1.2–2.0 萬筆；2000 年 23.6 萬；2006 年 68.5 萬；2007 年突破 106 萬；2026 年僅 1–9 月（93.4 萬）。本頁固定採全期 31 年度口徑，不隨上方年度範圍變動。') +
      '<div class="kpi-row k5">' +
        kpiCard({ label: '主母體', tag: '051 current', value: '22,734,700', unit: '筆', accent: '#3B82F6', sub: '1996-01-01 – 2026-09-30・jdate 無格式異常' }) +
        kpiCard({ label: '年度 / 月份', value: '31 / 369', unit: '年 / 月', accent: '#22D3EE', sub: '2026 僅 1–9 月・快照月 2026-09' }) +
        kpiCard({ label: 'JID 唯一鍵', value: '22,734,700', unit: 'distinct', accent: '#8B5CF6', sub: 'DISTINCT = 筆數・空白 0 筆' }) +
        kpiCard({ label: 'JTITLE 完整率', value: '99.77%', accent: '#F59E0B', sub: '缺漏 ' + fmt(o.title_blank) + ' 筆（0.23%）' }) +
        kpiCard({ label: '法條抽取成功率', value: '20.74%', accent: '#10B981', sub: fmt(o.cit_docs) + ' 筆・legacy 金融子集為主' }) +
      '</div>' +
      '<div class="grid">' +
        '<div class="card span8"><div class="card-head"><h3>JSON 欄位年度完整率<span class="sub">JID / JYEAR / JCASE / JNO / JDATE / JTITLE / JFULL / JPDF｜1996–2026</span></h3><div class="card-tools"><span class="badge cyan">年度 × JSON 欄位 #15</span><span class="badge">非空率</span></div></div><div id="c-d-comp" class="chart" style="height:336px"></div><div class="card-note"><b>JID、JYEAR、JCASE、JNO、JDATE</b> 非空率 100%；<b>JTITLE</b> 99.77%（缺 51,693 筆，集中在 2002 年 16,146 筆）；<b>JFULL</b> full_text_length &gt; 0 100%（&lt;50 字 2,205 筆、&gt;10 萬字 12,616 筆；全文完全空白 6 筆待複核）；<b>JPDF</b> 有值率 26.59%，2021 年起快速上升（2021 年 47.2%、2022 年 96.5%、2023 年後 &gt;99%）。JYEAR 非空但 12.35% 與 JDATE 民國年不一致，見右側 DQ。</div></div>' +
        '<div class="card span4"><div class="card-head"><h3>資料品質指標<span class="sub">原提案 8 項 DQ</span></h3></div><div class="dq-grid" style="grid-template-columns:1fr;padding-top:2px">' +
          dqCheck('warn', '欄位缺漏率', 'JTITLE 51,693 筆（0.23%）；JID / JYEAR / JCASE / JNO / JDATE 0%；JFULL 非空 100%。', '0.23%') +
          dqCheck('warn', '重複判決率', 'content_hash 非空 100%；distinct 22,568,959 與筆數差 165,741（0.73%）→ 待對帳，不可宣稱重複判決數。', '待對帳') +
          dqCheck('warn', 'JSON 格式異常率', '原始 JSON 已解析入庫；未另行比對原始檔格式，尚無實測值（P0 補測）。', '未實測') +
          dqCheck('warn', 'PDF 下載成功率', 'JPDF 欄位有值 6,045,155（26.59%）；實際下載成功未測試。', '26.59% 有值') +
          dqCheck('ok', '全文解析成功率', 'full_text_length > 0 100%；過短（&lt;50 字）2,205、過長（&gt;10 萬字）12,616 待複核；另前次盤點 full_text 空白 6 筆待核對。', '100%') +
          dqCheck('warn', '裁判日期異常率', 'jdate 非 8 碼或超界 0 筆；jyear × jdate 民國年不一致 2,807,351（12.35%）。', '12.35% 不一致') +
          dqCheck('ok', '法院名稱無法識別率', 'court_normalized 空白 971 筆（0.004%）；44 所法院有對應，未對應另計。', '0.004%') +
          dqCheck('warn', '法條抽取成功率', 'citations 非空 4,715,019 筆（20.74%）；citations 物件 8,585,192；僅 legacy 金融子集。', '20.74%') +
        '</div></div>' +
      '</div>' +
      '<div class="grid mt14">' +
        '<div class="card span7"><div class="card-head"><h3>年度判決數與收錄跳升<span class="sub">橘＝1996–1999 低收錄期・青＝2026 部分年度</span></h3><div class="card-tools"><span class="badge amber">收錄完整度 ≠ 司法趨勢</span></div></div><div id="c-d-annual" class="chart" style="height:300px"></div><div class="card-note">2000 年 +1,101.8%、2006 年 +66.8% 的年增率主要來自收錄擴充；2007 年後大致介於 80–125 萬筆／年（含 2009–2012 回落）。2026 年僅 1–9 月，與 2025 年同期相比 +1.9%。</div></div>' +
        '<div class="card span5"><div class="card-head"><h3>快照與來源對帳<span class="sub">judgment_snapshots × source_category</span></h3><div class="card-tools"><span class="badge green">已對帳</span></div></div>' +
          '<div class="sum-grid" style="grid-template-columns:repeat(2,minmax(0,1fr));padding-bottom:8px">' +
            '<div class="sum-item"><small>快照總數 / 現行</small><b>' + fmt(sn.total) + ' <span style="font-family:' + FONT + ';font-size:10px;color:#7F96B3">／ 現行 ' + fmt(sn.current) + '</span></b><span>期間 ' + sn.min + '–' + sn.max + '・非現行 ' + fmt(sn.total - sn.current) + '</span></div>' +
            '<div class="sum-item"><small>現行快照 raw_row_count 合計</small><b>' + fmt(sn.current_raw_rows) + '</b><span>與文件數差 <b style="color:#F6CC85;font-family:' + NUMF + '">+' + fmt(sn.current_raw_rows - o.docs) + '</b>（待對帳）</span></div>' +
            '<div class="sum-item"><small>最新現行快照</small><b>' + (lc.issue_month || '—') + '</b><span>raw ' + fmt(lc.raw) + '／matched ' + fmt(lc.matched) + '・更新 ' + (lc.source_update_date || '—') + '</span></div>' +
            '<div class="sum-item"><small>來源期間</small><b>' + fmtDate8(o.min_date).slice(0, 7) + ' – ' + fmtDate8(o.max_date).slice(0, 7) + '</b><span>共 ' + o.n_months + ' 個月・jdate 1996-01-01 起</span></div>' +
          '</div>' +
          '<div class="table-wrap" style="flex:0 0 auto;padding:0 12px 8px"><table class="tbl compact"><thead><tr><th>來源</th><th class="num">筆數</th><th class="num">jdate 範圍</th><th>處理</th></tr></thead><tbody>' + srcRows + '</tbody></table></div>' +
          '<div class="card-note" style="margin-top:auto">052（803 筆）／053（26 筆）／054（0 筆）<b>不合併</b>進 051 主母體，避免年度與法院口徑斷裂（D-04 待決）。現行快照 raw 合計與文件數差 1 筆列待對帳，不在本版修正。</div></div>' +
      '</div>' +
      '<div class="grid mt14">' +
        '<div class="card span5"><div class="card-head"><h3>各法院收錄起始年度<span class="sub">首次出現 jdate 年度</span></h3><div class="card-tools"><span class="badge">法院 ' + (first.size) + ' 所</span></div></div><div id="c-d-first" class="chart" style="height:244px"></div><div class="card-note" style="max-height:88px;overflow:auto">非 1996 年首次出現：' + (lateText || '無') + '。首次出現年度不代表法院設立年度；法院改名（板橋→新北）或新設（橋頭）會呈現為不同起始年。</div></div>' +
        '<div class="card span7"><div class="card-head"><h3>法規資料集版本<span class="sub">law_dataset_versions（7 筆）</span></h3><div class="card-tools"><span class="badge green">現行 2 筆</span></div></div><div class="table-wrap" style="max-height:280px"><table class="tbl compact"><thead><tr><th class="num">版本 ID</th><th>來源類型</th><th class="num">更新日期</th><th class="num">法規數</th><th class="num">條文數</th><th>狀態</th><th>version_code</th></tr></thead><tbody>' + verRows + '</tbody></table></div><div class="card-note">法規資料集：法律 1,342、命令 10,458、憲法 9，合計 11,809 部。walk-forward 條文版本 762,381 筆、法規沿革事件 12,149 筆；逐條生效／失效版本表待 P4（DimLegalVersion）。</div></div>' +
      '</div>' +
      '<div class="page-foot"><b>對應原提案</b>：08 Data Evolution（JSON 欄位演變、8 項資料品質指標、資料量與涵蓋率、各法院收錄起始年度、當年度資料更新日期）。<b>已實測</b>：欄位非空率、jdate 格式、jyear 不一致、content_hash distinct、快照 raw 對帳、來源筆數；<b>待實測／待 P0</b>：JSON 格式異常率、PDF 實際下載成功率。</div>' +
      '</div>';

    mount('c-d-comp', completenessOption());
    mount('c-d-annual', annualBarsOption());
    mount('c-d-first', firstYearOption());
  }
  /* ================================================================ PAGE 08 — JUDGMENT EXPLORER */
  function explorerRows() {
    const p = P8; const q = (p.q || '').trim().toLowerCase();
    const rows = D.explorer.filter(function (r) {
      const y = +r.y; if (y < state.from || y > state.to) return false;
      if (p.y && r.y !== p.y) return false;
      if (p.l1 && r.l1 !== p.l1) return false;
      if (p.court && r.court !== p.court) return false;
      if (p.title && r.title !== p.title) return false;
      if (p.law && (r.laws || []).indexOf(p.law) < 0) return false;
      if (q) {
        const hay = (r.jid + ' ' + r.court + ' ' + r.title + ' ' + r.jcase + ' ' + r.l1 + ' ' + r.snippet + ' ' + (r.laws || []).join(' ')).toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });
    rows.sort((a, b) => String(b.jdate).localeCompare(String(a.jdate)) || String(a.jid).localeCompare(String(b.jid)));
    return rows;
  }
  function presetActive() {
    const p = P8.preset; if (!p) return false;
    if (p.type === 'court') return P8.court === p.value;
    if (p.type === 'title') return P8.title === p.value;
    if (p.type === 'law') return P8.law === p.value;
    if (p.type === 'l1') return P8.l1 === p.value;
    if (p.type === 'year') return P8.y === p.value;
    return false;
  }
  function presetLabel(p) {
    if (!p) return '';
    if (p.type === 'court') return '法院＝' + p.value;
    if (p.type === 'title') return '案由＝' + p.value;
    if (p.type === 'law') return '法規＝' + p.value;
    if (p.type === 'l1') return 'L1＝' + p.value;
    if (p.type === 'year') return '年度＝' + p.value;
    return '';
  }
  function explorerSummary() {
    const total = totalInRange();
    const sampleInRange = D.explorer.filter(r => +r.y >= state.from && +r.y <= state.to).length;
    const defItems = [
      ['期間判決數（' + state.from + '–' + state.to + '）', fmt(total), '051 current 全量'],
      ['原型抽樣明細', fmt(D.explorer.length) + ' 筆', '期間內 ' + fmt(sampleInRange) + ' 筆'],
      ['抽樣口徑', '0.02%＋每年 16 筆', 'TABLESAMPLE SYSTEM＋jdate 取樣'],
      ['資料截止', '2026-09-30', '2026 僅 1–9 月']
    ];
    if (!presetActive()) return { title: '全量統計 vs 抽樣明細', desc: '全量統計為 MBP 預聚合 cube；下方明細表僅為抽樣列。', items: defItems, extra: '' };
    const p = P8.preset;
    if (p.type === 'court') {
      const a = courtAgg().get(p.value); if (!a) return { title: '條件摘要', desc: '', items: defItems, extra: '' };
      const ranked = allCourtsRanked(); const rank = ranked.findIndex(x => x.name === p.value) + 1;
      const c = COURT_MAP.get(p.value) || {};
      return {
        title: 'Drill-through｜法院：' + p.value, desc: '全量統計來自彙總 cube；明細表僅列符合條件的抽樣列。',
        items: [['全量判決數', fmt(a.n), state.from + '–' + state.to], ['期間占比', pct(a.n, total), '全部法院'], ['法院排名', '#' + rank, '共 ' + ranked.length + ' 所'], ['機關層級', c.level || '—', levelGroup(p.value)]],
        extra: '<div class="pf-sec" style="padding:0 14px 12px"><h5>法律領域組成 <em>全量</em></h5>' + l1ListHtml(a.l1, a.n, true) + '</div>'
      };
    }
    if (p.type === 'title') {
      const n = titleAgg().get(p.value) || 0; const l1 = TITLE_L1.get(p.value) || '其他';
      const arr = Array.from(titleAgg().entries()).filter(x => x[0] !== '__OTHER__').sort((a, b) => b[1] - a[1]); const rank = arr.findIndex(x => x[0] === p.value) + 1;
      const cmap = new Map();
      for (const [y, c, t, v] of D.yc_title) { const yy = +y; if (yy < state.from || yy > state.to) continue; if (t !== p.value) continue; cmap.set(c, (cmap.get(c) || 0) + v); }
      const topC = Array.from(cmap.entries()).sort((a, b) => b[1] - a[1]).slice(0, 4); const maxC = topC[0] ? topC[0][1] : 1;
      const extra = '<div class="pf-sec" style="padding:0 14px 12px"><h5>主要法院 <em>Top 案由樣本（部分）</em></h5>' + (topC.length ? topC.map(t => '<div class="pf-bar-row" style="grid-template-columns:112px 1fr 64px"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(shortCourt(t[0])) + '</span><span class="b"><i style="width:' + Math.max(2, t[1] / maxC * 100).toFixed(1) + '%"></i></span><span class="v">' + compact(t[1]) + '</span></div>').join('') : '<div class="card-note" style="padding:0">Top 案由樣本中無此案由</div>') + '</div>';
      return {
        title: 'Drill-through｜案由：' + p.value, desc: '全量統計來自案由 cube；主要法院僅計各法院 Top 案由樣本（非全量）。',
        items: [['全量判決數', fmt(n), 'L1（推估）：' + l1], ['期間占比', pct(n, total), '全部判決'], ['案由排名', rank > 0 ? '#' + rank : '—', 'Top 500 案由'], ['抽樣明細', '見下方', '符合條件之抽樣列']], extra: extra
      };
    }
    if (p.type === 'law') {
      const it = D.laws.ranking.filter(x => x.law === p.value)[0]; const n = it ? it.n : 0; const rank = D.laws.ranking.findIndex(x => x.law === p.value) + 1;
      return {
        title: 'Drill-through｜法規：' + p.value, desc: '法規比對僅覆蓋 legacy 4,715,019 筆文件（20.74%，以金融子集為主），可複選。',
        items: [['法規比對次數', fmt(n), 'matched_laws'], ['占 matched 文件', pct(n, D.laws.matched_docs), '可複選，占比可 >100%'], ['法規排名', rank > 0 ? '#' + rank : '—', '共 ' + D.laws.ranking.length + ' 個名稱'], ['覆蓋缺口', '79.26%', '無 matched_laws 或為空']], extra: ''
      };
    }
    if (p.type === 'l1') {
      const lt = l1Totals(); const n = lt[p.value] || 0; let cnt = 0, topT = null, topV = 0;
      for (const t of D.title_list) { if (t.l1 === p.value) { cnt++; if (t.n > topV) { topV = t.n; topT = t.t; } } }
      return {
        title: 'Drill-through｜法律領域：' + p.value, desc: 'L1 為 title 規則推估 v0.1（待法務驗收）。',
        items: [['全量判決數', fmt(n), state.from + '–' + state.to], ['期間占比', pct(n, total), '全部判決'], ['Top 500 案由數', cnt + ' 種', '全期'], ['最大案由', topT || '—', compact(topV) + ' 筆（全期）']], extra: ''
      };
    }
    if (p.type === 'year') {
      const r = YEAR_BY.get(p.value); if (!r) return { title: '條件摘要', desc: '', items: defItems, extra: '' };
      const yy = YOY.get(p.value);
      return {
        title: 'Drill-through｜年度：' + p.value + (p.value === '2026' ? '（1–9 月）' : ''), desc: '',
        items: [['年度判決數', fmt(r.n), '占期間 ' + pct(r.n, total)], ['年增率', yy ? signPct(yy.pct) : '—', yy ? yy.period : '—'], ['JPDF 有值率', pct(r.pdf, r.n), fmt(r.pdf) + ' 筆'], ['JYEAR 不一致', pct(r.jy_mismatch, r.n), fmt(r.jy_mismatch) + ' 筆']], extra: ''
      };
    }
    return { title: '條件摘要', desc: '', items: defItems, extra: '' };
  }
  function summaryHtml() {
    const s = explorerSummary();
    return '<div class="card"><div class="card-head"><h3>' + s.title + (s.desc ? '<span class="sub">' + s.desc + '</span>' : '') + '</h3></div><div class="sum-grid">' + s.items.map(it => '<div class="sum-item"><small>' + it[0] + '</small><b title="' + esc(it[1]) + '">' + esc(it[1]) + '</b><span>' + esc(it[2]) + '</span></div>').join('') + '</div>' + (s.extra || '') + '</div>';
  }
  function optHtml(value, label, cur) { return '<option value="' + esc(value) + '"' + (value === cur ? ' selected' : '') + '>' + esc(label) + '</option>'; }
  function renderExplorerChips() {
    const el = $('#ex-active'); if (!el) return; const chips = []; const p = P8.preset; const active = presetActive();
    if (p) chips.push('<span class="fchip" style="border-color:rgba(34,211,238,.35);color:#CFF4FA"><span style="font-family:' + NUMF + ';font-size:9px;letter-spacing:.06em;color:#22D3EE">DRILL-THROUGH</span>' + esc(presetLabel(p)) + '<button data-act="ex-reset" title="清除 drill-through 與所有篩選">×</button></span>');
    const skip = active ? ({ court: 'court', title: 'title', law: 'law', l1: 'l1', year: 'y' }[p.type]) : null;
    const add = (k, label) => {
      if (k === skip || !P8[k]) return;
      let v = String(P8[k]); if (k === 'court') v = shortCourt(v); if (v.length > 24) v = truncText(v, 24);
      chips.push('<span class="fchip">' + label + '：' + esc(v) + '<button data-act="ex-set" data-k="' + k + '" data-v="" title="移除">×</button></span>');
    };
    add('court', '法院'); add('title', '案由'); add('law', '法規'); add('l1', 'L1'); add('y', '年度'); if ((P8.q || '').trim()) add('q', '搜尋');
    el.innerHTML = chips.join('');
  }
  function renderExplorerTable() {
    const rows = explorerRows(); const size = P8.size || 15; const pages = Math.max(1, Math.ceil(rows.length / size));
    if (P8.page > pages) P8.page = pages; if (P8.page < 1) P8.page = 1;
    const start = (P8.page - 1) * size; const part = rows.slice(start, start + size);
    const tableEl = $('#ex-table'); if (!tableEl) return;
    let html;
    if (!rows.length) {
      html = '<div class="empty"><b>抽樣明細中沒有符合條件的判決</b>原型僅載入 ' + fmt(D.explorer.length) + ' 筆抽樣列（全期）；上方全量統計仍為真實 cube 數字。可清除部分篩選條件，或將關鍵字搜尋改為較短字詞。</div>';
    } else {
      const body = part.map(r => {
        const laws = r.laws || [];
        const lawTags = laws.slice(0, 2).map(l => '<span class="tag slate" style="margin-right:3px">' + esc(l) + '</span>').join('') + (laws.length > 2 ? '<span class="badge-soft">+' + (laws.length - 2) + '</span>' : '');
        return '<tr class="clickable" data-act="open-detail" data-jid="' + esc(r.jid) + '"><td class="num" style="font-size:10.5px;white-space:nowrap">' + fmtDate8(r.jdate) + '</td><td style="white-space:nowrap">' + esc(shortCourt(r.court)) + '</td><td><span class="ttl" title="' + esc(r.title) + '">' + esc(r.title || '（無案由）') + '</span></td><td><span class="l1tag"><i style="background:' + (L1COLOR[r.l1] || '#64748B') + '"></i>' + esc(r.l1) + '</span></td><td class="num">' + esc(r.jcase || '—') + '</td><td class="num">' + (r.cit || 0) + '</td><td>' + (lawTags || '<span style="color:#536A86">—</span>') + '</td><td class="mono" style="font-size:10px;color:#7CC4FF;max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="' + esc(r.jid) + '">' + esc(r.jid) + '</td></tr>';
      }).join('');
      html = '<div class="table-wrap" style="max-height:660px"><table class="tbl"><thead><tr><th>裁判日期</th><th>法院</th><th>案由 JTITLE</th><th>L1 推估</th><th class="num">字別</th><th class="num">引用條數</th><th>法規比對</th><th>JID</th></tr></thead><tbody>' + body + '</tbody></table></div>' +
        '<div class="pager"><div>第 ' + (start + 1) + '–' + Math.min(start + size, rows.length) + ' 筆，共 <b class="mono" style="color:#EEF7FF">' + fmt(rows.length) + '</b> 筆抽樣明細・第 ' + P8.page + ' / ' + pages + ' 頁</div><div class="pages"><button data-act="ex-page" data-page="' + (P8.page - 1) + '" ' + (P8.page <= 1 ? 'disabled' : '') + '>‹ 上一頁</button><button data-act="ex-page" data-page="' + (P8.page + 1) + '" ' + (P8.page >= pages ? 'disabled' : '') + '>下一頁 ›</button></div></div>';
    }
    tableEl.innerHTML = html;
    const cnt = $('#ex-count'); if (cnt) cnt.innerHTML = '符合 <b>' + fmt(rows.length) + '</b> 筆抽樣明細（全量 ' + fmt(totalInRange()) + ' 筆）';
    renderExplorerChips();
  }
  function openDetail(jid) {
    const r = D.explorer.filter(x => x.jid === jid)[0]; if (!r) return;
    const root = $('#modal-root'); if (!root) return;
    const laws = r.laws || [];
    const meta = [
      ['裁判日期 JDATE', fmtDate8(r.jdate)], ['法院（正規化）', r.court], ['案件字別 JCASE', r.jcase || '—'], ['L1 法律領域（規則推估）', r.l1],
      ['引用法條數 citation_count', String(r.cit || 0)], ['法規比對 matched_laws', laws.length ? laws.length + ' 部' : '無'], ['全文長度 full_text_length', fmt(r.len) + ' 字'], ['JPDF 欄位', r.pdf ? '有值' : '無值']
    ];
    root.innerHTML = '<div class="modal-back" data-modal-back="1"><div class="modal" role="dialog" aria-modal="true" aria-label="判決明細">' +
      '<div class="modal-head"><div><h3>' + esc(r.title || '（無案由）') + '</h3><div class="jid">' + esc(r.jid) + '</div></div><button class="modal-close" data-act="modal-close" aria-label="關閉">✕</button></div>' +
      '<div class="modal-body"><div class="meta-grid">' + meta.map(m => '<div class="meta-item"><small>' + m[0] + '</small><b>' + esc(m[1]) + '</b></div>').join('') + '</div>' +
      '<div class="snippet-label"><span>法規比對 matched_laws（legacy 欄位，僅 20.74% 文件）</span><span>' + laws.length + ' 部</span></div>' +
      '<div class="law-tags">' + (laws.length ? laws.map(l => '<span class="tag">' + esc(l) + '</span>').join('') : '<span style="color:#536A86;font-size:11px">無</span>') + '</div>' +
      '<div class="snippet-label"><span>JFULL 摘要（前 260 字・抽樣顯示）</span><span>全文 ' + fmt(r.len) + ' 字</span></div>' +
      '<div class="snippet">' + esc(r.snippet || '（無摘要）') + '</div>' +
      '<div class="modal-foot"><div class="note">原文全文與 PDF 於正式環境以 JID 調閱原始來源；本原型不連線外部網站。摘要為 JFULL 前 260 字介面預覽，非法院認定事實之摘錄；L1 為規則推估。</div><button class="btn sm" data-act="copy-jid" data-jid="' + esc(r.jid) + '">複製 JID</button></div></div></div></div>';
  }
  function render08(view) {
    const rankCourts = allCourtsRanked();
    const courtNames = rankCourts.map(a => a.name);
    if (P8.court && courtNames.indexOf(P8.court) < 0) courtNames.push(P8.court);
    const titleNames = [];
    const seenT = new Set();
    const topList = topTitles(150);
    topList.forEach(x => { if (!seenT.has(x.t)) { seenT.add(x.t); titleNames.push(x.t); } });
    D.explorer.forEach(r => { if (r.title && !seenT.has(r.title)) { seenT.add(r.title); titleNames.push(r.title); } });
    titleNames.sort(function (a, b) { const ia = topList.findIndex(x => x.t === a), ib = topList.findIndex(x => x.t === b); if (ia >= 0 && ib >= 0) return ia - ib; if (ia >= 0) return -1; if (ib >= 0) return 1; return a.localeCompare(b); });
    if (P8.title && titleNames.indexOf(P8.title) < 0) titleNames.unshift(P8.title);
    const lawNames = D.laws.ranking.slice(0, 30).map(x => x.law); if (P8.law && lawNames.indexOf(P8.law) < 0) lawNames.unshift(P8.law);
    const ALL = '__ALL__';
    const yrOpts = optHtml(ALL, '全部年度（範圍內）', P8.y || ALL) + rangeYears().slice().reverse().map(y => optHtml(y, y + (y === '2026' ? '（1–9 月）' : ''), P8.y)).join('');
    const l1Opts = optHtml(ALL, '全部 L1 領域', P8.l1 || ALL) + L1.map(l => optHtml(l, l, P8.l1)).join('');
    const cOpts = optHtml(ALL, '全部法院', P8.court || ALL) + courtNames.map(c => optHtml(c, shortCourt(c), P8.court)).join('');
    const tOpts = optHtml(ALL, '全部案由', P8.title || ALL) + titleNames.map(t => optHtml(t, t, P8.title)).join('');
    const lOpts = optHtml(ALL, '全部法規（比對）', P8.law || ALL) + lawNames.map(l => optHtml(l, l, P8.law)).join('');

    view.innerHTML = '<div class="page">' +
      pageHead('08', '判決探索', 'Judgment Explorer', '單筆判決明細及全文連結：以抽樣明細列呈現 drill-through（法院 → 明細、案由／法條 → 判決清單）與多條件查詢。', [
        '<span class="badge cyan">抽樣明細 ' + fmt(D.explorer.length) + ' 筆</span>', '<span class="badge amber">全量 22,734,700 筆未載入前端</span>'
      ]) +
      noteCard('<b>抽樣口徑</b>：原型僅載入 <b>' + fmt(D.explorer.length) + '</b> 筆明細（全期 0.02% TABLESAMPLE SYSTEM，每年另以 jdate 取 16 筆、2000 年前取 80 筆）；不是全量清單。上方「全量統計」為 MBP 預聚合 cube 的實際數字；下方明細表只列符合條件的抽樣列。點擊任一列開啟明細（JFULL 前 260 字摘要、法規、JID）。') +
      '<div id="ex-summary" style="margin-bottom:12px">' + summaryHtml() + '</div>' +
      '<div class="filterbar">' +
        '<select id="ex-court" aria-label="法院">' + cOpts + '</select>' +
        '<select id="ex-title" aria-label="案由" style="max-width:236px">' + tOpts + '</select>' +
        '<select id="ex-law" aria-label="法規">' + lOpts + '</select>' +
        '<select id="ex-l1" aria-label="法律領域">' + l1Opts + '</select>' +
        '<select id="ex-y" aria-label="年度">' + yrOpts + '</select>' +
        '<input id="ex-q" type="search" placeholder="搜尋 JID、法院、案由、摘要、法規…" value="' + esc(P8.q) + '" aria-label="搜尋">' +
        '<button class="btn sm" data-act="ex-reset">重設</button>' +
      '</div>' +
      '<div class="active-filters" id="ex-active"></div>' +
      '<div class="card"><div class="card-head"><h3>判決明細（抽樣）<span class="sub">點擊列開啟全文摘要與法規</span></h3><div class="card-tools"><span class="badge" id="ex-count"></span></div></div><div id="ex-table"></div><div class="card-note" style="margin-top:auto">表格欄位：「引用條數」＝citation_count（legacy 法條抽取，僅 20.74% 文件有值）；「法規比對」＝matched_laws（同為 legacy 欄位）；L1 為 title 規則推估 v0.1；JCASE 為原始案件字別。PDF 僅顯示 JPDF 欄位是否有值，原型不下載。</div></div>' +
      '<div class="page-foot"><b>對應原提案</b>：08 Judgment Explorer（單筆判決明細及全文連結）；Drill-through：法院統計圖 → 法院詳細／判決清單、案件類型圖 → 該類型判決清單、法條統計圖 → 引用該法條判決清單。正式版明細與全文連結由 Power BI 直連 analytics mart 全量（22,734,700 筆）提供；本原型為抽樣示範。</div>' +
      '</div>';

    renderExplorerTable();
    const bind = (k) => { const el = root.getElementById('ex-' + k); if (!el) return; el.addEventListener('change', function () { P8[k] = el.value === '__ALL__' ? '' : el.value; P8.page = 1; softRender(); }); };
    ['court', 'title', 'law', 'l1', 'y'].forEach(bind);
    const qEl = root.getElementById('ex-q');
    if (qEl) {
      let timer = null;
      qEl.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(function () { P8.q = qEl.value; P8.page = 1; renderExplorerTable(); }, 180); });
    }
  }

  /* ================================================================ SHELL / ROUTER / INIT */
  const PAGE_FN = { '00': render00, '01': render01, '02': render02, '03': render03, '04': render04, '05': render05, '06': render06, '07': render07, '08': render08 };

  function renderPage(keepScroll) {
    disposeCharts();
    const view = $('#view'); const prevTop = view.scrollTop;
    const page = PAGES.filter(p => p.id === state.page)[0] || PAGES[0];
    $('#crumb').textContent = page.id + ' ' + page.name + ' · ' + page.en;
    $$('#nav button').forEach(b => b.classList.toggle('active', b.dataset.page === page.id));
    const fn = PAGE_FN[state.page] || PAGE_FN['00'];
    try { fn(view); } catch (err) { showError(err); }
    view.scrollTop = keepScroll ? prevTop : 0;
    updateTopTotal();
  }
  function softRender() { renderPage(true); }
  function showError(err) {
    const t = $('#err-toast'); if (!t) return;
    t.hidden = false; t.textContent = '原型錯誤：' + (err && err.message ? err.message : err);
    if (window.console && console.error) console.error(err);
  }
  function updateTopTotal() {
    const el = $('#topTotal'); if (el) el.textContent = fmt(totalInRange());
  }
  function syncHash() {
    try {
      const target = '#/observatory/' + state.page;
      if (location.hash !== target) {
        history.replaceState(null, '', location.pathname + location.search + target);
      }
    } catch (err) { /* hash sync is optional */ }
  }
  function go(page) {
    if (!PAGE_FN[page]) return;
    if (state.page === page) { renderPage(false); return; }
    state.page = page;
    syncHash();
    renderPage(false);
  }
  function openExplorer(preset) {
    P8 = { preset: preset || null, y: '', l1: '', court: '', title: '', law: '', q: '', page: 1, size: 15 };
    if (preset) {
      if (preset.extra) Object.keys(preset.extra).forEach(k => { if (preset.extra[k]) P8[k] = preset.extra[k]; });
      if (preset.type === 'court') P8.court = preset.value;
      else if (preset.type === 'title') P8.title = preset.value;
      else if (preset.type === 'law') P8.law = preset.value;
      else if (preset.type === 'l1') P8.l1 = preset.value;
      else if (preset.type === 'year') P8.y = preset.value;
    }
    if (state.page === '08') renderPage(false);
    else { state.page = '08'; syncHash(); renderPage(false); }
  }
  function parseHash() {
    const match = (location.hash || '').match(/^#\/observatory(?:\/([0-9]{2}))?/);
    const id = match && match[1];
    return PAGES.some(p => p.id === id) ? id : '00';
  }
  function readRange() {
    const yf = $('#yf'), yt = $('#yt');
    let a = +yf.value, b = +yt.value;
    if (isNaN(a)) a = 1996; if (isNaN(b)) b = 2026;
    if (a > b) { const t = a; a = b; b = t; yf.value = a; yt.value = b; }
    state.from = a; state.to = b;
    $$('#presets button').forEach(btn => {
      const p = btn.dataset.preset;
      btn.classList.toggle('active', (p === 'all' && a === 1996 && b === 2026) || (p === '10y' && a === 2017 && b === 2026) || (p === '5y' && a === 2022 && b === 2026));
    });
  }
  function applyRange(a, b) {
    $('#yf').value = a; $('#yt').value = b; readRange();
    P1.drillYear = null; P1.drillQ = null;
    P3.tree = []; P3.pending = null;
    if (P8) { P8.y = ''; P8.page = 1; }
    renderPage(false);
  }
  function applyPreset(preset) {
    if (preset === 'all') applyRange(1996, 2026);
    else if (preset === '10y') applyRange(2017, 2026);
    else if (preset === '5y') applyRange(2022, 2026);
  }
  function closeModal() { const r = $('#modal-root'); if (r) r.innerHTML = ''; }

  function bindEvents() {
    $$('#nav button').forEach(b => b.addEventListener('click', () => go(b.dataset.page)));
    $('#yf').addEventListener('change', () => { readRange(); applyRange(state.from, state.to); });
    $('#yt').addEventListener('change', () => { readRange(); applyRange(state.from, state.to); });
    $$('#presets button').forEach(b => b.addEventListener('click', () => applyPreset(b.dataset.preset)));
    resizeHandler = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => { charts.forEach(c => { try { c.resize(); } catch (e) { } }); }, 120);
    };
    window.addEventListener('resize', resizeHandler);
    disposers.push(() => window.removeEventListener('resize', resizeHandler));
    const keyHandler = e => { if (e.key === 'Escape') closeModal(); };
    root.addEventListener('keydown', keyHandler);
    disposers.push(() => root.removeEventListener('keydown', keyHandler));

    const clickHandler = function (e) {
      const back = e.target.closest('.modal-back');
      if (back && (e.target === back || e.target.closest('[data-act="modal-close"]'))) { closeModal(); return; }
      const el = e.target.closest('[data-act]');
      if (!el) return;
      const act = el.dataset.act;
      if (act === 'go') { go(el.dataset.page); return; }
      if (act === 'explorer') {
        let extra = null; if (el.dataset.extra) { try { extra = JSON.parse(el.dataset.extra); } catch (err) { extra = null; } }
        openExplorer({ type: el.dataset.type, value: el.dataset.value, extra: extra }); return;
      }
      if (act === 'explorer-year') { openExplorer({ type: 'year', value: el.dataset.year }); return; }
      if (act === 'open-detail') { openDetail(el.dataset.jid); return; }

      /* page 01 */
      if (act === 'p1-heatMode') { P1.heatMode = el.dataset.v; softRender(); return; }
      if (act === 'p1-stackMode') { P1.stackMode = el.dataset.v; softRender(); return; }
      if (act === 'p1-year') { P1.drillYear = el.dataset.year; P1.drillQ = null; softRender(); return; }
      if (act === 'p1-q') { const q = +el.dataset.q; P1.drillQ = P1.drillQ === q ? null : q; softRender(); return; }
      if (act === 'p1-year-step') {
        const ys = rangeYears(); let y = P1.drillYear && ys.indexOf(P1.drillYear) >= 0 ? P1.drillYear : ys[ys.length - 1];
        let i = ys.indexOf(y) + (+el.dataset.dir);
        if (i >= 0 && i < ys.length) { P1.drillYear = ys[i]; P1.drillQ = null; softRender(); }
        return;
      }
      /* page 02 */
      if (act === 'p2-metric') { P2.metric = el.dataset.v; softRender(); return; }
      if (act === 'p2-mode') { P2.mode = el.dataset.v; softRender(); return; }
      if (act === 'p2-court') { P2.court = el.dataset.court; softRender(); return; }
      if (act === 'p2-map-focus') {
        P2.court = el.dataset.court;
        softRender();
        const mv = $('#c-g-map'); if (mv && mv.scrollIntoView) mv.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      /* page 04 */
      if (act === 'p4-law') { P4.law = el.dataset.law; softRender(); return; }
      /* page 03 decomposition tree */
      if (act === 'tree-add') { P3.pending = el.dataset.dim; softRender(); return; }
      if (act === 'tree-reset') { P3.tree = []; P3.pending = null; softRender(); return; }
      if (act === 'tree-pick') {
        const dim = el.dataset.dim, val = el.dataset.value, bucket = el.dataset.bucket === '1';
        if (bucket) return;
        if (el.dataset.where === 'pending') {
          if (P3.pending) { P3.tree.push({ dim: P3.pending, value: val }); P3.pending = null; softRender(); }
        } else {
          const col = +el.dataset.col; P3.tree = P3.tree.slice(0, col + 1); P3.tree[col] = { dim: dim, value: val }; P3.pending = null; softRender();
        }
        return;
      }
      /* page 06 */
      if (act === 'kw-sort') { P6.sort = el.dataset.v; softRender(); return; }
      /* page 08 */
      if (act === 'ex-set') { const k = el.dataset.k; P8[k] = el.dataset.v; P8.page = 1; softRender(); return; }
      if (act === 'ex-reset') { P8 = { preset: null, y: '', l1: '', court: '', title: '', law: '', q: '', page: 1, size: 15 }; softRender(); return; }
      if (act === 'ex-page') { const p = +el.dataset.page; if (!isNaN(p)) { P8.page = Math.max(1, p); softRender(); } return; }
      if (act === 'copy-jid') {
        const jid = el.dataset.jid;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(jid).then(() => { el.textContent = '已複製'; }, () => { fallbackCopy(jid, el); }); }
          else fallbackCopy(jid, el);
        } catch (err) { fallbackCopy(jid, el); }
        return;
      }
    };
    root.addEventListener('click', clickHandler);
    disposers.push(() => root.removeEventListener('click', clickHandler));
  }
  function fallbackCopy(text, btn) {
    try {
      const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); if (btn) btn.textContent = '已複製'; 
    } catch (e) { if (btn) btn.textContent = '請手動複製'; }
  }

  function init() {
    initStates();
    if (window.TAIWAN_GEO) { try { E.registerMap('tw', window.TAIWAN_GEO); } catch (e) { console.error(e); } }
    $('#nav').innerHTML = PAGES.map(p => '<button data-page="' + p.id + '" title="' + p.en + '"><span class="idx">' + p.id + '</span><span class="nav-t"><b>' + p.name + '</b><i>' + p.en + '</i></span></button>').join('');
    const opts = YEARS.map(y => '<option value="' + y + '">' + y + '</option>').join('');
    $('#yf').innerHTML = opts; $('#yt').innerHTML = opts;
    $('#yf').value = '1996'; $('#yt').value = '2026';
    bindEvents();
    state.page = parseHash();
    renderPage(false);
    window.__OBS_READY = true;
    return function cleanup() {
      if (resizeTimer) { clearTimeout(resizeTimer); resizeTimer = null; }
      disposers.forEach(fn => { try { fn(); } catch (e) { /* noop */ } });
      disposeCharts();
    };
  }

  const cleanup = init();
  return cleanup;
  }

  window.JudgmentObservatory = { mount: mount };
})();
