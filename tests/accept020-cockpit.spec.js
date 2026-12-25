// ACCEPT-020 (opdracht Marcel 03-12-2026): de kantoorcockpit in adv.html. Browsertest in Chromium met lokale
// route-interceptie op uitsluitend de staging-host (synthetische fixture); alles daarbuiten wordt afgebroken en
// geteld. Geen echte inloggegevens of klantdata. Test: navigatie (alle onderdelen bereikbaar, ook OHW en de
// financiële cockpit), Relaties/leads/matching (lijst, filter, kans toevoegen, fase wijzigen, naam-suggestie),
// relatiemodule uit (melding, geen fout), Kantoor als eigenaar en als collega.
//
// Draaien: npx playwright test tests/accept020-cockpit.spec.js
import { test, expect } from '@playwright/test';

const STAGING = 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev';
const W = encodeURIComponent(STAGING);
const SESSIE = 'sessie-synth-' + 'c'.repeat(24);
const VERTRAGING = {}; // pad → ms, per test gezet en weer leeggemaakt
const TRAJECT = { id: 'MASYN020', kantoor_naam: 'Synth Overname BV', status: 'actief', tussen_code: 'TSYN0020', journey: { fase: 3, titel: 'Voorbereiding' } };

function backend(opts = {}) {
  const o = Object.assign({ rol: 'eigenaar', crm: true, mandaten: [] }, opts);
  let rol = o.rol; const crm = o.crm;
  const st = {
    orgs: [{ id: 'org1', naam: 'Fictief Accountants BV', plaats: 'Utrecht', sector: 'accountancy', kvk_nummer: '00000001', created_door: 'u1' }],
    opps: [{ id: 'opp1', organisatie_id: 'org1', organisatie_naam: 'Fictief Accountants BV', type: 'sell-side', fase: 'nieuw', omschrijving: 'Verkoop praktijk', updated_at: 1 }],
    posts: [],
  };
  const api = (r) => {
    let b = {}; try { b = r.body ? JSON.parse(r.body) : {}; } catch (e) { b = {}; }
    if (r.pad.startsWith('/gebruikers/crm/') && !crm) return { status: 403, json: { error: 'De relatiemodule staat niet aan voor je kantoor. Neem contact op met Bisschops Financing.' } };
    if (r.pad === '/adviseur/trajecten' && r.method === 'POST') return { json: Object.assign({ ok: true, sessie_token: r.headers['x-gebruiker-token'] ? null : SESSIE, naam: 'Synth Partner', bedrijf: 'Synth Kantoor', trajecten: [TRAJECT], traject_limiet: 5, modules: { traject: true }, voorwaarden: { gv_akkoord: true, gv_versie: '2.0' } }, o.branding ? { branding: o.branding } : {}) };
    // MAES-BRANDING-1211: synthetisch logo (geen echt kantoorlogo in de testfixture).
    if (r.pad.startsWith('/adviseur/logo/')) return { raw: '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="40"><rect width="200" height="40" fill="#2b2964"/><text x="10" y="27" fill="#fff" font-size="20">Synth</text></svg>', type: 'image/svg+xml' };
    if (r.pad === '/mna/werkruimte/kantoor') {
      const leden = rol === 'eigenaar'
        ? [{ id: 'u1', naam: 'Synth Partner', email: 'partner@voorbeeld.invalid', rol: 'eigenaar', status: 'actief', laatst_ingelogd: 1700000000000, crm_toegang: 'team', ik: true }, { id: 'u2', naam: 'Synth Collega', email: 'collega@voorbeeld.invalid', rol: 'lid', status: 'actief', laatst_ingelogd: null, crm_toegang: 'eigen', ik: false }]
        : [{ id: 'u2', naam: 'Synth Collega', email: 'collega@voorbeeld.invalid', rol: 'lid', status: 'actief', laatst_ingelogd: null, crm_toegang: 'eigen', ik: true }];
      return { json: { ok: true, kantoor: { naam: 'Synth Kantoor', status: 'actief' }, rol, leden, modules: [{ id: 'traject', naam: 'Trajecten', aan: true }, { id: 'crm', naam: 'Relaties (CRM)', aan: crm }] } };
    }
    // A20-MED (04-12): medewerkersbeheer door de kantooreigenaar; fixture bootst de serverregels na.
    if (r.pad.startsWith('/mna/kantoor/medewerkers')) {
      if (rol !== 'eigenaar') return { status: 403, json: { error: 'Alleen de kantooreigenaar beheert medewerkers.' } };
      st.med = st.med || [
        { id: 'u1', naam: 'Synth Partner', email: 'partner@voorbeeld.invalid', rol: 'eigenaar', status: 'actief', relatietoegang: 'team', laatst_ingelogd: null, gedeactiveerd_op: null, werk: { opdrachten: 1, koopmandaten: 0, relaties: 1, kansen: 0, acties: 1 } },
        { id: 'u2', naam: 'Synth Collega', email: 'collega@voorbeeld.invalid', rol: 'lid', status: 'actief', relatietoegang: 'eigen', laatst_ingelogd: null, gedeactiveerd_op: null, werk: { opdrachten: 2, koopmandaten: 1, relaties: 3, kansen: 1, acties: 2 } },
      ];
      if (r.method === 'GET') return { json: { ok: true, ik: 'u1', medewerkers: st.med } };
      if (r.pad === '/mna/kantoor/medewerkers/uitnodigen') { st.posts.push(['med-uitnodigen', b]); const n = { id: 'u3', naam: b.naam, email: b.email, rol: b.rol, status: 'uitgenodigd', relatietoegang: b.relatietoegang, laatst_ingelogd: null, gedeactiveerd_op: null, werk: { opdrachten: 0, koopmandaten: 0, relaties: 0, kansen: 0, acties: 0 } }; st.med.push(n); return { json: { ok: true, medewerker: n, mail_verzonden: true } }; }
      const mm = r.pad.match(/^\/mna\/kantoor\/medewerkers\/([^/]+)\/([a-z-]+)$/);
      const x = mm && st.med.find((y) => y.id === mm[1]);
      if (!x) return { status: 404, json: { error: 'Medewerker niet gevonden in je kantoor.' } };
      st.posts.push(['med-' + mm[2], mm[1], b]);
      if (mm[2] === 'wijzig') { Object.assign(x, { naam: b.naam, rol: b.rol, relatietoegang: b.relatietoegang }); return { json: { ok: true, medewerker: x } }; }
      if (mm[2] === 'deactiveer') {
        const w = x.werk, heeft = w.opdrachten + w.koopmandaten + w.relaties + w.kansen + w.acties > 0;
        if (heeft && !b.overdragen_aan) return { status: 409, json: { error: 'Kies aan wie de relaties, kansen, opdrachten, koopmandaten en open acties worden overgedragen.', code: 'OVERDRACHT_NODIG', werk: w } };
        const naar = st.med.find((y) => y.id === b.overdragen_aan);
        x.status = 'inactief'; x.gedeactiveerd_op = Date.now(); x.werk = { opdrachten: 0, koopmandaten: 0, relaties: 0, kansen: 0, acties: 0 };
        return { json: { ok: true, medewerker: x, overgedragen: heeft ? w : null, overgedragen_aan: naar ? { id: naar.id, naam: naar.naam } : null } };
      }
      if (mm[2] === 'heractiveer') { x.status = 'actief'; x.gedeactiveerd_op = null; return { json: { ok: true, medewerker: x } }; }
      return { json: { ok: true, mail_verzonden: true } };
    }
    if (r.pad === '/gebruikers/crm/opportunities' && r.method === 'GET') return { json: st.opps };
    if (r.pad === '/gebruikers/crm/organisaties' && r.method === 'GET') {
      st.lijstQ = (st.lijstQ || []).concat([r.zoek || '']);
      const q = new URLSearchParams(r.zoek || '');
      return { json: st.orgs.filter((o) => (q.get('status') ? (q.get('status') === 'alle' || (o.status || 'actief') === q.get('status')) : (o.status || 'actief') !== 'gearchiveerd') && (q.get('toewijzing') !== 'niet_toegewezen' || o.niet_toegewezen)) };
    }
    // A20-REL: medewerkers, toewijzen en status.
    if (r.pad === '/gebruikers/crm/medewerkers') return { json: { medewerkers: [{ id: 'u1', naam: 'Synth Partner' }, { id: 'u2', naam: 'Synth Collega' }], mag_toewijzen: rol === 'eigenaar' } };
    if (r.pad === '/gebruikers/crm/organisaties/org1/toewijzen') { st.posts.push(['toewijzen', b]); const m = { u1: 'Synth Partner', u2: 'Synth Collega' }; Object.assign(st.orgs[0], { verantwoordelijke_id: b.verantwoordelijke_id, verantwoordelijke_naam: m[b.verantwoordelijke_id] || null, niet_toegewezen: b.verantwoordelijke_id ? 0 : 1 }); return { json: { ok: true } }; }
    if (r.pad === '/gebruikers/crm/organisaties/org1/status') { st.posts.push(['status', b]); Object.assign(st.orgs[0], { status: b.status, status_reden: b.status === 'actief' ? null : b.reden || null, status_datum: b.status === 'actief' ? null : (b.datum || '2026-12-04') }); return { json: { ok: true } }; }
    if (r.pad === '/gebruikers/crm/organisaties/org1') return { json: { organisatie: st.orgs[0], contactpersonen: st.contacten || [], activiteiten: [], opportunities: st.opps.filter((o) => o.organisatie_id === 'org1') } };
    if (r.pad === '/gebruikers/crm/organisaties/resolve') {
      st.posts.push(['resolve', b]);
      if (!b.negeer_suggesties && /fictief/i.test(b.naam)) return { json: { ok: true, match_type: 'naam-suggestie', suggesties: [st.orgs[0]] } };
      return { json: { ok: true, match_type: 'nieuw', organisatie: { id: 'org1', naam: b.naam } } };
    }
    if (r.pad === '/gebruikers/crm/opportunities' && r.method === 'POST') { st.posts.push(['kans', b]); st.opps.unshift({ id: 'opp2', organisatie_id: b.organisatie_id, organisatie_naam: 'Fictief Accountants BV', type: b.type, fase: 'nieuw', omschrijving: b.omschrijving, updated_at: 2 }); return { json: { ok: true } }; }
    const kw = r.pad.match(/^\/gebruikers\/crm\/opportunities\/([^/]+)\/kans$/);
    if (kw) {
      st.posts.push(['kans-weging', kw[1], b]);
      const x = st.opps.find((q) => q.id === kw[1]);
      if ((x.kans_rev || 0) !== b.rev) return { status: 409, json: { error: 'conflict', code: 'VERSIE_CONFLICT' } };
      Object.assign(x, { slagingskans_pct: b.slagingskans_pct, verwachte_waarde: b.verwachte_waarde, kans_rev: (x.kans_rev || 0) + 1 });
      x.gewogen_waarde = x.slagingskans_pct === null || x.verwachte_waarde === null ? null : Math.round(x.verwachte_waarde * x.slagingskans_pct) / 100;
      return { json: { ok: true, rev: x.kans_rev, gewogen_waarde: x.gewogen_waarde } };
    }
    if (r.pad === '/gebruikers/crm/organisaties/org1/profiel') { st.posts.push(['profiel', b]); st.orgs[0].profiel_json = JSON.stringify(b.profiel); st.orgs[0].profiel_rev = b.rev + 1; return { json: { ok: true, rev: b.rev + 1, profiel: b.profiel } }; }
    if (r.pad === '/gebruikers/crm/organisaties/org1/matches') return { json: { ok: true, organisatie: { id: 'org1', naam: 'Fictief Accountants BV' }, rol: { verkoper: true, koper: false }, verkopers: [],
      kopers: [{ soort: 'koopmandaat', id: 'mK', naam: 'Synth Mandaatkoper BV', past: 2, past_niet: 0, criteria: [{ naam: 'Regio', uitkomst: 'past', toelichting: 'Utrecht / Utrecht' }, { naam: 'Omzet', uitkomst: 'onbekend', toelichting: 'omzet verkoper onbekend' }, { naam: 'Sector', uitkomst: 'past', toelichting: 'accountancy / accountancy' }, { naam: 'Biedt en zoekt', uitkomst: 'past niet', toelichting: 'geen gedeelde trefwoorden' }] }] } };
    const fase = r.pad.match(/^\/gebruikers\/crm\/opportunities\/([^/]+)\/fase$/);
    if (fase) { st.posts.push(['fase', fase[1], b.fase]); st.opps.forEach((o) => { if (o.id === fase[1]) o.fase = b.fase; }); return { json: { ok: true, fase: b.fase } }; }
    if (r.pad === '/adviseur/koopmandaten') return { json: { ok: true, koopmandaten: [] } };
    // ACCEPT-UX-0412: persoonlijke cockpit en gesprekken (alleen in de cockpittest gevuld).
    if (o.cockpit) {
      if (r.pad === '/mna/werkruimte/overleg') return { json: { ok: true, actor: { id: 'u1', naam: 'Synth Partner' }, mandaten: [{ id: 'MASYN020', naam: 'Synth Overname BV', status: 'geel', verantwoordelijke_id: 'u1', actueel: true, voorstel: { status: 'geel', redenen: [] }, acties: [] }], gebruikers: [{ id: 'u1', naam: 'Synth Partner' }, { id: 'u2', naam: 'Synth Collega' }], cfg: { frequentie: 'wekelijks' } } };
      if (r.pad === '/mna/werkruimte/mijn-acties') return { json: { ok: true, acties: [{ id: 'a1', titel: 'Synth teaser versturen', naam: 'Synth Overname BV', traject_id: 'MASYN020', deadline: '2020-01-01' }] } };
      if (r.pad === '/mna/werkruimte/actie' && r.method === 'POST') { st.posts.push(['nieuwe-actie', b]); return { json: { ok: true, actie: { id: 'a2' } } }; }
      if (r.pad === '/gebruikers/crm/taken') return { json: { ok: true, taken: [{ id: 't1', titel: 'Synth terugbellen', organisatie_naam: 'Fictief Accountants BV', deadline: '2099-01-02' }] } };
      if (r.pad === '/mna/persoonlijk/matches') return { json: { ok: true, mandaten: [{ traject_id: 'MASYN020', naam: 'Synth Overname BV', matches: [{ id: 'k1', naam: 'Synth Koper BV', stap: 'NDA', kans_pct: 40, afloop: null, fee: {} }, { id: 'k2', naam: 'Synth Afgevallen BV', afloop: 'afgewezen', fee: {} }] }] } };
      if (r.pad === '/mna/persoonlijk/opbrengst') return { json: { ok: true, totaal: { verwacht: { bedrag: 80000 }, gewogen: { bedrag: 32000 }, gefactureerd: { bedrag: 12000 }, ontvangen: { bedrag: 6000 }, verschuldigd: { bedrag: 12000 }, zonder_afspraak: 0 }, mandaten: [], adviseur: { id: 'u1' } } };
      if (r.pad === '/gebruikers/crm/bezoek/overzicht') return { json: { ok: true, recent: [{ id: 'g1', organisatie_id: null, organisatie_naam: '', gesprek_type: 'Intern overleg', gesprek_op: 1764800000000 }], meting: {} } };
      if (r.pad === '/gebruikers/crm/bezoek/lijst') { st.gsQ = (st.gsQ || []).concat([r.zoek || '']); return { json: { ok: true, types: ['Kennismaking', 'Intern overleg', 'Gespreksnotitie'], gesprekken: [{ id: 'g1', organisatie_id: null, organisatie_naam: '', gesprek_type: 'Intern overleg', gesprek_op: 1764800000000, kort: 'Synth planning <img src=x>', vervolgacties: 1 }] } }; }
      if (r.pad === '/gebruikers/crm/bezoek/gesprek/g1') return { json: { ok: true, gesprek: { id: 'g1', organisatie_id: null, organisatie_naam: '', gesprek_type: 'Intern overleg', gesprek_op: 1764800000000, tekst: 'Synth planning <img src=x>', contactpersonen: [], vervolg: [{ titel: 'Synth intern bespreken' }] } } };
    }
    if (r.pad === '/mna/werkruimte/overleg') return { json: { ok: true, mandaten: rol === 'eigenaar' ? o.mandaten : [], gebruikers: [], cfg: { frequentie: 'wekelijks' }, acties: [], overleggen: [], scope: rol === 'eigenaar' ? 'kantoor' : 'eigen' } };
    if (r.pad === '/mna/werkruimte/mijn-acties') return { json: { ok: true, acties: [] } };
    if (r.pad === '/mna/werkruimte/cockpit') return o.cockpitFaalt ? { status: 500, json: { error: 'Werkruimte tijdelijk niet beschikbaar.' } } : rol === 'eigenaar' ? { json: { ok: true, mandaten: [], verbinding: null } } : { status: 403, json: { error: 'Alleen kantooreigenaar' } };
    if (r.pad === '/mna/honorarium/mandaten') return { json: { ok: true, koopmandaten: rol === 'eigenaar' ? [{ id: 'KMSYN1', naam: 'Synth Koopmandaat Partner', status: 'actief' }] : [] } };
    if (r.pad === '/mna/koppeling' && rol !== 'eigenaar') return { status: 403, json: { error: 'Alleen de kantooreigenaar beheert de financiële gegevens.' } };
    if (r.pad === '/mna/koppeling') return { json: { ok: true, verbinding: o.verbinding || null, adapters: o.adapters || [{ id: 'simulatie', label: 'Simulatie', simulatie: true }], debiteuren: [], mandaten: [] } };
    // Kantoorinstellingen en standaardhonorarium (besluit 04-12 punt 5).
    if (r.pad === '/mna/partnercockpit/instellingen') {
      if (rol !== 'eigenaar') return { status: 403, json: { error: 'Alleen de kantooreigenaar.' } };
      st.cfg = st.cfg || { rev: 0, boekjaar_start_maand: 1, standaard_honorarium: [], betaaltermijn_dagen: 30, startsaldo: 50000 };
      if (r.method === 'GET') return { json: { ok: true, cfg: st.cfg } };
      st.posts.push(['instellingen', b]);
      if (b.rev !== st.cfg.rev) return { status: 409, json: { error: 'Intussen door iemand anders gewijzigd.', code: 'VERSIE_CONFLICT', actueel: st.cfg } };
      if ((b.standaard_honorarium || []).filter((x) => x.soort === 'succesfee').length > 1) return { status: 400, json: { error: 'Standaardhonorarium: hooguit één succesfee.' } };
      st.cfg = Object.assign({}, st.cfg, { rev: st.cfg.rev + 1, boekjaar_start_maand: b.boekjaar_start_maand, standaard_honorarium: b.standaard_honorarium }, Object.hasOwn(b, 'kosten_categorieen') ? { kosten_categorieen: b.kosten_categorieen } : {}, Object.hasOwn(b, 'verstrekking') ? { verstrekking: b.verstrekking } : {});
      return { json: { ok: true, cfg: st.cfg } };
    }
    if (r.pad === '/mna/honorarium/standaard') return { json: { ok: true, onderdelen: (st.cfg && st.cfg.standaard_honorarium) || o.standaard || [] } };
    const honOverzicht = () => ({ json: { ok: true, peildatum: '2026-12-04', onderdelen: st.hon || [], gebeurtenissen: [], boekingen: [], berekening: { onderdelen: (st.hon || []).map((x) => ({ id: x.id, verschuldigd: 0, posten: [] })), afwijkingen: [], totaal: { verschuldigd: 0, gefactureerd: 0, ontvangen: 0 } } } });
    if (r.pad.startsWith('/mna/honorarium/overzicht')) return honOverzicht();
    if (r.pad === '/mna/honorarium/onderdeel' && r.method === 'POST') {
      st.posts.push(['hon', b]); st.hon = st.hon || [];
      if (st.hon.some((x) => x.idem === b.idem)) return honOverzicht();
      const faal = st.honFaal && st.honFaal(b);
      if (faal === 'storing') return { status: 503, json: { error: 'Tijdelijke storing.' } };
      if (faal === 'verloren') { st.hon.push(Object.assign({ id: 'hon-' + (st.hon.length + 1), rev: 1 }, b)); return { status: 503, json: { error: 'Tijdelijke storing.' } }; }
      if (b.soort === 'succesfee' && st.hon.some((x) => x.soort === 'succesfee')) return { status: 409, json: { error: 'Er is al een succesfee voor dit mandaat.' } };
      if (b.soort === 'retainer' && !b.startdatum) return { status: 400, json: { error: 'startdatum retainer ontbreekt' } };
      st.hon.push(Object.assign({ id: 'hon-' + (st.hon.length + 1), rev: 1 }, b));
      return honOverzicht();
    }
    // Vestigingen (besluit 04-12 punt 2): fixture bootst de server na, inclusief de status bij twijfel.
    if (r.pad === '/gebruikers/crm/organisaties/org1/vestigingen') {
      st.vst = st.vst || [];
      if (r.method === 'POST') {
        st.posts.push(['vestiging', b]);
        if (!st.vst.some((v) => v.idem === b.idem)) st.vst.push({ id: 'v' + (st.vst.length + 1), idem: b.idem, omschrijving: b.omschrijving, straat: b.straat, huisnummer: b.huisnummer, toevoeging: b.toevoeging, postcode: (b.postcode || '').replace(/\s/g, '').toUpperCase(), plaats: b.plaats,
          lat: b.toevoeging || b.huisnummer === 10 ? 52.1 : null, lon: b.toevoeging || b.huisnummer === 10 ? 5.1 : null, geo_status: !b.postcode ? 'onvolledig' : b.huisnummer === 10 || b.toevoeging ? 'gevonden' : b.huisnummer === 99 ? 'niet_bereikbaar' : 'meerdere', geo_weergave: b.huisnummer === 10 ? 'Synthstraat 10, 1234AB Synthdorp' : '' });
      }
      return { json: { ok: true, vestigingen: st.vst } };
    }
    const vA = r.pad.match(/^\/gebruikers\/crm\/vestigingen\/([^/]+)\/(zoek|verwijderen)$/);
    if (vA) { st.posts.push(['vestiging-' + vA[2], vA[1]]); if (vA[2] === 'verwijderen') st.vst = st.vst.filter((v) => v.id !== vA[1]); else st.vst.forEach((v) => { if (v.id === vA[1]) Object.assign(v, { geo_status: 'gevonden', lat: 52, lon: 5 }); }); return { json: { ok: true, vestigingen: st.vst } }; }
    // A16-OVL (04-12): wijzigingen vanuit de groep Per adviseur.
    if (r.pad === '/mna/werkruimte/fee' && r.method === 'POST') { st.posts.push(['fee', b]); return { json: { ok: true } }; }
    const actW = r.pad.match(/^\/mna\/werkruimte\/actie\/([^/]+)$/);
    if (actW && r.method === 'POST') { st.posts.push(['actie', actW[1], b]); return { json: { ok: true } }; }
    if (r.pad === '/mna/partnercockpit/opdracht' && r.method === 'POST') { st.posts.push(['uitval', b]); return { json: { ok: true } }; }
    if (r.pad.startsWith('/mna/werkruimte/')) return { json: { ok: true } };
    if (r.pad === '/gebruikers/crm/leads') return { json: { ok: true, ik: 'u1', vandaag: '2099-01-01', leads: [], bellers: [], consultants: [], mag_toewijzen: rol === 'eigenaar', lijsten: { status: { nieuw: 'Nieuw' }, klasse: {} } } };
    if (r.pad.startsWith('/gebruikers/crm/')) return { json: { ok: true, items: [], taken: [] } };
    if (r.pad === '/adviseur/create' && r.method === 'POST') { let fb = b; try { fb = JSON.parse(new URLSearchParams(r.body || '').get('data') || '{}'); } catch (e) {} st.posts.push(['create', fb]); return { json: { ok: true, code: 'SYNTNIEU', koper_code: 'KSYNTNIE', tussen_code: 'TSYNTNIE', uitnodigingen: {} } }; }
    return null;
  };
  return { st, api, zetRol: (x) => { rol = x; } };
}

async function onderschep(context, baseURL, api) {
  const extern = [], fouten = [];
  const origin = new URL(baseURL).origin;
  const cors = { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'Content-Type, x-gebruiker-token', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Cache-Control': 'no-store' };
  await context.route('**/*', async (route) => {
    const req = route.request(), u = new URL(req.url());
    if (u.hostname === 'localhost' || u.hostname === '127.0.0.1') return route.continue();
    if (u.origin === STAGING) {
      if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
      if (VERTRAGING[u.pathname]) await new Promise((res) => setTimeout(res, VERTRAGING[u.pathname]));
      const r = await api({ method: req.method(), pad: u.pathname, zoek: u.search, headers: req.headers(), body: req.postData() });
      if (r && r.raw) return route.fulfill({ status: 200, headers: cors, contentType: r.type, body: r.raw });
      return route.fulfill({ status: (r && r.status) || (r ? 200 : 404), headers: cors, contentType: 'application/json', body: JSON.stringify(r ? r.json : { error: 'fixture: onbekend' }) });
    }
    extern.push(u.origin + u.pathname);
    return route.abort();
  });
  return { extern, fouten };
}

async function start(page, context, baseURL, opts) {
  const be = backend(opts);
  const net = await onderschep(context, baseURL, be.api);
  page.on('pageerror', (e) => net.fouten.push(String(e) + ' @ ' + String(e.stack || '').split('\n').slice(1, 3).join(' ')));
  await page.goto('/adv.html?worker=' + W);
  await page.fill('#l-e', 'partner@voorbeeld.invalid');
  await page.fill('#l-w', 'synthetisch-wachtwoord');
  await page.click('#l-btn');
  await expect(page.locator('.wr-nav')).toBeVisible({ timeout: 15000 });
  return { be, net };
}
// Herinrichting 03-12: na inloggen sta je in Mijn werkruimte; kantoorschermen staan onder de schakelaar Kantoor.
// Exacte naam: 'Trajecten' (kantoor) mag niet op 'Mijn trajecten' (persoonlijk) vallen.
const nav = async (page, tekst) => {
  const exact = new RegExp('^' + tekst.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$');
  if (!(await page.locator('.wr-nav-knop', { hasText: exact }).count())) await page.locator('.wr-wissel-knop', { hasText: 'Kantoor' }).click();
  await page.locator('.wr-nav-knop', { hasText: exact }).first().click();
};

test('kantoorcockpit: schakelaar Kantoor | Mijn werkruimte en alle onderdelen bereikbaar vanuit de groepen', async ({ page, context, baseURL }) => {
  const { net } = await start(page, context, baseURL);
  await expect(page.locator('.wr-wissel-aan')).toHaveText('Mijn werkruimte');
  expect(await page.locator('.wr-nav-knop').allTextContents()).toEqual(['Vandaag', 'Gesprekken', 'Mijn leads', 'Relaties', 'Matching', 'Mijn trajecten', 'Toegewezen dossiers', 'Mijn acties en agenda', 'Mijn opbrengst', 'Landkaart', 'Notities (privé)', 'Gespreksscript']);
  expect(await page.locator('.wr-groep-kop').allTextContents()).toEqual(['Hulpmiddelen']);
  await expect(page.locator('body')).toContainText('Synth Overname BV');
  await page.locator('.wr-wissel-knop', { hasText: 'Kantoor' }).click();
  await expect(page.locator('.wr-wissel-aan')).toHaveText('Kantoor');
  await expect(page.locator('.wr-titel').first()).toHaveText('Kantoordashboard');
  expect(await page.locator('.wr-groep-kop').allTextContents()).toEqual(['Commercie', 'Operatie', 'Financiën', 'Kantoorbeheer']);
  expect(await page.locator('.wr-nav-knop').allTextContents()).toEqual(['Dashboard', 'Leads en cold calling', 'Relaties en matching', 'Trajecten', 'OHW-overleg', 'Pipeline en forecast', 'Facturen', 'Medewerkers, rechten en modules', 'Koppelingen', 'Kennisbank']);
  await expect(page.locator('.wr-nav-knop', { hasText: 'Kennisbank' })).toHaveCount(1);
  for (const [k, titel] of [['OHW-overleg', 'OHW-overleg'], ['Leads en cold calling', 'Leads en cold calling'], ['Relaties en matching', 'Relaties en matching'], ['Trajecten', 'Trajecten'], ['Medewerkers, rechten en modules', 'Kantoorbeheer'], ['Koppelingen', 'Koppelingen'], ['Kennisbank', 'Kennisbank']]) {
    await nav(page, k);
    await expect(page.locator('.wr-titel').first()).toContainText(titel);
    await expect(page.locator('.wr-nav-actief')).toHaveText(k);
    await expect(page.locator('.wr-wissel-aan')).toHaveText('Kantoor');
  }
  await nav(page, 'Trajecten');
  await expect(page.locator('body')).toContainText('Synth Overname BV');
  await expect(page.locator('#wr-vandaag')).toHaveCount(0);
  await nav(page, 'Pipeline en forecast');
  await expect(page.locator('.wr-titel').first()).toHaveText('Pipeline en forecast');
  await expect(page.locator('.wr-verbinding')).toBeVisible();
  await expect(page.locator('body')).not.toContainText('Koppeling met je financiële pakket');
  // Groep inklappen blijft ingeklapt bij het wisselen van scherm (behalve de groep van het actieve scherm).
  await page.locator('.wr-groep-kop', { hasText: 'Commercie' }).click();
  await nav(page, 'Dashboard');
  await expect(page.locator('details.wr-groep[data-groep="kantoor:Commercie"]')).not.toHaveAttribute('open', '');
  await page.locator('.wr-wissel-knop', { hasText: 'Mijn werkruimte' }).click();
  await expect(page.locator('.wr-wissel-aan')).toHaveText('Mijn werkruimte');
  await expect(page.locator('body')).toContainText('Synth Overname BV');
  expect(net.fouten).toEqual([]);
  expect(net.extern).toEqual([]);
});

test('kantoordashboard zonder opdrachten: n.v.t. in plaats van nul of een schatting', async ({ page, context, baseURL }) => {
  const { net } = await start(page, context, baseURL);
  await nav(page, 'Dashboard');
  const kpi = (t) => page.locator('.wr-kpi', { hasText: t });
  await expect(kpi('Lopende opdrachten').locator('.wr-kpi-waarde')).toHaveText('0');
  await expect(kpi('Verwachte omzet (ongewogen)').locator('.wr-kpi-waarde')).toHaveText('n.v.t.');
  await expect(kpi('Verwachte omzet (gewogen)').locator('.wr-kpi-waarde')).toHaveText('n.v.t.');
  await expect(page.locator('body')).toContainText('n.v.t.: nog geen opdrachten.');
  expect(net.fouten).toEqual([]);
});

const VOLGENDE = (() => { const d = new Date(); d.setMonth(d.getMonth() + 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); })();
const GISTER = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
const MANDAAT = (x) => Object.assign({ opdrachtgever: 'Synth Opdrachtgever', adviseur: 'Synth Partner', type: 'verkoop', status: 'groen', voorstel: { status: 'groen', redenen: [] }, handmatig: null, rag_rev: 0, acties: [], besluiten: [], notities: [], laatste_notitie: null, kandidaten: 0, sinds: { wijzigingen: 0, acties: 0, besluiten: 0 }, laatste_update: 1, actueel: true, fee: { afspraak: {}, verwacht: null, uitval_pct: null } }, x);
const MANDATEN = [
  MANDAAT({ id: 'MASYN020', naam: 'Synth Overname BV', status: 'rood', voorstel: { status: 'rood', redenen: [{ tekst: 'Synth blokkade' }] },
    acties: [{ id: 'a1', titel: 'Synth actie te laat', soort: 'actie', eigenaar_id: 'u1', eigenaar_naam: 'Synth Partner', deadline: GISTER, status: 'open', rev: 1 }],
    fee: { afspraak: { kans_pct: 60 }, verwacht: { bedrag: 10000, gewogen: 6000, moment: VOLGENDE, per_maand: [{ maand: VOLGENDE, verwacht: 10000, gewogen: 6000 }], werkelijk: { gefactureerd: 2000, ontvangen: 1000 } } } }),
  MANDAAT({ id: 'MASYN021', naam: 'Synth Aankoop BV', type: 'aankoop' }),
];

test('kantoordashboard met opdrachten: echte totalen, onbekend apart geteld, doorklik per fase', async ({ page, context, baseURL }) => {
  const { net } = await start(page, context, baseURL, { mandaten: MANDATEN });
  await nav(page, 'Dashboard');
  const kpi = (t) => page.locator('.wr-kpi', { hasText: t });
  await expect(kpi('Lopende opdrachten').locator('.wr-kpi-waarde')).toHaveText('2');
  await expect(kpi('Lopende opdrachten')).toContainText('1 verkoop · 1 aankoop');
  await expect(kpi('Verwachte omzet (ongewogen)').locator('.wr-kpi-waarde')).toHaveText(/10\.000/);
  await expect(kpi('Verwachte omzet (ongewogen)')).toContainText('1 zonder berekenbare fee');
  await expect(kpi('Verwachte omzet (gewogen)').locator('.wr-kpi-waarde')).toHaveText(/6\.000/);
  await expect(kpi('Gefactureerd').locator('.wr-kpi-waarde')).toHaveText(/2\.000/);
  await expect(kpi('Gefactureerd')).toContainText(/ontvangen .*1\.000/);
  // UX-7: tegels zijn doorklikbaar naar het onderliggende overzicht.
  await expect(kpi('Lopende opdrachten')).toHaveAttribute('role', 'button');
  await expect(kpi('Vraagt aandacht').locator('.wr-kpi-waarde')).toHaveText('1');
  await expect(kpi('Open acties')).toContainText('1 over de deadline');
  await expect(page.locator('.wr-staaf', { hasText: VOLGENDE })).toHaveCount(1);
  await expect(page.locator('.wr-staaf-knop', { hasText: '3. Voorbereiding' })).toContainText('1');
  await expect(page.locator('.wr-staaf-knop', { hasText: 'Fase niet vastgelegd of niet zichtbaar' })).toContainText('1');
  await expect(page.locator('.wr-kolom', { hasText: 'Signalen' })).toContainText('Synth Aankoop BV');
  await expect(page.locator('.wr-kolom', { hasText: 'Acties: te laat' })).toContainText('Synth actie te laat');
  await page.locator('.wr-staaf-knop', { hasText: '3. Voorbereiding' }).click();
  await page.locator('.wr-detail button.wr-link', { hasText: 'Synth Overname BV' }).click();
  await expect(page.locator('.wr-titel').first()).toHaveText('OHW-overleg');
  await expect(page.locator('.wr-nav-actief')).toHaveText('OHW-overleg');
  expect(net.fouten).toEqual([]);
  expect(net.extern).toEqual([]);
});

test('koppeling: onder Kantoorbeheer, optioneel; demonstratiepakket alleen buiten productie', async ({ page, context, baseURL }) => {
  await start(page, context, baseURL);
  await nav(page, 'Pipeline en forecast');
  await page.locator('.wr-inhoud button.wr-link', { hasText: 'Koppelingen' }).click();
  await expect(page.locator('.wr-titel').first()).toHaveText('Koppelingen');
  await expect(page.locator('body')).toContainText('KVM werkt ook zonder koppeling');
  await expect(page.locator('#wr-adapter option')).toHaveCount(1); // staging: simulatie zichtbaar
  const r = await page.evaluate(() => [wrAdapterToegestaan({ simulatie: true }, 'https://kantoorinzicht.marcel-bisschops.workers.dev'), wrAdapterToegestaan({ simulatie: false }, 'https://kantoorinzicht.marcel-bisschops.workers.dev'), wrAdapterToegestaan({ simulatie: true }, 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev')]);
  expect(r).toEqual([false, true, true]);
});

test('koppeling en pipeline: collega krijgt een nette melding', async ({ page, context, baseURL }) => {
  await start(page, context, baseURL, { rol: 'lid' });
  await nav(page, 'Koppelingen');
  await expect(page.locator('.wr-melding')).toContainText('Koppelingen beheert de kantooreigenaar.');
});

test('koppelingen (acceptatie 11-12): werkt zonder cockpit en zonder koppeling; mislukt laden geeft een rustige melding met opnieuw proberen', async ({ page, context, baseURL }) => {
  await start(page, context, baseURL, { cockpitFaalt: true });
  await nav(page, 'Koppelingen');
  await expect(page.locator('.wr-titel').first()).toHaveText('Koppelingen');
  await expect(page.locator('body')).toContainText('Koppeling met je financiële pakket');
  await expect(page.locator('.wr-rood-bg')).toHaveCount(0);
  // Koppelingsstatus tijdelijk niet op te halen: geen rode fout, wel uitleg en een werkende knop.
  await page.evaluate(() => { WR.koppeling = null; WR.koppelingFout = { status: 0, fout: '' }; wrTekenKoppelingen(); });
  await expect(page.locator('body')).toContainText('geen verbinding met de server');
  await expect(page.locator('body')).toContainText('Zonder koppeling werkt KVM gewoon door.');
  await expect(page.locator('.wr-rood-bg')).toHaveCount(0);
  await page.getByRole('button', { name: 'Opnieuw proberen' }).click();
  await expect(page.locator('body')).toContainText('Koppeling met je financiële pakket');
});

test('relaties, leads en matching: lijst, filter, kans toevoegen, fase wijzigen, naam-suggestie, zoekopdrachten', async ({ page, context, baseURL }) => {
  const { be, net } = await start(page, context, baseURL);
  await nav(page, 'Relaties en matching');
  await expect(page.locator('body')).toContainText('1 nieuwe lead');
  await expect(page.locator('.wr-tabel').first()).toContainText('Verkoop praktijk');
  await expect(page.locator('#km-lijst')).toHaveCount(1);
  await page.locator('.wr-balk select').first().selectOption('gewonnen');
  await expect(page.locator('body')).toContainText('Geen kansen met dit filter.');
  await page.locator('.wr-balk select').first().selectOption('');
  await page.locator('select[aria-label="Fase van Fictief Accountants BV"]').first().selectOption('in_gesprek');
  await expect(page.locator('#wr-melding-plek')).toContainText('Fase bijgewerkt.');
  expect(be.st.posts).toContainEqual(['fase', 'opp1', 'in_gesprek']);
  // Relatie openen en kans toevoegen.
  await page.locator('.wr-link', { hasText: 'Fictief Accountants BV' }).first().click();
  await expect(page.locator('.wr-h').first()).toContainText('Fictief Accountants BV');
  await page.locator('form[onsubmit*="wrNieuweKans"] input[name="omschrijving"]').fill('Aankoop tweede vestiging');
  await page.locator('form[onsubmit*="wrNieuweKans"] select[name="type"]').selectOption('buy-side');
  await page.locator('form[onsubmit*="wrNieuweKans"] button').click();
  await expect(page.locator('#wr-melding-plek')).toContainText('Kans toegevoegd als nieuwe lead.');
  expect(be.st.posts.find((p) => p[0] === 'kans')[1]).toEqual({ organisatie_id: 'org1', type: 'buy-side', omschrijving: 'Aankoop tweede vestiging' });
  // Nieuwe relatie met vergelijkbare naam: eerst suggestie, pas na expliciete keuze aanmaken.
  await page.locator('.wr-link', { hasText: 'Alle relaties' }).click();
  await expect(page.locator('[data-rel-tab=kansen]')).toHaveAttribute('aria-selected', 'true');
  await page.locator('[data-rel-tab=relaties]').click();
  await page.locator('form[onsubmit*="wrNieuweRelatie"] input[name="naam"]').fill('Fictief Accountants');
  await page.locator('form[onsubmit*="wrNieuweRelatie"] button').click();
  await expect(page.locator('.wr-paneel')).toContainText('vergelijkbare naam');
  expect(be.st.posts.filter((p) => p[0] === 'resolve').length).toBe(1);
  await page.locator('button', { hasText: 'Toch nieuw aanmaken' }).click();
  await expect(page.locator('#wr-melding-plek')).toContainText('Relatie toegevoegd.');
  expect(be.st.posts.filter((p) => p[0] === 'resolve')[1][1].negeer_suggesties).toBe(true);
  expect(net.fouten).toEqual([]);
  expect(net.extern).toEqual([]);
});

// A20-REL (04-12-2026): centraal relatiebeheer, toewijzen en afvoeren; ook bereikbaar vanuit Mijn werkruimte.
test('relatiebeheer: verantwoordelijke toewijzen, archiveren en terugvinden, Mijn relaties', async ({ page, context, baseURL }) => {
  const { be, net } = await start(page, context, baseURL);
  be.st.orgs[0].verantwoordelijke_id = 'u2'; be.st.orgs[0].verantwoordelijke_naam = 'Synth Collega';
  be.st.orgs.push({ id: 'org2', naam: 'Fictief Zonder Eigenaar BV', plaats: 'Venlo', niet_toegewezen: 1 });
  await nav(page, 'Relaties en matching');
  await expect(page.locator('.wr-balk')).toContainText('1 niet toegewezen');
  await page.locator('[data-rel-tab=relaties]').click();
  const rij = page.locator('.wr-tabel tr', { hasText: 'Fictief Zonder Eigenaar BV' });
  await expect(rij).toContainText('Niet toegewezen');
  await expect(page.locator('.wr-tabel tr', { hasText: 'Fictief Accountants BV' }).last()).toContainText('Synth Collega');
  await page.getByLabel('Verantwoordelijke').selectOption('niet_toegewezen');
  await expect.poll(() => be.st.lijstQ.filter((q) => q === '?toewijzing=niet_toegewezen').length).toBeGreaterThan(1);
  await page.getByLabel('Verantwoordelijke').selectOption('');
  // Toewijzen door de kantooreigenaar.
  await page.locator('.wr-link', { hasText: 'Fictief Accountants BV' }).first().click();
  await page.locator('form[onsubmit*="wrWijsRelatieToe"] select').selectOption('u1');
  await page.locator('form[onsubmit*="wrWijsRelatieToe"] button').click();
  await expect(page.locator('#wr-melding-plek')).toContainText('Relatieverantwoordelijke opgeslagen.');
  expect(be.st.posts.find((p) => p[0] === 'toewijzen')[1]).toEqual({ verantwoordelijke_id: 'u1' });
  // Archiveren met reden: weg uit de standaardlijst, terug te vinden via het statusfilter.
  await page.locator('form[onsubmit*="wrZetRelStatus"] select').selectOption('gearchiveerd');
  await page.locator('form[onsubmit*="wrZetRelStatus"] input[name="reden"]').fill('Praktijk verkocht');
  await page.locator('form[onsubmit*="wrZetRelStatus"] button').click();
  await expect(page.locator('#wr-melding-plek')).toContainText('Status opgeslagen.');
  expect(be.st.posts.find((p) => p[0] === 'status')[1]).toEqual({ status: 'gearchiveerd', reden: 'Praktijk verkocht', datum: '' });
  await expect(page.locator('.wr-paneel').first()).toContainText('Gearchiveerd');
  await page.locator('.wr-link', { hasText: 'Alle relaties' }).click();
  await expect(page.locator('.wr-tabel').last()).not.toContainText('Fictief Accountants BV');
  await page.getByLabel('Status').selectOption('gearchiveerd');
  await expect(page.locator('.wr-tabel').last()).toContainText('Fictief Accountants BV');
  // Mijn relaties in de persoonlijke cockpit: zelfde relatiebestand, standaard gefilterd op mij.
  await page.locator('.wr-wissel-knop', { hasText: 'Mijn werkruimte' }).click();
  await page.locator('.wr-nav-knop', { hasText: /^Relaties$/ }).click();
  await expect(page.locator('.wr-titel')).toHaveText('Mijn relaties');
  await expect.poll(() => be.st.lijstQ.includes('?toewijzing=mij')).toBe(true);
  await expect(page.locator('form[onsubmit*="wrNieuweRelatie"]')).toBeVisible();
  expect(net.fouten).toEqual([]);
  expect(net.extern).toEqual([]);
});

test('relatiebeheer: een medewerker ziet de verantwoordelijke maar kan niet toewijzen', async ({ page, context, baseURL }) => {
  await start(page, context, baseURL, { rol: 'lid' });
  await nav(page, 'Relaties en matching');
  await page.locator('.wr-link', { hasText: 'Fictief Accountants BV' }).first().click();
  await expect(page.locator('form[onsubmit*="wrWijsRelatieToe"]')).toHaveCount(0);
  await expect(page.locator('.wr-paneel').first()).toContainText('Relatieverantwoordelijke:');
  await expect(page.locator('form[onsubmit*="wrZetRelStatus"]')).toBeVisible();
});

test('relatiemodule uit: duidelijke melding, zoekopdrachten blijven bereikbaar, geen fout', async ({ page, context, baseURL }) => {
  const { net } = await start(page, context, baseURL, { crm: false });
  await nav(page, 'Relaties en matching');
  await expect(page.locator('.wr-melding')).toContainText('De relatiemodule staat niet aan');
  await expect(page.locator('#km-lijst')).toHaveCount(1);
  expect(net.fouten).toEqual([]);
});

test('kantoor: eigenaar ziet alle medewerkers en modules; collega alleen zichzelf', async ({ page, context, baseURL }) => {
  const { net } = await start(page, context, baseURL, { rol: 'eigenaar', crm: false });
  await nav(page, 'Medewerkers, rechten en modules');
  await expect(page.locator('.wr-paneel')).toContainText('Synth Kantoor');
  await expect(page.locator('.wr-paneel')).toContainText('kantooreigenaar');
  await expect(page.locator('#wr-medewerkers tbody tr')).toHaveCount(2);
  await expect(page.locator('body')).toContainText('Relaties (CRM)');
  await expect(page.locator('.wr-regel', { hasText: 'Relaties (CRM)' })).toContainText('Uit');
  // A20-MED (04-12): de eigenaar beheert medewerkers zelf; alleen modules lopen via Bisschops Financing.
  await expect(page.locator('form.wr-med-nieuw')).toBeVisible();
  await expect(page.locator('body')).toContainText('Modules gelden voor het hele kantoor; die zet Bisschops Financing aan of uit.');
  expect(net.fouten).toEqual([]);
});
test('kantoor: collega ziet alleen zichzelf', async ({ page, context, baseURL }) => {
  await start(page, context, baseURL, { rol: 'lid' });
  await nav(page, 'Medewerkers, rechten en modules');
  await expect(page.locator('#wr-medewerkers tbody tr')).toHaveCount(1);
  await expect(page.locator('#wr-medewerkers')).not.toContainText('partner@voorbeeld.invalid');
  await expect(page.locator('body')).not.toContainText('Een medewerker toevoegen of verwijderen, of de toegang tot relaties wijzigen?');
  await nav(page, 'Pipeline en forecast');
  await expect(page.locator('.wr-melding')).toContainText('De kantooreigenaar kent dit recht toe');
});

// ── Review 03-12 (CONDITIONAL PASS): regressietests F-1 t/m F-4 ──
test('F-1: na uitloggen ziet een volgende gebruiker geen gegevens van de vorige (ook niet tijdens laden)', async ({ page, context, baseURL }) => {
  const { be } = await start(page, context, baseURL);
  await nav(page, 'Medewerkers, rechten en modules');
  await expect(page.locator('body')).toContainText('collega@voorbeeld.invalid');
  await nav(page, 'Relaties en matching');
  await expect(page.locator('body')).toContainText('Verkoop praktijk');
  be.zetRol('lid');
  await page.evaluate(() => doLogout());
  await page.fill('#l-e', 'collega@voorbeeld.invalid');
  await page.fill('#l-w', 'synthetisch-wachtwoord');
  await page.click('#l-btn');
  await expect(page.locator('.wr-nav')).toBeVisible({ timeout: 15000 });
  VERTRAGING['/mna/werkruimte/kantoor'] = 1500; VERTRAGING['/gebruikers/crm/opportunities'] = 1500;
  await nav(page, 'Medewerkers, rechten en modules');
  await expect(page.locator('body')).not.toContainText('partner@voorbeeld.invalid');
  await expect(page.locator('body')).toContainText('Laden');
  await nav(page, 'Relaties en matching');
  await expect(page.locator('#wr-rel-inhoud')).toContainText('Laden');
  await expect(page.locator('#wr-rel-inhoud')).not.toContainText('Verkoop praktijk');
  for (const k of Object.keys(VERTRAGING)) delete VERTRAGING[k];
});

test('F-2: een traag antwoord kaapt de navigatie niet', async ({ page, context, baseURL }) => {
  await start(page, context, baseURL);
  await nav(page, 'Relaties en matching');
  await expect(page.locator('#wr-rel-inhoud')).toContainText('Verkoop praktijk');
  VERTRAGING['/gebruikers/crm/organisaties/org1'] = 1200;
  await page.locator('#wr-rel-inhoud button.wr-link', { hasText: 'Fictief Accountants BV' }).first().click();
  await nav(page, 'Medewerkers, rechten en modules');
  await page.waitForTimeout(1800);
  await expect(page.locator('.wr-titel').first()).toHaveText('Kantoorbeheer');
  delete VERTRAGING['/gebruikers/crm/organisaties/org1'];
});

test('F-3: wat je in een nieuwe zoekopdracht typt blijft staan bij hertekenen', async ({ page, context, baseURL }) => {
  await start(page, context, baseURL);
  await nav(page, 'Relaties en matching');
  await expect(page.locator('#wr-rel-inhoud')).toContainText('Verkoop praktijk');
  await page.locator('#km-open-form').click();
  await expect(page.locator('#km-form')).toBeVisible();
  await page.locator('#km-koper').fill('Synth Koper BV');
  await page.locator('select[aria-label="Fase van Fictief Accountants BV"]').first().selectOption('onderhandeling');
  await expect(page.locator('#wr-melding-plek')).toContainText('Fase bijgewerkt.');
  await expect(page.locator('#km-form')).toBeVisible();
  await expect(page.locator('#km-koper')).toHaveValue('Synth Koper BV');
});

test('F-4: dubbelklikken op Relatie toevoegen stuurt één aanvraag', async ({ page, context, baseURL }) => {
  const { be } = await start(page, context, baseURL);
  await nav(page, 'Relaties en matching');
  await expect(page.locator('#wr-rel-inhoud')).toContainText('Verkoop praktijk');
  VERTRAGING['/gebruikers/crm/organisaties/resolve'] = 600;
  await page.locator('[data-rel-tab=relaties]').click();
  await page.locator('form[onsubmit*="wrNieuweRelatie"] input[name="naam"]').fill('Nieuwe Synth BV');
  await page.locator('form[onsubmit*="wrNieuweRelatie"]').evaluate((f) => { f.requestSubmit(); f.requestSubmit(); });
  await expect(page.locator('#wr-melding-plek')).toContainText('Relatie toegevoegd.');
  expect(be.st.posts.filter((p) => p[0] === 'resolve').length).toBe(1);
  delete VERTRAGING['/gebruikers/crm/organisaties/resolve'];
});

// Review-herstel 03-12 (Breaker M1-M4, m1-m6).
test('M1: maand zonder bekende kans toont gewogen "onbekend", nooit € 0', async ({ page, context, baseURL }) => {
  const m = [MANDAAT({ id: 'MASYN030', naam: 'Synth Zonder Kans BV', fee: { afspraak: {}, verwacht: { bedrag: 8000, gewogen: null, moment: VOLGENDE, per_maand: [{ maand: VOLGENDE, verwacht: 8000, gewogen: null }], werkelijk: null } } })];
  const { net } = await start(page, context, baseURL, { mandaten: m });
  await nav(page, 'Dashboard');
  const staaf = page.locator('.wr-staaf', { hasText: VOLGENDE });
  await expect(staaf).toContainText('gewogen onbekend');
  await expect(staaf).not.toContainText('gewogen € 0');
  expect(net.fouten).toEqual([]);
});

test('M3: zonder beschikbaar pakket geen Verbinden-knop, wel uitleg', async ({ page, context, baseURL }) => {
  await start(page, context, baseURL, { adapters: [] });
  await nav(page, 'Koppelingen');
  await expect(page.locator('body')).toContainText('Er is nog geen pakket voor je kantoor beschikbaar');
  await expect(page.locator('#wr-adapter')).toHaveCount(0);
  await expect(page.locator('button', { hasText: 'Verbinden' })).toHaveCount(0);
});

test('m1: terug vanuit een traject geopend via Kantoor → Trajecten brengt je terug naar Trajecten', async ({ page, context, baseURL }) => {
  await start(page, context, baseURL);
  await nav(page, 'Trajecten');
  await page.locator('tr', { hasText: 'Synth Overname BV' }).first().click();
  await page.getByRole('button', { name: 'Terug naar overzicht' }).click();
  await expect(page.locator('.wr-nav-actief')).toHaveText('Trajecten');
  await page.locator('.wr-wissel-knop', { hasText: 'Mijn werkruimte' }).click();
  await expect(page.locator('.wr-nav-actief')).toHaveText('Vandaag');
});

test('M4: na sessiewissel komen trage antwoorden van de vorige gebruiker niet op Dashboard of Koppelingen', async ({ page, context, baseURL }) => {
  const { be, net } = await start(page, context, baseURL, { mandaten: MANDATEN });
  VERTRAGING['/mna/werkruimte/overleg'] = 1500; VERTRAGING['/mna/werkruimte/cockpit'] = 1500; VERTRAGING['/mna/koppeling'] = 1500;
  await nav(page, 'Dashboard');
  await nav(page, 'Koppelingen');
  be.zetRol('lid');
  await page.evaluate(() => doLogout());
  for (const k of Object.keys(VERTRAGING)) delete VERTRAGING[k];
  await page.fill('#l-e', 'collega@voorbeeld.invalid');
  await page.fill('#l-w', 'synthetisch-wachtwoord');
  await page.click('#l-btn');
  await expect(page.locator('.wr-nav')).toBeVisible({ timeout: 15000 });
  await page.waitForTimeout(2000);
  await expect(page.locator('body')).not.toContainText('Synth actie te laat');
  await expect(page.locator('body')).not.toContainText('Synth Aankoop BV');
  await expect(page.locator('#wr-adapter')).toHaveCount(0);
  await nav(page, 'Dashboard');
  await expect(page.locator('.wr-kpi', { hasText: 'Lopende opdrachten' }).locator('.wr-kpi-waarde')).toHaveText('0');
  await nav(page, 'Koppelingen');
  await expect(page.locator('.wr-melding')).toContainText('Koppelingen beheert de kantooreigenaar.');
  expect(net.fouten).toEqual([]);
});

test('M2: mobiel (ui=2) staat het menu niet vast over de inhoud en zijn niet-actieve groepen dicht', async ({ page, context, baseURL }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await start(page, context, baseURL);
  expect(await page.evaluate(() => document.documentElement.getAttribute('data-ui'))).toBe('2');
  expect(await page.locator('.wr-nav').evaluate((e) => getComputedStyle(e).position)).toBe('static');
  await page.locator('.wr-wissel-knop', { hasText: 'Kantoor' }).click();
  expect(await page.locator('details.wr-groep', { hasText: 'Kantoorbeheer' }).evaluate((e) => e.open)).toBe(false);
  await page.locator('details.wr-groep', { hasText: 'Kantoorbeheer' }).locator('summary').click();
  await expect(page.locator('.wr-nav-knop', { hasText: 'Koppelingen' })).toBeVisible();
});

test('vorige vormgeving (?ui=1): menu en cockpit blijven bruikbaar', async ({ page, context, baseURL }) => {
  const be = backend({ mandaten: MANDATEN });
  const net = await onderschep(context, baseURL, be.api);
  page.on('pageerror', (e) => net.fouten.push(String(e)));
  await page.goto('/adv.html?ui=1&worker=' + W);
  await page.fill('#l-e', 'partner@voorbeeld.invalid');
  await page.fill('#l-w', 'synthetisch-wachtwoord');
  await page.click('#l-btn');
  await expect(page.locator('.wr-nav')).toBeVisible({ timeout: 15000 });
  expect(await page.evaluate(() => document.documentElement.getAttribute('data-ui'))).not.toBe('2');
  await nav(page, 'Dashboard');
  await expect(page.locator('.wr-kpi', { hasText: 'Lopende opdrachten' }).locator('.wr-kpi-waarde')).toHaveText('2');
  expect(net.fouten).toEqual([]);
});

// Hercontrole 03-12 (MAJOR-1/2, minor-1/2/3).
test('M1 deels: maand met bekende en onbekende kans toont bedrag met "deels onbekend"', async ({ page, context, baseURL }) => {
  const m = [MANDATEN[0], MANDAAT({ id: 'MASYN031', naam: 'Synth Deels BV', fee: { afspraak: {}, verwacht: { bedrag: 4000, gewogen: null, moment: VOLGENDE, per_maand: [{ maand: VOLGENDE, verwacht: 4000, gewogen: null }], werkelijk: null } } })];
  await start(page, context, baseURL, { mandaten: m });
  await nav(page, 'Dashboard');
  await expect(page.locator('.wr-staaf', { hasText: VOLGENDE })).toContainText('deels onbekend: 1');
});

test('minor-2: OHW-totalen zonder enige bekende fee of kans tonen onbekend, geen € 0', async ({ page, context, baseURL }) => {
  await start(page, context, baseURL, { mandaten: [MANDAAT({ id: 'MASYN040', naam: 'Synth Leeg BV' })] });
  await nav(page, 'OHW-overleg');
  await page.locator('[data-ohw-tab=financieel]').click();
  const blok = (t) => page.locator('.wr-mandaat-grid > div', { hasText: t }).first();
  await expect(blok('Verwachte omzet (fee)')).toContainText('onbekend');
  await expect(blok('Gewogen omzetverwachting')).toContainText('onbekend');
  await expect(blok('Verwachte transactiewaarde')).toContainText('onbekend');
  await expect(blok('Gefactureerd tot vandaag')).toContainText('onbekend');
});

// Codexreview R-ACC020-STAP1 (P2): gemengd bekend/onbekend is nooit een kaal bedrag; geheel bekend (ook 0) blijft een bedrag.
test('P2 Codex: managementtotalen met deels onbekende gegevens tonen hoeveel ontbreekt; volledig bekend 0 blijft € 0', async ({ page, context, baseURL }) => {
  const fee = (tw, werk) => ({ afspraak: { kans_pct: 50, transactiewaarde: tw }, verwacht: { bedrag: 1000, gewogen: 500, moment: VOLGENDE, per_maand: [{ maand: VOLGENDE, verwacht: 1000, gewogen: 500 }], werkelijk: werk } });
  await start(page, context, baseURL, { mandaten: [MANDAAT({ id: 'MASYN050', naam: 'Synth Bekend BV', fee: fee(100000, { gefactureerd: 0, ontvangen: 0 }) }), MANDAAT({ id: 'MASYN051', naam: 'Synth Half BV', fee: fee(null, null) })] });
  await nav(page, 'OHW-overleg');
  await page.locator('[data-ohw-tab=financieel]').click();
  const blok = (t) => page.locator('.wr-mandaat-grid > div', { hasText: t }).first();
  await expect(blok('Verwachte transactiewaarde')).toContainText(/100\.000 \(deels onbekend: 1 van 2\)/);
  await expect(blok('Gefactureerd tot vandaag')).toContainText(/0 \(deels onbekend: 1 van 2\)/);
  await expect(blok('Ontvangen tot vandaag')).toContainText('deels onbekend: 1 van 2');
  await expect(blok('Verwachte omzet (fee)')).not.toContainText('onbekend');
});

test('P2 Codex: alle mandaten met gefactureerd 0 tonen € 0, niet onbekend', async ({ page, context, baseURL }) => {
  const fee = { afspraak: { kans_pct: 50, transactiewaarde: 0 }, verwacht: { bedrag: 1000, gewogen: 500, moment: VOLGENDE, per_maand: [{ maand: VOLGENDE, verwacht: 1000, gewogen: 500 }], werkelijk: { gefactureerd: 0, ontvangen: 0 } } };
  await start(page, context, baseURL, { mandaten: [MANDAAT({ id: 'MASYN052', naam: 'Synth Nul BV', fee })] });
  await nav(page, 'OHW-overleg');
  await page.locator('[data-ohw-tab=financieel]').click();
  const blok = (t) => page.locator('.wr-mandaat-grid > div', { hasText: t }).first();
  await expect(blok('Gefactureerd tot vandaag')).toContainText('€');
  await expect(blok('Gefactureerd tot vandaag')).not.toContainText('onbekend');
  await expect(blok('Verwachte transactiewaarde')).not.toContainText('onbekend');
});

test('MAJOR-1: een eerdere demoverbinding die hier niet beschikbaar is: melding en alleen Loskoppelen', async ({ page, context, baseURL }) => {
  await start(page, context, baseURL, { adapters: [], verbinding: { systeem: 'fictief', label: 'Fictief pakket', simulatie: true, status: 'niet_beschikbaar' } });
  await nav(page, 'Koppelingen');
  await expect(page.locator('.wr-melding')).toContainText('niet beschikbaar en telt nergens mee');
  await expect(page.locator('button', { hasText: 'Loskoppelen' })).toHaveCount(1);
  await expect(page.locator('button', { hasText: 'Nu synchroniseren' })).toHaveCount(0);
});

test('MAJOR-2: trage koopmandaten van de vorige gebruiker verschijnen niet in het OHW-overleg van de volgende', async ({ page, context, baseURL }) => {
  const { be } = await start(page, context, baseURL);
  VERTRAGING['/mna/honorarium/mandaten'] = 1500;
  await nav(page, 'OHW-overleg');
  await page.locator('[data-ohw-tab=financieel]').click();
  be.zetRol('lid');
  await page.evaluate(() => doLogout());
  delete VERTRAGING['/mna/honorarium/mandaten'];
  await page.fill('#l-e', 'collega@voorbeeld.invalid');
  await page.fill('#l-w', 'synthetisch-wachtwoord');
  await page.click('#l-btn');
  await expect(page.locator('.wr-nav')).toBeVisible({ timeout: 15000 });
  await nav(page, 'OHW-overleg');
  await page.locator('[data-ohw-tab=financieel]').click();
  await expect(page.locator('#wr-km-hon')).toContainText('Geen koopmandaten.');
  await page.waitForTimeout(1800);
  await expect(page.locator('body')).not.toContainText('Synth Koopmandaat Partner');
});

test('minor-1: na uitloggen vanuit een traject begint de volgende gebruiker op Vandaag', async ({ page, context, baseURL }) => {
  await start(page, context, baseURL);
  await nav(page, 'Trajecten');
  await page.locator('tr', { hasText: 'Synth Overname BV' }).first().click();
  await page.evaluate(() => doLogout());
  await page.fill('#l-e', 'partner@voorbeeld.invalid');
  await page.fill('#l-w', 'synthetisch-wachtwoord');
  await page.click('#l-btn');
  await expect(page.locator('.wr-nav-actief')).toHaveText('Vandaag');
});

// Stap 2 (ACCEPT-016 heropend, 03-12): OHW-overleg volgens de oorspronkelijke OHW-lijst.
const OHW = [
  MANDAAT({ id: 'MASYN020', naam: 'Synth Overname BV', verantwoordelijke: 'Synth Partner', adviseur: 'Synth Adviseur', status: 'rood',
    notities: [{ id: 'n1', datum: '2026-11-20', tekst: 'Synth bespreekpunt over de LoI', door: 'Synth Partner' }],
    fee: { afspraak: { kans_pct: 60, transactiewaarde: 2000000, verwacht_closing: VOLGENDE }, uitval_pct: null, verwacht: { bedrag: 40000, gewogen: 28000, moment: VOLGENDE, per_soort: { aanvang: 5000, introductie: 0, retainer: 15000, succesfee: 20000 }, per_maand: [{ maand: VOLGENDE, verwacht: 40000, gewogen: 28000 }], werkelijk: { gefactureerd: 20000, ontvangen: 15000, voorschot: 2500 } } } }),
  MANDAAT({ id: 'MASYN021', naam: 'Synth Aankoop BV', type: 'aankoop', verantwoordelijke: 'Synth Collega', adviseur: '' }),
];
test('review 03-12: kantoorlid zonder financiële rechten ziet bij uitval "alleen voor de kantooreigenaar", niet "onbekend"', async ({ page, context, baseURL }) => {
  await start(page, context, baseURL, { mandaten: [MANDAAT({ id: 'MASYN060', naam: 'Synth Lid BV', fee: { afspraak: { kans_pct: 40 }, verwacht: null } })] });
  await nav(page, 'OHW-overleg');
  await page.locator('[data-ohw-tab=financieel]').click();
  const rij = page.locator('tr.wr-ohw-rij', { hasText: 'Synth Lid BV' });
  await expect(rij).toContainText('uitval: alleen met financieel recht');
  await expect(rij).not.toContainText('uitval onbekend');
});

test('stap 2 OHW: één regel per opdracht met de kolommen van de OHW-lijst, onbekend waar niets is vastgelegd', async ({ page, context, baseURL }) => {
  const { net } = await start(page, context, baseURL, { mandaten: OHW });
  await nav(page, 'OHW-overleg');
  await page.locator('[data-ohw-tab=financieel]').click();
  const kop = await page.locator('table.wr-ohw thead th').allTextContents();
  expect(kop).toEqual(['Opdracht · opdrachtgever', 'Koop/verkoop', 'Partner · adviseur', 'Fase · voortgang', 'Transactie\u00ADwaarde', 'Honorarium', 'Verwacht totaal', 'Closing- / uitvalkans', 'Closing', 'Gewogen', 'Gefactureerd · ontvangen', 'Laatste bespreekpunt']);
  const r1 = page.locator('tr.wr-ohw-rij', { hasText: 'Synth Overname BV' });
  const cel = (r, k) => r.locator('td[data-kop="' + k + '"]');
  await expect(cel(r1, 'Partner · adviseur')).toContainText('Synth Partner');
  await expect(cel(r1, 'Partner · adviseur')).toContainText('Synth Adviseur');
  await expect(cel(r1, 'Fase · voortgang')).toContainText('3. Voorbereiding');
  await expect(cel(r1, 'Fase · voortgang').locator('[role="progressbar"]')).toHaveAttribute('aria-valuenow', '3');
  await expect(cel(r1, 'Transactie\u00ADwaarde')).toContainText('2.000.000');
  await expect(cel(r1, 'Honorarium')).toContainText('Start');
  await expect(cel(r1, 'Honorarium')).toContainText('Retainer');
  await expect(cel(r1, 'Honorarium')).toContainText('Succes');
  await expect(cel(r1, 'Honorarium')).toContainText('Voorschot ontv.');
  await expect(cel(r1, 'Honorarium')).not.toContainText('Introductie');
  await expect(cel(r1, 'Verwacht totaal')).toContainText('40.000');
  await expect(cel(r1, 'Closing- / uitvalkans')).toContainText('closing 60%');
  await expect(cel(r1, 'Closing- / uitvalkans')).toContainText('uitval onbekend'); // nooit afgeleid uit de closingkans
  await expect(cel(r1, 'Closing')).toContainText(VOLGENDE);
  await expect(cel(r1, 'Gewogen')).toContainText('28.000');
  await expect(cel(r1, 'Gefactureerd · ontvangen')).toContainText('20.000');
  await expect(cel(r1, 'Gefactureerd · ontvangen')).toContainText('15.000');
  await expect(cel(r1, 'Laatste bespreekpunt')).toContainText('Synth bespreekpunt over de LoI');
  const r2 = page.locator('tr.wr-ohw-rij', { hasText: 'Synth Aankoop BV' });
  for (const k of ['Fase · voortgang', 'Transactie\u00ADwaarde', 'Honorarium', 'Verwacht totaal', 'Closing- / uitvalkans', 'Closing', 'Gewogen', 'Gefactureerd · ontvangen']) await expect(cel(r2, k)).toContainText('onbekend');
  await expect(cel(r2, 'Koop/verkoop')).toHaveText('Koop');
  expect(net.fouten).toEqual([]);
});

test('stap 2 OHW: filter op partner of adviseur, fase-klik filtert, open klappen toont bespreekpunten en acties, Open dossier en Nieuwe opdracht', async ({ page, context, baseURL }) => {
  const { net } = await start(page, context, baseURL, { mandaten: OHW });
  await nav(page, 'OHW-overleg');
  await page.locator('[data-ohw-tab=financieel]').click();
  await expect(page.locator('tr.wr-ohw-rij')).toHaveCount(2);
  await page.locator('label', { hasText: 'Partner of adviseur' }).locator('select').selectOption('Synth Collega');
  await expect(page.locator('tr.wr-ohw-rij')).toHaveCount(1);
  await expect(page.locator('tr.wr-ohw-rij')).toContainText('Synth Aankoop BV');
  await page.locator('label', { hasText: 'Partner of adviseur' }).locator('select').selectOption('');
  await page.locator('[data-ohw-tab=prognose]').click();
  await page.locator('.wr-staaf-knop', { hasText: '3. Voorbereiding' }).click();
  await expect(page.locator('body')).toContainText('Gefilterd op deze fase');
  await page.locator('[data-ohw-tab=financieel]').click();
  await expect(page.locator('tr.wr-ohw-rij')).toHaveCount(1);
  await expect(page.locator('body')).toContainText('Gefilterd op één fase');
  await page.locator('[data-ohw-tab=prognose]').click();
  await page.locator('.wr-staaf-knop', { hasText: '3. Voorbereiding' }).click();
  await expect(page.locator('.wr-staaf', { hasText: VOLGENDE })).toHaveCount(1);
  await page.locator('[data-ohw-tab=financieel]').click();
  await expect(page.locator('tr.wr-ohw-rij')).toHaveCount(2);
  await page.locator('tr.wr-ohw-rij button.wr-mandaat-naam', { hasText: 'Synth Overname BV' }).click();
  await expect(page.locator('tr.wr-ohw-open')).toContainText('Bespreekpunten');
  await expect(page.locator('tr.wr-ohw-open')).toContainText('Acties');
  await page.locator('tr.wr-ohw-rij', { hasText: 'Synth Overname BV' }).locator('button', { hasText: 'Open dossier' }).click();
  await expect(page.getByRole('button', { name: 'Terug naar overzicht' })).toBeVisible();
  await page.getByRole('button', { name: 'Terug naar overzicht' }).click();
  await nav(page, 'OHW-overleg');
  await page.locator('button', { hasText: '+ Nieuwe opdracht' }).click();
  await expect(page.locator('#nieuwtraject-adv-modal-titel')).toBeVisible();
  expect(net.fouten).toEqual([]);
});

test('A16 OHW: per adviseur uitklapbaar (tabblad Operationeel), niet toegewezen apart, direct wijzigbaar', async ({ page, context, baseURL }) => {
  const m = [
    MANDAAT({ id: 'MASYN020', naam: 'Synth Overname BV', verantwoordelijke: 'Synth Partner', verantwoordelijke_id: 'u1', status: 'rood', voorstel: { status: 'rood', redenen: [{ tekst: 'Synth blokkade' }] },
      acties: [{ id: 'a1', titel: 'Synth actie te laat', soort: 'actie', eigenaar_id: 'u1', eigenaar_naam: 'Synth Partner', deadline: GISTER, status: 'open', rev: 1 }],
      fee: { afspraak: { kans_pct: 60, transactiewaarde: 2000000, verwacht_closing: VOLGENDE, toelichting: 'Synth toelichting', rev: 3 }, uitval_pct: 10, uitval_rev: 2, verwacht: null } }),
    MANDAAT({ id: 'MASYN021', naam: 'Synth Aankoop BV', type: 'aankoop', verantwoordelijke: 'Synth Collega', verantwoordelijke_id: 'u2', fee: { afspraak: { kans_pct: 40 }, verwacht: null } }),
    MANDAAT({ id: 'MASYN022', naam: 'Synth Los BV', verantwoordelijke: '', verantwoordelijke_id: null }),
  ];
  const { be, net } = await start(page, context, baseURL, { mandaten: m });
  await nav(page, 'OHW-overleg');
  const groepen = page.locator('details.wr-ohw-adv');
  await expect(groepen).toHaveCount(3);
  expect(await groepen.locator('summary b').allTextContents()).toEqual(['Synth Collega', 'Synth Partner', 'Niet toegewezen']);
  await expect(groepen.nth(1).locator('summary')).toContainText('1 blokkade');
  await expect(groepen.nth(2)).toContainText('Synth Los BV');
  // UX-8 (09-12): tabbladen operationeel, financieel, prognose, historie; standaard operationeel (per adviseur).
  expect(await page.locator('[data-ohw-tab]').evaluateAll((e) => e.map((x) => x.dataset.ohwTab))).toEqual(['operationeel', 'financieel', 'prognose', 'historie']);
  await expect(page.locator('[data-ohw-tab=operationeel]')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('h2.wr-h', { hasText: 'Per adviseur' })).toBeVisible();
  await expect(page.locator('table.wr-ohw')).toHaveCount(0);
  const rij = groepen.nth(1).locator('tr', { hasText: 'Synth Overname BV' });
  await expect(rij.locator('td[data-kop="Aandachtspunt"]')).toContainText('Synth blokkade');
  await expect(rij.locator('td[data-kop="Volgende actie · verantwoordelijke"]')).toContainText('Synth actie te laat');
  // Closingkans wijzigen: alleen dat veld verandert, de rest van de afspraak gaat ongewijzigd mee.
  await rij.getByLabel('Closingkans van Synth Overname BV').fill('75');
  await rij.getByLabel('Closingkans van Synth Overname BV').press('Tab');
  await expect.poll(() => be.st.posts.filter((p) => p[0] === 'fee').length).toBe(1);
  await expect(page.locator('#wr-melding-plek')).toContainText('Closingkans opgeslagen.');
  const fee = be.st.posts.find((p) => p[0] === 'fee')[1];
  expect(fee).toMatchObject({ traject_id: 'MASYN020', rev: 3, kans_pct: 75, transactiewaarde: 2000000, verwacht_closing: VOLGENDE, toelichting: 'Synth toelichting' });
  // Uitvalkans (kantooreigenaar) met de eigen versie van de opdracht.
  await rij.getByLabel('Uitvalkans van Synth Overname BV').fill('20');
  await rij.getByLabel('Uitvalkans van Synth Overname BV').press('Tab');
  await expect.poll(() => be.st.posts.filter((p) => p[0] === 'uitval').length).toBe(1);
  await expect(page.locator('#wr-melding-plek')).toContainText('Uitvalkans opgeslagen.');
  expect(be.st.posts.find((p) => p[0] === 'uitval')[1]).toEqual({ traject_id: 'MASYN020', uitval_pct: 20, rev: 2 });
  // Zonder financiële rechten geen invoerveld voor uitval.
  await expect(groepen.nth(0).locator('td[data-kop="Uitvalkans (%)"]')).toContainText('alleen kantooreigenaar');
  // Ongeldige kans wordt geweigerd zonder verzoek.
  await rij.getByLabel('Closingkans van Synth Overname BV').fill('150');
  await rij.getByLabel('Closingkans van Synth Overname BV').press('Tab');
  await expect(page.locator('body')).toContainText('Closingkans: een heel getal van 0 tot en met 100.');
  expect(be.st.posts.filter((p) => p[0] === 'fee').length).toBe(1);
  // Groep dichtklappen blijft dicht na opnieuw tekenen.
  await groepen.nth(0).locator('summary').click();
  await expect(groepen.nth(0)).not.toHaveAttribute('open', '');
  expect(net.fouten).toEqual([]);
});

test('stap 2 OHW: mobiel wordt elke opdracht een kaart met kopjes', async ({ page, context, baseURL }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await start(page, context, baseURL, { mandaten: OHW });
  await page.locator('.wr-wissel-knop', { hasText: 'Kantoor' }).click();
  await page.locator('details.wr-groep', { hasText: 'Operatie' }).locator('summary').click();
  await page.locator('.wr-nav-knop', { hasText: 'OHW-overleg' }).click();
  await page.locator('[data-ohw-tab=financieel]').click();
  await expect(page.locator('tr.wr-ohw-rij').first()).toBeVisible();
  expect(await page.locator('table.wr-ohw thead').evaluate((e) => getComputedStyle(e).display)).toBe('none');
  const breed = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
  expect(breed).toBe(true);
});

test('_schermafdruk OHW', async ({ page, context, baseURL }) => {
  test.skip(!process.env.KVM_SHOT, 'alleen handmatig');
  await page.setViewportSize({ width: 1440, height: 1000 });
  await start(page, context, baseURL, { mandaten: OHW });
  await nav(page, 'OHW-overleg');
  await page.locator('tr.wr-ohw-rij button.wr-mandaat-naam', { hasText: 'Synth Overname BV' }).click();
  await page.screenshot({ path: process.env.KVM_SHOT, fullPage: true });
});

// Stap 4 (Commercie): kansweging, kantoorprofiel, matching in twee richtingen en van kans naar traject zonder dubbele invoer.
test('stap 4 commercie: kansweging met gewogen pipeline, profiel, matching met past/past niet/onbekend, traject vooraf ingevuld', async ({ page, context, baseURL }) => {
  const { be, net } = await start(page, context, baseURL);
  be.st.contacten = [{ id: 'c1', naam: 'Synth Contact', email: 'contact@voorbeeld.invalid' }];
  await nav(page, 'Relaties en matching');
  await expect(page.locator('[data-testid=kans-totaal]')).toContainText('onbekend');
  await page.getByRole('button', { name: 'Fictief Accountants BV' }).first().click();
  await page.getByLabel('Slagingskans Verkoop praktijk').fill('40');
  await page.getByLabel('Verwachte waarde Verkoop praktijk').fill('60000');
  await page.locator('.wr-kans-weging').getByRole('button', { name: 'Opslaan' }).click();
  await expect(page.locator('#wr-melding-plek')).toContainText('Kansweging opgeslagen');
  expect(be.st.posts.find((p) => p[0] === 'kans-weging')[2]).toEqual({ rev: 0, slagingskans_pct: 40, verwachte_waarde: 60000 });
  await expect(page.locator('.wr-kans-weging')).toContainText('gewogen € 24.000');
  // Profiel: leeg = onbekend, getallen als getal.
  const pf = page.locator('[data-testid=profiel-form]');
  await pf.locator('input[name=regio]').fill('Utrecht');
  await pf.locator('input[name=omzet_min]').fill('800000');
  await pf.locator('textarea[name=biedt]').fill('Salarisadministratie');
  await pf.getByRole('button', { name: 'Profiel opslaan' }).click();
  await expect(page.locator('#wr-melding-plek')).toContainText('Kantoorprofiel opgeslagen');
  expect(be.st.posts.find((p) => p[0] === 'profiel')[1]).toEqual({ rev: 0, profiel: { regio: 'Utrecht', omzet_min: 800000, biedt: 'Salarisadministratie' } });
  // Matching.
  await page.getByRole('button', { name: 'Passende partijen zoeken' }).click();
  const mt = page.locator('[data-testid=matches]');
  await expect(mt).toContainText('Synth Mandaatkoper BV');
  await expect(mt).toContainText('2 van 4 criteria passen');
  await expect(mt.locator('.wr-label', { hasText: 'past niet' })).toHaveCount(1);
  await expect(mt.locator('.wr-label', { hasText: 'onbekend' })).toHaveCount(1);
  // Van kans naar traject: het bestaande formulier, vooraf ingevuld; niets aangemaakt zonder bevestiging.
  await page.getByRole('button', { name: 'Traject starten' }).click();
  await expect(page.locator('#n-naam')).toHaveValue('Fictief Accountants BV');
  await expect(page.locator('#n-opdrgever')).toHaveValue('verkoper');
  await expect(page.locator('#n-sector')).toHaveValue('accountancy');
  await expect(page.locator('#n-contact')).toHaveValue('Synth Contact');
  await expect(page.locator('#n-email')).toHaveValue('contact@voorbeeld.invalid');
  await page.locator('#n-ann').click();
  expect(net.fouten).toEqual([]);
  // Terug naar de lijst: gewogen pipeline nu bekend.
  await page.getByRole('button', { name: '← Alle relaties' }).click();
  await expect(page.locator('[data-testid=kans-totaal]')).toContainText('€ 24.000');
});


// Besluit Marcel 04-12-2026 (optie A): Traject starten vanuit een kans koppelt het traject aan relatie en kans, zonder pakketkeuze.
test('kans naar traject: het formulier stuurt relatie en kans mee, Niet koppelen haalt de koppeling weg', async ({ page, context, baseURL }) => {
  const { be, net } = await start(page, context, baseURL);
  be.st.contacten = [{ id: 'c1', naam: 'Synth Contact', email: 'contact@voorbeeld.invalid' }];
  await nav(page, 'Relaties en matching');
  await page.getByRole('button', { name: 'Fictief Accountants BV' }).first().click();
  await page.getByRole('button', { name: 'Traject starten' }).click();
  await expect(page.locator('[data-testid=n-kans]')).toContainText('Fictief Accountants BV');
  await expect(page.locator('[data-testid=n-kans]')).toContainText('verkoopzijde');
  await page.locator('#n-maak').click();
  await expect(page.locator('#n-ok')).toContainText('Aangemaakt');
  const c1 = be.st.posts.filter((p) => p[0] === 'create')[0][1].traject;
  expect([c1.organisatie_id, c1.crm_opportunity_id, c1.opdrachtgever_rol, 'pakket' in c1]).toEqual(['org1', 'opp1', 'verkoper', false]);
  await page.locator('#n-ann').click();
  await page.getByRole('button', { name: 'Traject starten' }).click();
  await page.locator('#n-kans-los').click();
  await expect(page.locator('[data-testid=n-kans]')).toHaveCount(0);
  await page.locator('#n-maak').click();
  await expect(page.locator('#n-ok')).toContainText('Aangemaakt');
  const c2 = be.st.posts.filter((p) => p[0] === 'create')[1][1].traject;
  expect([c2.organisatie_id, c2.crm_opportunity_id]).toEqual([undefined, undefined]);
  expect(net.fouten).toEqual([]);
});

// ── Cockpit stap 5 (03-12-2026): Kantoorbeheer als één omgeving ──
test('stap 5 kantoorbeheer: werkverdeling op id, rechten, relatietoegang en koppelingen', async ({ page, context, baseURL }) => {
  const vandaag = new Date(), gisteren = new Date(vandaag.getTime() - 86400000).toISOString().slice(0, 10), straks = new Date(vandaag.getTime() + 5 * 86400000).toISOString().slice(0, 10);
  const mandaten = [
    // Twee mandaten op naam van u2, één op naam van u1; een derde persoon met dezelfde naam telt niet mee (telling op id).
    MANDAAT({ id: 'M1', naam: 'Synth A', type: 'verkoop', status: 'groen', verantwoordelijke: 'Synth Collega', verantwoordelijke_id: 'u2', acties: [{ id: 'a1', status: 'open', eigenaar_id: 'u2', deadline: gisteren }, { id: 'a2', status: 'open', eigenaar_id: 'u1', deadline: straks }, { id: 'a3', status: 'klaar', eigenaar_id: 'u2', deadline: gisteren }], fee: {} }),
    MANDAAT({ id: 'M2', naam: 'Synth B', type: 'aankoop', status: 'geel', verantwoordelijke: 'Synth Collega', verantwoordelijke_id: 'u2', acties: [{ id: 'a4', status: 'open', eigenaar_id: 'u2', deadline: straks }], fee: {} }),
    MANDAAT({ id: 'M3', naam: 'Synth C', type: 'verkoop', status: 'groen', verantwoordelijke: 'Synth Partner', verantwoordelijke_id: 'u1', acties: [], fee: {} }),
    MANDAAT({ id: 'M4', naam: 'Synth D', type: 'verkoop', status: 'groen', verantwoordelijke: 'Synth Collega', verantwoordelijke_id: 'u9', acties: [], fee: {} })
  ];
  const { net } = await start(page, context, baseURL, { mandaten });
  await nav(page, 'Medewerkers, rechten en modules');
  await expect(page.locator('.wr-titel').first()).toHaveText('Kantoorbeheer');
  const rij = (id) => page.locator('#wr-medewerkers tr[data-lid="' + id + '"] td');
  await expect(rij('u2').nth(6)).toHaveText('2');
  await expect(rij('u2').nth(7)).toHaveText('2');
  await expect(rij('u2').nth(8)).toHaveText('1');
  await expect(rij('u1').nth(6)).toHaveText('1');
  await expect(rij('u1').nth(7)).toHaveText('1');
  await expect(rij('u1').nth(8)).toHaveText('0');
  await expect(rij('u1').nth(4)).toHaveText('alle relaties van het kantoor');
  await expect(rij('u2').nth(4)).toHaveText('alleen eigen relaties');
  await expect(page.locator('body')).toContainText('Rollen en rechten');
  await expect(page.locator('body')).toContainText('Pipeline en forecast, budget en realisatie');
  await page.locator('.wr-paneel button', { hasText: 'Koppelingen' }).click();
  await expect(page.locator('.wr-titel').first()).toContainText('Koppelingen');
  expect(net.fouten).toEqual([]);
});
test('A20-MED kantoorbeheer: eigenaar nodigt uit, wijzigt rol en relatietoegang, deactiveert met overdracht en heractiveert', async ({ page, context, baseURL }) => {
  const { be, net } = await start(page, context, baseURL);
  await nav(page, 'Medewerkers, rechten en modules');
  await expect(page.locator('form.wr-med-nieuw')).toBeVisible();
  await expect(page.locator('body')).not.toContainText('Een medewerker toevoegen of verwijderen');
  // Uitnodigen.
  const nieuw = page.locator('form.wr-med-nieuw');
  await nieuw.locator('input[name=naam]').fill('Synth Nieuwe Collega');
  await nieuw.locator('input[name=email]').fill('nieuw@voorbeeld.invalid');
  await nieuw.locator('select[name=relatietoegang]').selectOption('beheer');
  await expect(nieuw.locator('select[name=financien]')).toHaveValue('geen'); // KVM-040: standaard geen financiële toegang
  await nieuw.locator('select[name=financien]').selectOption('inzage');
  await nieuw.locator('button[type=submit]').click();
  await expect(page.locator('#wr-melding-plek')).toContainText('Uitnodiging verstuurd aan nieuw@voorbeeld.invalid.');
  expect(be.st.posts.find((p) => p[0] === 'med-uitnodigen')[1]).toEqual({ naam: 'Synth Nieuwe Collega', email: 'nieuw@voorbeeld.invalid', rol: 'lid', relatietoegang: 'beheer', financien: 'inzage' });
  // Wijzigen via Beheren.
  await page.locator('#wr-medewerkers tr[data-lid="u2"] button', { hasText: 'Beheren' }).click();
  const beheer = page.locator('.wr-med-beheer[data-id="u2"]');
  await beheer.locator('select[name=rol]').selectOption('eigenaar');
  await beheer.locator('select[name=financien]').selectOption('mutatie');
  await beheer.locator('select[name=relatietoegang]').selectOption('team');
  await beheer.locator('button', { hasText: 'Opslaan' }).click();
  await expect(page.locator('#wr-melding-plek')).toContainText('Medewerker bijgewerkt.');
  expect(be.st.posts.find((p) => p[0] === 'med-wijzig')).toEqual(['med-wijzig', 'u2', { rol: 'eigenaar', relatietoegang: 'team', financien: 'mutatie' }]); // KVM-040 herstel P2-2: alleen gewijzigde velden gaan mee (naam ongewijzigd)
  // Deactiveren: overzicht van het werk, ontvanger verplicht, bevestiging verplicht.
  if (!(await page.locator('.wr-med-beheer[data-id="u2"]').count())) await page.locator('#wr-medewerkers tr[data-lid="u2"] button', { hasText: 'Beheren' }).click();
  await expect(beheer).toContainText('2 lopende opdrachten, 1 koopmandaat, 3 relaties, 1 kans, 2 open acties');
  const naar = beheer.locator('select[name=naar]');
  expect(await naar.locator('option').allTextContents()).toEqual(['Kies een collega', 'Synth Partner']);
  await beheer.locator('button', { hasText: 'Deactiveren' }).click();
  expect(be.st.posts.filter((p) => p[0] === 'med-deactiveer').length).toBe(0);
  await naar.selectOption('u1');
  await beheer.locator('input[name=bevestig]').check();
  await beheer.locator('button', { hasText: 'Deactiveren' }).click();
  await expect(page.locator('#wr-melding-plek')).toContainText('Medewerker gedeactiveerd; werk overgedragen aan Synth Partner.');
  expect(be.st.posts.find((p) => p[0] === 'med-deactiveer')).toEqual(['med-deactiveer', 'u2', { overdragen_aan: 'u1' }]);
  // Heractiveren.
  await page.locator('#wr-medewerkers tr[data-lid="u2"] button', { hasText: 'Beheren' }).click();
  await expect(page.locator('.wr-med-beheer[data-id="u2"]')).toContainText('Gegevens en historie zijn bewaard.');
  await page.locator('.wr-med-beheer[data-id="u2"] button', { hasText: 'Heractiveren' }).click();
  await expect(page.locator('#wr-melding-plek')).toContainText('Medewerker weer actief.');
  // Jezelf deactiveren kan niet.
  await page.locator('#wr-medewerkers tr[data-lid="u1"] button', { hasText: 'Beheren' }).click();
  await expect(page.locator('.wr-med-beheer[data-id="u1"]')).toContainText('Je kunt jezelf niet deactiveren.');
  await expect(page.locator('.wr-med-beheer[data-id="u1"] input[name=bevestig]')).toHaveCount(0);
  expect(net.fouten).toEqual([]);
});

test('A20-MED kantoorbeheer: een medewerker ziet geen beheer en vraagt het niet op', async ({ page, context, baseURL }) => {
  const verzoeken = []; page.on('request', (q) => verzoeken.push(q.url()));
  const { net } = await start(page, context, baseURL, { rol: 'lid' });
  await nav(page, 'Medewerkers, rechten en modules');
  await expect(page.locator('#wr-medewerkers')).toBeVisible();
  await expect(page.locator('form.wr-med-nieuw')).toHaveCount(0);
  await expect(page.locator('#wr-medewerkers button', { hasText: 'Beheren' })).toHaveCount(0);
  expect(verzoeken.filter((u) => u.includes('/mna/kantoor/medewerkers'))).toEqual([]);
  expect(net.fouten).toEqual([]);
});

test('stap 5 kantoorbeheer: overleg niet te laden geeft onbekend, nooit 0', async ({ page, context, baseURL }) => {
  await start(page, context, baseURL);
  await page.route('**/mna/werkruimte/overleg*', (r) => r.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ error: 'Werkruimte tijdelijk niet beschikbaar.' }) }));
  await nav(page, 'Medewerkers, rechten en modules');
  await expect(page.locator('#wr-medewerkers tr[data-lid="u1"] td').nth(6)).toHaveText('onbekend');
  await expect(page.locator('body')).toContainText('de werkverdeling is daarom onbekend');
});

// Besluit Marcel 04-12-2026 punt 5: kantoorinstellingen (boekjaar en standaardhonorarium), alleen de kantooreigenaar.
test('kantoorinstellingen: eigenaar legt boekjaar en standaardhonorarium vast, alleen die velden gaan mee', async ({ page, context, baseURL }) => {
  const { be, net } = await start(page, context, baseURL, { crm: false });
  await nav(page, 'Medewerkers, rechten en modules');
  await page.getByRole('tab', { name: 'Kantoorinstellingen' }).click(); // tabblad sinds 11-12 (werkregel 71)
  const ki = page.locator('[data-testid=kantoorinstellingen]');
  await expect(ki).toContainText('Nog geen standaardhonorarium.');
  await ki.locator('#wr-ki-start').selectOption('7');
  const f = ki.locator('[data-testid=ki-hon-form]');
  await f.locator('select[name=soort]').selectOption('retainer');
  await f.locator('input[name=bedrag]').fill('2500');
  await f.locator('input[name=looptijd_maanden]').fill('6');
  await f.locator('input[name=verrekenen]').check();
  await f.locator('button[type=submit]').click();
  await expect(ki.locator('#wr-ki-lijst li')).toHaveCount(1);
  await expect(ki).toContainText('Niet opgeslagen wijzigingen.');
  await ki.locator('[data-testid=ki-hon-form] select[name=soort]').selectOption('succesfee');
  await ki.locator('[data-testid=ki-hon-form] select[name=grondslag]').selectOption('percentage');
  await ki.locator('[data-testid=ki-hon-form] input[name=percentage]').fill('3');
  await ki.locator('[data-testid=ki-hon-form] input[name=minimum]').fill('25000');
  await ki.locator('[data-testid=ki-hon-form] input[name=tail_maanden]').fill('12');
  await ki.locator('[data-testid=ki-hon-form] button[type=submit]').click();
  await expect(ki.locator('#wr-ki-lijst li')).toHaveCount(2);
  await ki.locator('[data-testid=ki-opslaan]').click();
  await expect(page.locator('#wr-melding-plek')).toContainText('Kantoorinstellingen opgeslagen.');
  const p = be.st.posts.filter((x) => x[0] === 'instellingen');
  expect(p.length).toBe(1);
  expect(Object.keys(p[0][1]).sort()).toEqual(['boekjaar_start_maand', 'kosten_categorieen', 'rev', 'standaard_honorarium']);
  expect(p[0][1].boekjaar_start_maand).toBe(7);
  expect(p[0][1].standaard_honorarium[0]).toMatchObject({ soort: 'retainer', grondslag: 'vast', bedrag: 2500, looptijd_maanden: 6, verrekenen_met_succesfee: true });
  expect(p[0][1].standaard_honorarium[1]).toMatchObject({ soort: 'succesfee', grondslag: 'percentage', percentage: 3, minimum: 25000, tail_maanden: 12, verrekenen_met_succesfee: false });
  await expect(ki).not.toContainText('Niet opgeslagen wijzigingen.');
  await expect(ki.locator('#wr-ki-start')).toHaveValue('7');
  // Een tweede succesfee wordt door de server geweigerd; de melding komt in beeld.
  await ki.locator('[data-testid=ki-hon-form] select[name=soort]').selectOption('succesfee');
  await ki.locator('[data-testid=ki-hon-form] input[name=bedrag]').fill('10000');
  await ki.locator('[data-testid=ki-hon-form] button[type=submit]').click();
  await ki.locator('[data-testid=ki-opslaan]').click();
  await expect(page.locator('#wr-melding-plek')).toContainText('hooguit één succesfee');
  // Versieconflict: de actuele instellingen komen terug in beeld.
  be.st.cfg = Object.assign({}, be.st.cfg, { rev: be.st.cfg.rev + 1, boekjaar_start_maand: 4 });
  await ki.locator('[data-testid=ki-opslaan]').click();
  await expect(page.locator('#wr-melding-plek')).toContainText('Intussen door iemand anders gewijzigd');
  await expect(ki.locator('#wr-ki-start')).toHaveValue('4');
  await expect(ki.locator('#wr-ki-lijst li')).toHaveCount(2);
  expect(net.fouten).toEqual([]);
  expect(net.extern).toEqual([]);
});
test('KVM-045 kantoorinstellingen: standaardvoorwaarden voor het verstrekken van een informatiememorandum', async ({ page, context, baseURL }) => {
  const { be, net } = await start(page, context, baseURL, { crm: false });
  be.st.cfg = { rev: 0, boekjaar_start_maand: 1, standaard_honorarium: [], verstrekking: { geldig_dagen: 30, domein: true, watermerk: true, download: false } };
  await nav(page, 'Medewerkers, rechten en modules');
  await page.getByRole('tab', { name: 'Kantoorinstellingen' }).click();
  const v = page.locator('[data-testid=ki-verstrek]');
  await expect(v.locator('input[name=download]')).not.toBeChecked();
  await v.locator('input[type=number]').fill('14');
  await v.locator('input[name=download]').check();
  await page.locator('[data-testid=ki-opslaan]').click();
  await expect(page.locator('#wr-melding-plek')).toContainText('Kantoorinstellingen opgeslagen.');
  const p = be.st.posts.filter((x) => x[0] === 'instellingen');
  expect(p[0][1].verstrekking).toEqual({ geldig_dagen: 14, domein: true, watermerk: true, download: true });
  await expect(v.locator('input[type=number]')).toHaveValue('14');
  expect(net.fouten).toEqual([]);
});
test('kantoorinstellingen: kostencategorieën toevoegen en verwijderen, dubbele naam geweigerd, alleen instellingvelden mee', async ({ page, context, baseURL }) => {
  const { be, net } = await start(page, context, baseURL, { crm: false });
  await nav(page, 'Medewerkers, rechten en modules');
  await page.getByRole('tab', { name: 'Kantoorinstellingen' }).click(); // tabblad sinds 11-12 (werkregel 71)
  const ki = page.locator('[data-testid=kantoorinstellingen]');
  await expect(ki).toContainText('Nog geen kostencategorieën.');
  const f = ki.locator('[data-testid=ki-cat-form]');
  await f.locator('input[name=naam]').fill('Huisvesting');
  await f.locator('input[name=budget_jaar]').fill('60000');
  await f.locator('button[type=submit]').click();
  await f.locator('input[name=naam]').fill('Reizen');
  await f.locator('button[type=submit]').click();
  await f.locator('input[name=naam]').fill('huisvesting');
  await f.locator('button[type=submit]').click();
  await expect(page.locator('#wr-melding-plek')).toContainText('staat er al in');
  await expect(ki.locator('#wr-ki-cats li')).toHaveCount(2);
  await expect(ki.locator('#wr-ki-cats')).toContainText('Reizen · budget onbekend');
  await ki.locator('[data-testid=ki-opslaan]').click();
  await expect(page.locator('#wr-melding-plek')).toContainText('Kantoorinstellingen opgeslagen.');
  const p = be.st.posts.filter((x) => x[0] === 'instellingen');
  expect(p.length).toBe(1);
  expect(p[0][1].kosten_categorieen).toEqual([{ naam: 'Huisvesting', budget_jaar: 60000 }, { naam: 'Reizen', budget_jaar: null }]);
  expect(Object.keys(p[0][1]).sort()).toEqual(['boekjaar_start_maand', 'kosten_categorieen', 'rev', 'standaard_honorarium']);
  await ki.locator('#wr-ki-cats li', { hasText: 'Reizen' }).getByRole('button', { name: 'Verwijderen' }).click();
  await ki.locator('[data-testid=ki-opslaan]').click();
  await expect(ki.locator('#wr-ki-cats li')).toHaveCount(1);
  expect(be.st.posts.filter((x) => x[0] === 'instellingen')[1][1].kosten_categorieen).toEqual([{ naam: 'Huisvesting', budget_jaar: 60000 }]);
  expect(net.fouten).toEqual([]);
  expect(net.extern).toEqual([]);
});
test('kantoorinstellingen: een medewerker ziet ze niet en vraagt ze niet op', async ({ page, context, baseURL }) => {
  const { be, net } = await start(page, context, baseURL, { rol: 'lid', crm: false });
  await nav(page, 'Medewerkers, rechten en modules');
  await expect(page.locator('#wr-medewerkers')).toBeVisible();
  await expect(page.locator('[data-testid=kantoorinstellingen]')).toHaveCount(0);
  await expect(page.getByRole('tab', { name: 'Kantoorinstellingen' })).toHaveCount(0);
  await expect(page.getByRole('tab', { name: 'Modules' })).toHaveCount(1);
  await expect(page.locator('body')).not.toContainText('Kantoorinstellingen');
  expect(be.st.posts.filter((x) => x[0] === 'instellingen')).toEqual([]);
  expect(net.fouten).toEqual([]);
});
test('standaardhonorarium overnemen: voorstel, startdatum retainer, één keer vastgelegd ook bij dubbelklik', async ({ page, context, baseURL }) => {
  const standaard = [{ soort: 'aanvang', grondslag: 'vast', bedrag: 5000, percentage: null, minimum: null, looptijd_maanden: null, startdatum: null, tail_maanden: null, verrekenen_met_succesfee: true },
    { soort: 'retainer', grondslag: 'vast', bedrag: 2500, percentage: null, minimum: null, looptijd_maanden: 6, startdatum: null, tail_maanden: null, verrekenen_met_succesfee: false, toelichting: 'Synth standaard' }];
  const { be, net } = await start(page, context, baseURL, { crm: false, standaard });
  await nav(page, 'OHW-overleg');
  await page.locator('[data-ohw-tab=financieel]').click();
  await page.locator('.wr-km button', { hasText: 'Honoraria tonen' }).click();
  await expect(page.locator('#wr-hon-KMSYN1')).toContainText('Nog geen vergoedingsonderdelen.');
  await page.locator('[data-testid=hon-standaard]').click();
  const v = page.locator('[data-testid=hon-standaard-voorstel]');
  await expect(v.locator('li')).toHaveCount(2);
  await expect(v).toContainText('Synth standaard');
  await v.locator('input[name=startdatum]').fill('2027-01-01');
  await v.locator('button[type=submit]').dblclick();
  await expect(page.locator('#wr-hon-KMSYN1 table.wr-tabel tbody tr')).toHaveCount(3); // twee onderdelen + totaalregel
  const p = be.st.posts.filter((x) => x[0] === 'hon');
  expect(p.length).toBe(2);
  expect(p[0][1]).toMatchObject({ traject_id: 'KMSYN1', soort: 'aanvang', bedrag: 5000, startdatum: null, verrekenen_met_succesfee: true });
  expect(p[1][1]).toMatchObject({ soort: 'retainer', bedrag: 2500, looptijd_maanden: 6, startdatum: '2027-01-01', toelichting: 'Synth standaard' });
  expect(p[0][1].idem).not.toBe(p[1][1].idem);
  // Nog een keer overnemen met een succesfee terwijl er al een is: nette melding, geen dubbel onderdeel.
  be.st.hon.push({ id: 'hon-x', soort: 'succesfee', grondslag: 'vast', bedrag: 1, rev: 1 });
  be.st.cfg = { rev: 1, boekjaar_start_maand: 1, standaard_honorarium: [{ soort: 'succesfee', grondslag: 'vast', bedrag: 9000, percentage: null, minimum: null, looptijd_maanden: null, startdatum: null, tail_maanden: 0, verrekenen_met_succesfee: false }] };
  await page.locator('[data-testid=hon-standaard]').click();
  await page.locator('[data-testid=hon-standaard-voorstel] button[type=submit]').click();
  await expect(page.locator('#wr-hon-std-KMSYN1')).toContainText('Succesfee niet overgenomen: Er is al een succesfee voor dit mandaat.');
  expect(net.fouten).toEqual([]);
  expect(net.extern).toEqual([]);
});
test('standaardhonorarium overnemen: na een storing gaat opnieuw proberen verder met dezelfde idem, niets dubbel', async ({ page, context, baseURL }) => {
  const standaard = [{ soort: 'aanvang', grondslag: 'vast', bedrag: 5000, verrekenen_met_succesfee: true },
    { soort: 'retainer', grondslag: 'vast', bedrag: 2500, looptijd_maanden: 6, verrekenen_met_succesfee: false },
    { soort: 'succesfee', grondslag: 'vast', bedrag: 20000, tail_maanden: 12, verrekenen_met_succesfee: false }];
  const { be, net } = await start(page, context, baseURL, { crm: false, standaard });
  await nav(page, 'OHW-overleg');
  await page.locator('[data-ohw-tab=financieel]').click();
  await page.locator('.wr-km button', { hasText: 'Honoraria tonen' }).click();
  // Onderdeel 2 wordt wel opgeslagen maar het antwoord gaat verloren; onderdeel 3 faalt daarna één keer.
  let ronde = 0;
  be.st.honFaal = (b) => { ronde++; if (ronde === 2) return 'verloren'; return null; };
  await page.locator('[data-testid=hon-standaard]').click();
  await page.locator('[data-testid=hon-standaard-voorstel] input[name=startdatum]').fill('2027-02-01');
  await page.locator('[data-testid=hon-standaard-voorstel] button[type=submit]').click();
  await expect(page.locator('[data-testid=hon-standaard-fout]')).toContainText('Retainer niet overgenomen: Tijdelijke storing. De eerdere onderdelen zijn wel toegevoegd.');
  be.st.honFaal = (b) => (b.soort === 'succesfee' && !be.st.succesStoring ? (be.st.succesStoring = true, 'storing') : null);
  await page.locator('[data-testid=hon-standaard-verder]').click();
  const v = page.locator('[data-testid=hon-standaard-voorstel]');
  await expect(v).toContainText('De overname is onderbroken');
  await expect(v.locator('li')).toHaveCount(2); // retainer en succesfee resteren
  await expect(v.locator('input[name=startdatum]')).toHaveCount(0); // startdatum is al gekozen
  await v.locator('button[type=submit]').click();
  await expect(page.locator('[data-testid=hon-standaard-fout]')).toContainText('Succesfee niet overgenomen: Tijdelijke storing.');
  await page.locator('[data-testid=hon-standaard-verder]').click();
  await expect(page.locator('[data-testid=hon-standaard-voorstel] li')).toHaveCount(1);
  await page.locator('[data-testid=hon-standaard-voorstel] button[type=submit]').click();
  await expect(page.locator('#wr-hon-KMSYN1 table.wr-tabel tbody tr')).toHaveCount(4); // drie onderdelen + totaalregel
  expect(be.st.hon.map((x) => x.soort)).toEqual(['aanvang', 'retainer', 'succesfee']);
  const p = be.st.posts.filter((x) => x[0] === 'hon').map((x) => x[1]);
  const idems = p.map((x) => x.idem);
  expect(new Set(idems).size).toBe(3); // elke herhaling met dezelfde idem als de eerste poging
  expect(p.filter((x) => x.soort === 'retainer').every((x) => x.startdatum === '2027-02-01')).toBe(true);
  // Na voltooiing begint een nieuwe overname met een nieuwe idem.
  await page.locator('[data-testid=hon-standaard]').click();
  await expect(page.locator('[data-testid=hon-standaard-voorstel]')).not.toContainText('onderbroken');
  expect(net.extern).toEqual([]);
});
test('standaardhonorarium overnemen: ook als het eerste antwoord verloren gaat, hervat met dezelfde idem (niets dubbel)', async ({ page, context, baseURL }) => {
  const standaard = [{ soort: 'aanvang', grondslag: 'vast', bedrag: 100, verrekenen_met_succesfee: false }, { soort: 'introductie', grondslag: 'vast', bedrag: 2500, verrekenen_met_succesfee: false }];
  const { be, net } = await start(page, context, baseURL, { crm: false, standaard });
  await nav(page, 'OHW-overleg');
  await page.locator('[data-ohw-tab=financieel]').click();
  await page.locator('.wr-km button', { hasText: 'Honoraria tonen' }).click();
  let n = 0;
  be.st.honFaal = () => (++n === 1 ? 'verloren' : null);
  await page.locator('[data-testid=hon-standaard]').click();
  await page.locator('[data-testid=hon-standaard-voorstel] button[type=submit]').click();
  await expect(page.locator('[data-testid=hon-standaard-fout]')).toContainText('Aanvangsvergoeding niet overgenomen: Tijdelijke storing.');
  await page.locator('[data-testid=hon-standaard-verder]').click();
  const v = page.locator('[data-testid=hon-standaard-voorstel]');
  await expect(v).toContainText('De overname is onderbroken');
  await expect(v.locator('li')).toHaveCount(2);
  await v.locator('button[type=submit]').click();
  await expect(page.locator('#wr-hon-KMSYN1 table.wr-tabel tbody tr')).toHaveCount(3);
  expect(be.st.hon.map((x) => x.soort)).toEqual(['aanvang', 'introductie']); // de eerste aanvang staat er één keer
  const p = be.st.posts.filter((x) => x[0] === 'hon').map((x) => x[1]);
  expect(p.length).toBe(3);
  expect(p[0].idem).toBe(p[1].idem); // herhaling van het eerste onderdeel met de oorspronkelijke idem
  expect(new Set(p.map((x) => x.idem)).size).toBe(2);
  expect(net.extern).toEqual([]);
});
test('standaardhonorarium overnemen zonder sjabloon: uitleg waar je het vastlegt', async ({ page, context, baseURL }) => {
  const { net } = await start(page, context, baseURL, { crm: false });
  await nav(page, 'OHW-overleg');
  await page.locator('[data-ohw-tab=financieel]').click();
  await page.locator('.wr-km button', { hasText: 'Honoraria tonen' }).click();
  await page.locator('[data-testid=hon-standaard]').click();
  await expect(page.locator('#wr-hon-std-KMSYN1')).toContainText('Kantoorbeheer, onder Kantoorinstellingen');
  expect(net.fouten).toEqual([]);
});

// Besluit Marcel 04-12-2026 punt 2: vestigingen bij een relatie, voor de landkaart via PDOK.
test('vestigingen: toevoegen, status bij twijfel, opnieuw zoeken en verwijderen', async ({ page, context, baseURL }) => {
  const { be, net } = await start(page, context, baseURL);
  await nav(page, 'Relaties en matching');
  await page.getByRole('button', { name: 'Fictief Accountants BV' }).first().click();
  const f = page.locator('[data-testid=vestiging-form]');
  await expect(page.locator('body')).toContainText('Nog geen vestigingen.');
  await expect(page.locator('body')).toContainText('alleen de postcode en het huisnummer naar PDOK');
  await f.locator('input[name=omschrijving]').fill('Hoofdkantoor');
  await f.locator('input[name=straat]').fill('Synthstraat');
  await f.locator('input[name=huisnummer]').fill('10');
  await f.locator('input[name=postcode]').fill('1234 ab');
  await f.locator('input[name=plaats]').fill('Synthdorp');
  await f.locator('button[type=submit]').dblclick();
  const lijst = page.locator('[data-testid=vestigingen]');
  await expect(lijst.locator('.wr-regel')).toHaveCount(1);
  await expect(lijst).toContainText('Op de kaart');
  await expect(lijst).toContainText('Synthstraat 10, 1234AB Synthdorp');
  const posts = be.st.posts.filter((p) => p[0] === 'vestiging');
  expect(new Set(posts.map((p) => p[1].idem)).size).toBe(1);
  expect(posts[0][1]).toMatchObject({ omschrijving: 'Hoofdkantoor', straat: 'Synthstraat', huisnummer: 10, postcode: '1234 ab', plaats: 'Synthdorp' });
  await f.locator('input[name=huisnummer]').fill('7');
  await f.locator('input[name=postcode]').fill('3456CD');
  await f.locator('button[type=submit]').click();
  await expect(lijst.locator('.wr-regel')).toHaveCount(2);
  await expect(lijst.locator('.wr-regel').nth(1)).toContainText('Meerdere adressen mogelijk: vul de toevoeging in');
  await page.locator('[data-testid=vestiging-form] input[name=huisnummer]').fill('99');
  await page.locator('[data-testid=vestiging-form] input[name=postcode]').fill('9999ZZ');
  await page.locator('[data-testid=vestiging-form] button[type=submit]').click();
  await expect(lijst.locator('.wr-regel').nth(2)).toContainText('Kaartdienst niet bereikbaar');
  await lijst.locator('.wr-regel').nth(2).locator('button', { hasText: 'Opnieuw zoeken' }).click();
  await expect(lijst.locator('.wr-regel').nth(2)).toContainText('Op de kaart');
  await lijst.locator('.wr-regel').nth(1).locator('button', { hasText: 'Verwijderen' }).click();
  await expect(lijst.locator('.wr-regel')).toHaveCount(2);
  await expect(lijst).not.toContainText('Meerdere adressen mogelijk');
  expect(net.fouten).toEqual([]);
  expect(net.extern).toEqual([]);
});

// ACCEPT-UX-0412 (UX-2/UX-3/UX-11): persoonlijke cockpit vanuit het dagelijkse werk, gesprekken, melding bij navigatie.
test('persoonlijke cockpit: vier snelle acties, zes blokken, actie vastleggen, gesprekken en meldingen', async ({ page, context, baseURL }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const { be, net } = await start(page, context, baseURL, { cockpit: true });
  await expect(page.locator('.wr-titel').first()).toHaveText('Vandaag');
  for (const k of ['ck-gesprek', 'ck-match', 'ck-traject', 'ck-actie']) await expect(page.getByTestId(k)).toBeVisible();
  for (const b of ['trajecten', 'matches', 'acties', 'gesprekken', 'kansen', 'opbrengst']) await expect(page.getByTestId('ck-blok-' + b)).toBeVisible();
  await expect(page.getByTestId('ck-blok-matches')).toContainText('Synth Koper BV');
  await expect(page.getByTestId('ck-blok-matches')).not.toContainText('Synth Afgevallen BV');
  await expect(page.getByTestId('ck-blok-acties')).toContainText('Te laat');
  await expect(page.getByTestId('ck-blok-acties')).toContainText('Synth terugbellen');
  await expect(page.getByTestId('ck-blok-gesprekken')).toContainText('Zonder relatie');
  await expect(page.getByTestId('ck-blok-opbrengst')).toContainText('€ 6.000');
  // Primaire inhoud past op één desktopscherm.
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(900);
  // Actie vastleggen: eigenaar standaard jijzelf.
  await page.getByTestId('ck-actie').click();
  const f = page.getByTestId('ck-actie-form');
  await expect(f.locator('select[name=eigenaar]')).toHaveValue('u1');
  await f.locator('input[name=titel]').fill('Synth informatiememorandum nalopen');
  await f.locator('button[type=submit]').click();
  await expect(page.locator('#ck-melding')).toContainText('Actie vastgelegd.');
  const post = be.st.posts.find((x) => x[0] === 'nieuwe-actie');
  expect(post && post[1].traject_id === 'MASYN020' && post[1].eigenaar_id === 'u1' && post[1].titel === 'Synth informatiememorandum nalopen' && !!post[1].idem).toBeTruthy();
  // Melding verdwijnt bij navigatie (UX-11).
  await page.getByTestId('ck-blok-gesprekken').locator('.ck-blok-kop').click();
  await expect(page.locator('.wr-titel').first()).toHaveText('Gesprekken');
  await page.locator('.wr-nav-knop', { hasText: 'Vandaag' }).click();
  await expect(page.locator('#ck-melding')).toHaveText('');
  // Gesprekken: lijst, zoeken, detail naast de lijst, ge-escaped.
  await page.locator('.wr-nav-knop', { hasText: 'Gesprekken' }).click();
  await expect(page.locator('.gs-lijst')).toContainText('Zonder relatie');
  await page.locator('.wr-balk input[type=search]').fill('planning');
  await expect.poll(() => (be.st.gsQ || []).some((q) => q.includes('q=planning'))).toBeTruthy();
  await page.locator('.gs-lijst tr[data-id="g1"]').click();
  await expect(page.locator('.gs-detail')).toContainText('Synth intern bespreken');
  expect(await page.locator('.gs-detail img, .gs-lijst img').count()).toBe(0);
  // Mijn acties en agenda.
  await page.locator('.wr-nav-knop', { hasText: 'Mijn acties en agenda' }).click();
  await expect(page.locator('.wr-tabel')).toContainText('Synth teaser versturen');
  await expect(page.locator('.wr-tabel')).toContainText('Synth terugbellen');
  // Kennisbank alleen in de kantoorwerkruimte.
  await page.locator('.wr-nav-knop', { hasText: 'Vandaag' }).click();
  await expect(page.locator('.wr-nav-knop', { hasText: 'Kennisbank' })).toHaveCount(0);
  // Persoonlijke melding (gespreksscript) verdwijnt bij navigatie.
  await page.evaluate(() => { PS.melding = { soort: 'ok', tekst: 'Gespreksscript opgeslagen.' }; });
  await page.locator('.wr-nav-knop', { hasText: 'Gespreksscript' }).click();
  await page.locator('.wr-nav-knop', { hasText: 'Matching' }).click();
  await expect(page.locator('.wr-melding', { hasText: 'Gespreksscript opgeslagen.' })).toHaveCount(0);
  expect(net.fouten).toEqual([]);
  expect(net.extern).toEqual([]);
});

// Review R-UX-0412-A (P2): '+ Actie vastleggen' vóór de laadrespons opent na de respons alsnog het formulier, met behoud van invoer.
test('persoonlijke cockpit: actieformulier vóór de laadrespons geopend wordt na de respons getekend', async ({ page, context, baseURL }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  let los; const vrij = new Promise((r) => { los = r; });
  await page.route('**/mna/werkruimte/overleg*', async (route) => { await vrij; await route.fallback(); });
  const { net } = await start(page, context, baseURL, { cockpit: true });
  await expect(page.locator('.wr-titel').first()).toHaveText('Vandaag');
  await page.getByTestId('ck-actie').click();
  await expect(page.locator('#ck-actie')).toContainText('Laden');
  los();
  const f = page.getByTestId('ck-actie-form');
  await expect(f).toBeVisible();
  await expect(f.locator('select[name=eigenaar]')).toHaveValue('u1');
  await f.locator('input[name=titel]').fill('Synth invoer blijft staan');
  await page.evaluate(() => ckActieTeken());
  await expect(f.locator('input[name=titel]')).toHaveValue('Synth invoer blijft staan');
  expect(net.fouten).toEqual([]);
});

test('persoonlijke cockpit op telefoonbreedte: snelle acties en blokken onder elkaar, geen horizontaal scrollen', async ({ page, context, baseURL }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const { net } = await start(page, context, baseURL, { cockpit: true });
  await expect(page.getByTestId('ck-blok-opbrengst')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBeTruthy();
  await page.locator('.wr-nav-knop', { hasText: 'Gesprekken' }).click();
  await expect(page.locator('.gs-lijst')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBeTruthy();
  expect(net.fouten).toEqual([]);
});

// UX-8 (09-12-2026): tabblad Historie met bespreekpunten, besluiten en afgeronde acties, nieuwste eerst; open acties niet.
test('OHW historie: bespreekpunten, besluiten en afgeronde acties nieuwste eerst, open acties niet', async ({ page, context, baseURL }) => {
  const m = [MANDAAT({ id: 'MASYN040', naam: 'Synth Historie BV',
    notities: [{ id: 'n1', datum: '2026-11-02', tekst: 'Synth bespreekpunt oud', door: 'Synth Partner' }, { id: 'n2', datum: '2026-11-20', tekst: 'Synth bespreekpunt nieuw', door: 'Synth Partner' }],
    besluiten: [{ id: 'b1', tekst: 'Synth besluit', door: 'Synth Partner', op: Date.UTC(2026, 10, 10) }],
    acties: [{ id: 'a1', titel: 'Synth actie klaar', soort: 'actie', eigenaar_naam: 'Synth Partner', deadline: '2026-12-30', status: 'klaar', rev: 2, afgerond_op: Date.UTC(2026, 10, 15) }, { id: 'a2', titel: 'Synth actie open', soort: 'actie', eigenaar_naam: 'Synth Partner', deadline: '2026-12-30', status: 'open', rev: 1 }] })];
  const { net } = await start(page, context, baseURL, { mandaten: m });
  await nav(page, 'OHW-overleg');
  await page.locator('[data-ohw-tab=historie]').click();
  const rijen = page.locator('[data-testid=ohw-historie] tbody tr');
  await expect(rijen).toHaveCount(4);
  expect((await rijen.allInnerTexts()).map((t) => t.split('\t')[3])).toEqual(['Synth bespreekpunt nieuw', 'Synth actie klaar', 'Synth besluit', 'Synth bespreekpunt oud']);
  await expect(page.locator('[data-testid=ohw-historie]')).not.toContainText('Synth actie open');
  expect(net.fouten).toEqual([]);
});

// ZELFSTANDIGE-ACTIES-1211 (Marcel 11-12-2026): eigen actie zonder koppeling, koppeling achteraf, privé, afronden en heropenen.
// ZA-DELEN (nachtmandaat 11/12-12): delen en toewijzen aan een collega, ook zonder relatie; gedeelde actie van een collega alleen te lezen.
test('Mijn acties: zelfstandige actie aanmaken, koppelen, ontkoppelen, delen, toewijzen, afronden en heropenen', async ({ page, context, baseURL }) => {
  const { net } = await start(page, context, baseURL);
  const st = { taken: [
    { id: 't1', titel: 'Synth terugbellen', deadline: '2099-01-02', prioriteit: 'normaal', status: 'open', organisatie_id: 'org1', organisatie_naam: 'Fictief Accountants BV', zichtbaarheid: 'kantoor', zelfstandig: false, houder_id: 'ik', houder_naam: 'Ik', van_mij: true, door_mij_toegewezen: false, bewerkbaar: true },
    { id: 'g1', titel: 'Synth kantooroverleg voorbereiden', deadline: '2099-02-01', prioriteit: 'normaal', status: 'open', organisatie_id: null, organisatie_naam: '', zichtbaarheid: 'kantoor', zelfstandig: true, houder_id: 'c1', houder_naam: 'Synth Collega', van_mij: false, door_mij_toegewezen: false, bewerkbaar: false },
  ], posts: [] };
  const collegas = [{ id: 'c1', naam: 'Synth Collega' }];
  const cors = { 'Access-Control-Allow-Origin': new URL(baseURL).origin, 'Access-Control-Allow-Headers': 'Content-Type, x-gebruiker-token', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' };
  const naam = { org1: 'Fictief Accountants BV' };
  const houder = (t, id) => { const c = collegas.find((x) => x.id === id); t.houder_id = c ? c.id : 'ik'; t.houder_naam = c ? c.naam : 'Ik'; t.van_mij = !c; t.door_mij_toegewezen = !!c; };
  await page.route('**/gebruikers/crm/taken**', async (route) => {
    const req = route.request(), u = new URL(req.url());
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    const stuur = (j, s) => route.fulfill({ status: s || 200, headers: cors, contentType: 'application/json', body: JSON.stringify(j) });
    if (req.method() === 'GET') return stuur({ ok: true, taken: st.taken.filter((t) => u.searchParams.get('afgerond') === '1' || t.status === 'open'), collegas });
    const b = JSON.parse(req.postData() || '{}'); st.posts.push([u.pathname, b]);
    if (u.pathname === '/gebruikers/crm/taken') {
      const t = { id: 'n' + st.taken.length, titel: b.titel, deadline: b.deadline, prioriteit: b.prioriteit, status: 'open', organisatie_id: b.organisatie_id, organisatie_naam: naam[b.organisatie_id] || '', zichtbaarheid: b.delen ? 'kantoor' : 'privé', zelfstandig: !b.organisatie_id, bewerkbaar: true };
      houder(t, b.toewijzen_aan); st.taken.push(t); return stuur({ ok: true, nieuw: true, taak: t });
    }
    const t = st.taken.find((x) => x.id === u.pathname.split('/').pop());
    if ('organisatie_id' in b) { t.organisatie_id = b.organisatie_id; t.organisatie_naam = naam[b.organisatie_id] || ''; t.zelfstandig = !b.organisatie_id; }
    for (const k of ['titel', 'prioriteit', 'deadline', 'status']) if (k in b) t[k] = b[k];
    if ('delen' in b) t.zichtbaarheid = b.delen ? 'kantoor' : 'privé';
    if ('toewijzen_aan' in b) houder(t, b.toewijzen_aan);
    return stuur({ ok: true, taak: t });
  });
  await page.locator('.wr-nav-knop', { hasText: 'Mijn acties en agenda' }).click();
  await expect(page.locator('[data-testid=mijn-acties]')).toContainText('Synth terugbellen');
  // Gedeelde actie van een collega: zichtbaar, alleen te lezen.
  const gedeeld = page.locator('tr[data-taak=g1]');
  await expect(gedeeld).toContainText('Gedeeld door Synth Collega');
  await gedeeld.click();
  await expect(page.locator('[data-testid=actie-wijzig]')).toHaveCount(0);
  // Nieuw, zonder relatie: delen en toewijzen kunnen, standaard privé bij jezelf.
  await page.locator('[data-testid=ck-eigen-actie]').click();
  const f = page.locator('[data-testid=actie-nieuw]');
  await expect(f.locator('select[name=organisatie_id]')).toContainText('Geen relatie (zelfstandige actie)');
  await expect(f.locator('input[name=delen]')).toBeEnabled();
  await expect(f.locator('select[name=toewijzen_aan]')).toContainText('Synth Collega');
  await f.locator('input[name=titel]').fill('Synth jaarplanning <b>maken</b>');
  await f.locator('select[name=prioriteit]').selectOption('hoog');
  await f.locator('input[name=deadline]').fill('2099-03-01');
  await f.locator('button[type=submit]').click();
  await expect(page.locator('.wr-melding')).toContainText('zelfstandig, privé');
  const nieuw = st.posts.find((p) => p[0] === '/gebruikers/crm/taken')[1];
  expect(nieuw).toMatchObject({ titel: 'Synth jaarplanning <b>maken</b>', prioriteit: 'hoog', deadline: '2099-03-01', organisatie_id: null, delen: false, toewijzen_aan: null });
  const rij = page.locator('tr[data-taak=n2]');
  await expect(rij).toContainText('Eigen actie');
  await expect(rij).toContainText('Geen koppeling');
  await expect(rij).toContainText('Privé');
  await expect(rij).toContainText('Hoog');
  expect(await page.locator('[data-testid=mijn-acties] b').count()).toBe(0);
  // Achteraf koppelen en bewust delen.
  await rij.click();
  const w = page.locator('[data-testid=actie-wijzig]');
  await w.locator('select[name=organisatie_id]').selectOption('org1');
  await w.locator('input[name=delen]').check();
  await w.locator('button[type=submit]').click();
  await expect(page.locator('.wr-melding')).toContainText('Actie bijgewerkt');
  expect(st.posts.at(-1)).toEqual(['/gebruikers/crm/taken/n2', { organisatie_id: 'org1', delen: true }]);
  await expect(page.locator('tr[data-taak=n2]')).toContainText('Fictief Accountants BV');
  await expect(page.locator('tr[data-taak=n2]')).not.toContainText('Privé');
  // Ontkoppelen: weer zelfstandig, delen blijft zoals gekozen (ook zonder relatie).
  await page.locator('tr[data-taak=n2]').click();
  await page.locator('[data-testid=actie-wijzig] select[name=organisatie_id]').selectOption('');
  await expect(page.locator('[data-testid=actie-wijzig] input[name=delen]')).toBeEnabled();
  await page.locator('[data-testid=actie-wijzig] button[type=submit]').click();
  await expect(page.locator('.wr-melding')).toContainText('Actie bijgewerkt');
  expect(st.posts.at(-1)).toEqual(['/gebruikers/crm/taken/n2', { organisatie_id: null }]);
  await expect(page.locator('tr[data-taak=n2]')).not.toContainText('Privé');
  // Toewijzen aan een collega zonder relatie; delen intrekken.
  await page.locator('tr[data-taak=n2]').click();
  await page.locator('[data-testid=actie-wijzig] select[name=toewijzen_aan]').selectOption('c1');
  await page.locator('[data-testid=actie-wijzig] input[name=delen]').uncheck();
  await page.locator('[data-testid=actie-wijzig] button[type=submit]').click();
  await expect(page.locator('.wr-melding')).toContainText('Actie bijgewerkt');
  expect(st.posts.at(-1)).toEqual(['/gebruikers/crm/taken/n2', { delen: false, toewijzen_aan: 'c1' }]);
  await expect(page.locator('tr[data-taak=n2]')).toContainText('Bij Synth Collega');
  await expect(page.locator('tr[data-taak=n2]')).toContainText('Privé');
  // Terugnemen.
  await page.locator('tr[data-taak=n2]').click();
  await expect(page.locator('[data-testid=actie-wijzig] select[name=toewijzen_aan]')).toHaveValue('c1');
  await page.locator('[data-testid=actie-wijzig] select[name=toewijzen_aan]').selectOption('');
  await page.locator('[data-testid=actie-wijzig] button[type=submit]').click();
  expect(st.posts.at(-1)).toEqual(['/gebruikers/crm/taken/n2', { toewijzen_aan: null }]);
  await expect(page.locator('tr[data-taak=n2]')).toContainText('Eigen actie');
  // Afronden, tonen bij afgeronde, heropenen.
  await page.locator('tr[data-taak=n2]').click();
  await page.locator('[data-testid=actie-wijzig] button', { hasText: 'Afronden' }).click();
  await expect(page.locator('.wr-melding')).toContainText('Actie afgerond');
  await expect(page.locator('tr[data-taak=n2]')).toHaveCount(0);
  await page.locator('label', { hasText: 'Toon afgeronde' }).locator('input').check();
  await expect(page.locator('tr[data-taak=n2]')).toContainText('Afgerond');
  await page.locator('tr[data-taak=n2]').click();
  await page.locator('[data-testid=actie-wijzig] button', { hasText: 'Heropenen' }).click();
  await expect(page.locator('.wr-melding')).toContainText('Actie heropend');
  expect(st.posts.at(-1)).toEqual(['/gebruikers/crm/taken/n2', { status: 'open' }]);
  // Op Vandaag staat een eigen actie zonder relatie als 'Eigen actie'.
  await page.locator('.wr-nav-knop', { hasText: 'Vandaag' }).click();
  await expect(page.locator('body')).toContainText('Eigen actie');
  expect(net.fouten).toEqual([]);
  expect(net.extern).toEqual([]);
});

// MAES-BRANDING-1211: het kantoorlogo uit de huisstijlinstelling staat linksboven in de navigatie; Koers voor Morgen alleen
// subtiel. Zonder ingesteld logo blijft alles zoals het was (andere kantoren behouden hun eigen of het standaardmerk).
test('kantoorlogo: linksboven in de navigatie, subtiel platform, desktop en mobiel; zonder logo ongewijzigd', async ({ page, context, baseURL }) => {
  const logo = STAGING + '/adviseur/logo/u1?v=1';
  const { net } = await start(page, context, baseURL, { branding: { brand_naam: 'Synth & Partners', brand_kleur: '', brand_logo_url: logo, brand_adres: '', brand_kvk: '' } });
  const zij = page.locator('.wr-nav .kvm-kantoorlogo--wr img');
  await expect(zij).toBeVisible();
  await expect(zij).toHaveAttribute('alt', 'Logo Synth & Partners');
  expect(await zij.evaluate((i) => i.complete && i.naturalWidth > 0)).toBe(true);
  const b = await zij.boundingBox(), w = await page.locator('.wr-wissel').boundingBox();
  expect(b.x).toBeLessThan(40); expect(b.y).toBeLessThan(70); expect(b.y + b.height).toBeLessThanOrEqual(w.y); // linksboven, boven de schakelaar
  await expect(page.locator('.wr-nav .kvm-via--wr')).toHaveText('via Koers voor Morgen');
  await expect(page.locator('.hdr .kvm-via').first()).toBeHidden();
  await expect(page.locator('.hdr .kvm-kantoorlogo--hdr').first()).toBeHidden(); // niet dubbel
  await page.locator('.wr-wissel-knop', { hasText: 'Kantoor' }).click();
  await expect(page.locator('.wr-nav .kvm-kantoorlogo--wr img')).toBeVisible(); // ook in de partner-/kantooromgeving
  await page.screenshot({ path: 'test-results/branding-desktop.png' });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('.wr-nav .kvm-kantoorlogo--wr')).toBeHidden();
  await expect(page.locator('.hdr .kvm-kantoorlogo--hdr img').first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  await page.screenshot({ path: 'test-results/branding-mobiel.png' });
  expect(net.fouten).toEqual([]);
});

test('kantoorlogo: geen logo ingesteld of geen https-adres geeft het standaardmerk', async ({ page, context, baseURL }) => {
  const { net } = await start(page, context, baseURL, { branding: { brand_naam: '', brand_kleur: '', brand_logo_url: 'javascript:alert(1)', brand_adres: '', brand_kvk: '' } });
  await expect(page.locator('.kvm-kantoorlogo')).toHaveCount(0);
  await expect(page.locator('.hdr .kvm-via')).toHaveCount(0);
  await expect(page.locator('.hdr-brand').first()).toContainText(/Koers voor Morgen/i);
  expect(net.fouten).toEqual([]);
});
