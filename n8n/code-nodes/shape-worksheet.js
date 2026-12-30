// A PO's saved worksheet: rows in order + version info.
let b = $('WS Get Request').first().json.body;
if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
const po = String((b && b.po_uid) || '');
const rows = $input.all().map((i) => i.json).filter((r) => r && r.po_uid === po)
  .sort((x, y) => (x.idx || 0) - (y.idx || 0))
  .map((r) => { try { return JSON.parse(r.data || '{}'); } catch (e) { return {}; } });
const meta = (($getWorkflowStaticData('global').wsMeta || {})[po]) || null;
return [{ json: { ok: true, po_uid: po, rows, meta } }];