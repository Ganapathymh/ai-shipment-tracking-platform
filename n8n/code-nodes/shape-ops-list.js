// Import Inventory / Export Distribution / Projects records (vendors, clients, POs, delivery notes, B/Ls). Containers come from tracking.
const keep = ["uid", "rtype", "module", "parent_uid", "number", "name", "country", "mode", "carrier", "status", "rdate", "notes", "tracking", "share_key", "archived", "updated_at", "extra", "createdAt"];
// Core records (everything except vendors/clients) + the vendors/clients that have POs. The full master list is
// sent separately ({ master }) only when the page needs it.
const seen = {};
const records = $('Get Ops Records').all().concat($input.all()).map((i) => i.json).filter((r) => r && r.uid && r.archived !== true && !seen[r.uid] && (seen[r.uid] = true)).map((r) => { const o = {}; keep.forEach((k) => { o[k] = r[k] === undefined ? null : r[k]; }); return o; });
const sd = $getWorkflowStaticData('global');
// Which section each B/L belongs to (checked by the sign-in gate before tracking or emailing a B/L).
const blModule = {};
records.filter((r) => r.rtype === 'bl').forEach((r) => { blModule[String(r.number || '').toUpperCase().replace(/[^A-Z0-9]/g, '')] = r.module; });
// Only write when it changed: every write saves the whole static data at the end of this run and can
// overwrite changes made meanwhile by another run (users, sign-ins, the published page).
if (JSON.stringify(sd.blModule || {}) !== JSON.stringify(blModule)) { sd.blModule = blModule; }
const who = $('Check Session (ops list)').first().json;
const admin = who._role === 'admin';
const secs = who._sections || [];
return [{ json: { ok: true, fetched_at: new Date().toISOString(),
  records: admin ? records : records.filter((r) => secs.includes(r.module)),
  ws_meta: admin || secs.includes('project') ? (sd.wsMeta || {}) : {},
  me: { email: who._email || '', role: who._role || '', sections: secs, email_on: true } } }];
