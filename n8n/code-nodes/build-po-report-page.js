const S = 'https://your-frontend.example.com';
const RED = '#D71920', INK = '#16181D', SOFT = '#5B6068', LINE = '#E4E6EA';
const ex = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const d8 = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? +m[3] + ' ' + MON[+m[2] - 1] + ' ' + m[1] : ''; };
const INK_BY = { delivered: '#2E7D32', shipped: '#1565C0', rcollect: '#388E3C', rdispatch: '#0277BD', atwarehouse: '#00838F', stock: '#26A69A', inbound: '#5C6BC0', ready: '#558B2F', production: '#B7791F', ordered: '#6A5AA8', pending: '#5F6B76', unknown: '#5F6B76' };
const COL = { delivered: '#2E7D32', shipped: '#1565C0', rcollect: '#66BB6A', rdispatch: '#29B6F6', atwarehouse: '#00838F', stock: '#26A69A', inbound: '#5C6BC0', ready: '#7CB342', production: '#F9A825', ordered: '#8E7CC3', pending: '#B0BEC5', unknown: '#E3E8EC' };
const LAB = { delivered: 'Delivered', shipped: 'Shipped', rcollect: 'Ready for collection', rdispatch: 'Ready to dispatch', atwarehouse: 'At our warehouse', stock: 'In stock at Acme', inbound: 'On the way to our warehouse', ready: 'Ready / inspection', production: 'In production', ordered: 'Ordered', pending: 'Not started', unknown: 'To be confirmed' };
const ORDER = ['delivered', 'shipped', 'rcollect', 'rdispatch', 'atwarehouse', 'stock', 'inbound', 'ready', 'production', 'ordered', 'pending', 'unknown'];
const po = ($('Find Shared PO').first() || { json: {} }).json || {};
let rep = null;
const parts = [];
$input.all().forEach((i) => { const d = i.json && i.json.data; if (!d) { return; } try { const o = JSON.parse(d); if (o && o._t === 'prep' && typeof o.s === 'string') { parts.push(o); } } catch (e) { /* ignore */ } });
parts.sort((a, b) => a.i - b.i);
try { if (parts.length) { rep = JSON.parse(parts.map((p) => p.s).join('')); } } catch (e) { rep = null; }
const IC = { doc: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="' + RED + '" stroke-width="2"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h7"/></svg>',
  chk: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="' + RED + '" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/></svg>',
  ship: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="' + RED + '" stroke-width="2"><path d="M3 17l2 3h14l2-3M5 17V10h14v7M9 10V6h6v4"/></svg>',
  clock: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="' + RED + '" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>' };
const css = '*{box-sizing:border-box}body{margin:0;background:#F5F6F8;color:' + INK + ';font:15px/1.5 "Segoe UI",Helvetica,Arial,sans-serif}.wrap{max-width:980px;margin:0 auto;padding:0 16px 40px}' +
  '.hero{position:relative;overflow:hidden;background:linear-gradient(115deg,#fff 0%,#fff 46%,#EDF2F8 100%);border-bottom:4px solid ' + RED + ';margin:0 -16px 22px;padding:28px 16px 32px}' +
  '.hero:after{content:"";position:absolute;right:-40px;bottom:-40px;width:200px;height:200px;background:repeating-linear-gradient(135deg,' + RED + ' 0 16px,transparent 16px 34px);clip-path:polygon(100% 18%,100% 100%,18% 100%);opacity:.95}' +
  '.hero .in{position:relative;z-index:1;max-width:980px;margin:0 auto;display:flex;gap:24px;align-items:center;justify-content:space-between;flex-wrap:wrap}.hero img.logo{height:96px;display:block}' +
  '.ttl{font:900 40px/1 "Segoe UI",Arial,sans-serif;letter-spacing:.5px}.ttl span{color:' + RED + '}.ttl:after{content:"";display:block;width:84px;height:6px;background:' + RED + ';margin-top:10px;border-radius:3px}.meta{color:' + SOFT + ';margin-top:12px;line-height:1.7}.meta b{color:' + INK + '}' +
  '.sum{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin:0 0 18px}.sum div{background:#fff;border:1px solid ' + LINE + ';border-top:4px solid ' + RED + ';border-radius:10px;padding:12px 14px;box-shadow:0 2px 8px rgba(16,24,40,.05);display:flex;gap:12px;align-items:center}' +
  '.sum .si{flex:none;width:38px;height:38px;border-radius:50%;background:#FDECEC;display:flex;align-items:center;justify-content:center}.sum em{display:block;font-style:normal;font-size:12px;color:' + SOFT + ';text-transform:uppercase;letter-spacing:.6px}.sum b{font-size:24px;line-height:1.1}.sum small{display:block;color:' + SOFT + ';font-size:12px}' +
  '.card{background:#fff;border:1px solid ' + LINE + ';border-radius:12px;padding:18px;margin:0 0 18px}.card h2{margin:0 0 10px;font:800 20px/1.2 "Segoe UI",Arial,sans-serif}.card h2 small{color:' + SOFT + ';font-weight:600;font-size:14px}' +
  '.bar{display:flex;height:26px;border-radius:7px;overflow:hidden;background:#E9EDF1}.bar span{display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:13px}.leg{display:flex;flex-wrap:wrap;gap:6px 18px;margin-top:10px;font-size:13px;color:' + SOFT + '}.leg i{display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:6px;vertical-align:-1px}' +
  'table{width:100%;border-collapse:collapse;font-size:14px}th{background:#FAFAFB;text-align:left;font-size:12px;text-transform:uppercase;letter-spacing:.5px;color:' + SOFT + ';padding:8px 10px;border-bottom:1px solid ' + LINE + '}td{padding:9px 10px;border-top:1px solid ' + LINE + ';vertical-align:top}.mono{font-family:Consolas,"Courier New",monospace}.sub{color:' + SOFT + ';font-size:13px}' +
  '.pill{display:inline-block;padding:3px 11px;border-radius:999px;font-weight:700;font-size:12.5px;white-space:nowrap}' +
  '.note{background:#FFF8E6;border:1px solid #F1DFA6;border-radius:10px;padding:12px 14px;margin:0 0 18px}.foot{text-align:center;margin-top:26px;color:' + SOFT + ';letter-spacing:4px;font-size:13px;text-transform:uppercase}.foot b{color:' + INK + '}.foot span{color:' + RED + '}.contact{text-align:center;color:' + SOFT + ';font-size:13px;margin-top:8px}.contact a{color:' + INK + ';text-decoration:none}' +
  'details.fam{border:1px solid ' + LINE + ';border-radius:10px;margin:0 0 8px;background:#fff}details.fam>summary{list-style:none;cursor:pointer;display:grid;grid-template-columns:auto 1fr auto 160px 210px;gap:12px;align-items:center;padding:11px 14px;font-weight:600}details.fam>summary::-webkit-details-marker{display:none}details.fam>summary:before{content:"\\25B8";color:' + RED + ';margin-right:6px;display:inline-block;transition:transform .15s}details.fam[open]>summary:before{transform:rotate(90deg)}details.fam>summary .fn{display:block}.fc{color:' + SOFT + ';font-size:13px;font-weight:400;white-space:nowrap}.fb{display:flex;height:8px;border-radius:4px;overflow:hidden;background:#E9EDF1}.ft{color:' + SOFT + ';font-size:13px;font-weight:400;white-space:nowrap}details.fam .scr{padding:0 10px 10px}.tools{display:flex;gap:10px;flex-wrap:wrap;margin:0 0 12px}.tools input{flex:1;min-width:200px;padding:9px 12px;border:1px solid ' + LINE + ';border-radius:8px;font:inherit}.chips{display:flex;gap:6px;flex-wrap:wrap}.chip{border:1px solid ' + LINE + ';background:#fff;border-radius:999px;padding:7px 14px;font:inherit;font-size:13px;cursor:pointer}.chip.on{background:' + RED + ';border-color:' + RED + ';color:#fff}tr[hidden],details[hidden]{display:none}@media(max-width:640px){details.fam>summary{display:flex;flex-wrap:wrap;gap:4px 10px}details.fam>summary .fn{flex:1 1 0;min-width:0}.fb{display:none}.ft{flex-basis:100%;white-space:normal}}.scr{overflow-x:auto}@media(max-width:640px){.ttl{font-size:30px}.hero img.logo{height:72px}th:nth-child(1),td:nth-child(1){display:none}}';
let body;
let script = '';
if (!rep || !po.uid || po.archived === true) {
  body = '<div class="card"><h2>This report is not ready yet</h2><p class="sub">Please check again shortly, or ask your Acme Trading contact for an update.</p></div>';
} else {
  const lines = rep.lines || [], shps = rep.shps || [];
  const grp = (l) => (l.st === 'delivered' ? 'done' : (l.st === 'shipped' ? 'onway' : 'open'));
  const by = {}; lines.forEach((l) => { by[l.st] = (by[l.st] || 0) + 1; });
  const n = lines.length || 1;
  const bar = ORDER.filter((k) => by[k]).map((k) => '<span style="width:' + (by[k] / n * 100) + '%;background:' + COL[k] + ';' + (k === 'pending' || k === 'unknown' ? 'color:' + INK : '') + '">' + (by[k] / n > 0.05 ? by[k] : '') + '</span>').join('');
  const leg = ORDER.filter((k) => by[k]).map((k) => '<span><i style="background:' + COL[k] + '"></i>' + ex(LAB[k]) + ' ' + by[k] + '</span>').join('');
  const pill = (l) => { const c = INK_BY[l.st] || SOFT; return '<span class="pill" style="color:' + c + ';background:' + c + '1F">' + ex(l.lb || LAB[l.st] || '') + '</span>'; };
  const etaOf = (l) => (l.st === 'shipped' ? (shps.find((s) => s.name === l.w) || {}).eta : '');
  const row = (l) => '<tr class="ln" data-g="' + grp(l) + '" data-t="' + ex((l.id + ' ' + l.d + ' ' + (l.w || '') + ' ' + (l.f || '')).toLowerCase()) + '"><td>' + ex(l.n) + '</td><td><b class="mono">' + ex(l.id) + '</b><div class="sub">' + ex(l.d) + '</div></td><td>' + ex(l.q == null ? '' : l.q) + (l.u ? ' ' + ex(l.u) : '') + '</td><td>' + pill(l) + '</td><td>' +
    (l.w ? ex(l.w) + (l.dd ? '<div class="sub">' + ex(d8(l.dd)) + '</div>' : (etaOf(l) ? '<div class="sub">ETA ' + ex(d8(etaOf(l))) + '</div>' : '')) : (l.due ? '<span class="sub">Delivery time: </span>' + ex(l.due) : '')) + '</td></tr>';
  const head = '<thead><tr><th>#</th><th>Item</th><th>Qty</th><th>Status</th><th>Delivery</th></tr></thead>';
  const table = (arr) => '<div class="scr"><table>' + head + '<tbody>' + arr.map((l) => row(l)).join('') + '</tbody></table></div>';
  const open = lines.filter((l) => grp(l) === 'open');
  const fam = (l) => l.f || 'Other items';
  const families = []; const fmap = {};
  lines.forEach((l) => { const k = fam(l); if (!fmap[k]) { fmap[k] = []; families.push(k); } fmap[k].push(l); });
  const famRow = (k, arr, openIt) => { const d = arr.filter((l) => grp(l) === 'done').length, o = arr.filter((l) => grp(l) === 'open').length, w = arr.length - d - o;
    return '<details class="fam"' + (openIt ? ' open' : '') + '><summary><span class="fn">' + ex(k) + '</span><span class="fc">' + arr.length + ' line' + (arr.length === 1 ? '' : 's') + '</span><span class="fb"><span style="width:' + (d / arr.length * 100) + '%;background:' + COL.delivered + '"></span><span style="width:' + (w / arr.length * 100) + '%;background:' + COL.shipped + '"></span><span style="width:' + (o / arr.length * 100) + '%;background:' + COL.ordered + '"></span></span><span class="ft">' + d + ' delivered' + (w ? ' &middot; ' + w + ' on the way' : '') + (o ? ' &middot; ' + o + ' to ship' : '') + '</span></summary>' + table(arr) + '</details>'; };
  body = '<div class="sum"><div><span class="si">' + IC.chk + '</span><span><em>Overall progress</em><b>' + ex(rep.pct) + '%</b><small>' + ex(rep.n) + ' line items</small></span></div>' +
    '<div><span class="si">' + IC.doc + '</span><span><em>Delivered</em><b>' + ex(rep.del) + ' / ' + ex(rep.n) + '</b></span></div>' +
    '<div><span class="si">' + IC.ship + '</span><span><em>Shipments to you</em><b>' + shps.length + '</b></span></div>' +
    '<div><span class="si">' + IC.clock + '</span><span><em>Still to ship</em><b>' + open.length + '</b>' + (rep.late ? '<small style="color:' + RED + '">' + ex(rep.late) + ' past due date</small>' : '') + '</span></div></div>' +
    (rep.note ? '<div class="note">' + ex(rep.note) + '</div>' : '') +
    '<div class="card"><h2>Status of all ' + ex(rep.n) + ' line items</h2><div class="bar">' + bar + '</div><div class="leg">' + leg + '</div></div>' +
    '<div class="card" id="all"><h2>All items by product <small>(' + lines.length + ' lines)</small></h2>' +
    '<div class="tools"><input id="q" type="search" placeholder="Search item code or description" aria-label="Search items"><span class="chips"><button type="button" class="chip on" data-f="all">All</button><button type="button" class="chip" data-f="open">Still to ship</button><button type="button" class="chip" data-f="onway">On the way</button><button type="button" class="chip" data-f="done">Delivered</button></span></div>' +
    '<div id="fams">' + families.map((k) => famRow(k, fmap[k], families.length === 1)).join('') + '</div><p class="sub" id="none" hidden>No items match.</p></div>';
  script = '<script>(function(){var f="all",q="",fams=document.querySelectorAll("#fams details.fam"),none=document.getElementById("none");function run(){var any=0;fams.forEach(function(d){var v=0;d.querySelectorAll("tr.ln").forEach(function(r){var ok=(f==="all"||r.getAttribute("data-g")===f)&&(!q||r.getAttribute("data-t").indexOf(q)>-1);r.hidden=!ok;if(ok)v++;});d.hidden=!v;if(v&&(q||f!=="all"))d.open=true;any+=v;});none.hidden=!!any;}document.getElementById("q").addEventListener("input",function(e){q=e.target.value.toLowerCase().trim();run();});document.querySelectorAll(".chip").forEach(function(b){b.addEventListener("click",function(){f=b.getAttribute("data-f");document.querySelectorAll(".chip").forEach(function(c){c.classList.toggle("on",c===b);});run();});});})();</script>';
}
const title = rep ? 'PO ' + rep.po : 'Order progress';
const meta = rep ? '<b>' + ex(rep.customer || '') + '</b>' + (rep.po ? ' &middot; Your PO <b>' + ex(rep.po) + '</b>' : '') + '<br>Updated ' + ex(d8(rep.today)) + (rep.reqDate ? ' &middot; Required by ' + ex(d8(rep.reqDate)) : '') : '';
const html = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Order progress · ' + ex(title) + '</title><style>' + css + '</style></head><body><div class="wrap">' +
  '<header class="hero"><div class="in"><img class="logo" src="' + S + '/logo.png?v=full" alt="Acme Trading &amp; Fittings"><div><div class="ttl">ORDER <span>PROGRESS</span></div><div class="meta">' + meta + '</div></div></div></header>' +
  body +
  '<div class="foot"><b>Acme Trading LLC</b><br>In stock. <span>On time.</span></div>' +
  '<div class="contact">Questions? <a href="mailto:team@example.com">team@example.com</a> &middot; <a href="tel:+000 0000 0000">+000 0000 0000</a> &middot; <a href="https://www.example.com">www.example.com</a></div>' +
  '<p style="text-align:center;color:#9AA0A8;font-size:12px;margin-top:14px">Status as of the date shown. Delivery times are estimates from our order sheet.</p></div>' + script + '</body></html>';
return [{ json: { html } }];