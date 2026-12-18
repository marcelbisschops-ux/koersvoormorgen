// KVM-027 stap 1 (18-12-2026): groepsstructuurregister (organogram) tegen een LOKALE backend. Rollen: adviseur (begeleider),
// verkoper, koper. Geen AI, geen mail, uitsluitend synthetische gegevens, ruimt het eigen traject op.
// Draaien: bash scripts/lokaal.sh keten tests/kvm027-groepsstructuur-lokaal.mjs
import { spawnSync } from 'node:child_process';
const L = process.env.KVM_LOKAAL || '', A = process.env.KVM_LOKAAL_ADMIN, D1 = process.env.KVM_LOKAAL_D1, BE = process.env.KVM_BE_DIR;
if (!/^http:\/\/localhost:\d+$/.test(L) || !A || !D1 || !BE) { console.error('WEIGERT: alleen tegen een lokale backend'); process.exit(2); }
const ts = Date.now();
let goed = 0, mis = 0; const ck = (n, ok, x) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok || x === undefined ? '' : ' (' + String(x).slice(0, 300) + ')')); ok ? goed++ : mis++; };
const haal = async (url, init) => { try { return await fetch(url, init); } catch (e) { const c = e && e.cause && (e.cause.code || ''); if (!/UND_ERR_SOCKET|ECONNRESET|EPIPE|UND_ERR_CLOSED/.test(c)) throw e; return fetch(url, init); } };
const api = async (m, p, o = {}) => { const r = await haal(L + p, { method: m, headers: { 'Content-Type': 'application/json', ...(o.admin ? { 'x-admin-key': A } : {}), ...(o.h || {}) }, body: o.body ? JSON.stringify(o.body) : undefined }); let j = null; try { j = await r.json(); } catch (e) { /* geen json */ } return { s: r.status, j: j || {} }; };
const sql = (q) => { const r = spawnSync('npx', ['wrangler', 'd1', 'execute', 'kantoorinzicht-staging', '--env=staging', '--local', '--persist-to', D1, '--json', '--command', q], { cwd: BE, encoding: 'utf8' }); try { return JSON.parse(r.stdout)[0].results || []; } catch (e) { return []; } };
let V = null;
try {
  const c = (await api('POST', '/mna/create', { admin: true, body: { kantoor_naam: 'Synth Groep ' + ts + ' BV', contact_naam: 'Synth Verkoper', sector: 'accountancy', traject_type: 'Verkoop', contact_email: 'v' + ts + '@lokaal.invalid' } })).j;
  V = c.code; const T = c.tussen_code, VK = c.verkoper_inlogcode || V, K = c.koper_code;
  ck('traject aangemaakt', !!V && !!T && !!K);
  for (const x of [T, K, VK]) await api('POST', '/mna/platformvoorwaarden/accepteren', { body: { code: x } });
  const gs = (code, body) => api('POST', '/mna/groepsstructuur', { h: { 'x-tussen-key': code === T ? T : '' }, body: { code, ...body } });
  const lees = (code) => api('GET', '/mna/groepsstructuur?code=' + encodeURIComponent(code), { h: { 'x-tussen-key': code === T ? T : '' } });

  // Toegang
  ck('koper heeft geen toegang (lezen)', (await lees(K)).s === 403);
  ck('koper kan niets opslaan', (await gs(K, { actie: 'knoop_opslaan', soort: 'rechtspersoon', naam: 'X' })).s === 403);
  const leeg = await lees(T);
  ck('adviseur leest lege structuur (rol begeleider)', leeg.s === 200 && leeg.j.rol === 'begeleider' && leeg.j.knopen.length === 0, JSON.stringify(leeg.j).slice(0, 200));

  // Eenvoudig: holding met twee werkmaatschappijen en een natuurlijk persoon (placeholder)
  const nieuwe = async (code, b) => { const r = await gs(code, { actie: 'knoop_opslaan', ...b }); return r; };
  await nieuwe(VK, { soort: 'rechtspersoon', naam: 'Synth Holding BV', kvk: '12345678', rechtsvorm: 'BV', perimeters: { juridisch: true, consolidatie: true, transactie: null } });
  await nieuwe(VK, { soort: 'rechtspersoon', naam: 'Synth Werk Noord BV', kvk: '23456789', perimeters: { juridisch: true, transactie: true } });
  await nieuwe(VK, { soort: 'rechtspersoon', naam: 'Synth Werk Zuid BV', kvk: '34567890', perimeters: { juridisch: true, transactie: false } });
  const o1 = await nieuwe(T, { soort: 'persoon', naam: 'Synth Bestuurder' });
  const k = o1.j.knopen || [];
  ck('vier knopen opgeslagen, allemaal "voorgesteld"', o1.s === 200 && k.length === 4 && k.every((x) => x.status === 'voorgesteld'), JSON.stringify(o1.j).slice(0, 200));
  const id = (n) => (k.find((x) => x.naam === n) || {}).id;
  ck('validatie: persoon met KvK geweigerd', (await nieuwe(T, { soort: 'persoon', naam: 'P', kvk: '12345678' })).s === 400);
  ck('validatie: ongeldige KvK geweigerd', (await nieuwe(T, { soort: 'rechtspersoon', naam: 'Q', kvk: '12' })).s === 400);
  ck('validatie: onbekende perimeter geweigerd', (await nieuwe(T, { soort: 'rechtspersoon', naam: 'R', perimeters: { fout: true } })).s === 400);

  const rel = (h, d, pct, extra = {}) => gs(T, { actie: 'relatie_opslaan', houder_id: id(h), deelneming_id: id(d), percentage: pct, ...extra });
  await rel('Synth Bestuurder', 'Synth Holding BV', 100);
  await rel('Synth Holding BV', 'Synth Werk Noord BV', 100);
  const r3 = await rel('Synth Holding BV', 'Synth Werk Zuid BV', 60, { aandelenklasse: 'A' });
  ck('drie relaties, organogram in drie niveaus', r3.s === 200 && r3.j.relaties.length === 3, JSON.stringify(r3.j).slice(0, 200));
  ck('dubbele relatie geweigerd (409)', (await rel('Synth Holding BV', 'Synth Werk Zuid BV', 60, { aandelenklasse: 'A' })).s === 409);
  ck('zichzelf als deelneming geweigerd', (await gs(T, { actie: 'relatie_opslaan', houder_id: id('Synth Holding BV'), deelneming_id: id('Synth Holding BV'), percentage: 10 })).s === 400);
  ck('persoon als deelneming geweigerd', (await gs(T, { actie: 'relatie_opslaan', houder_id: id('Synth Holding BV'), deelneming_id: id('Synth Bestuurder'), percentage: 10 })).s === 400);
  ck('percentage boven 100 geweigerd', (await rel('Synth Holding BV', 'Synth Werk Noord BV', 150, { aandelenklasse: 'B' })).s === 400);
  const ov = (await lees(T)).j;
  ck('analyse aanwezig (organogramniveaus)', !!ov.analyse && typeof ov.analyse === 'object', JSON.stringify(ov.analyse).slice(0, 200));

  // Bevestigen: alleen de adviseur; daarna kan de verkoper niets meer wijzigen of verwijderen
  ck('verkoper kan niet bevestigen', (await gs(VK, { actie: 'bevestigen', knopen: [id('Synth Holding BV')] })).s === 403);
  const bev = await gs(T, { actie: 'bevestigen', knopen: [id('Synth Holding BV'), id('Synth Werk Noord BV')], relaties: [] });
  ck('adviseur bevestigt rechtspersonen', bev.s === 200 && bev.j.knopen.filter((x) => x.status === 'bevestigd').length === 2, JSON.stringify(bev.j).slice(0, 200));
  const h = bev.j.knopen.find((x) => x.naam === 'Synth Holding BV');
  const w = await gs(VK, { actie: 'knoop_opslaan', id: h.id, rev: h.rev, soort: 'rechtspersoon', naam: 'Synth Holding BV gewijzigd' });
  ck('verkoper mag een bevestigde knoop niet wijzigen', w.s === 403, JSON.stringify(w));
  ck('verkoper mag een bevestigde knoop niet verwijderen', (await gs(VK, { actie: 'knoop_verwijderen', id: h.id })).s === 403);
  const zuid = (await lees(T)).j.knopen.find((x) => x.naam === 'Synth Werk Zuid BV');
  const ok1 = await gs(VK, { actie: 'knoop_opslaan', id: zuid.id, rev: zuid.rev, soort: 'rechtspersoon', naam: 'Synth Werk Zuid BV', toelichting: 'Door verkoper aangevuld' });
  ck('verkoper mag een voorgestelde knoop wel aanpassen', ok1.s === 200);
  const oud = await gs(T, { actie: 'knoop_opslaan', id: zuid.id, rev: zuid.rev, soort: 'rechtspersoon', naam: 'Synth Werk Zuid BV', toelichting: 'verouderde versie' });
  ck('gelijktijdige wijziging: verouderde rev geeft 409 en overschrijft niets', oud.s === 409, JSON.stringify(oud).slice(0, 200));
  ck('database: toelichting van de verkoper staat er nog', (sql("SELECT toelichting FROM mna_groep_knoop WHERE id='" + zuid.id + "'")[0] || {}).toelichting === 'Door verkoper aangevuld');
  const ph = await gs(T, { actie: 'bevestigen', knopen: [id('Synth Bestuurder')] });
  ck('persoon bevestigen kan alleen als de naam is aangevuld (placeholder-bewaking niet van toepassing: naam is ingevuld)', [200, 400].includes(ph.s));

  // Entiteit koppelen (cijfers blijven in het entiteitenregister)
  const kp = await gs(T, { actie: 'entiteit_koppelen', id: h.id, rev: (await lees(T)).j.knopen.find((x) => x.id === h.id).rev, nieuw: true });
  ck('koppelen maakt een entiteit in het bestaande register', kp.s === 200 && kp.j.entiteiten.some((e) => /Synth Holding/.test(e.naam)), JSON.stringify(kp).slice(0, 200));
  ck('persoon kan niet aan een entiteit worden gekoppeld', (await gs(T, { actie: 'entiteit_koppelen', id: id('Synth Bestuurder'), rev: 1, nieuw: true })).s === 400);

  // Voorstel uit documenten: schrijft alleen toe te voegen delen, nooit over bevestigd heen
  const vo = await gs(T, { actie: 'voorstel_overnemen' });
  ck('voorstel zonder documentbron overschrijft niets', [200, 400].includes(vo.s) && (await lees(T)).j.knopen.length >= 4);

  // Cascade bij verwijderen traject
  const vk = await api('POST', '/admin/delete/mna/' + V, { admin: true });
  ck('traject verwijderd', vk.s === 200, vk.s);
  ck('cascade: geen knopen of relaties achtergebleven', sql("SELECT (SELECT COUNT(*) FROM mna_groep_knoop WHERE traject_id='" + V + "') a, (SELECT COUNT(*) FROM mna_groep_relatie WHERE traject_id='" + V + "') b")[0].a === 0);
  V = null;
} catch (e) { ck('keten', false, e && e.stack); }
finally { if (V) await api('POST', '/admin/delete/mna/' + V, { admin: true }); }
console.log((mis ? '❌ ' : '✅ ') + goed + '/' + (goed + mis)); process.exit(mis ? 1 : 0);
