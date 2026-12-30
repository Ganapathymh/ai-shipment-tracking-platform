// Check a worksheet save: the PO exists, the rows are sane, and nobody else saved a newer version meanwhile.
let b = $('WS Save Request').first().json.body;
if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
b = b || {};
const po = String(b.po_uid || '');
const rec = $input.all().map((i) => i.json).find((r) => r && r.uid === po && r.rtype === 'ppo' && r.archived !== true);
const bad = (m) => [{ json: { valid: false, ok: false, message: m } }];
if (!rec) { return bad('Purchase order not found.'); }
const rows = Array.isArray(b.rows) ? b.rows : null;
if (!rows) { return bad('No worksheet rows were sent.'); }
if (rows.length > 5000) { return bad('The worksheet has more than 5,000 rows. Split it and try again.'); }
const clean = [];
for (let i = 0; i < rows.length; i++) {
  const r = rows[i];
  if (!r || typeof r !== 'object' || Array.isArray(r)) { return bad('Row ' + (i + 1) + ' is not valid.'); }
  const keys = Object.keys(r);
  if (keys.length > 80) { return bad('Row ' + (i + 1) + ' has too many columns.'); }
  const o = {};
  keys.forEach((k) => { const kk = String(k).slice(0, 60); const v = r[k]; o[kk] = v == null ? '' : String(v).slice(0, 1000); });
  clean.push(o);
}
const sd = $getWorkflowStaticData('global');
const cur = (sd.wsMeta || {})[po] || null;
const curVersion = cur ? cur.version : 0;
if (b.base_version != null && Number(b.base_version) !== curVersion) {
  return bad('Someone saved this worksheet after you opened it (version ' + curVersion + '). Reload the worksheet before saving.');
}
const version = curVersion + 1;
const saved_at = new Date().toISOString();
return [{ json: { valid: true, ok: true, po_uid: po, rows: clean, version, saved_at, file_name: String(b.file_name || '').slice(0, 200), columns: Array.isArray(b.columns) ? b.columns.slice(0, 80).map(String) : [], by: String($('Check Session (ws save)').first().json._email || '') } }];