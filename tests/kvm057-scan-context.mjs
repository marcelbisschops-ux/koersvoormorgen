// Bedrijfsscan: de woordherkenning in de toelichting. Draait de echte regels uit bedrijfsscan-start.html.
import fs from 'node:fs';
const src = fs.readFileSync(new URL('../bedrijfsscan-start.html', import.meta.url), 'utf8');
const blok = src.slice(src.indexOf('const contextBonus={};'), src.indexOf('const bonusMap='));
const bonus = new Function('context', blok + 'return Object.keys(contextBonus);');
let fout = 0;
const ck = (tekst, scenario, verwacht) => { const ok = bonus(tekst).includes(scenario) === verwacht; if (!ok) fout++; console.log((ok ? 'PASS ' : 'FAIL ') + tekst + ' → ' + scenario + ' ' + (verwacht ? 'wel' : 'niet')); };
ck('ik wil verkopen', 'acquisitie', false); ck('ik wil verkopen', 'verkoop-voorbereiden', true);
ck('de verkoper twijfelt', 'acquisitie', false);
ck('we willen een kantoor kopen', 'acquisitie', true); ck('we willen bijkopen', 'acquisitie', true); ck('acquisitie in de regio', 'acquisitie', true);
ck('ik zoek een overnemer', 'verkoop-voorbereiden', true); ck('ik zoek een overnemer', 'acquisitie', false);
ck('ons personeel speelt een rol', 'pe-ready-maken', false); ck('een pe partij toonde belangstelling', 'pe-ready-maken', true); ck('private equity', 'pe-ready-maken', true);
console.log(fout ? fout + ' mislukt' : 'alle controles geslaagd'); process.exit(fout ? 1 : 0);
