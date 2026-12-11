// KVM-015 fase A (adv-bezoek.js): echte functies in een vm-context. Payload, validatie, lokale fallback, herhaling met
// dezelfde sleutel, duplicaatkeuze, escaping en de koppeling in adv.html en de handleidingen. Synthetisch, geen netwerk.
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { createHash } from 'node:crypto';
let n = 0, fout = 0; const ok = (c, m, d) => { n++; if (c) console.log('✓ ' + m); else { fout++; console.log('✗ ' + m + (d !== undefined ? '  ' + String(d).slice(0, 400) : '')); } };
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const opslag = {}; const posts = []; let antwoorden = [];
const overlay = { innerHTML: '', remove() { delete el['bv-overlay']; } };
const el = {};
const ctx = { console, TextEncoder, G: { token: 'tok' }, WORKER: 'https://synth.invalid', toasts: [],
  window: { crypto: { subtle: { async digest(_, bytes) { return createHash('sha256').update(bytes).digest(); } }, randomUUID: () => 'uuid-' + (++ctx.teller) }, localStorage: { getItem: (k) => opslag[k] || null, setItem: (k, v) => { opslag[k] = String(v); } }, confirm: () => true },
  crypto: { randomUUID: () => 'uuid-' + (++ctx.teller) }, teller: 0, setTimeout: (f) => { f(); return 1; }, clearTimeout: () => {},
  document: { activeElement: null, body: { appendChild: (o) => { el[o.id] = o; } }, createElement: () => Object.assign({}, overlay) },
  ge: (id) => el[id] || null, toast: (m) => ctx.toasts.push(m),
  fetchMetTimeout: async (url, opts) => { posts.push({ url, opts }); const a = antwoorden.length ? antwoorden.shift() : { status: 200, json: {} }; if (a.netwerk) throw new Error('netwerk'); return { status: a.status, json: async () => a.json }; } };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'adv-bezoek.js'), 'utf8'), ctx);
const wacht = () => new Promise((r) => setImmediate(r));
const X = '<img src=x onerror=alert(1)>';
const lijsten = { gesprek_type: ['Kennismaking', 'Intake'], perspectief: ['Potentiële verkoper'], resultaat: ['Positief', 'Nog onbekend'], vervolgactie: ['Terugbellen', 'Geen actie', 'Eigen actie'] };
const context = { ok: true, gebruiker: { id: 'U1', naam: 'Synth', kantoor_id: 'K1' }, lijsten, eigenaren: [{ id: 'U1', naam: 'Synth' }, { id: 'U2', naam: X }], trajecten: [{ id: 'SYNT1', naam: X }], concepten: [] };

// ── Pure functies ──
const f = ctx.bvLeegFormulier({ traject_id: 'SYNT1' });
ok(f.sleutel && f.traject_id === 'SYNT1' && f.gesprek_type === '' && f.resultaat === '', 'leeg formulier: eigen sleutel, vooraf ingevuld mandaat, geen standaardresultaat (nooit gokken)');
ok(ctx.bvValideer(f) === 'Kies een relatie, vul de naam van een nieuwe relatie in of kies Zonder relatie.', 'validatie: relatie of expliciet zonder relatie verplicht');
{ // ACCEPT-UX-0412 (UX-3): zonder relatie alleen op expliciete keuze; dan geen contactpersonen en geen kans in de payload.
  const fz = ctx.bvLeegFormulier({ zonder_relatie: true }); fz.gesprek_type = 'Intake'; fz.nieuw_contact = { naam: 'Synth X', functie: '', email: '', telefoon: '' }; fz.kans = { actie: 'nieuw', type: 'sell-side', fase: '', opportunity_id: '' };
  const bz = ctx.bvPayload(fz);
  ok(ctx.bvValideer(fz) === null || ctx.bvValideer(fz) === undefined || ctx.bvValideer(fz) === '', 'validatie: zonder relatie is toegestaan');
  ok(bz.zonder_relatie === true && !bz.organisatie_id && !bz.nieuwe_organisatie && !bz.nieuwe_contacten && !bz.kans, 'payload zonder relatie: geen relatie, contactpersoon of kans', bz);
}
f.nieuw = { naam: 'Synth BV', plaats: '', kvk_nummer: '123' };
ok(ctx.bvValideer(f) === 'Kies het type gesprek.', 'validatie: type gesprek verplicht');
f.gesprek_type = 'Intake';
ok(/8 cijfers/.test(ctx.bvValideer(f)), 'validatie: KvK-nummer 8 cijfers');
f.nieuw.kvk_nummer = '12345678'; f.vervolgacties = [{ soort: 'Eigen actie', omschrijving: ' ' }];
ok(ctx.bvValideer(f) === 'Omschrijf de eigen actie.', 'validatie: eigen actie vraagt omschrijving');
f.vervolgacties = [{ soort: 'Terugbellen', omschrijving: '', eigenaar_id: 'U2', deadline: '2026-12-01' }, { soort: '' }];
ok(ctx.bvValideer(f) === null, 'geldig met minimale velden');
let b = ctx.bvPayload(f);
ok(b.sleutel === f.sleutel && b.nieuwe_organisatie.naam === 'Synth BV' && !b.organisatie_id && b.traject_id === 'SYNT1' && b.vervolgacties.length === 1 && b.vervolgacties[0].eigenaar_id === 'U2' && b.zichtbaarheid === 'kantoor' && b.resultaat === null && !b.negeer_suggesties, 'payload: nieuwe relatie, mandaat, alleen ingevulde acties, geen resultaat verzonnen', JSON.stringify(b));
ok(typeof b.gesprek_op === 'number', 'payload: datum en tijd als tijdstip');
f.organisatie_id = 'org1'; f.contactpersoon_ids = ['c1']; f.prive = true; f.nieuw_contact = { naam: ' Synth Contact ', functie: '', email: '', telefoon: '' };
b = ctx.bvPayload(f, true);
ok(b.organisatie_id === 'org1' && !b.nieuwe_organisatie && b.contactpersoon_ids[0] === 'c1' && b.nieuwe_contacten[0].naam === 'Synth Contact' && b.zichtbaarheid === 'privé' && b.negeer_suggesties === true, 'payload: bestaande relatie, contacten, privé en bevestigde nieuwe');

// ── Lokale opslag ──
const crmVak = await ctx.bvConceptVak({ opts: {} }, context);
ok(ctx.bvLokaalBewaar(f, crmVak) === true && JSON.parse(opslag[crmVak])[f.sleutel].f.gesprek_type === 'Intake', 'concept lokaal bewaard');
ctx.bvLokaalWis(f.sleutel, crmVak);
ok(!JSON.parse(opslag[crmVak])[f.sleutel], 'concept lokaal gewist');
const kapot = ctx.window.localStorage; ctx.window.localStorage = { getItem() { throw new Error('geblokkeerd'); }, setItem() { throw new Error('geblokkeerd'); } };
ok(ctx.bvLokaalBewaar(f, crmVak) === false && JSON.stringify(ctx.bvLokaalLees(crmVak)) === '{}', 'geblokkeerde opslag (privévenster) breekt niets');
ctx.window.localStorage = kapot;

// ── Herhaling bij netwerkfout met dezelfde aanvraag ──
let pogingen = 0;
const r = await ctx.bvMetHerhaling(() => Promise.resolve(++pogingen < 3 ? { status: 0, json: {} } : { status: 200, json: { ok: true } }), [0, 0]);
ok(r.status === 200 && pogingen === 3, 'opslaan wordt na een netwerkfout twee keer herhaald');
pogingen = 0;
const r2 = await ctx.bvMetHerhaling(() => Promise.resolve(++pogingen && { status: 409, json: {} }), [0, 0]);
ok(r2.status === 409 && pogingen === 1, 'een inhoudelijke weigering (409) wordt niet herhaald');

// ── Volledige flow: openen, invullen, storing, opnieuw, duplicaatkeuze ──
antwoorden = [{ status: 200, json: context }, { status: 200, json: [{ id: 'org9', naam: 'Synth Bakkerij', plaats: 'Synthstad' }] }];
ctx.bvOpen({ traject_id: 'synt1' });
await wacht(); await wacht();
let h = el['bv-overlay'].innerHTML;
ok(h.includes('Zonder relatie vastleggen') && h.includes('Type gesprek (verplicht)') && h.includes('+ Vervolgactie') && !h.includes('<img') && h.includes('&lt;img'), 'formulier getekend, mandaatnaam en eigenaarnaam ge-escaped', h.match(/<img[^>]*>/));
ok(!/placeholder=/.test(h), 'geen voorbeeldtekst in velden');
ok(ctx.BV.f.traject_id === 'synt1' || ctx.BV.f.traject_id === 'SYNT1', 'mandaat uit de vooraf-invulling blijft staan als het in de scope valt');
ctx.bvZoek('bakk');
ok(ctx.bvOrgLijstHtml().includes('Synth Bakkerij') && ctx.bvOrgLijstHtml().includes('+ Nieuwe relatie: bakk'), 'zoeken toont treffer en de keuze voor een nieuwe relatie');
ctx.bvKies('gesprek_type', 'Kennismaking');
antwoorden.push({ status: 200, json: { ok: true } }, { status: 200, json: { ok: true, organisatie: { id: 'org9', naam: 'Synth Bakkerij' }, contactpersonen: [{ id: 'c9', naam: 'Synth Persoon' }], gesprekken: [{ id: 'g1', gesprek_type: 'Intake', resultaat: 'Positief', gesprek_op: 1, tekst: X, vervolgacties: [X] }], open_taken: [{ id: 't1', titel: X, eigenaar_naam: 'Synth', deadline: '2026-12-01' }], kansen: [{ id: 'k1', type: 'sell-side', fase: 'in_gesprek', omschrijving: X }] } }); // eerst de concept-autosave, dan de briefing
ctx.bvKiesOrg('org9'); await wacht();
ok(ctx.BV.f.organisatie_id === 'org9' && el['bv-overlay'].innerHTML.includes('Synth Persoon'), 'relatie gekozen en contactpersonen geladen');
ok(JSON.parse(opslag[crmVak])[ctx.BV.f.sleutel].f.organisatie_id === 'org9', 'elke wijziging staat direct lokaal');
const conceptPost = posts.filter((p) => p.url.endsWith('/gebruikers/crm/bezoek/concept')).pop();
ok(conceptPost && JSON.parse(conceptPost.opts.body).sleutel === ctx.BV.f.sleutel && conceptPost.opts.headers['x-gebruiker-token'] === 'tok', 'concept ook naar de server met sleutel en token');
const sleutel = ctx.BV.f.sleutel;
ctx.BV_WACHT.length = 0; // geen wachttijd in de test
antwoorden.push({ netwerk: true });
ctx.bvOpslaan(); await wacht(); await wacht();
h = el['bv-overlay'].innerHTML;
ok(/bewaard op dit apparaat/.test(h) && JSON.parse(opslag[crmVak])[sleutel], 'storing: melding, scherm blijft open en concept blijft lokaal');
ctx.bvAndereOrg(); ctx.BV.f.zoek = 'Synth Nieuwe Relatie'; ctx.bvNieuweOrg();
antwoorden.push({ status: 409, json: { code: 'MOGELIJK_DUPLICAAT', error: 'Deze relatie lijkt al te bestaan.', suggesties: [{ id: 'org9', naam: X, redenen: ['vergelijkbare naam'] }] } });
ctx.bvOpslaan(); await wacht(); await wacht();
h = el['bv-overlay'].innerHTML;
ok(h.includes('Bestaat deze relatie al?') && h.includes('Nee, dit is een nieuwe relatie') && !h.includes('<img'), 'mogelijke duplicaten: keuze aan de gebruiker, ge-escaped');
antwoorden.push({ status: 200, json: { ok: true, acties: [{ titel: 'Terugbellen' }] } });
ctx.bvOpslaan(true); await wacht(); await wacht();
const saves = posts.filter((p) => p.url.endsWith('/gebruikers/crm/bezoek'));
ok(saves.length === 3 && saves.every((p) => JSON.parse(p.opts.body).sleutel === sleutel) && JSON.parse(saves[2].opts.body).negeer_suggesties === true, 'alle pogingen met dezelfde sleutel (idempotent); bevestiging stuurt negeer_suggesties');
ok(ctx.BV === null && ctx.toasts.pop() === 'Bezoekverslag opgeslagen met 1 vervolgactie.' && !JSON.parse(opslag[crmVak])[sleutel], 'na opslaan: gesloten, bevestiging, lokaal concept opgeruimd');

// ── Concept hervatten ──
const oud = ctx.bvLeegFormulier({}); oud.zoek = 'Synth Hervat'; oud.gesprek_type = 'Intake'; ctx.bvLokaalBewaar(oud, crmVak);
antwoorden = [{ status: 200, json: context }, { status: 200, json: [] }];
ctx.bvOpen({}); await wacht(); await wacht();
ok(el['bv-overlay'].innerHTML.includes('Niet afgemaakt') && el['bv-overlay'].innerHTML.includes('Synth Hervat'), 'niet afgemaakt concept wordt aangeboden');
ctx.bvHervat(0);
ok(ctx.BV.f.sleutel === oud.sleutel && ctx.BV.f.gesprek_type === 'Intake', 'hervatten gebruikt dezelfde sleutel (geen tweede verslag)');
ctx.bvSluit();
const andereActor = { ...context, gebruiker: { ...context.gebruiker, id: 'U2' } };
const anderKantoor = { ...context, gebruiker: { ...context.gebruiker, kantoor_id: 'K2' } };
ok(await ctx.bvConceptVak({ opts: {} }, andereActor) !== crmVak && await ctx.bvConceptVak({ opts: {} }, anderKantoor) !== crmVak, 'CRM-conceptvak gescheiden per geverifieerd account en kantoor');
ok(await ctx.bvConceptVak({ opts: {} }, { gebruiker: { id: 'U1' } }) === null, 'zonder geverifieerd kantoor geen lokaal conceptvak');
ok(!Object.keys(opslag).includes('kvm-bezoek-concepten'), 'historische originbrede lokale sleutel wordt niet gebruikt');
antwoorden = [{ status: 200, json: context }, { status: 200, json: [] }];
ctx.bvOpen({ organisatie_id: 'org9' }); await wacht(); await wacht();
ctx.BV.f.gesprek_type = 'Intake';
antwoorden = [{ status: 200, json: { gelijktijdige_wijzigingen: ['plaats', 'kans'] } }];
ctx.bvOpslaan(); await wacht(); await wacht();
ok(ctx.BV === null && ctx.toasts.pop().includes('overgeslagen'), 'gelijktijdige wijziging gemeld bij succesvol opgeslagen verslag');
// ── Module uit: nette melding ──
antwoorden = [{ status: 403, json: { error: 'De CRM-module is niet actief voor uw kantoor.' } }, { status: 403, json: {} }];
ctx.bvOpen({}); await wacht(); await wacht();
ok(el['bv-overlay'].innerHTML.includes('De CRM-module is niet actief'), 'zonder CRM-module: melding in plaats van formulier');
ctx.bvSluit();
ok(/bvOpen\(/.test(ctx.bvStartKnop({ traject_id: 'A' })) && ctx.bvStartKnop({ zoek: X }).indexOf('<img') < 0, 'startknop ge-escaped');

// ── Koppeling in adv.html en de handleidingen ──
const adv = fs.readFileSync(path.join(ROOT, 'adv.html'), 'utf8');
const hb = fs.readFileSync(path.join(ROOT, 'mna/08-handleiding.js'), 'utf8');
ok(adv.indexOf('<script src="adv-werkruimte.js"></script>') < adv.indexOf('<script src="adv-bezoek.js"></script>'), 'adv-bezoek.js geladen na adv-werkruimte.js');
ok((adv.match(/bvStartKnop\(/g) || []).length === 1 && /function ckGesprek\(\) \{ if \(typeof bvOpen === 'function'\) bvOpen\(\{\}\)/.test(fs.readFileSync(path.join(ROOT, 'adv-cockpit.js'), 'utf8')), 'startknop bij een mandaat; Gesprek vastleggen in de cockpit opent Quick Visit');
ok(/Bezoekverslag \(Quick Visit\)/.test(adv) && /Bezoekverslag \(Quick Visit\)/.test(hb), 'handleiding bijgewerkt in adv.html en mna/08-handleiding.js');
ok(!/—/.test(fs.readFileSync(path.join(ROOT, 'adv-bezoek.js'), 'utf8').split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n')), 'geen gedachtestreepje in zichtbare teksten');

// ── Fase C: briefing, pijplijn, relatiegegevens met conflictkeuze (crm-ingang) ──
antwoorden = [{ status: 200, json: Object.assign({}, context, { kans_fasen: ['nieuw', 'in_gesprek', 'onderhandeling'], ai: true, transcriptie: { beschikbaar: false } }) }, { status: 200, json: [{ id: 'org9', naam: 'Synth Bakkerij' }] }];
ctx.bvOpen({}); await wacht(); await wacht();
antwoorden.push({ status: 200, json: { ok: true } }, { status: 200, json: { ok: true, organisatie: { id: 'org9', naam: 'Synth Bakkerij' }, contactpersonen: [], gesprekken: [{ id: 'g1', gesprek_type: 'Intake', resultaat: 'Positief', gesprek_op: 1, tekst: X, vervolgacties: [X] }], open_taken: [{ id: 't1', titel: X, eigenaar_naam: 'Synth', deadline: '2026-12-01' }], kansen: [{ id: 'k1', type: 'sell-side', fase: 'in_gesprek', omschrijving: X }] } });
ctx.bvKiesOrg('org9'); await wacht();
h = el['bv-overlay'].innerHTML;
ok(h.includes('Briefing: wat speelde er al') && h.includes('Afgesproken:') && h.includes('Open taken') && h.includes('Verkoopkant, fase In gesprek') && !h.includes('<img'), 'briefing toont eerdere gesprekken, afspraken, open taken en kansen, ge-escaped');
ok(h.includes('Pijplijn') && h.includes('Fase bijwerken: Verkoopkant (nu In gesprek)') && h.includes('Gegevens van de relatie bijwerken'), 'pijplijn en relatiegegevens zichtbaar bij een bestaande relatie');
ok(!/Inspreken/.test(h) && h.includes('Voorstel uit notities'), 'geen opnameknop zolang er geen dienst is gekozen; voorstelknop wel');
ctx.bvKies('gesprek_type', 'Intake');
let pl = ctx.bvPayload(ctx.BV.f);
ok(!pl.kans && !pl.profiel, 'zonder keuze geen kans en geen profielwijziging in de payload');
ctx.bvKansZet('k1'); ctx.bvZetSub('kans', 'fase', 'onderhandeling');
ctx.bvZetSub('profiel', 'plaats', 'Synthdorp');
pl = ctx.bvPayload(ctx.BV.f);
ok(pl.kans.actie === 'fase' && pl.kans.opportunity_id === 'k1' && pl.kans.fase === 'onderhandeling' && pl.profiel.plaats === 'Synthdorp' && !pl.profiel_bevestigd, 'payload: fase bestaande kans en profielveld, nog zonder bevestiging');
ctx.bvKansZet('nieuw');
ok(ctx.bvValideer(ctx.BV.f) === 'Kies of de kans aan de verkoop- of aankoopkant zit.', 'nieuwe kans vraagt de kant (nooit gokken)');
ctx.bvZetSub('kans', 'type', 'buy-side');
ok(ctx.bvPayload(ctx.BV.f).kans.type === 'buy-side' && ctx.bvPayload(ctx.BV.f).kans.fase === 'nieuw', 'nieuwe kans aan de aankoopkant, fase nieuw');
antwoorden.push({ status: 409, json: { code: 'PROFIEL_CONFLICT', error: 'De relatie heeft al andere gegevens.', conflicten: [{ veld: 'plaats', huidig: X, nieuw: 'Synthdorp' }] } });
ctx.bvOpslaan(); await wacht(); await wacht();
h = el['bv-overlay'].innerHTML;
ok(h.includes('Welke gegevens kloppen?') && h.includes('Gebruik Synthdorp') && h.includes('Houd &lt;img'), 'conflict: beide waarden met keuze, ge-escaped');
ctx.bvConflictKies('plaats', true);
ok(ctx.bvPayload(ctx.BV.f).profiel_bevestigd.join() === 'plaats', 'gekozen nieuwe waarde wordt als bevestigd meegestuurd');
ctx.bvConflictKies('plaats', false);
ctx.BV.conflicten = [{ veld: 'plaats', huidig: 'A', nieuw: 'B' }]; ctx.bvConflictKies('plaats', false);
ok(!ctx.bvPayload(ctx.BV.f).profiel && ctx.BV.f.profiel_bevestigd.length === 0, 'huidige waarde houden: veld niet meer meegestuurd');
antwoorden.push({ status: 409, json: { code: 'KVK_IN_GEBRUIK', error: 'Dit KvK-nummer hoort bij een andere relatie.', suggesties: [{ id: 'org8', naam: 'Synth Ander' }] } });
ctx.bvOpslaan(); await wacht(); await wacht();
ok(el['bv-overlay'].innerHTML.includes('Gebruik Synth Ander') && el['bv-overlay'].innerHTML.includes('zelfde KvK-nummer') && !el['bv-overlay'].innerHTML.includes('Nee, dit is een nieuwe relatie'), 'KvK-nummer in gebruik: andere relatie voorgesteld, geen samenvoegen');

// ── Fase B: voorstel met bevestiging per onderdeel ──
ctx.BV.f.tekst = 'kort';
ctx.bvVoorstelVraag();
ok(/eerst wat notities/.test(el['bv-overlay'].innerHTML) && !posts.some((p) => p.url.endsWith('/voorstel')), 'te weinig tekst: geen aanvraag');
ctx.BV.f.tekst = 'Synth notities over een kennismaking met de DGA die volgend jaar wil verkopen.';
antwoorden.push({ status: 200, json: { ok: true, voorstel: { samenvatting: X, gesprek_type: 'Kennismaking', resultaat: 'Positief', perspectief: null, vervolgacties: [{ soort: 'Terugbellen', omschrijving: 'prijs', deadline: '2026-12-03' }] } } });
ctx.bvVoorstelVraag(); await wacht(); await wacht();
const vp = posts.filter((p) => p.url.endsWith('/gebruikers/crm/bezoek/voorstel')).pop();
h = el['bv-overlay'].innerHTML;
ok(vp && vp.opts.headers['x-gebruiker-token'] === 'tok' && h.includes('vink aan wat je wilt overnemen') && !h.includes('<img') && !h.includes('Commercieel perspectief: <strong>'), 'voorstel getoond (ge-escaped), alleen gevulde onderdelen');
ok(ctx.BV.f.gesprek_type === 'Intake', 'voorstel verandert niets zolang niet is bevestigd');
ctx.bvVoorstelVink('gesprek_type', true); ctx.bvVoorstelVink('actie0', true);
const aantalActies = ctx.BV.f.vervolgacties.length;
ctx.bvVoorstelOvernemen();
ok(ctx.BV.f.gesprek_type === 'Kennismaking' && ctx.BV.f.resultaat !== 'Positief' && ctx.BV.f.vervolgacties.length === aantalActies + 1 && ctx.BV.f.vervolgacties[aantalActies].deadline === '2026-12-03' && !/Samenvatting:/.test(ctx.BV.f.tekst) && ctx.BV.voorstel === null, 'alleen aangevinkte onderdelen overgenomen');
const pure = ctx.bvVoorstelToepassen({ tekst: 'a', vervolgacties: [] }, { samenvatting: 'b', vervolgacties: [] }, { samenvatting: true }, 'U1');
ok(pure.tekst === 'a\n\nSamenvatting: b', 'samenvatting wordt toegevoegd, niet vervangen');
ctx.bvSluit();

// ── Ingang begeleider (mna.html) ──
ctx.S = { traject: { id: 'SYNTA1' }, _bgKey: 'TUSSEN-SYNTH' };
antwoorden = [{ status: 200, json: { ok: true, modus: 'traject', traject: { id: 'SYNTA1', naam: X }, lijsten, eigenaren: [{ id: 'UA', naam: 'Synth Eigenaar' }], transcriptie: { beschikbaar: false }, ai: true } }];
const voorPosts = posts.length;
ctx.bvOpenBegeleider(); await wacht(); await wacht();
const ctxReq = posts[voorPosts];
ok(ctxReq.url.endsWith('/mna/bezoek/context/SYNTA1') && ctxReq.opts.headers['x-tussen-key'] === 'TUSSEN-SYNTH' && !ctxReq.opts.headers['x-gebruiker-token'], 'begeleider: context met tussencode, zonder adviseurstoken');
h = el['bv-overlay'].innerHTML;
ok(h.includes('Bezoekverslag · &lt;img') && h.includes('Gesproken met') && !h.includes('Zonder relatie vastleggen') && !h.includes('Pijplijn') && !h.includes('Alleen voor mij'), 'begeleider: titel met mandaat (ge-escaped), geen relatiekeuze of pijplijn');
ok(ctx.bvValideer(ctx.BV.f) === 'Kies het type gesprek.', 'begeleider: alleen type gesprek verplicht');
ctx.bvZet('deelnemers', 'Synth DGA'); ctx.bvKies('gesprek_type', 'Voortgangsgesprek'); ctx.bvActieErbij(); ctx.bvActieZet(0, 'soort', 'Informatie opvragen');
ok(ctx.BV.f.vervolgacties[0].eigenaar_id === 'UA', 'begeleider: standaard de eerste verantwoordelijke van het mandaat');
const tp = ctx.bvPayload(ctx.BV.f);
ok(tp.deelnemers === 'Synth DGA' && !tp.organisatie_id && !tp.nieuwe_organisatie && !tp.zichtbaarheid && tp.vervolgacties.length === 1, 'begeleider: payload zonder relatievelden', JSON.stringify(tp));
const voorConcept = posts.filter((p) => p.url.indexOf('/bezoek/concept') >= 0).length;
ctx.bvZet('tekst', 'x');
ok(posts.filter((p) => p.url.indexOf('/bezoek/concept') >= 0).length === voorConcept && JSON.parse(opslag[ctx.BV.conceptVak])[ctx.BV.f.sleutel].f.modus === 'traject', 'begeleider: concept alleen op dit apparaat (geen crm-concept)');
antwoorden.push({ status: 200, json: { ok: true, nieuw: true, acties: [{ titel: 'Informatie opvragen' }] } });
ctx.bvOpslaan(); await wacht(); await wacht();
const vorigeTrajectSessie = ctx.S;
ctx.S = { ...vorigeTrajectSessie };
const voorTrajectWissel = posts.length;
ok((await ctx.bvApi('POST', '/mna/bezoek/opslaan/SYNTA1', {})).status === 401
  && posts.length === voorTrajectWissel, 'nieuw M&A-sessieobject blokkeert een oud bezoekvenster');
ctx.S = vorigeTrajectSessie;
const bronUitloggen = fs.readFileSync(path.join(ROOT, 'mna/02-state-opslag-documenten.js'), 'utf8');
ok(/function uitloggen\(\)\{\s*if\(typeof bvSluit==='function'\) bvSluit\(\)/.test(bronUitloggen),
  'M&A-uitloggen verwijdert het bezoekvenster vóór de sessiereset');
const dossierVak = await ctx.bvConceptVak({ opts: { modus: 'traject', sleutel: 'TUSSEN-SYNTH' } }, { traject: { id: 'SYNTA1' } });
const anderDossierVak = await ctx.bvConceptVak({ opts: { modus: 'traject', sleutel: 'TUSSEN-SYNTH' } }, { traject: { id: 'SYNTA2' } });
const andereSessieVak = await ctx.bvConceptVak({ opts: { modus: 'traject', sleutel: 'TUSSEN-ANDERS' } }, { traject: { id: 'SYNTA1' } });
ok(dossierVak !== anderDossierVak && dossierVak !== andereSessieVak && !JSON.stringify(opslag).includes('TUSSEN-SYNTH'), 'dossiervak gebonden aan dossier en begeleiderssessie zonder sleutel in opslag');
const tsave = posts.filter((p) => p.url.endsWith('/mna/bezoek/opslaan/SYNTA1')).pop();
ok(tsave && tsave.opts.headers['x-tussen-key'] === 'TUSSEN-SYNTH' && ctx.BV === null && ctx.toasts.indexOf('Het verslag staat in het gesprekslogboek van dit mandaat.') >= 0, 'begeleider: opgeslagen via de mandaatroute, melding gesprekslogboek');
antwoorden = [{ status: 200, json: { ok: true, modus: 'traject', traject: { id: 'SYNTA1', naam: 'x' }, lijsten, eigenaren: [], afgesloten: true } }];
ctx.bvOpenBegeleider(); await wacht(); await wacht();
ok(/afgesloten/.test(el['bv-overlay'].innerHTML) && !/Opslaan/.test(el['bv-overlay'].innerHTML), 'afgesloten mandaat: melding, geen formulier');
ctx.bvSluit();

// ── Dashboardblok ──
const dh = ctx.bvDashboardHtml({ recent: [{ organisatie_naam: X, gesprek_type: 'Intake', resultaat: 'Positief', gesprek_op: 1 }], meting: { verslagen_deze_maand: 3, vervolgacties_deze_maand: 4, open_taken: 1, mediaan_invoertijd_sec: 52 } }, [{ id: 't1', titel: X, organisatie_naam: 'Synth', deadline: '2026-12-01' }]);
ok(dh.includes('<strong>3</strong>') && dh.includes('52 s') && dh.includes('Afgerond') && !dh.includes('<img'), 'dashboardblok: meting, open taken met afronden, ge-escaped');
ok(ctx.bvDashboardHtml({ recent: [], meting: { mediaan_invoertijd_sec: null } }, []).includes('<strong>-</strong>'), 'invoertijd zonder meting: geen verzonnen getal');
const mna = fs.readFileSync(path.join(ROOT, 'mna.html'), 'utf8'), m04 = fs.readFileSync(path.join(ROOT, 'mna/04-begeleider-dashboard.js'), 'utf8');
ok(mna.indexOf('<script src="mna/08-handleiding.js"></script>') < mna.indexOf('<script src="adv-bezoek.js"></script>') && /onclick="bvOpenBegeleider\(\)"/.test(m04), 'mna.html laadt de module en het begeleidersdashboard heeft de knop');
ok(/ckLaad\(\)/.test(adv) && /bezoek\/overzicht/.test(fs.readFileSync(path.join(ROOT, 'adv-cockpit.js'), 'utf8')), 'recente gesprekken in de persoonlijke cockpit');
ok(!/SpeechRecognition|webkitSpeech/.test(fs.readFileSync(path.join(ROOT, 'adv-bezoek.js'), 'utf8')), 'geen spraakherkenning van de browser');
// KVM-015 sectie 6/7: gegevens uit de notities → alleen aangevinkt in het verslag (met aard en bron), profiel alleen aangevinkt
{
  const v = { samenvatting: '', vervolgacties: [], bevindingen: ['wil stoppen'], kansen: [], risicos: ['compagnon onzeker'], afspraken: [],
    gegevens: [{ sleutel: 'omzet', label: 'Omzet', waarde: 'circa 1,8 miljoen', aard: 'indicatief', bron: 'ongeveer 1,8 miljoen omzet', getal: 1800000 },
      { sleutel: 'medewerkers', label: 'Aantal medewerkers', waarde: '14', aard: 'feit', bron: '14 medewerkers', getal: 14 },
      { sleutel: 'vestigingsplaatsen', label: 'Vestigingsplaatsen', waarde: 'Utrecht en Zeist', aard: 'feit', bron: 'in Utrecht en Zeist' },
      { sleutel: 'leeftijd_ondernemers', label: 'Leeftijd ondernemers', waarde: '61', aard: 'feit', bron: 'Peter is 61' }] };
  const pv = ctx.bvProfielVoorstellen(v);
  ok(pv.map((x) => x.veld).join() === 'omzet,medewerkers,regio', 'profielvoorstellen: omzet, medewerkers en regio (leeftijd hoort niet in het profiel)', pv.map((x) => x.veld).join());
  ok(JSON.stringify(pv[0].zet) === '[["omzet_min",1800000],["omzet_max",1800000]]', 'omzet: één bedrag als onder- en bovengrens, uit het servergetal');
  const tegen = ctx.bvProfielVoorstellen({ gegevens: [{ sleutel: 'omzet', getal: 1800000 }, { sleutel: 'omzet', getal: 2000000 }] });
  ok(tegen.length === 0, 'tegenstrijdige omzetgetallen: geen profielvoorstel (niet gokken)');
  ok(ctx.bvProfielVoorstellen({ gegevens: [{ sleutel: 'omzet', waarde: 'ongeveer 2 miljoen' }] }).length === 0, 'omzet zonder servergetal: geen profielvoorstel');
  const f0 = ctx.bvVoorstelToepassen({ tekst: 'Notitie.', vervolgacties: [] }, v, {}, 'U1');
  ok(f0.tekst === 'Notitie.' && !f0.matching_profiel, 'niets aangevinkt: verslag en profiel ongewijzigd');
  const f1 = ctx.bvVoorstelToepassen({ tekst: 'Notitie.', vervolgacties: [] }, v, { g0: true, g3: true, risicos0: true, p_medewerkers: true }, 'U1');
  ok(/Gegevens uit dit gesprek:\n- Omzet: circa 1,8 miljoen \(indicatief; uit: “ongeveer 1,8 miljoen omzet”\)\n- Leeftijd ondernemers: 61 \(feit; uit: “Peter is 61”\)\n- Aandachtspunt: compagnon onzeker$/.test(f1.tekst), 'aangevinkte gegevens met aard en bron in het verslag, nuance behouden', f1.tekst);
  ok(!/14/.test(f1.tekst) && !/wil stoppen/.test(f1.tekst), 'niet-aangevinkte gegevens niet in het verslag');
  ok(JSON.stringify(f1.matching_profiel) === '{"medewerkers":14}', 'alleen het aangevinkte profielveld gaat mee', JSON.stringify(f1.matching_profiel));
}
const bvSrc = fs.readFileSync(path.join(ROOT, 'adv-bezoek.js'), 'utf8');
ok(/function bvMatchingProfielBij[\s\S]*?rev: Number\(org\.profiel_rev \|\| 0\)[\s\S]*?r\.status === 409 && pogingen > 0/.test(bvSrc) && !/function bvMatchingProfielBij[\s\S]{0,1500}?bvApi\(/.test(bvSrc), 'profiel bijwerken via de bestaande route met rev en één herpoging bij gelijktijdige wijziging');
ok(/Object\.keys\(mp\)\.forEach\(function \(k\) \{ p\[k\] = mp\[k\]; \}\)/.test(bvSrc), 'overige profielvelden blijven onaangeroerd (samenvoegen op het actuele profiel)');
// Codex R-KVM015-EXTRACTIE-1211 tegenvoorbeeld: gezien 100; intussen door een ander 200; nooit blind overschrijven.
{
  const org = (rev, p) => ({ status: 200, json: { organisatie: { profiel_rev: rev, profiel_json: JSON.stringify(p) } } });
  // a) gelijktijdige wijziging van hetzelfde veld vóór de eerste schrijfpoging → geen POST
  antwoorden.length = 0; posts.length = 0; ctx.toasts.length = 0;
  antwoorden.push(org(2, { medewerkers: 200, diensten: 'x' }));
  await ctx.bvMatchingProfielBij('ORG1', { medewerkers: 500 }, { medewerkers: 100 }, 1, 'tok');
  ok(!posts.some((x) => (x.opts.method || 'GET') === 'POST'), 'veld intussen gewijzigd (100→200): niets geschreven');
  ok(/medewerkers is intussen door iemand anders gewijzigd/.test(ctx.toasts.pop() || ''), 'melding aan de adviseur bij een gelijktijdige wijziging');
  // b) eerste POST 409 doordat een ander hetzelfde veld wijzigde → herlezen, niet overschrijven
  antwoorden.length = 0; posts.length = 0;
  antwoorden.push(org(1, { medewerkers: 100 }), { status: 409, json: { error: 'rev' } }, org(2, { medewerkers: 200 }));
  await ctx.bvMatchingProfielBij('ORG1', { medewerkers: 500 }, { medewerkers: 100 }, 1, 'tok');
  ok(posts.filter((x) => x.opts.method === 'POST').length === 1, 'na 409 door een wijziging van hetzelfde veld: geen tweede (blinde) POST');
  ok(/intussen door iemand anders gewijzigd/.test(ctx.toasts.pop() || ''), 'na 409: melding in plaats van overschrijven');
  // c) 409 door een wijziging van een ánder veld → opnieuw met het actuele profiel, dat andere veld blijft behouden
  antwoorden.length = 0; posts.length = 0;
  antwoorden.push(org(1, { medewerkers: 100 }), { status: 409, json: {} }, org(2, { medewerkers: 100, diensten: 'nieuw' }), { status: 200, json: {} });
  await ctx.bvMatchingProfielBij('ORG1', { medewerkers: 500 }, { medewerkers: 100 }, 1, 'tok');
  const laatste = posts.filter((x) => x.opts.method === 'POST').pop();
  ok(laatste && JSON.parse(laatste.opts.body).rev === 2 && JSON.parse(laatste.opts.body).profiel.diensten === 'nieuw' && JSON.parse(laatste.opts.body).profiel.medewerkers === 500, 'na 409 door een ander veld: herpoging op rev 2, ander veld behouden');
  // d) relatiewissel wist eerder overgenomen profielkeuzes
  ctx.BV = { f: { matching_profiel: { medewerkers: 14 }, matching_gezien: { medewerkers: null } }, voorstelKeus: {} };
  ctx.bvProfielReset();
  ok(!ctx.BV.f.matching_profiel && !ctx.BV.f.matching_gezien, 'andere relatie gekozen: eerdere profielkeuzes vervallen');
  ctx.BV = { f: { matching_profiel: { medewerkers: 14 } }, voorstelKeus: {} }; ctx.bvProfielReset(true);
  ok(ctx.BV.f.matching_profiel && ctx.BV.f.matching_profiel.medewerkers === 14, 'nieuw voorstel: eerder overgenomen keuzes blijven');
  ctx.BV = null;
}
console.log(n + ' proeven, ' + fout + ' fout');
process.exit(fout ? 1 : 0);
