let b = $input.first().json.body;
if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
b = b || {};
const d = b.data || {};
const rnd = String($input.first().json.rnd || '');
const str = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n || 200);
const ref = (v) => String(v || '').toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 40);
const num = (v) => { const n = Number(String(v == null ? '' : v).replace(/[^0-9.]/g, '')); return isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : 0; };
const date = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) ? String(v) : '');
const uid = /^[a-z0-9-]{8,40}$/.test(String(d.uid || '')) ? String(d.uid) : ('t' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8));
const now = new Date().toISOString();
const bad = (m) => [{ json: { valid: false, ok: false, message: m } }];

if (b.type === 'project') {
  const code = ref(d.code);
  if (!code) { return bad('Project code is required.'); }
  const emails = String(d.client_emails || '').split(/[\s,;]+/).map((e) => e.trim().toLowerCase()).filter(Boolean);
  if (emails.some((e) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e))) { return bad('Check the client email addresses.'); }
  // Private client-update link key: keep the existing one unless a new link is asked for.
  const share_key = (/^[a-f0-9]{32}$/.test(String(d.share_key || '')) && d.reset_share !== true) ? String(d.share_key) : rnd;
  const row = { uid, code, name: str(d.name), client: str(d.client), client_po: str(d.client_po, 80), status: ['planning', 'importing', 'in_stock', 'exporting', 'delivered', 'closed'].includes(d.status) ? d.status : 'planning', notes: str(d.notes, 1000), archived: d.archived === true, updated_at: now,
    title: str(d.title), site: str(d.site), client_emails: emails.slice(0, 10).join(', '), share_key, extra: '' };
  return [{ json: { valid: true, ok: true, table: 'project', uid, row } }];
}
if (b.type === 'leg') {
  const kind = d.kind === 'export' ? 'export' : (d.kind === 'import' ? 'import' : null);
  if (!kind) { return bad('Choose Import or Export.'); }
  const mode = ['sea', 'air', 'truck'].includes(d.mode) ? d.mode : 'sea';
  const row = { uid, kind, project_code: ref(d.project_code), party: str(d.party), po_number: str(d.po_number, 80), invoice_number: kind === 'export' ? str(d.invoice_number, 80) : '', mode, ref_number: mode === 'truck' ? str(d.ref_number, 60) : ref(d.ref_number), manual_status: ['', 'planned', 'dispatched', 'in_transit', 'delivered'].includes(d.manual_status || '') ? (d.manual_status || '') : '', notes: str(d.notes, 1000), archived: d.archived === true, updated_at: now,
    country: str(d.country, 60), items: num(d.items), quantity: str(d.quantity, 80), value: num(d.value), currency: str(d.currency, 3).toUpperCase().replace(/[^A-Z]/g, ''),
    stage: ['', 'placed', 'production', 'inspection', 'ready', 'shipped', 'arrived', 'qc', 'delivered'].includes(d.stage || '') ? (d.stage || '') : '', ready_date: date(d.ready_date), extra: '' };
  if (!row.party && !row.po_number) { return bad((kind === 'import' ? 'Vendor' : 'Client') + ' or PO number is required.'); }
  return [{ json: { valid: true, ok: true, table: 'leg', uid, row } }];
}
return bad('Unknown record type.');