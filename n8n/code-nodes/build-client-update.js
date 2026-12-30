// Client-facing project update page. Opened with a private link (?k=<share key>); no sign-in.
// Shows progress per supplier shipment; never shows B/L or container numbers.
const LOGO = 'https://your-frontend.example.com/logo.png';
const key = String((($('Client Update Page').first().json.query) || {}).k || '');
const proj = $('Find Shared Project').all().map((i) => i.json).find((p) => p && p.share_key && p.share_key.length >= 32 && p.share_key === key && p.archived !== true);

const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// Carrier times are port-local strings ("2026-11-13T20:12:50+04:00"): use the date as written.
const fmtDate = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? (+m[3]) + ' ' + MON[+m[2] - 1] + ' ' + m[1] : ''; };
const dayDiff = (a, b) => Math.round((new Date(a) - new Date(b)) / 86400000);

function page(title, body) {
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">' +
    '<title>' + esc(title) + '</title><style>' + CSS + '</style></head><body>' + body + '</body></html>';
}
const CSS = `
:root{--red:#C41E2A;--navy:#0F2440;--ink:#16181D;--soft:#545861;--faint:#8A8F98;--line:rgba(22,24,29,.10);--paper:#EEF0F3;--card:#fff;--green:#178a55;--amber:#B87400;--blue:#1F5F99;--grey:#9AA0A8}
*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font:15px/1.45 "Segoe UI",system-ui,-apple-system,Roboto,Arial,sans-serif}
.wrap{max-width:1040px;margin:0 auto;padding:16px}
.hero{background:linear-gradient(120deg,var(--navy) 0%,#1d3a63 70%,#2a4d7d 100%);color:#fff;border-radius:16px;padding:24px 26px;position:relative;overflow:hidden}
.hero:after{content:"";position:absolute;right:-60px;top:-60px;width:260px;height:260px;border-radius:50%;background:rgba(196,30,42,.35)}
.hero .top{display:flex;justify-content:space-between;align-items:center;gap:12px;position:relative;z-index:1}
.hero img{height:54px;background:#fff;border-radius:8px;padding:4px 8px}
.hero .date{font-size:.85rem;opacity:.85;text-align:right}
.hero .kicker{margin:22px 0 2px;letter-spacing:.12em;text-transform:uppercase;font-size:.78rem;opacity:.8;position:relative;z-index:1}
.hero h1{margin:0;font-size:2.1rem;line-height:1.1;font-weight:800;position:relative;z-index:1}.hero h1 span{color:#ff6b75}
.hero .sub{margin:6px 0 0;opacity:.9;position:relative;z-index:1}
.card{background:var(--card);border-radius:14px;padding:18px 20px;margin-top:14px;box-shadow:0 1px 2px rgba(0,0,0,.05)}
h2{margin:0 0 12px;font-size:.8rem;letter-spacing:.12em;text-transform:uppercase;color:var(--soft)}
h2:before{content:"";display:block;width:30px;height:3px;background:var(--red);margin-bottom:8px;border-radius:2px}
.flow{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.node{border:1px solid var(--line);border-radius:12px;padding:10px 14px;min-width:150px;background:#F7F8FA}
.node b{display:block}.node span{font-size:.82rem;color:var(--soft)}
.node.hub{border-color:var(--red);background:rgba(196,30,42,.06)}.node.site{border-color:var(--blue);background:rgba(31,95,153,.07)}
.acme{color:var(--faint);font-size:1.4rem}
.steps{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:16px}
.step{border-radius:12px;padding:12px;border:1px solid var(--line);position:relative}
.step .n{width:26px;height:26px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-weight:700;font-size:.85rem;background:#E3E6EA;color:var(--soft)}
.step b{display:block;margin-top:6px}.step span{font-size:.82rem;color:var(--soft)}
.step.done{border-color:rgba(23,138,85,.4);background:rgba(23,138,85,.06)}.step.done .n{background:var(--green);color:#fff}
.step.active{border-color:rgba(196,30,42,.45);background:rgba(196,30,42,.05)}.step.active .n{background:var(--red);color:#fff}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px}
.tile{border:1px solid var(--line);border-radius:12px;padding:12px 14px}
.tile .k{font-size:.74rem;letter-spacing:.08em;text-transform:uppercase;color:var(--soft)}
.tile .v{font-size:1.5rem;font-weight:800;margin-top:2px}.tile .h{font-size:.8rem;color:var(--faint)}
.donut{width:66px;height:66px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;float:right}
.donut i{width:48px;height:48px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;font-style:normal;font-weight:800;font-size:.9rem}
table{width:100%;border-collapse:collapse}th{text-align:left;font-size:.74rem;letter-spacing:.06em;text-transform:uppercase;color:var(--soft);padding:8px 10px;border-bottom:1px solid var(--line)}
td{padding:12px 10px;border-bottom:1px solid var(--line);vertical-align:top}tr:last-child td{border-bottom:0}
.src b{display:block}.src span,.muted{font-size:.82rem;color:var(--soft)}
.st{display:inline-flex;align-items:center;gap:7px;font-weight:600}.dot{width:10px;height:10px;border-radius:50%;flex:none}
.late{color:var(--red);font-weight:700;font-size:.82rem}.ontime{color:var(--green);font-weight:600;font-size:.82rem}
.bar{height:6px;border-radius:3px;background:#E3E6EA;overflow:hidden;margin-top:6px;width:120px}.bar i{display:block;height:100%;background:var(--red)}
.foot{margin:18px 0 8px;text-align:center;color:var(--faint);font-size:.8rem}
.empty{color:var(--soft);padding:6px 0}
@media (max-width:760px){.steps{grid-template-columns:1fr 1fr}.flow>div{flex:1 1 100%}.hero h1{font-size:1.6rem}.acme{display:none}.node{min-width:0;flex:1 1 100%}
 thead{display:none}table,tbody,tr,td{display:block;width:100%}tr{border-bottom:1px solid var(--line);padding:8px 0}td{border:0;padding:4px 0}}
`;

if (!proj) {
  const html = page('Link not valid', '<div class="wrap"><section class="card" style="margin-top:40px;text-align:center"><img src="' + LOGO + '" alt="Acme Trading" style="height:60px"><h1 style="font-size:1.3rem">This update link is not valid</h1><p class="muted">It may have been switched off. Please contact your Acme Trading &amp; Fittings representative for a new link.</p></section></div>');
  return [{ json: { html, status: 404 } }];
}

const legs = $('Get Shared Legs').all().map((i) => i.json).filter((l) => l && l.uid && l.archived !== true && l.project_code === proj.code);
const cacheRows = $input.all().map((i) => i.json).filter((r) => r && r.raw);

// ---------- shipping status from the Portcast cache (no numbers leave this function) ----------
function shipping(ref) {
  if (!ref) { return null; }
  const R = String(ref).toUpperCase();
  const objs = [];
  cacheRows.forEach((r) => { if (r.bl_no === R || r.cntr_no === R) { try { objs.push(JSON.parse(r.raw)); } catch (e) { /* skip */ } } });
  if (!objs.length) { return null; }
  // One entry per container (the same box can exist twice: with and without carrier code).
  const byBox = {};
  objs.forEach((o) => { const b = o.bill_of_lading || {}; const k = b.cntr_no || Math.random(); if (!byBox[k] || (b.bl_no && !(byBox[k].bill_of_lading || {}).bl_no)) { byBox[k] = o; } });
  const boxes = Object.values(byBox);
  let eta = null, first = null, ata = null, vessel = null, from = null, to = null, tsPort = null, atd = null;
  const states = boxes.map((o) => {
    const b = o.bill_of_lading || {};
    const e = b.pod_predicted_arrival_lt || b.pod_scheduled_arrival_lt || null;
    if (e && (!eta || e > eta)) { eta = e; }
    const f = b.pod_scheduled_arrival_lt_first_seen;
    if (f && (!first || f < first)) { first = f; }
    const a = b.pod_actual_arrival_lt || b.pod_actual_arrival_lt_from_ais;
    if (a && (!ata || a > ata)) { ata = a; }
    const d = b.pol_actual_departure_lt || b.pol_actual_departure_lt_from_ais;
    if (d && (!atd || d < atd)) { atd = d; }
    from = from || b.pol_name; to = to || b.pod_name;
    const ev = (o.container_event_list || []).filter((x) => x.event_time).sort((x, y) => new Date(x.event_time) - new Date(y.event_time));
    const last = ev[ev.length - 1];
    const loads = ev.filter((x) => /^LOAD$/i.test(x.event_type_code || '') && x.vessel_name);
    if (loads.length) { vessel = loads[loads.length - 1].vessel_name; }
    const c = String((last && last.event_type_code) || '').toUpperCase();
    const ends = [b.pod, b.place_of_delivery].filter(Boolean);
    if (a) { return 'arrived'; }
    if (!last) { return 'origin'; }
    if (/GATE_?OUT|DELIVER|RETURN/.test(c)) { return 'arrived'; }
    if (/UNLOAD|DISCHARGE/.test(c)) { if (ends.includes(last.port_code)) { return 'arrived'; } tsPort = last.port_name || tsPort; return 'transship'; }
    if (/^ARRIV/.test(c) && ends.includes(last.port_code)) { return 'arrived'; }
    if (/^(LOAD|DEPART|DEPARTURE|ARRIVE|ARRIVAL)$/.test(c)) { return 'sea'; }
    return 'origin';
  });
  const all = (s) => states.every((x) => x === s);
  const rank = all('arrived') ? 5 : (states.some((x) => x === 'sea' || x === 'transship' || x === 'arrived') ? 4 : 3);
  return { rank, boxes: boxes.length, eta, first, ata, atd, vessel, from, to, tsPort: states.includes('transship') ? tsPort : null };
}

// ---------- stages ----------
const STAGES = ['Order placed', 'In production', 'Third-party inspection', 'Ready for shipment', 'On the way to Dubai', 'Arrived in Dubai', 'Received & QC passed at Acme', 'Delivered to site'];
const MANUAL = { placed: 0, production: 1, inspection: 2, ready: 3, shipped: 4, arrived: 5, qc: 6, delivered: 7 };
const DOT = ['var(--grey)', 'var(--amber)', 'var(--amber)', 'var(--blue)', 'var(--blue)', 'var(--blue)', 'var(--green)', 'var(--green)'];

const imports = legs.filter((l) => l.kind === 'import').sort((a, b) => String(a.party || '').localeCompare(String(b.party || '')) || String(a.createdAt || '').localeCompare(String(b.createdAt || '')));
const exportsL = legs.filter((l) => l.kind === 'export');

const rows = imports.map((l) => {
  const manual = MANUAL[l.stage] != null ? MANUAL[l.stage] : 0;
  let ship = l.mode === 'sea' ? shipping(l.ref_number) : null;
  let auto = ship ? ship.rank : 0;
  if (l.mode !== 'sea') { auto = l.manual_status === 'delivered' ? 5 : (['dispatched', 'in_transit'].includes(l.manual_status) ? 4 : 0); }
  const rank = Math.max(manual, auto);
  return { l, ship, rank, weight: Number(l.items) > 0 ? Number(l.items) : 0 };
});
const useItems = rows.some((r) => r.weight > 0);
const W = (r) => (useItems ? r.weight : 1);
const totalW = rows.reduce((s, r) => s + W(r), 0);
const deliveredW = rows.filter((r) => r.rank >= 7).reduce((s, r) => s + W(r), 0);
const pct = totalW ? Math.round((deliveredW / totalW) * 100) : 0;

// Value per currency.
const values = {};
imports.forEach((l) => { if (Number(l.value) > 0) { const c = (l.currency || 'USD').toUpperCase(); values[c] = (values[c] || 0) + Number(l.value); } });
const money = (v) => (v >= 1e6 ? (Math.round(v / 1e5) / 10) + ' M' : (v >= 1e3 ? Math.round(v / 1e3) + ' K' : String(Math.round(v))));
const valueText = Object.keys(values).map((c) => c + ' ' + money(values[c])).join(' + ');

// ---------- sections ----------
const now = new Date(Date.now() + 4 * 3600000); // Dubai time
const today = now.getUTCDate() + ' ' + MON[now.getUTCMonth()] + ' ' + now.getUTCFullYear();

const countries = {};
imports.forEach((l) => { const c = l.country || ''; const k = (l.party || 'Supplier') + '|' + c; countries[k] = { party: l.party || 'Supplier', country: c }; });
const sources = Object.values(countries);
const flow = '<div class="flow"><div style="display:flex;flex-direction:column;gap:8px">' +
  (sources.length ? sources.map((s) => '<div class="node"><b>' + esc(s.party) + '</b><span>' + esc(s.country || 'Supplier') + '</span></div>').join('') : '<div class="node"><b>Suppliers</b><span>to be confirmed</span></div>') +
  '</div><div class="acme">&#10140;</div><div class="node hub"><b>Acme Trading &amp; Fittings</b><span>Dubai, UAE &middot; receipt &amp; quality check</span></div>' +
  '<div class="acme">&#10140;</div><div class="node site"><b>' + esc(proj.site || ((proj.client || 'Client') + ' project site')) + '</b><span>delivery</span></div></div>';

// 4-step journey: how much of the order has completed each step.
const stepDefs = [['Supplier production', 3], ['Shipment to Dubai', 5], ['Receipt & quality check at Acme', 6], ['Delivery to project site', 7]];
const doneOf = (min) => rows.filter((r) => r.rank >= min).reduce((s, r) => s + W(r), 0);
const unit = useItems ? 'line items' : (rows.length === 1 ? 'shipment' : 'shipments');
let activeSet = false;
const steps = '<div class="steps">' + stepDefs.map((d, i) => {
  const done = doneOf(d[1]);
  const full = totalW > 0 && done >= totalW;
  let cls = full ? 'done' : '';
  if (!full && !activeSet) { cls = 'active'; activeSet = true; }
  return '<div class="step ' + cls + '"><span class="n">' + (full ? '&#10003;' : i + 1) + '</span><b>' + esc(d[0]) + '</b><span>' + (totalW ? done + ' of ' + totalW + ' ' + unit + ' complete' : 'not started') + '</span></div>';
}).join('') + '</div>';

const inProgressW = totalW - deliveredW;
const tiles = '<div class="tiles">' +
  (valueText ? '<div class="tile"><div class="k">Order value</div><div class="v">' + esc(valueText) + '</div></div>' : '') +
  '<div class="tile"><div class="k">' + (useItems ? 'Total line items' : 'Shipments') + '</div><div class="v">' + totalW + '</div><div class="h">from ' + sources.length + ' supplier' + (sources.length === 1 ? '' : 's') + '</div></div>' +
  '<div class="tile"><div class="k">Delivered / in progress</div><div class="v">' + deliveredW + ' / ' + inProgressW + '</div><div class="h">' + unit + '</div></div>' +
  '<div class="tile"><div class="donut" style="background:conic-gradient(var(--green) ' + pct + '%,#E3E6EA 0)"><i>' + pct + '%</i></div><div class="k">Complete</div><div class="v">' + pct + '%</div><div class="h">delivered to site</div></div>' +
  '</div>';

const shipNo = {};
imports.forEach((l) => { shipNo[l.party] = (shipNo[l.party] || 0) + 1; });
const seen = {};
const tableRows = rows.map((r) => {
  const l = r.l, s = r.ship;
  seen[l.party] = (seen[l.party] || 0) + 1;
  const multi = shipNo[l.party] > 1 ? ' &middot; shipment ' + seen[l.party] + ' of ' + shipNo[l.party] : '';
  let detail = '', when = '';
  if (r.rank === 4 && s) {
    detail = s.tsPort ? 'At ' + esc(s.tsPort) + ', waiting for the connecting vessel' : (s.vessel ? 'On vessel ' + esc(s.vessel) : 'Shipped');
    if (s.from) { detail += '<br>' + esc(s.from) + ' &rarr; ' + esc(s.to || 'Dubai'); }
    when = s.eta ? 'ETA ' + fmtDate(s.eta) : 'ETA to be confirmed';
    if (s.eta && s.first) {
      const late = dayDiff(s.eta, s.first);
      when += late > 0 ? '<div class="late">+' + late + ' days vs. first ETA</div>' : '<div class="ontime">On schedule</div>';
    }
  } else if (r.rank === 5) {
    when = s && s.ata ? 'Arrived ' + fmtDate(s.ata) : 'Arrived';
    detail = 'Receipt and quality check at Acme next';
  } else if (r.rank === 6) {
    when = 'Ready for delivery'; detail = 'Quality check passed';
  } else if (r.rank >= 7) {
    when = 'Delivered';
  } else {
    when = l.ready_date ? 'Ready by ' + fmtDate(l.ready_date) : 'Date to be confirmed';
    if (s && s.vessel && r.rank === 3) { detail = 'Booked on ' + esc(s.vessel); }
  }
  const prog = Math.round((r.rank / 7) * 100);
  return '<tr><td class="src"><b>' + esc(l.party || 'Supplier') + '</b><span>' + esc(l.country || '') + multi + '</span></td>' +
    '<td>' + (Number(l.items) > 0 ? esc(l.items) : '<span class="muted">&mdash;</span>') + (l.quantity ? '<div class="muted">' + esc(l.quantity) + '</div>' : '') + '</td>' +
    '<td><span class="st"><span class="dot" style="background:' + DOT[r.rank] + '"></span>' + esc(STAGES[r.rank]) + '</span>' +
    (detail ? '<div class="muted">' + detail + '</div>' : '') + '<div class="bar"><i style="width:' + prog + '%"></i></div></td>' +
    '<td>' + when + '</td></tr>';
}).join('');
const breakdown = rows.length
  ? '<table><thead><tr><th>Material source</th><th>Line items</th><th>Status</th><th>ETA</th></tr></thead><tbody>' + tableRows + '</tbody></table>'
  : '<p class="empty">Supplier orders will appear here once they are placed.</p>';

const EXP_LABEL = { '': 'Being scheduled', planned: 'Planned', dispatched: 'Dispatched', in_transit: 'On the way', delivered: 'Delivered' };
const deliveries = exportsL.length
  ? '<table><thead><tr><th>Delivery</th><th>Transport</th><th>Status</th></tr></thead><tbody>' + exportsL.map((l, i) => {
      let st = EXP_LABEL[l.manual_status || ''] || 'Being scheduled', extra = '';
      if (l.mode === 'sea') {
        const s = shipping(l.ref_number);
        if (s) { st = s.rank >= 5 ? 'Arrived' : (s.rank === 4 ? 'On the way' : 'Booked'); extra = s.rank >= 5 ? (s.ata ? 'Arrived ' + fmtDate(s.ata) : '') : (s.eta ? 'ETA ' + fmtDate(s.eta) : ''); }
      }
      return '<tr><td><b>Delivery ' + (i + 1) + '</b></td><td>' + ({ sea: 'Sea', air: 'Air', truck: 'Truck' }[l.mode] || '') + '</td><td><b>' + esc(st) + '</b>' + (extra ? '<div class="muted">' + esc(extra) + '</div>' : '') + '</td></tr>';
    }).join('') + '</tbody></table>'
  : '<p class="empty">Delivery to site will be scheduled once the material has passed quality check at Acme.</p>';

const title = proj.title || proj.name || proj.code;
const body = '<div class="wrap">' +
  '<section class="hero"><div class="top"><img src="' + LOGO + '" alt="Acme Trading &amp; Fittings"><div class="date">Order update<br><b>' + esc(today) + '</b></div></div>' +
  '<p class="kicker">' + esc(proj.client || '') + (proj.client_po ? ' &middot; PO ' + esc(proj.client_po) : '') + '</p>' +
  '<h1>ORDER <span>UPDATE</span></h1><p class="sub">' + esc(title) + '</p></section>' +
  '<section class="card"><h2>Material flow</h2>' + flow + steps + '</section>' +
  '<section class="card"><h2>Order summary</h2>' + tiles + '</section>' +
  '<section class="card"><h2>Material breakdown by source</h2>' + breakdown + '</section>' +
  '<section class="card"><h2>Delivery to site</h2>' + deliveries + '</section>' +
  '<p class="foot">Prepared by Acme Trading LLC &middot; shipping data updated automatically from the carriers &middot; ' + esc(today) + '</p></div>';

return [{ json: { html: page('Order update · ' + title, body), status: 200 } }];
