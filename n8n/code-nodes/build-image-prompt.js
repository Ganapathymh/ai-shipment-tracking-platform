// Client-update image prompt: the user's fixed TEMPLATE (one tall image, 3 stacked sections) + one INPUT DATA block
// filled from live data (B/L tracking from pc_cache + project / supplier PO fields).
let b = $('Client Image Request').first().json.body;
if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
b = b || {};
const MODEL = 'gpt-image-2';
const action = b.action === 'generate' ? 'generate' : (/^email_(preview|test|send)$/.test(String(b.action || '')) ? 'email' : 'prompt');
const code = String(b.code || '').toUpperCase();
const proj = $('Get Image Project').all().map((i) => i.json).find((p) => p && p.code === code && p.archived !== true);
if (!proj && b.scope !== 'ops_bl' && b.scope !== 'ops_ppo') { return [{ json: { ok: false, action: 'error', message: 'Project not found.' } }]; }
if (proj && !proj.share_key) { return [{ json: { ok: false, action: 'error', message: 'Save the project once to create its client link first.' } }]; }

// ======================= TEMPLATE (the user's prompt, same for every project; edit it here) =======================
const TEMPLATE = "Create ONE single tall corporate infographic image, vertically divided into THREE clearly separated stacked sections.\n\nDo NOT create three separate images.\nDo NOT create three separate pages.\nThe final output must be ONE continuous portrait image containing all three sections from top to bottom.\n\nThe overall design should look like a premium corporate procurement and logistics order-update report for senior management.\n\nOVERALL STYLE\n- Professional executive infographic\n- Industrial procurement and logistics theme\n- Premium corporate presentation quality\n- Clean modern layout\n- Dark navy blue, bright red, white, light blue, and light grey color palette\n- Use green, orange, blue, and grey only for status indicators\n- Modern sans-serif typography\n- Strong visual hierarchy\n- Rounded information cards\n- Subtle shadows\n- Thin borders\n- Consistent spacing\n- Professional icons\n- Sharp readable text\n- No clutter\n- No random decorative content\n- No invented values\n- Use only the data supplied with the request\n- Keep all three sections visually consistent\n\nIMAGE STRUCTURE\n\nThe entire image must be vertically arranged as:\n\nSECTION 1\nTOP COVER / ORDER UPDATE\n\nSECTION 2\nMATERIAL FLOW / SUPPLY CHAIN\n\nSECTION 3\nORDER STATUS SUMMARY\n\nThe three sections should appear as one connected corporate infographic, but each section should be visually separated by spacing, background treatment, borders, or card structure.\n\n==================================================\nSECTION 1 — TOP COVER\n==================================================\n\nCreate a premium hero cover occupying approximately the top 30–32% of the full image.\n\nUse a photorealistic logistics and industrial city waterfront background.\n\nInclude:\n- modern city skyline\n- port or cargo terminal\n- container cranes\n- water reflections\n- industrial/logistics atmosphere\n- warm premium lighting\n- clear area on the left for typography\n\nPlace the company logo at the upper-left.\n\nBelow the logo, display the main report title prominently.\n\nUse:\n- large bold navy typography for the main first word/title\n- dynamic red brush-style typography for the emphasized word\n- a red underline/accent stroke\n\nBelow the title display dynamically supplied:\n- project/order name\n- project/package description\n- report date\n\nUse a calendar icon beside the report date.\n\nAt the bottom-right of this section show:\n\n01 / 03\n\nAdd a small red accent line above the page indicator.\n\nThe cover must feel premium, executive, industrial, and visually impressive.\n\n==================================================\nSECTION 2 — MATERIAL FLOW\n==================================================\n\nCreate the middle section occupying approximately 28–32% of the full image.\n\nUse a light-blue and white corporate background.\n\nAt the upper-left show a small section heading and a large bold title describing the material flow from suppliers to the project.\n\nInclude a subtle world map.\n\nShow dynamically supplied supplier locations with map pins.\n\nFor each supplier:\n- show supplier name\n- show country/location\n- optionally show the country flag\n- use an appropriate colored marker\n\nShow the main receiving/consolidation location using a distinct marker.\n\nShow the final project site using another distinct marker.\n\nDraw clean curved dashed/dotted route lines showing:\n\nSUPPLIER → RECEIVING HUB → PROJECT SITE\n\nThe flow should be visually obvious.\n\nIf multiple suppliers exist, all supplier routes should converge toward the receiving hub.\n\nOptionally include a circular project-site image showing an industrial plant, refinery, construction site, or project facility.\n\nInclude a subtle cargo-port scene underneath the map:\n- cargo ship\n- cranes\n- containers\n- industrial shipping environment\n\nAt the bottom of this section create one horizontal white rounded process card.\n\nShow four steps:\n\n1. SUPPLIER PRODUCTION\n2. SHIPMENT TO RECEIVING HUB\n3. RECEIPT & QUALITY CHECK\n4. DELIVERY TO PROJECT SITE\n\nUse:\n- red numbered circles\n- professional navy icons\n- arrows between each stage\n\nAt the bottom-right show:\n\n02 / 03\n\nInclude a small red accent line near the page indicator.\n\n==================================================\nSECTION 3 — ORDER STATUS SUMMARY\n==================================================\n\nCreate the bottom section occupying approximately 38–42% of the complete image.\n\nUse a very light blue-grey corporate dashboard background.\n\nAt the upper-left include:\n- small red accent line\n- section heading\n- large bold SUMMARY title\n- dynamically supplied project/order identification\n\nTOP KPI CARD\n\nCreate a wide white rounded KPI card.\n\nDisplay dynamically supplied metrics such as:\n- order value\n- order quantity\n- total line items\n- percentage complete\n\nEach KPI should contain:\n- a professional icon\n- small heading\n- large prominent value\n\nShow completion using a circular progress indicator.\n\nMAIN DASHBOARD\n\nUse a two-column layout.\n\nLEFT COLUMN\n\nCreate a card for:\n\nMATERIAL BREAKDOWN BY SOURCE\n\nUse a clean table containing dynamically supplied rows.\n\nPossible columns:\n- Material Source\n- Line Items\n- Status\n- ETA\n\nUse:\n- country flags where available\n- colored status dots\n- clean row separation\n- compact but readable typography\n\nBelow that create:\n\nSUB-DIVISION / DELIVERY PLAN\n\nUse a structured table containing dynamically supplied planning data such as:\n- ETA / lead time\n- tonnage\n- delivery window\n\nRIGHT COLUMN\n\nCreate:\n\nOVERALL PROGRESS\n\nUse:\n- donut chart\n- completion percentage in the center\n- delivered quantity/count\n- in-progress quantity/count\n- green for completed/delivered\n- light grey for remaining/in progress\n\nBelow that create:\n\nDISPATCH & INSPECTION STATUS\n\nShow dynamically supplied:\n- production complete count/status\n- inspection count/status\n- quality approval information\n\nUse an inspection/magnifying-glass icon.\n\nBelow that create:\n\nMATERIAL TRACKING\n\nUse a structured tracking table with dynamically supplied information.\n\nPossible columns:\n- S.No.\n- Name\n- Department\n- Email\n- Landline / GSM\n\nAt the bottom-right show:\n\n03 / 03\n\nInclude a small red accent line.\n\n==================================================\nIMPORTANT DATA RULES\n==================================================\n\nAll project-specific information will be supplied dynamically.\n\nExamples include:\n- company name\n- logo\n- project name\n- project description\n- report date\n- supplier names\n- supplier countries\n- receiving location\n- project site\n- order value\n- quantity\n- line items\n- completion percentage\n- statuses\n- ETAs\n- inspection details\n- delivery plan\n- tracking information\n\nUse exactly the supplied data.\n\nDO NOT:\n- invent values\n- invent supplier names\n- invent dates\n- invent quantities\n- invent percentages\n- invent statuses\n- change supplied numbers\n- add fake tracking information\n- add random words\n\nIf some information is unavailable, keep that part visually clean rather than inventing information.\n\n==================================================\nLAYOUT CONSISTENCY\n==================================================\n\nThe final output must look like ONE continuous vertical infographic.\n\nThe three stacked sections must have:\n- identical typography system\n- identical brand colors\n- identical icon style\n- aligned outer margins\n- consistent rounded corners\n- consistent border thickness\n- consistent spacing\n- consistent visual hierarchy\n\nMake Section 1 more photographic and cinematic.\n\nMake Section 2 more infographic/map-oriented.\n\nMake Section 3 more dashboard/data-oriented.\n\nDespite these differences, all three sections must clearly belong to the same branded report.\n\nFINAL OUTPUT:\nONE single portrait image containing all THREE vertically stacked sections.";

// ======================= DATA (from our system) =======================
const legs = $('Get Image Legs').all().map((i) => i.json).filter((l) => l && l.uid && l.archived !== true && proj && l.project_code === proj.code);
const cacheRows = $('Get Image Cache').all().map((i) => i.json).filter((r) => r && r.raw);
const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const fmtDate = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? String(+m[3]).padStart(2, '0') + ' ' + MON[+m[2] - 1] + ' ' + m[1] : ''; };
const dayDiff = (a, x) => Math.round((new Date(a) - new Date(x)) / 86400000);
const up = (v) => String(v || '').toUpperCase();

// ---------- Projects: progress report image for one client PO. The INPUT DATA block is written by the dashboard from the PO's saved progress
// (client wording only: no prices, suppliers, supplier POs or B/Ls); the team can edit the prompt before generating.
if (b.scope === 'ops_ppo') {
  const pops = $input.all().map((i) => i.json).filter((r) => r && r.uid && r.archived !== true);
  const ppo = pops.find((r) => r.uid === String(b.uid || '')) || null;
  const perr = (m) => [{ json: { ok: false, action: 'error', message: m } }];
  if (!ppo || ppo.rtype !== 'ppo') { return perr('Project PO not found.'); }
  if (!ppo.share_key) { return perr('This PO has no image key yet. Refresh the page and try again.'); }
  if (action === 'email') { return perr('Email is not available for project POs yet. Download the image and attach it to your email.'); }
  const pdata = String(b.data || '').replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ').slice(0, 8000);
  if (!/^INPUT DATA:/.test(pdata) && !(action === 'generate' && String(b.prompt || '').trim())) { return perr('No progress data was sent.'); }
  const PT = [
    "Create ONE premium, high-resolution, portrait corporate ORDER PROGRESS REPORT infographic (about 2:3 aspect ratio) for Acme Trading LLC, Dubai. The attached image is the official ACME TRADING logo. The report shows the progress of one client purchase order for industrial piping material (pipes, fittings, flanges).",
    "",
    "1. DESIGN AND VISUAL STYLE: clean, bright, premium corporate report on a white background (only very light grey tints), suitable for international clients. Acme red (#D71920) is the only accent colour: icons, progress ring, section tabs and highlights are red; text is near-black or dark grey; lines, dividers and table borders are light grey. Do not use navy or dark blue anywhere except inside the photograph. Every card is white with thin light-grey borders and slightly rounded corners, and starts with a red section tab on its top-left edge: a solid red label with a slanted right end containing a white line icon and the heading in bold white uppercase. Tables have bold dark column headers, thin light-grey row separators and clearly aligned values. Status values are small rounded pills: green for DELIVERED, COLLECTED or READY FOR COLLECTION, red for SHIPPED, ON THE ROAD or ARRIVED AT PORT, light grey for everything else. Modern, highly readable sans-serif typography; consistent margins and alignment; no unnecessary decoration and no invented information.",
    "",
    "2. HERO (top ~22%): photorealistic, bright daylight photograph of a tidy steel-pipe stockyard with neatly stacked seamless steel pipes and pipe fittings; the photograph fades softly into white on the left and at the bottom, leaving a clean white area on the left for branding and headings. OFFICIAL LOGO: place the attached ACME TRADING logo in the top-left corner, including both the ACME symbol and the words ACME TRADING; preserve its exact design, proportions, lettering and original colours; do not redesign, recreate, recolour or distort it; keep it at a modest size with breathing space. MAIN TITLE on two lines in a heavy bold uppercase sans-serif of the same size: \"ORDER\" in near-black and \"PROGRESS\" in Acme red, with a short thick red underline below. Below the title show the client name with a red building icon, the PO number with a red document icon and the report date with a red calendar icon, in dark grey text; if a required date is given, add it as REQUIRED BY.",
    "",
    "3. ORDER SUMMARY CARD (section tab: ORDER SUMMARY): four equal tiles in one row: OVERALL PROGRESS (the percentage, large, inside a red circular progress ring filled to that percentage), ITEMS DELIVERED, SHIPMENTS TO YOU, BEHIND SCHEDULE (the number in red when above 0, in green when 0), each with its short caption below. Under the tiles: one thin horizontal stacked bar split by the line-item status counts given, with a small legend (status name and count) beneath it.",
    "",
    "4. SHIPMENTS CARD (section tab: SHIPMENTS TO YOU): a table with exactly the columns and rows given. Leave this card out completely if the data says NONE.",
    "",
    "5. STILL TO SHIP CARD (section tab: STILL TO SHIP): a table with exactly the columns and rows given; late due dates and red remarks are printed in red. If the data says ALL SHIPPED, show one green line: ALL ITEMS HAVE BEEN SHIPPED.",
    "",
    "6. NOTE (only if a note is given): a slim white card with a red left border, the small red heading NOTE FROM ACME TRADING & FITTINGS and the note text exactly as written.",
    "",
    "7. FOOTER: on the white background at the very bottom, centred text in widely letter-spaced uppercase on two lines: first line \"ACME TRADING LLC\" in dark grey; second line \"SMART. SIMPLE. CONNECTED.\" with \"IN STOCK.\" in dark grey and \"ON TIME.\" in red. A thin red horizontal line on each side of the text, and a few bold red diagonal stripes in the bottom-right corner. No phone numbers, websites, email addresses or social media.",
    "",
    "ORDER OF SECTIONS: 1. hero with logo, ORDER PROGRESS title, client, PO and report date; 2. ORDER SUMMARY; 3. SHIPMENTS TO YOU; 4. STILL TO SHIP; 5. note; 6. letter-spaced slogan footer.",
    "",
    "DATA RULES: use only the INPUT DATA below, spelled exactly as written in plain English letters. Do not invent, round or change any number, percentage, date, material name or status, and do not add rows. Never show prices, costs, supplier names, supplier PO numbers, bill of lading or container numbers. If a field says TO BE CONFIRMED, print it as written. Keep all text sharp, correctly spelled and readable."
  ].join('\n');
  const pPrompt = PT + '\n\n' + pdata;
  const pCustom = String(b.prompt || '').trim();
  const pFinal = action === 'generate' && pCustom ? pCustom.slice(0, 30000) : pPrompt;
  const pBase = { ok: true, action, code: 'PO-' + up(ppo.number).replace(/[^A-Z0-9]/g, '').slice(0, 30), key: ppo.share_key, model: MODEL, prompt: pFinal, page: 1, page_prompt: pFinal };
  if (action !== 'generate') { return [{ json: Object.assign({}, pBase, { prompt: pPrompt }) }]; }
  const psd = $getWorkflowStaticData('global');
  if (!psd.logoPng) { return perr('Logo missing: run publish-dashboard.py.'); }
  return [{ json: pBase, binary: { logo: { data: psd.logoWidePng || psd.logoPng, mimeType: 'image/png', fileName: 'company-logo.png', fileExtension: 'png' } } }];
}

// ---------- Export Distribution: one shipment (B/L) image for the client ----------
if (b.scope === 'ops_bl') {
  const ops = $input.all().map((i) => i.json).filter((r) => r && r.uid && r.archived !== true);
  const byU = (u) => ops.find((r) => r.uid === u) || null;
  const bl = byU(String(b.uid || ''));
  const oerr = (m) => [{ json: { ok: false, action: 'error', message: m } }];
  if (!bl || bl.rtype !== 'bl' || bl.module !== 'export') { return oerr('Export B/L not found.'); }
  if (!bl.share_key) { return oerr('This B/L has no image key yet. Edit and save it once, then try again.'); }
  const dn = byU(bl.parent_uid), po = dn ? byU(dn.parent_uid) : null, client = po ? byU(po.parent_uid) : null;
  const oNow = new Date(Date.now() + 4 * 3600000);
  const oToday = String(oNow.getUTCDate()).padStart(2, '0') + ' ' + MON[oNow.getUTCMonth()] + ' ' + oNow.getUTCFullYear();
  const MODEN = { sea: 'SEA', air: 'AIR', breakbulk: 'BREAKBULK' };
  const MANUALN = { booked: 'BOOKED', departed: 'DEPARTED', in_transit: 'IN TRANSIT', arrived: 'ARRIVED', delayed: 'DELAYED', delivered: 'DELIVERED' };
  // Tracking from the cache (sea B/Ls), else the status typed by the team.
  const R = up(bl.number);
  const rows = [];
  cacheRows.forEach((r) => { if (r.bl_no === R) { try { rows.push(JSON.parse(r.raw)); } catch (e) { /* skip */ } } });
  const boxes = {};
  rows.forEach((o) => { const x = o.bill_of_lading || {}; if (x.cntr_no && (!boxes[x.cntr_no] || x.carrier_no !== 'AUTO')) { boxes[x.cntr_no] = o; } });
  const s = bl.mode === 'sea' ? shipping(bl.number) : null;
  let etd = null, carrier = bl.carrier || '';
  // Full journey from Portcast (all containers merged): carrier, ports, transshipments, milestones, next step.
  let ox = {};
  Object.values(boxes).forEach((o) => { const x = o.bill_of_lading || {}; const bm = o.bill_of_lading_bookmark || {}; if (!ox.pol_name && x.pol_name) { ox = x; } const d = x.pol_actual_departure_lt || x.pol_actual_departure_lt_from_ais; if (d && (!etd || d < etd)) { etd = d; } if (!carrier && x.carrier_no && x.carrier_no !== 'AUTO') { carrier = x.carrier_no; } if (!carrier && bm.derived_carrier_no) { carrier = bm.derived_carrier_no; } });
  const place = (e) => up(e.port_name || e.location_raw || '');
  const when = (e) => e.event_time || e.event_time_estimated || '';
  const evSeen = {};
  const evs = [];
  Object.values(boxes).forEach((o) => { (o.container_event_list || []).forEach((e) => { const k = e.event_type_code + '|' + place(e) + '|' + String(when(e)).slice(0, 10); if (!evSeen[k] && when(e)) { evSeen[k] = 1; evs.push(e); } }); });
  evs.sort((a, c) => new Date(when(a)) - new Date(when(c)));
  const evDone = evs.filter((e) => e.event_time);
  const evNext = evs.filter((e) => !e.event_time && e.event_time_estimated && new Date(e.event_time_estimated) > new Date(Date.now() - 86400000));
  const loadEv = evDone.find((e) => e.event_type_code === 'LOAD' && e.location_type_code === 'POL');
  const podEv = evs.filter((e) => e.location_type_code === 'POD').pop();
  const oOrigin = up(ox.pol_name || (s && s.from) || '');
  const oDest = up(ox.pod_name || ox.place_of_delivery_name || (s && s.to) || (podEv && place(podEv)) || '');
  const oEtd = etd ? 'DEPARTED ' + fmtDate(etd) : (loadEv ? 'LOADED ' + fmtDate(loadEv.event_time) : (ox.pol_scheduled_departure_lt ? 'SCHEDULED ' + fmtDate(ox.pol_scheduled_departure_lt) : 'TO BE CONFIRMED'));
  const tsPorts = [];
  evs.forEach((e) => { if (e.location_type_code === 'POT' && place(e) && !tsPorts.includes(place(e))) { tsPorts.push(place(e)); } });
  const EVN = { PICKUP: 'EMPTY CONTAINER PICKED UP', GATEIN: 'GATE IN AT TERMINAL', LOAD: 'LOADED ON VESSEL', DEPART: 'VESSEL DEPARTED', ARRIVE: 'VESSEL ARRIVED', UNLOAD: 'UNLOADED FROM VESSEL', DISCHARGE: 'DISCHARGED', GATEOUT: 'GATE OUT', DELIVER: 'DELIVERED', RETURN: 'EMPTY CONTAINER RETURNED' };
  const evName = (e) => EVN[e.event_type_code] || up(e.event_type_name || e.event_type_code);
  const EVF = { ARRIVE: 'VESSEL ARRIVAL', DEPART: 'VESSEL DEPARTURE', LOAD: 'LOADING ON VESSEL', UNLOAD: 'UNLOADING', DISCHARGE: 'DISCHARGE', GATEOUT: 'GATE OUT', DELIVER: 'DELIVERY', RETURN: 'EMPTY CONTAINER RETURN' };
  const estName = (e) => EVF[e.event_type_code] || evName(e);
  const vesselOf = (e) => (e.vessel_imo || /\s/.test(String(e.vessel_name || '')) ? up(e.vessel_name) : '');
  const evLine = (e, est) => '   - ' + fmtDate(when(e)) + (est ? ' (ESTIMATED)' : '') + ' | ' + (est ? estName(e) : evName(e)) + ' | ' + place(e) + ' | ' + (vesselOf(e) || '-');
  const lastDone = evDone[evDone.length - 1], firstNext = evNext[0];
  const journey = evDone.slice(-6).map((e) => evLine(e, false)).concat(evNext.slice(0, 2).map((e) => evLine(e, true)));
  const CARR = { MSCU: 'MSC', MEDU: 'MSC', MAEU: 'MAERSK', CMDU: 'CMA CGM', COSU: 'COSCO', HLCU: 'HAPAG-LLOYD', ONEY: 'ONE', OOLU: 'OOCL', EGLV: 'EVERGREEN', ZIMU: 'ZIM', HDMU: 'HMM', PCIU: 'PIL', WHLC: 'WAN HAI', YMLU: 'YANG MING', ESPU: 'EMIRATES SHIPPING LINE', SMLM: 'SM LINE' };
  let status = MANUALN[bl.status] || 'STATUS TO BE CONFIRMED', eta = bl.rdate ? fmtDate(bl.rdate) : 'TO BE CONFIRMED', delay = '';
  if (s) {
    status = s.rank >= 5 ? 'ARRIVED' : (s.rank === 4 ? (s.tsPort ? 'IN TRANSIT - AT ' + up(s.tsPort) + ' (TRANSSHIPMENT)' : 'IN TRANSIT') : 'BOOKED - AT PORT OF LOADING');
    eta = s.rank >= 5 && s.ata ? 'ARRIVED ' + fmtDate(s.ata) : (s.eta ? fmtDate(s.eta) : 'TO BE CONFIRMED');
    if (s.rank < 5 && s.eta && s.first && dayDiff(s.eta, s.first) >= 1) { delay = '+' + dayDiff(s.eta, s.first) + ' DAYS VS FIRST ETA'; status = status === 'IN TRANSIT' ? 'DELAYED' : status; }
  }
  if (/TO BE CONFIRMED/.test(eta) && ox.pod_scheduled_arrival_lt) { eta = fmtDate(ox.pod_scheduled_arrival_lt) + ' (SCHEDULED)'; }
  const boxLines = Object.keys(boxes).sort().map((n, i) => {
    const o = boxes[n], md = o.container_metadata || {};
    const ev = (o.container_event_list || []).filter((x) => x.event_time).sort((x, y) => new Date(x.event_time) - new Date(y.event_time));
    const last = ev[ev.length - 1];
    const c = up(last && last.event_type_code), x = o.bill_of_lading || {};
    const st = (x.pod_actual_arrival_lt || x.pod_actual_arrival_lt_from_ais) ? 'ARRIVED' : (/UNLOAD|DISCHARGE/.test(c) ? 'TRANSSHIPMENT' : (/LOAD|DEPART|ARRIV/.test(c) ? 'IN TRANSIT' : 'AT ORIGIN'));
    return '   - ' + (i + 1) + ' | ' + n + ' | ' + (md.external_length_ft ? Math.round(md.external_length_ft) + 'FT' + (md.external_height_ft > 9 ? ' HC' : '') : '-') + ' | ' + st;
  });
  const OTEMPLATE = [
    'Create ONE single portrait corporate shipment-update infographic image (about 2:3) for a client of Acme Trading LLC, Dubai.',
    '',
    'STYLE: premium, clean, executive logistics report. Dark navy blue, bright red, white, light blue and light grey palette; green, orange, blue and grey only for status indicators. Modern sans-serif typography with strong hierarchy, rounded white cards, subtle shadows, thin borders, consistent spacing, professional line icons (ship, container, calendar, location pin, document). Sharp, readable text. No clutter, no decorative filler, no invented content.',
    '',
    'LAYOUT (top to bottom):',
    '1. HERO (top ~28%): photorealistic container port at golden hour (cranes, container ship, water reflections) with a clear area on the left. Company logo top-left exactly as attached (do not redraw or recolour it). Large title: first word "SHIPMENT" in bold navy, second word "UPDATE" in red brush style with a red accent stroke. Below: the client name and the report date with a calendar icon.',
    '2. SHIPMENT CARD: a wide white card with a row of labelled fields: CLIENT, CLIENT PO, TAX INVOICE, B/L NUMBER, CARRIER, MODE.',
    '3. ROUTE CARD: origin port on the left, destination port on the right, joined by a dashed route line; show each transshipment port as a small labelled stop on the line, and a ship icon positioned according to the current position; under the ports show ETD and ETA. Show the current status as a large coloured status badge (green = arrived, blue = in transit, red = delayed, grey = booked). Under the badge show CURRENT POSITION and NEXT STEP as two short lines. If a delay is given, show it in red under the ETA.',
    '4. JOURNEY CARD (only if journey rows are given): a vertical timeline of milestones, oldest at the top; each row shows date, event, location and vessel (if any). Completed steps use a filled dot; steps marked ESTIMATED use a hollow dot and the word ESTIMATED.',
    '5. CONTAINERS CARD (only if container rows are given): a clean table with columns S.NO | CONTAINER | SIZE | STATUS and coloured status dots.',
    '6. Footer strip in navy: "ACME TRADING LLC - RELIABLE MATERIALS FOR A STRONGER TOMORROW".',
    '',
    'DATA RULES: use exactly the INPUT DATA below, spelled exactly as written in plain English letters. Do not invent numbers, dates, names, vessels, ports, statuses or containers. If a field says TO BE CONFIRMED, print it as written. Never print the words NOT PROVIDED: leave out only that field and keep the rest of its card.'
  ].join('\n');
  // ---- Many containers on one B/L: per-container state; if they have split (different vessels / ports / progress) group them ----
  const atDest = (e) => ['POD', 'DEL', 'POD_DEST', 'FND'].includes(e.location_type_code);
  const cInfo = Object.keys(boxes).sort().map((n) => {
    const o = boxes[n], x = o.bill_of_lading || {}, md = o.container_metadata || {};
    const ev = (o.container_event_list || []).filter((e) => e.event_time).sort((a, c) => new Date(a.event_time) - new Date(c.event_time));
    const last = ev[ev.length - 1], lastLoad = ev.filter((e) => e.event_type_code === 'LOAD').pop();
    const code = up(last && last.event_type_code);
    let st;
    if (ev.some((e) => e.event_type_code === 'RETURN')) { st = 'EMPTY RETURNED'; }
    else if (ev.some((e) => /GATEOUT|DELIVER/.test(e.event_type_code) && atDest(e))) { st = 'DELIVERED'; }
    else if (x.pod_actual_arrival_lt || x.pod_actual_arrival_lt_from_ais || ev.some((e) => /ARRIVE|UNLOAD|DISCHARGE/.test(e.event_type_code) && atDest(e))) { st = 'ARRIVED'; }
    else if (/UNLOAD|DISCHARGE/.test(code)) { st = 'AT TRANSSHIPMENT'; }
    else if (/LOAD|DEPART|ARRIV/.test(code)) { st = 'AT SEA'; }
    else { st = 'AT ORIGIN'; }
    const where = last ? place(last) : '', vsl = lastLoad ? vesselOf(lastLoad) : '';
    const etaC = x.pod_predicted_arrival_lt || x.pod_scheduled_arrival_lt || '';
    const size = md.external_length_ft ? Math.round(md.external_length_ft) + 'FT' + (md.external_height_ft > 9 ? ' HC' : '') : '-';
    return { n, o, st, where, vsl, etaC, size, key: st + '|' + (st === 'AT SEA' ? vsl : where) };
  });
  const gMap = {};
  cInfo.forEach((c) => { (gMap[c.key] = gMap[c.key] || []).push(c); });
  const groups = Object.values(gMap).sort((a, c) => c.length - a.length);
  const split = groups.length > 1;
  const LET = 'ABCDEFGH';
  const grpOf = (c) => LET[groups.findIndex((g) => g.includes(c))] || '';
  const cnt = {};
  cInfo.forEach((c) => { cnt[c.st] = (cnt[c.st] || 0) + 1; });
  const cSummary = cInfo.length > 1 ? cInfo.length + ' CONTAINERS: ' + Object.keys(cnt).map((k) => cnt[k] + ' ' + k).join(', ') : '';
  const etas = cInfo.map((c) => c.etaC).filter(Boolean).sort();
  const etaRange = split && etas.length > 1 && fmtDate(etas[0]) !== fmtDate(etas[etas.length - 1]) ? fmtDate(etas[0]) + ' - ' + fmtDate(etas[etas.length - 1]) : '';
  const groupLines = split ? groups.slice(0, 4).map((g, i) => '   - GROUP ' + LET[i] + ' | ' + g.length + ' CONTAINER' + (g.length > 1 ? 'S' : '') + ' | ' + g[0].st + (g[0].st === 'AT SEA' && g[0].vsl ? ' ON ' + g[0].vsl : (g[0].where ? ' AT ' + g[0].where : '')) + ' | ETA ' + (g[0].etaC ? fmtDate(g[0].etaC) : 'TO BE CONFIRMED')) : [];
  // Current position, next step and journey follow the largest group (all containers when they travel together).
  const mainG = split ? groups[0] : cInfo;
  const mSeen = {}, mEvs = [];
  mainG.forEach((c) => (c.o.container_event_list || []).forEach((e) => { const k = e.event_type_code + '|' + place(e) + '|' + String(when(e)).slice(0, 10); if (!mSeen[k] && when(e)) { mSeen[k] = 1; mEvs.push(e); } }));
  mEvs.sort((a, c) => new Date(when(a)) - new Date(when(c)));
  const mDone = mEvs.filter((e) => e.event_time), mNext = mEvs.filter((e) => !e.event_time && e.event_time_estimated && new Date(e.event_time_estimated) > new Date(Date.now() - 86400000));
  const mLast = mDone[mDone.length - 1], mFirst = mNext[0];
  const jRows = mDone.slice(-6).map((e) => evLine(e, false)).concat(mNext.slice(0, 2).map((e) => evLine(e, true)));
  const curTxt = mLast ? evName(mLast) + ' AT ' + place(mLast) + ' ON ' + fmtDate(mLast.event_time) : 'TO BE CONFIRMED';
  const nextTxt = mFirst ? estName(mFirst) + ' AT ' + place(mFirst) + (vesselOf(mFirst) ? ' ON ' + vesselOf(mFirst) : '') + ' (ESTIMATED ' + fmtDate(mFirst.event_time_estimated) + ')' : 'TO BE CONFIRMED';
  const cRows = cInfo.slice(0, 10).map((c, i) => '   - ' + (i + 1) + ' | ' + c.n + ' | ' + c.size + ' | ' + c.st + (split ? ' (GROUP ' + grpOf(c) + ')' : '')).concat(cInfo.length > 10 ? ['   - ... AND ' + (cInfo.length - 10) + ' MORE CONTAINERS (FULL LIST IN THE EMAIL)'] : []);
  const ODATA = [
    'INPUT DATA:',
    '- Client: "' + up((client && client.name) || 'NOT PROVIDED') + '"',
    '- Report date: "' + oToday + '"',
    '- Origin: "' + (oOrigin || 'NOT PROVIDED') + '"; Destination: "' + (oDest || 'TO BE CONFIRMED') + '"',
    '- Transshipment ports (in order): ' + (tsPorts.length ? tsPorts.map((p) => '"' + p + '"').join(', ') : 'NONE'),
    '- ETD: "' + oEtd + '"; ETA: "' + eta + '"' + (delay ? '; Delay: "' + delay + '"' : ''),
    '- Current position' + (split ? ' (largest group)' : '') + ': "' + curTxt + '"',
    '- Next step' + (split ? ' (largest group)' : '') + ': "' + nextTxt + '"',
    '- Journey' + (split ? ' of the largest group' : '') + ' (DATE | EVENT | LOCATION | VESSEL):' + (jRows.length ? '' : ' NOT PROVIDED'), ...jRows,
    cSummary ? '- Container summary: "' + cSummary + '"' + (etaRange ? '; ETA range: "' + etaRange + '"' : '') : '- Container summary: NOT PROVIDED',
    split ? '- Container groups (GROUP | CONTAINERS | POSITION | ETA):' : '- Container groups: NONE (all containers travel together)', ...groupLines,
    '- Containers (S.NO | CONTAINER | SIZE | STATUS):' + (cRows.length ? '' : ' NOT PROVIDED'), ...cRows,
  ].join('\n');
  const OTEMPLATE2 = [
    "Create ONE premium, high-resolution, portrait corporate ORDER UPDATE infographic (about 2:3 aspect ratio) for Acme Trading LLC, Dubai. The attached image is the official ACME TRADING logo.",
    "",
    "1. DESIGN AND VISUAL STYLE: premium, modern, professional logistics report suitable for international clients. Main background: steel grey (no dark-blue background areas). Information cards: white with rounded corners, subtle shadows and thin light-grey borders. Typography: modern, highly readable sans-serif. Headings: bold dark navy blue. Accent colours: Acme red, navy blue, white and light grey. Status indicators: green, blue, orange or grey as appropriate. Professional icons for containers, ships, locations, calendars and milestones. Consistent margins, alignment, spacing and visual hierarchy. No unnecessary decoration and no invented information.",
    "",
    "2. HERO (top ~30%): photorealistic container port at golden hour with a large container ship loaded with containers, port cranes, an industrial terminal and a sunset reflecting on the water, with a clear, light area on the left for branding and headings. OFFICIAL LOGO: place the attached ACME TRADING logo in the top-left corner, including both the ACME symbol and the words ACME TRADING; preserve its exact design, proportions, lettering and original colours; do not redesign, recreate, recolour or distort it; keep it at a modest size with breathing space. MAIN TITLE on two lines: ORDER / UPDATE. Both words use the same bold, uppercase, dark navy-blue sans-serif font, with the same size, weight and colour; no red brush-style lettering. Below the title show the client name with a person icon and the report date with a calendar icon.",
    "",
    "3. CONTAINERS CARD: a wide white rounded card immediately below the hero. Heading: CONTAINERS. A professional table with the columns S.NO | CONTAINER | SIZE | STATUS, with a small coloured status dot (blue = in transit, green = arrived/delivered, orange = transshipment, grey = at origin). Do NOT show any card with CLIENT / CLIENT PO / TAX INVOICE / B/L NUMBER / CARRIER / MODE. Show the containers table only once. If a container summary is given, show it as one short line above the table (with the ETA range if given).",
    "",
    "4. ROUTE TRACKING CARD: a wide white rounded card. Origin and destination with location-pin icons, joined by a horizontal dashed blue route line; each transshipment port is a smaller labelled stop marker on the line; a blue container-ship icon marks the current position. Under the origin show ETD and its value; under the destination show ETA and its value, and if a delay is given show it in small red text under the ETA. Do NOT display any large status badge or red status banner. Below the route line add a thin horizontal divider and two information rows with blue icons and labels and dark description text: CURRENT POSITION and NEXT STEP. If container groups are given (the containers have split up), add one compact row per group below them (group letter, number of containers, position and vessel, ETA); CURRENT POSITION, NEXT STEP and the journey then describe the largest group.",
    "",
    "5. JOURNEY TIMELINE CARD (only if journey rows are given): a large white rounded card. Heading: JOURNEY. A professional table with the columns DATE | EVENT | LOCATION | VESSEL. A thin vertical blue line connects all milestones in the date column; completed milestones use filled dark-blue dots; estimated milestones use hollow blue dots, with the date in blue and the word ESTIMATED. Subtle horizontal row separators and clear column alignment. Dates and vessel names fully visible, never clipped.",
    "",
    "6. FOOTER: a full-width, solid black strip (#000000) at the bottom with centred, bold, uppercase white (#FFFFFF) text exactly: \"ACME TRADING LLC - RELIABLE MATERIALS FOR A STRONGER TOMORROW\". No email addresses, phone numbers, websites or social media icons.",
    "",
    "ORDER OF SECTIONS: 1. hero with logo, ORDER UPDATE title, client and report date; 2. CONTAINERS card; 3. ROUTE TRACKING card; 4. JOURNEY card; 5. black footer.",
    "",
    "DATA RULES: use only the INPUT DATA below, spelled exactly as written in plain English letters. Do not invent or modify dates, vessel names, ports, container numbers or statuses. If a field says TO BE CONFIRMED, print it as written. Never print the words NOT PROVIDED: leave out only that field and keep the rest of its card. Keep all text sharp, correctly spelled and readable. Prioritise readability, precise typography, correct branding and consistent alignment over decorative effects."
  ].join('\n');
  // ---- Air (and breakbulk until vessel tracking): details typed on the B/L page (extra._man), status + ETA set by hand ----
  let man = {};
  try { const xe = bl.extra ? JSON.parse(bl.extra) : {}; man = (xe && xe._man) || {}; } catch (e) { man = {}; }
  const isAir = bl.mode === 'air', isMan = bl.mode !== 'sea';
  const manVia = String(man.via || '').split(/[,;\/]+/).map((v) => up(v.trim())).filter(Boolean);
  const manEtd = man.etd ? (/^(departed|in_transit|arrived|delivered|delayed)$/.test(bl.status || '') ? 'DEPARTED ' : 'SCHEDULED ') + fmtDate(man.etd) : 'TO BE CONFIRMED';
  const stepIdx = { booked: 0, departed: 1, in_transit: 1, delayed: 1, arrived: 2, delivered: 3 }[bl.status];
  const STEPS = isAir ? ['BOOKED', 'DEPARTED', 'ARRIVED', 'DELIVERED'] : ['BOOKED', 'SAILED', 'ARRIVED', 'DELIVERED'];
  const stepLines = STEPS.map((x, i) => '   - ' + x + ' | ' + (stepIdx == null ? 'UPCOMING' : (i < stepIdx ? 'DONE' : (i === stepIdx ? 'CURRENT' : 'UPCOMING'))));
  const AIR_T = [
    "Create ONE premium, high-resolution, portrait corporate ORDER UPDATE infographic (about 2:3 aspect ratio) for Acme Trading LLC, Dubai. The attached image is the official ACME TRADING logo. This is an AIR FREIGHT shipment.",
    "",
    "1. DESIGN AND VISUAL STYLE: premium, modern, professional logistics report suitable for international clients. Main background: steel grey (no dark-blue background areas). Information cards: white with rounded corners, subtle shadows and thin light-grey borders. Typography: modern, highly readable sans-serif. Headings: bold dark navy blue. Accent colours: Acme red, navy blue, white and light grey. Status indicators: green, blue, orange or grey as appropriate. Professional icons. Consistent margins, alignment, spacing and visual hierarchy. No unnecessary decoration and no invented information.",
    "",
    "2. HERO (top ~30%): photorealistic large wide-body cargo aircraft flying in the sky above the clouds at golden hour, warm sunlight on the fuselage, with a clear, light area of sky on the left for branding and headings. OFFICIAL LOGO: place the attached ACME TRADING logo in the top-left corner, including both the ACME symbol and the words ACME TRADING; preserve its exact design, proportions, lettering and original colours; do not redesign, recreate, recolour or distort it; keep it at a modest size with breathing space. MAIN TITLE on two lines: ORDER / UPDATE. Both words use the same bold, uppercase, dark navy-blue sans-serif font, with the same size, weight and colour; no red brush-style lettering. Below the title show the client name with a person icon and the report date with a calendar icon.",
    "",
    "3. AIR SHIPMENT CARD: a wide white rounded card immediately below the hero. Heading: AIR SHIPMENT. A row of labelled fields with icons: AIRLINE, FLIGHT, PIECES, GROSS WEIGHT, VOLUME (only the ones given). Do NOT show client PO, tax invoice or air waybill numbers.",
    "",
    "4. ROUTE CARD: a wide white rounded card. Origin airport and destination airport with location-pin icons, joined by a curved dashed blue flight path; each transit airport is a smaller labelled stop; a blue aircraft icon marks the progress (at the origin before departure, on the path in flight, at the destination after arrival). Under the origin show ETD and its value; under the destination show ETA and its value, and if a delay is given show it in small red text under the ETA. Do NOT display any large status badge or red banner. Below: a thin divider and one row with a blue icon: CURRENT STATUS.",
    "",
    "5. PROGRESS CARD: a white rounded card. Heading: SHIPMENT PROGRESS. A horizontal four-step tracker using the progress steps given: completed steps with filled dark-blue dots and a solid line, the current step highlighted in blue, upcoming steps with hollow grey dots.",
    "",
    "6. FOOTER: a full-width, solid black strip (#000000) at the bottom with centred, bold, uppercase white (#FFFFFF) text exactly: \"ACME TRADING LLC - RELIABLE MATERIALS FOR A STRONGER TOMORROW\". No email addresses, phone numbers, websites or social media icons.",
    "",
    "ORDER OF SECTIONS: 1. hero with logo, ORDER UPDATE title, client and report date; 2. AIR SHIPMENT card; 3. ROUTE card; 4. PROGRESS card; 5. black footer.",
    "",
    "DATA RULES: use only the INPUT DATA below, spelled exactly as written in plain English letters. Do not invent or modify dates, flight or vessel names, airports, ports, quantities or statuses. If a field says TO BE CONFIRMED, print it as written. Never print the words NOT PROVIDED: leave out only that field and keep the rest of its card. Keep all text sharp, correctly spelled and readable."
  ].join('\n');
  const BB_T = [
    "Create ONE premium, high-resolution, portrait corporate ORDER UPDATE infographic (about 2:3 aspect ratio) for Acme Trading LLC, Dubai. The attached image is the official ACME TRADING logo. This is a BREAKBULK sea shipment (no containers).",
    "",
    "1. DESIGN AND VISUAL STYLE: premium, modern, professional logistics report suitable for international clients. Main background: steel grey (no dark-blue background areas). Information cards: white with rounded corners, subtle shadows and thin light-grey borders. Typography: modern, highly readable sans-serif. Headings: bold dark navy blue. Accent colours: Acme red, navy blue, white and light grey. Status indicators: green, blue, orange or grey as appropriate. Professional icons. Consistent margins, alignment, spacing and visual hierarchy. No unnecessary decoration and no invented information.",
    "",
    "2. HERO (top ~30%): photorealistic general-cargo (breakbulk) vessel at a port at golden hour, port cranes loading bundles of steel pipes onto the deck, sunset reflecting on the water, with a clear, light area on the left for branding and headings. OFFICIAL LOGO: place the attached ACME TRADING logo in the top-left corner, including both the ACME symbol and the words ACME TRADING; preserve its exact design, proportions, lettering and original colours; do not redesign, recreate, recolour or distort it; keep it at a modest size with breathing space. MAIN TITLE on two lines: ORDER / UPDATE. Both words use the same bold, uppercase, dark navy-blue sans-serif font, with the same size, weight and colour; no red brush-style lettering. Below the title show the client name with a person icon and the report date with a calendar icon.",
    "",
    "3. CARGO CARD: a wide white rounded card immediately below the hero. Heading: BREAKBULK CARGO. A row of labelled fields with icons: SHIPPING LINE, VESSEL, PACKAGES, GROSS WEIGHT, VOLUME (only the ones given). No containers. Do NOT show client PO, tax invoice or B/L numbers.",
    "",
    "4. ROUTE CARD: a wide white rounded card. Port of loading and port of discharge with location-pin icons, joined by a horizontal dashed blue route line; each transshipment port is a smaller labelled stop; a blue cargo-ship icon marks the progress. Under the origin show ETD; under the destination show ETA, and if a delay is given show it in small red text under the ETA. Do NOT display any large status badge or red banner. Below: a thin divider and one row with a blue icon: CURRENT STATUS.",
    "",
    "5. PROGRESS CARD: a white rounded card. Heading: SHIPMENT PROGRESS. A horizontal four-step tracker using the progress steps given: completed steps with filled dark-blue dots and a solid line, the current step highlighted in blue, upcoming steps with hollow grey dots.",
    "",
    "6. FOOTER: a full-width, solid black strip (#000000) at the bottom with centred, bold, uppercase white (#FFFFFF) text exactly: \"ACME TRADING LLC - RELIABLE MATERIALS FOR A STRONGER TOMORROW\". No email addresses, phone numbers, websites or social media icons.",
    "",
    "ORDER OF SECTIONS: 1. hero with logo, ORDER UPDATE title, client and report date; 2. CARGO card; 3. ROUTE card; 4. PROGRESS card; 5. black footer.",
    "",
    "DATA RULES: use only the INPUT DATA below, spelled exactly as written in plain English letters. Do not invent or modify dates, flight or vessel names, airports, ports, quantities or statuses. If a field says TO BE CONFIRMED, print it as written. Never print the words NOT PROVIDED: leave out only that field and keep the rest of its card. Keep all text sharp, correctly spelled and readable."
  ].join('\n');
  const MDATA = [
    'INPUT DATA:',
    '- Client: "' + up((client && client.name) || 'NOT PROVIDED') + '"',
    '- Report date: "' + oToday + '"',
    '- ' + (isAir ? 'Airline' : 'Shipping line') + ': "' + (up(man.carrier) || (isAir ? 'NOT PROVIDED' : (CARR[carrier] || carrier || 'NOT PROVIDED'))) + '"',
    '- ' + (isAir ? 'Flight' : 'Vessel') + ': "' + (up(man.ref) || 'NOT PROVIDED') + '"',
    '- ' + (isAir ? 'Pieces' : 'Packages') + ': "' + (man.pieces ? up(man.pieces) : 'NOT PROVIDED') + '"',
    '- Gross weight: "' + (man.weight ? up(man.weight) + ' KG' : 'NOT PROVIDED') + '"',
    '- Volume: "' + (man.volume ? up(man.volume) + ' CBM' : 'NOT PROVIDED') + '"',
    '- Origin: "' + (up(man.from) || 'TO BE CONFIRMED') + '"; Destination: "' + (up(man.to) || 'TO BE CONFIRMED') + '"',
    '- ' + (isAir ? 'Transit airports' : 'Transshipment ports') + ' (in order): ' + (manVia.length ? manVia.map((p) => '"' + p + '"').join(', ') : 'NONE'),
    '- ETD: "' + manEtd + '"; ETA: "' + eta + '"' + (bl.status === 'delayed' ? '; Delay: "DELAYED"' : ''),
    '- Current status: "' + status + '"',
    '- Progress steps (STEP | STATE):', ...stepLines,
  ].join('\n');
  const oPrompt0 = isAir ? AIR_T + '\n\n' + MDATA : (bl.mode === 'breakbulk' ? BB_T + '\n\n' + MDATA : OTEMPLATE2 + '\n\n' + ODATA);
  // Footer = the company contact strip (second attached image), replacing the black slogan strip.
  const OLD_FOOT = 'FOOTER: a full-width, solid black strip (#000000) at the bottom with centred, bold, uppercase white (#FFFFFF) text exactly: "ACME TRADING LLC - RELIABLE MATERIALS FOR A STRONGER TOMORROW". No email addresses, phone numbers, websites or social media icons.';
  const NEW_FOOT = 'FOOTER: a full-width WHITE strip at the very bottom with a thin light-grey top border, reproducing the second attached image (the official contact strip): three items centred on one line, separated by thin dark vertical lines, each with a small solid red circular icon (white phone, white globe, white envelope) followed by dark grey text, exactly: "+000 0000 0000" | "www.example.com" | "team@example.com". Spell these exactly; no other text, no slogan, no social media icons.';
  // Design v3 (17 Nov): bright white theme, Acme red accents, red section tabs, letter-spaced slogan footer (user's reference image).
  const STYLE3 = "1. DESIGN AND VISUAL STYLE: clean, bright, premium corporate report on a white background (only very light grey or light-blue tints), suitable for international clients. Acme red (#D71920) is the only accent colour: all icons, location pins, timeline dots, the labels ETD, ETA, CURRENT POSITION and NEXT STEP, and the section tabs are red; text is near-black or dark grey; lines, dividers and table borders are light grey. Do not use navy or dark blue anywhere except inside the photograph. Every card is white with thin light-grey borders and slightly rounded corners, and starts with a red section tab on its top-left edge: a solid red label with a slanted right end containing a white line icon and the heading in bold white uppercase (for example CONTAINERS, ROUTE DETAILS, JOURNEY). Tables have bold dark column headers (with small red icons where suitable), thin light-grey row separators and centred values. Modern, highly readable sans-serif typography; consistent margins and alignment; no unnecessary decoration and no invented information.";
  const HERO3 = {"sea": "2. HERO (top ~30%): photorealistic modern container port in bright daylight under a light-blue sky: a large container ship loaded with colourful containers, blue gantry cranes and calm water; the photograph fades softly into white on the left and at the bottom, leaving a clean white area on the left for branding and headings.", "air": "2. HERO (top ~30%): photorealistic large wide-body cargo aircraft flying in a bright light-blue sky with soft white clouds in daylight; the photograph fades softly into white on the left and at the bottom, leaving a clean white area on the left for branding and headings.", "bb": "2. HERO (top ~30%): photorealistic general-cargo (breakbulk) vessel at a port in bright daylight under a light-blue sky, cranes loading bundles of steel pipes onto the deck, calm water; the photograph fades softly into white on the left and at the bottom, leaving a clean white area on the left for branding and headings."};
  const FOOT3 = "FOOTER: on the white background at the very bottom, centred text in widely letter-spaced uppercase on two lines: first line \"ACME TRADING LLC\" in dark grey; second line \"SMART. SIMPLE. CONNECTED.\" with \"IN STOCK.\" in dark grey and \"ON TIME.\" in red. A thin red horizontal line on each side of the text, and a few bold red diagonal stripes in the bottom-right corner. No phone numbers, websites, email addresses or social media.";
  const OLD_FOOT3 = "FOOTER: a full-width, solid black strip (#000000) at the bottom with centred, bold, uppercase white (#FFFFFF) text exactly: \"ACME TRADING LLC - RELIABLE MATERIALS FOR A STRONGER TOMORROW\". No email addresses, phone numbers, websites or social media icons.";
  const RX3 = [["MAIN TITLE on two lines: ORDER / UPDATE. Both words use the same bold, uppercase, dark navy-blue sans-serif font, with the same size, weight and colour; no red brush-style lettering.", "MAIN TITLE on two lines in a heavy bold uppercase sans-serif of the same size: \"ORDER\" in near-black and \"UPDATE\" in Acme red, with a short thick red underline below."], ["Below the title show the client name with a person icon and the report date with a calendar icon.", "Below the title show the client name with a red building icon and the report date with a red calendar icon, in dark grey text."], ["(blue = in transit, green = arrived/delivered, orange = transshipment, grey = at origin)", "(red = in transit or at sea, green = arrived/delivered, orange = transshipment, grey = at origin)"], ["4. ROUTE TRACKING CARD:", "4. ROUTE DETAILS CARD (section tab: ROUTE DETAILS):"], ["3. ROUTE TRACKING card;", "3. ROUTE DETAILS card;"], ["joined by a horizontal dashed blue route line", "joined by a horizontal dashed light-grey route line"], ["joined by a curved dashed blue flight path", "joined by a curved dashed light-grey flight path"], ["a blue container-ship icon marks the current position", "a red container-ship icon marks the current position"], ["a blue aircraft icon marks the progress", "a red aircraft icon marks the progress"], ["a blue cargo-ship icon marks the progress", "a red cargo-ship icon marks the progress"], ["Under the origin show ETD and its value; under the destination show ETA and its value", "Under the origin show the red label ETD and its value; under the destination show the red label ETA and its value"], ["two information rows with blue icons and labels and dark description text: CURRENT POSITION and NEXT STEP.", "two information rows, each with a red circular acme icon, a red label and dark description text, separated by a thin vertical light-grey line: CURRENT POSITION and NEXT STEP."], ["one row with a blue icon: CURRENT STATUS.", "one row with a red circular acme icon and a red label: CURRENT STATUS."], ["A thin vertical blue line connects all milestones in the date column; completed milestones use filled dark-blue dots; estimated milestones use hollow blue dots, with the date in blue and the word ESTIMATED.", "A thin vertical red line connects all milestones in the date column; completed milestones use filled red dots; estimated milestones use hollow red dots, with the word ESTIMATED under the date."], ["completed steps with filled dark-blue dots and a solid line, the current step highlighted in blue, upcoming steps with hollow grey dots.", "completed steps with filled red dots and a solid red line, the current step highlighted in red, upcoming steps with hollow light-grey dots."], ["ORDER UPDATE title, client and report date;", "ORDER UPDATE title, client and report date;"]];
  let oPrompt = oPrompt0.split(OLD_FOOT3).join(FOOT3)
    .replace(/1\. DESIGN AND VISUAL STYLE:[^\n]*/, STYLE3)
    .replace(/2\. HERO \(top ~30%\): [^\n]*?for branding and headings\./, HERO3[isAir ? 'air' : (bl.mode === 'breakbulk' ? 'bb' : 'sea')])
    .split('5. black footer.').join('5. letter-spaced slogan footer.');
  RX3.forEach((r) => { oPrompt = oPrompt.split(r[0]).join(r[1]); });
  const oCustom = String(b.prompt || '').trim();
  const oFinal = action === 'generate' && oCustom ? oCustom.slice(0, 30000) : oPrompt;
  const oBase = { ok: true, action, code: 'BL-' + R, key: bl.share_key, model: MODEL, prompt: oFinal, page: 1, page_prompt: oFinal };
  // Email to the client (preview / test to me / send): the facts below + the latest generated image, built by "Build Client Email".
  if (action === 'email') {
    const who = $('Check Session (cimg)').first().json;
    return [{ json: { ok: true, action: 'email', scope: 'ops_bl', mode: String(b.action || ''), code: 'BL-' + R, key: bl.share_key,
      note: String(b.note || '').slice(0, 2000), client_emails: String(b.to || '').slice(0, 1000), session_email: String(who._email || ''),
      facts: { today: oToday, client: (client && client.name) || '', client_po: (po && po.number) || '', invoice: (dn && dn.number) || '', bl: R,
        carrier: isMan ? (up(man.carrier) || (isAir ? '' : (CARR[carrier] || carrier || ''))) : (CARR[carrier] || carrier || ''), mode: MODEN[bl.mode] || 'SEA',
        origin: isMan ? up(man.from || '') : oOrigin, dest: isMan ? up(man.to || '') : oDest, ts: isMan ? manVia : tsPorts, etd: isMan ? manEtd : oEtd, eta, delay, status,
        flight: up(man.ref || ''), pieces: man.pieces || '', weight: man.weight || '', volume: man.volume || '', summary: cSummary, groups: groupLines.map((g) => g.replace(/^\s*-\s*/, '')),
        current: isMan ? '' : (curTxt === 'TO BE CONFIRMED' ? '' : curTxt), next: isMan ? '' : (nextTxt === 'TO BE CONFIRMED' ? '' : nextTxt),
        containers: Object.keys(boxes).sort() } } }];
  }
  if (action !== 'generate') { return [{ json: Object.assign({}, oBase, { prompt: oPrompt }) }]; }
  const osd = $getWorkflowStaticData('global');
  if (!osd.logoPng) { return oerr('Logo missing: run publish-dashboard.py.'); }
  const obin = { logo: { data: osd.logoWidePng || osd.logoPng, mimeType: 'image/png', fileName: 'company-logo.png', fileExtension: 'png' } };
  if (false && osd.footerPng) { obin.footer = { data: osd.footerPng, mimeType: 'image/png', fileName: 'company-footer.png', fileExtension: 'png' }; }
  return [{ json: oBase, binary: obin }];
}

// Same shipping logic as the client page (Build Client Update).
function shipping(ref) {
  if (!ref) { return null; }
  const R = up(ref);
  const objs = [];
  cacheRows.forEach((r) => { if (r.bl_no === R || r.cntr_no === R) { try { objs.push(JSON.parse(r.raw)); } catch (e) { /* skip */ } } });
  if (!objs.length) { return null; }
  const byBox = {};
  objs.forEach((o) => { const bl = o.bill_of_lading || {}; const k = bl.cntr_no || Math.random(); if (!byBox[k] || (bl.bl_no && !(byBox[k].bill_of_lading || {}).bl_no)) { byBox[k] = o; } });
  let eta = null, first = null, ata = null, vessel = null, from = null, to = null, tsPort = null;
  const states = Object.values(byBox).map((o) => {
    const bl = o.bill_of_lading || {};
    const e = bl.pod_predicted_arrival_lt || bl.pod_scheduled_arrival_lt || null;
    if (e && (!eta || e > eta)) { eta = e; }
    const f = bl.pod_scheduled_arrival_lt_first_seen;
    if (f && (!first || f < first)) { first = f; }
    const a = bl.pod_actual_arrival_lt || bl.pod_actual_arrival_lt_from_ais;
    if (a && (!ata || a > ata)) { ata = a; }
    from = from || bl.pol_name; to = to || bl.pod_name;
    const ev = (o.container_event_list || []).filter((x) => x.event_time).sort((x, y) => new Date(x.event_time) - new Date(y.event_time));
    const last = ev[ev.length - 1];
    const loads = ev.filter((x) => /^LOAD$/i.test(x.event_type_code || '') && x.vessel_name);
    if (loads.length) { vessel = loads[loads.length - 1].vessel_name; }
    const c = up(last && last.event_type_code);
    const ends = [bl.pod, bl.place_of_delivery].filter(Boolean);
    if (a) { return 'arrived'; }
    if (!last) { return 'origin'; }
    if (/GATE_?OUT|DELIVER|RETURN/.test(c)) { return 'arrived'; }
    if (/UNLOAD|DISCHARGE/.test(c)) { if (ends.includes(last.port_code)) { return 'arrived'; } tsPort = last.port_name || tsPort; return 'transship'; }
    if (/^ARRIV/.test(c) && ends.includes(last.port_code)) { return 'arrived'; }
    if (/^(LOAD|DEPART|DEPARTURE|ARRIVE|ARRIVAL)$/.test(c)) { return 'sea'; }
    return 'origin';
  });
  const rank = states.every((x) => x === 'arrived') ? 5 : (states.some((x) => x === 'sea' || x === 'transship' || x === 'arrived') ? 4 : 3);
  return { rank, eta, first, ata, vessel, from, to, tsPort: states.includes('transship') ? tsPort : null };
}

const STAGES = ['ORDER PLACED', 'IN PRODUCTION', 'THIRD-PARTY INSPECTION', 'READY FOR SHIPMENT', 'ON THE WAY TO DUBAI', 'ARRIVED IN DUBAI', 'QC PASSED AT ACME', 'DELIVERED TO SITE'];
const DOTS = ['grey', 'orange', 'orange', 'blue', 'blue', 'blue', 'green', 'green'];
const MANUAL = { placed: 0, production: 1, inspection: 2, ready: 3, shipped: 4, arrived: 5, qc: 6, delivered: 7 };
const imports = legs.filter((l) => l.kind === 'import').sort((x, y) => String(x.party || '').localeCompare(String(y.party || '')) || String(x.createdAt || '').localeCompare(String(y.createdAt || '')));
const rows = imports.map((l) => {
  const s = l.mode === 'sea' ? shipping(l.ref_number) : null;
  let auto = s ? s.rank : 0;
  if (l.mode !== 'sea') { auto = l.manual_status === 'delivered' ? 5 : (['dispatched', 'in_transit'].includes(l.manual_status) ? 4 : 0); }
  return { l, s, rank: Math.max(MANUAL[l.stage] != null ? MANUAL[l.stage] : 0, auto), items: Number(l.items) > 0 ? Number(l.items) : 0 };
});
const useItems = rows.some((r) => r.items > 0);
const W = (r) => (useItems ? r.items : 1);
const total = rows.reduce((a, r) => a + W(r), 0);
const delivered = rows.filter((r) => r.rank >= 7).reduce((a, r) => a + W(r), 0);
const pct = total ? Math.round((delivered / total) * 100) : 0;
const unit = useItems ? 'LINE ITEMS' : 'SHIPMENTS';

const values = {};
imports.forEach((l) => { if (Number(l.value) > 0) { const c = up(l.currency || 'USD'); values[c] = (values[c] || 0) + Number(l.value); } });
const money = (c, v) => (c === 'USD' ? '$' : c + ' ') + (v >= 1e6 ? (Math.round(v / 1e5) / 10) + ' M' : (v >= 1e3 ? Math.round(v / 1e3) + ' K' : String(Math.round(v))));
const valueText = Object.keys(values).map((c) => money(c, values[c])).join(' + ');
const qtyText = imports.map((l) => l.quantity).filter(Boolean).join(' | ');

const now = new Date(Date.now() + 4 * 3600000);
const today = String(now.getUTCDate()).padStart(2, '0') + ' ' + MON[now.getUTCMonth()] + ' ' + now.getUTCFullYear();
const title = up(proj.title || proj.name || proj.code);
const sub = [proj.client, proj.client_po ? 'PO ' + proj.client_po : ''].filter(Boolean).join(' - ').toUpperCase();
const site = up(proj.site || ((proj.client || 'Client') + ' project site'));
const suppliers = [];
imports.forEach((l) => { const k = up(l.party || 'Supplier') + ' | ' + up(l.country || 'NOT PROVIDED'); if (!suppliers.includes(k)) { suppliers.push(k); } });

const stepDefs = [['SUPPLIER PRODUCTION', 3], ['SHIPMENT TO RECEIVING HUB', 5], ['RECEIPT & QUALITY CHECK', 6], ['DELIVERY TO PROJECT SITE', 7]];
let active = stepDefs.length;
stepDefs.forEach((st, i) => { const done = rows.filter((r) => r.rank >= st[1]).reduce((a, r) => a + W(r), 0); if (active === stepDefs.length && !(total > 0 && done >= total)) { active = i; } });
const stepLines = stepDefs.map((st, i) => (i + 1) + '. ' + st[0] + ' - ' + (i < active ? 'COMPLETED' : (i === active ? 'CURRENT STAGE' : 'NOT STARTED')));

const count = {}; const seen = {};
imports.forEach((l) => { count[l.party] = (count[l.party] || 0) + 1; });
const tableRows = [], trackRows = [], emailRows = [];
rows.forEach((r) => {
  const l = r.l, s = r.s;
  seen[l.party] = (seen[l.party] || 0) + 1;
  const name = up(l.party || 'Supplier') + (count[l.party] > 1 ? ' (SHIPMENT ' + seen[l.party] + ' OF ' + count[l.party] + ')' : '');
  let eta;
  if (r.rank === 4 && s) { eta = s.eta ? fmtDate(s.eta) : 'TO BE CONFIRMED'; if (s.eta && s.first && dayDiff(s.eta, s.first) > 0) { eta += ' (+' + dayDiff(s.eta, s.first) + ' DAYS VS FIRST ETA)'; } }
  else if (r.rank === 5) { eta = s && s.ata ? 'ARRIVED ' + fmtDate(s.ata) : 'ARRIVED'; }
  else if (r.rank >= 6) { eta = r.rank === 7 ? 'DELIVERED' : 'READY FOR DELIVERY'; }
  else { eta = l.ready_date ? fmtDate(l.ready_date) : 'TO BE CONFIRMED'; }
  emailRows.push({ source: (l.party || 'Supplier') + (count[l.party] > 1 ? ' (shipment ' + seen[l.party] + ' of ' + count[l.party] + ')' : ''), country: up(l.country || ''), status: STAGES[r.rank], dot: DOTS[r.rank], eta, vessel: r.rank === 4 && s && s.vessel ? s.vessel : '' });
  tableRows.push('   - ' + name + ' | ' + up(l.country || '-') + ' | ' + (useItems ? (r.items || '-') + (l.quantity ? ' (' + l.quantity + ')' : '') + ' | ' : '') + STAGES[r.rank] + ' (' + DOTS[r.rank] + ' dot) | ' + eta);
  if (s && s.vessel && r.rank >= 3 && r.rank <= 5) {
    trackRows.push('   - ' + (trackRows.length + 1) + ' | ' + up(s.vessel) + ' | ' + up(s.from || '-') + ' TO ' + up(s.to || 'DUBAI') + ' | ' + (r.rank === 5 && s.ata ? 'ARRIVED ' + fmtDate(s.ata) : (s.eta ? fmtDate(s.eta) : 'TO BE CONFIRMED')) + (s.tsPort ? ' (AT ' + up(s.tsPort) + ', WAITING FOR CONNECTING VESSEL)' : ''));
  }
});
const stageCount = {};
rows.forEach((r) => { if (r.rank >= 1 && r.rank <= 3) { stageCount[STAGES[r.rank]] = (stageCount[STAGES[r.rank]] || 0) + W(r); } });
// Only KPIs that have data; missing ones are simply not mentioned (the model printed "NOT PROVIDED" otherwise).
const kpis = [valueText ? 'ORDER VALUE: ' + valueText : '', qtyText ? 'ORDER QUANTITY: ' + qtyText : '',
  useItems ? 'TOTAL LINE ITEMS: ' + total : 'TOTAL SHIPMENTS: ' + total, '% COMPLETE: ' + pct + '%'].filter(Boolean);
// Where each supplier pin belongs on the world map (the model misplaced China otherwise).
const REGION = { CHINA: 'East Asia', INDIA: 'South Asia', JAPAN: 'East Asia', KOREA: 'East Asia', 'SOUTH KOREA': 'East Asia', VIETNAM: 'South-East Asia', MALAYSIA: 'South-East Asia', INDONESIA: 'South-East Asia', THAILAND: 'South-East Asia', SPAIN: 'South-West Europe', ITALY: 'Southern Europe', GERMANY: 'Central Europe', FRANCE: 'Western Europe', UK: 'Western Europe', 'UNITED KINGDOM': 'Western Europe', TURKEY: 'Eastern Mediterranean', USA: 'North America', 'UNITED STATES': 'North America', BRAZIL: 'South America', UAE: 'Middle East', 'SAUDI ARABIA': 'Middle East', OMAN: 'Middle East', EGYPT: 'North Africa' };

// One data block for the whole image; sections without data say NOT PROVIDED so the model leaves them clean.
const DATA = [
  '==================================================',
  'INPUT DATA (use exactly this; spell every word, number and date exactly as written, plain English letters without accents)',
  '==================================================',
  '- Company: ACME TRADING LLC (use the attached logo exactly as provided; do not redraw or recolour it)',
  '',
  'SECTION 1:',
  '- Main title: first word "ORDER" (navy), emphasized word "UPDATE" (red brush style)',
  '- Project/order name: "' + title + '"',
  '- Project/package description: "' + (sub || 'NOT PROVIDED') + '"',
  '- Report date: "' + today + '"',
  '',
  'SECTION 2:',
  '- Small heading: "MATERIAL FLOW"; title: "FROM SUPPLIERS TO PROJECT"',
  '- Supplier pins (name | country | where the pin goes on the map):', ...(suppliers.length ? suppliers.map((x) => { const c = x.split(' | ')[1] || ''; return '   - ' + x + (REGION[c] ? ' | pin in ' + REGION[c] : ''); }) : ['   - NOT PROVIDED']),
  '- Receiving hub pin goes in the Middle East (Dubai, UAE); route lines run from each supplier pin to Dubai, then to the project site.',
  '- Receiving hub: "ACME DUBAI" (Dubai, UAE)',
  '- Project site: "' + site + '"',
  '- Process steps status:', ...stepLines.map((x) => '   ' + x),
  '   (completed step = green check; current step = highlighted red; later steps = grey)',
  '',
  'SECTION 3:',
  '- Small heading: "ORDER STATUS"; title: "SUMMARY"; project/order identification: "' + title + '"',
  '- KPI card: show ONLY these KPIs (no other KPI boxes, no empty boxes):', ...kpis.map((k) => '   - ' + k),
  '- MATERIAL BREAKDOWN BY SOURCE, columns: MATERIAL SOURCE | COUNTRY | ' + (useItems ? 'LINE ITEMS | ' : '') + 'STATUS | ETA. Rows:', ...(tableRows.length ? tableRows : ['   - NOT PROVIDED']),
  '- SUB-DIVISION / DELIVERY PLAN: NOT PROVIDED (leave this card out)',
  '- OVERALL PROGRESS: ' + pct + '% complete; ' + delivered + ' ' + unit + ' DELIVERED; ' + (total - delivered) + ' ' + unit + ' IN PROGRESS',
  '- DISPATCH & INSPECTION STATUS: ' + (Object.keys(stageCount).length ? Object.keys(stageCount).map((k) => stageCount[k] + ' ' + unit + ' ' + k).join('; ') : 'NOT PROVIDED (leave this card out)'),
  '- MATERIAL TRACKING, columns: S.NO | VESSEL | ROUTE | ETA. Rows:' + (trackRows.length ? '' : ' NOT PROVIDED (leave this card out)'), ...trackRows,
  '   (No contact data is supplied: do not show name, department, email or phone columns.)',
  '- Never show any bill of lading or container numbers.',
].join('\n');

if (action === 'email') {
  const lastSent = (($getWorkflowStaticData('global').clientEmailLog || {})[proj.code] || []).filter((x) => x.mode === 'email_send')[0] || null;
  return [{ json: { ok: true, action: 'email', mode: String(b.action), code: proj.code, key: proj.share_key, note: String(b.note || '').slice(0, 2000),
    session_email: String($('Check Session (cimg)').first().json._email || ''), client_emails: String(proj.client_emails || ''), last_sent: lastSent,
    facts: { title, title_plain: proj.title || proj.name || proj.code, client: proj.client || '', client_po: proj.client_po || '', site, today,
      active_step: active < stepDefs.length ? stepDefs[active][0] : 'ALL STAGES COMPLETED', pct, delivered, total, unit, rows: emailRows } } }];
}
const defaultPrompt = TEMPLATE + '\n\n' + DATA;
const custom = String(b.prompt || '').trim();
const finalPrompt = action === 'generate' && custom ? custom.slice(0, 30000) : defaultPrompt;
const base = { ok: true, action, code: proj.code, key: proj.share_key, model: MODEL, prompt: finalPrompt, page: 1, page_prompt: finalPrompt };
if (action !== 'generate') { return [{ json: Object.assign({}, base, { prompt: defaultPrompt }) }]; }
const sd = $getWorkflowStaticData('global');
if (!sd.logoPng) { return [{ json: { ok: false, action: 'error', message: 'Logo missing: run publish-dashboard.py.' } }]; }
return [{ json: base, binary: { logo: { data: sd.logoPng, mimeType: 'image/png', fileName: 'company-logo.png', fileExtension: 'png' } } }];
