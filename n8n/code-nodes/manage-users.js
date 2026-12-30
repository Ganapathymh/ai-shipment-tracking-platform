// Users & access (admins only): list, add or change a person's access, or remove them.
// Stored in static data "users": { email: { role: 'admin' } | { role: 'user', sections: [...] }, plus who/when }.
const OWNER = 'team@example.com';
const SECTIONS = ['import', 'export', 'project'];
let b = $('Users Request').first().json.body;
if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
b = b || {};
const who = $('Check Session (users)').first().json;
const sd = $getWorkflowStaticData('global');
sd.users = sd.users || { [OWNER]: { role: 'admin' } };
if (!sd.users[OWNER]) { sd.users[OWNER] = { role: 'admin' }; }
const now = new Date().toISOString();
// Company employee list (data table "employees"): names for the People table and suggestions while typing an email.
const directory = $('Get Employees (users)').all().map((i) => i.json).filter((x) => x && x.email)
  .map((x) => ({ name: String(x.name || ''), email: String(x.email).trim().toLowerCase(), designation: String(x.designation || ''), department: String(x.department || '') }))
  .sort((p, q) => p.name.localeCompare(q.name));
const nameOf = (email) => (directory.find((d) => d.email === email) || {}).name || '';
const norm = (email, v) => {
  const admin = email === OWNER || v === 'admin' || (v && v.role === 'admin');
  const list = typeof v === 'string' ? [v] : ((v && v.sections) || []);
  return { email, name: nameOf(email), role: admin ? 'admin' : 'user', sections: admin ? SECTIONS : SECTIONS.filter((x) => list.includes(x)), owner: email === OWNER,
    added_by: (v && v.added_by) || '', added_at: (v && v.added_at) || '', changed_by: (v && v.changed_by) || '', changed_at: (v && v.changed_at) || '',
    last_sign_in: $('All Sessions (users)').all().map((i) => i.json).filter((x) => x && x.email === email).map((x) => Number(x.created) || 0).sort((p, q) => p - q).pop() || null };
};
const list = () => Object.keys(sd.users).sort((x, y) => (x === OWNER ? -1 : y === OWNER ? 1 : x.localeCompare(y))).map((e) => norm(e, sd.users[e]));
const describe = (v) => { if (!v) { return 'no access'; } const n = norm('', v); return n.role === 'admin' ? 'Admin (everything)' : 'Sections: ' + n.sections.join(', '); };
const fail = (m) => [{ json: { ok: false, message: m, users: list(), directory } }];
const email = String(b.email || '').trim().toLowerCase();
if (b.action === 'save') {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { return fail('Enter a valid email address.'); }
  const role = b.role === 'admin' ? 'admin' : 'user';
  const sections = SECTIONS.filter((x) => (b.sections || []).includes(x));
  if (email === OWNER && role !== 'admin') { return fail('The main admin always keeps full access.'); }
  if (role === 'user' && !sections.length) { return fail('Choose at least one section, or make the person an admin.'); }
  const prev = sd.users[email];
  const keep = prev && typeof prev === 'object' ? prev : {};
  sd.users[email] = Object.assign({ role, added_by: keep.added_by || (prev ? '' : who._email), added_at: keep.added_at || (prev ? '' : now) },
    role === 'user' ? { sections } : {}, prev ? { changed_by: who._email, changed_at: now } : {});
  const audit = { action: prev ? 'changed access' : 'gave access', section: 'admin', rtype: 'user', uid: email, label: (nameOf(email) ? nameOf(email) + ' · ' : '') + email,
    detail: describe(sd.users[email]) + (prev ? ' (was: ' + describe(prev) + ')' : ''), before: prev ? JSON.stringify(prev) : '' };
  return [{ json: { ok: true, message: (prev ? 'Access updated for ' : 'Added ') + (nameOf(email) || email) + '.', users: list(), directory, audit } }];
}
if (b.action === 'remove') {
  if (email === OWNER) { return fail('The main admin cannot be removed.'); }
  if (email === who._email) { return fail('You cannot remove yourself.'); }
  if (!sd.users[email]) { return fail(email + ' is not in the list.'); }
  const was = sd.users[email];
  delete sd.users[email];
  // Their sign-ins are deleted by the next node ("Delete Removed Sessions").
  const audit = { action: 'removed access', section: 'admin', rtype: 'user', uid: email, label: (nameOf(email) ? nameOf(email) + ' · ' : '') + email, detail: 'Had: ' + describe(was), before: JSON.stringify(was || {}) };
  return [{ json: { ok: true, message: (nameOf(email) || email) + ' was removed and signed out.', users: list(), removed: email, directory, audit } }];
}
// Activity log (admins only): filters are applied by "Shape Activity Log".
if (b.action === 'audit') {
  const days = Math.min(Math.max(Number(b.days) || 30, 1), 366);
  return [{ json: { audit_query: { since: Date.now() - days * 86400000, who: String(b.who || '').trim().toLowerCase(), q: String(b.q || '').trim().toUpperCase().slice(0, 80), uid: String(b.uid || '').slice(0, 60), kind: String(b.kind || '') } } }];
}
return [{ json: { ok: true, users: list(), directory } }];