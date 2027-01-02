# Load-bearing pagina's — frontend

**Waarom dit bestand bestaat.** Op 1 september 2026 werd bij het herontwerp van de site
`registreer.html` vervangen door een redirect-stub naar een marketingpagina. Die pagina is de
enige plek waar een uitgenodigde adviseur zijn wachtwoord instelt en zijn account activeert — de
worker mailt er een eenmalige token-link naartoe (`registreer.html?token=…`). Een redirect gooit
die token weg. Zeven dagen lang kwam iedereen die op "Account activeren" klikte in een lus zonder
toegang; het werd pas ontdekt toen een echte prospect het meldde.

De fout kon ontstaan omdat de afhankelijkheid **onzichtbaar was vanuit deze repo**:
- de link wordt gebouwd in de **aparte, private backend-repo** (`koersvoormorgen-backend`), niet hier;
- **geen enkele pagina op de site linkt naar `registreer.html`** — een "checken of alle interne
  links kloppen"-sweep vindt 'm dus nooit;
- `build.py` kende de pagina niet (stond niet in `PAGES`), dus er werd niets gegenereerd of
  gevalideerd;
- geen enkele test loopt de uitnodigen → activeren → inloggen-flow end-to-end.

Voor een bulk-refactor zag `registreer.html` er daardoor uit als een oude losse `.html` die weg kon,
net als `kantoorscan.html`. Het herontwerp-plan zette 'm zelfs in **twee** lijstjes tegelijk:
"buiten scope, functioneel, laat staan" én "→ stub". Het tweede won.

---

## De regel (CLAUDE.md werkregel 20)

**Vóór je een bestaande, publiek geserveerde pagina verwijdert, hernoemt, tot stub maakt of
laat redirecten, controleer je eerst of een backend-flow of extern systeem ervan afhangt.**
Concreet: `grep -rn "koersvoormorgen.nl/<bestandsnaam>" ~/Documents/GitHub/koersvoormorgen-backend/backend/`
en check deze lijst. Hangt er iets van af, dan blijft de pagina functioneel — een redirect is
alleen toegestaan als de flow ná de redirect nog stééds afrondt (bij een eenmalige token-link is
dat per definitie niet zo).

Elke bulk-wijziging aan pagina's (herontwerp, IA-migratie, opschoning) loopt deze lijst expliciet
langs vóór oplevering.

De geautomatiseerde bewaker hiervan is **check 11 in `tests/audit-consistentie.mjs`** (draait bij
elke push via de pre-push-hook, in CI, en bij elke worker-deploy). Die grep't de backend-repo op
`koersvoormorgen.nl/<pad>`-verwijzingen en faalt als een genoemde pagina ontbreekt, een
redirect-stub is geworden, of niet in dit bestand staat.

---

## De lijst

Machine-leesbaar: check 11 in `tests/audit-consistentie.mjs` parse't de regels in het gemarkeerde
blok hieronder (de BEGIN/END-MANIFEST-HTML-commentaarregels, elk alleen op hun eigen regel).
Formaat per regel: `pad | mag-stub-zijn(ja/nee) | wat er breekt | hoe te testen`.
`pad` is relatief aan de site-root (zoals de worker het mailt).

<!-- BEGIN-MANIFEST -->
```
registreer.html | nee | Adviseur-uitnodiging, proefaccount-activatie én wachtwoord-reset. De worker (worker/09-gebruikersbeheer.js, worker/25-adviseur-proef.js) mailt registreer.html?token=… / ?reset=… . Stub of verwijderen = niemand kan meer activeren of z'n wachtwoord resetten. | Maak via POST /gebruikers/uitnodigen een wegwerp-uitnodiging (geeft de token terug), open registreer.html?token=<token>&redirect=adv, zet een wachtwoord, log in op adv.html. Ruim het account daarna op met POST /gebruikers/verwijder/<id>.
contact.html | nee | Contactformulier. De progressive-enhancement-fallback in assets/kvm.js POST't naar de worker /contact; zonder JS doet het formulier een gewone POST naar dezelfde pagina-URL. Pagina weg = contactformulier weg. | Open contact.html, verstuur het formulier, controleer dat er een rij in contact_berichten komt en dat de bedankpagina verschijnt.
contact-verzonden.html | nee | Bedankpagina ná het contactformulier zonder JavaScript. De worker /contact doet Response.redirect naar https://koersvoormorgen.nl/contact-verzonden (worker/06-scantool.js). Pagina weg = 404 na versturen. | Verstuur het contactformulier met JavaScript uit; je hoort op contact-verzonden.html te landen.
kennismakingsaccount.html | nee | Aanvraagformulier kennismakingsaccount (voorheen proefaccount.html; dat bestand is nu alleen een doorverwijzing die query en anker behoudt). Het formulier (assets/kvm.js) POST't JSON naar de worker /adviseur/proef/aanvraag. Pagina weg = adviseurs kunnen geen kennismakingsaccount meer aanvragen. | Open kennismakingsaccount.html, dien een aanvraag in, controleer dat er een rij in adviseur_proef_aanvragen komt.
vermogenscheck.html | nee | Openbare Vermogenscheck (voorheen financiele-health-check.html; dat bestand is nu alleen een doorverwijzing die query en anker behoudt). Rekent volledig in de browser; menulink op alle openbare pagina's. Geen bezoektelling (data-kvm-telemetrie="uit"). | Open de pagina, vul het voorbeeld in en download de pdf.
afspraak.html | nee | Zelf-boekbare afspraken. De pagina praat met de worker /agenda/slots|boek|voorstel; de worker mailt in bevestigings-/afwijzings-/annuleringsmails (worker/28-agenda.js) naar koersvoormorgen.nl/afspraak.html. Pagina is ook het doel van de nav-CTA "Plan een gesprek". Weg = niemand kan meer een afspraak plannen. | Open afspraak.html, kies een di/do-middag-slot, bevestig; controleer dat er een rij in agenda_afspraken komt (status bevestigd) en dat er een .ics-bevestigingsmail uitgaat.
voorwaarden.html | nee | Gebruiksvoorwaarden. Gelinkt vanuit worker-mails (o.a. worker/20-signhost-vok.js, cloudflare-worker.js footer) en vanuit adv.html/mna.html. | Open de links in een uitnodigings- of ondertekenmail; ze moeten de voorwaarden tonen, geen 404.
privacy.html | nee | Privacyverklaring. Idem: gelinkt vanuit worker-mailfooters en de portalen. | Als voorwaarden.html.
testvoorwaarden.html | nee | Testvoorwaarden. Gelinkt in de uitnodigingsmail voor testaccounts (worker/09-gebruikersbeheer.js, testerBlok). | Nodig een testaccount uit (is_tester:true) en volg de testvoorwaarden-link in de mail.
mna.html | nee | Verkoper-/koperportaal. De worker mailt koersvoormorgen.nl/mna.html naar verkopers, kopers, begeleiders en Q&A-deelnemers (worker/10, 11, 12, 17, 08, 19c). Dit is het hoofdproduct; een redirect is alleen acceptabel als hij eindigt op een werkend inlogscherm mét de trajectcode-flow intact. | Open een van die mails, log in met de meegestuurde code.
marilyn.html | nee | Admin-paneel. Gelinkt vanuit interne worker-notificaties (worker/11, cloudflare-worker.js). Geen publieke stub; moet blijven werken voor Marcel. | Open marilyn.html, log in.
specialist.html | nee | Portaal voor een poolspecialist (FASE E). De begeleider genereert in de composer een link specialist.html?key=<opdracht-token> en stuurt die zelf naar de specialist; de pagina praat met de worker /mna/pool/opdracht|dossier|opdracht/reactie|opdracht/aftekenen (worker/32-pool.js). De URL wordt in de frontend samengesteld (geen worker-mail), dus check 11 in audit-consistentie grep't 'm niet — maar een verlopen/gestubde pagina breekt wél de aftekening van een poolreview. | Maak in de composer een pool-opdracht aan, open de getoonde specialist.html-link, accepteer, teken af; controleer dat de tos-onderdelen APPROVED worden.
introductie.html | nee | Introductieovereenkomst voor de target van een koopmandaat (N-115); in de generieke targetflow (4 okt 2026) heet een daar vastgestelde tekst BEMIDDELINGS-/INTRODUCTIEBEVESTIGING en toont de pagina die naam, eerder vastgestelde overeenkomsten houden hun naam en tekst. De begeleider maakt in het koopmandaatscherm (mna/04) een doelgebonden link introductie.html?token=<token> (op staging plus &worker=<bekende staging-worker>) en verstuurt die zelf; de pagina praat met de worker GET/POST /mna/koopmandaat/introductie/{token} (worker/37-koopmandaat.js). De URL wordt in de frontend samengesteld (geen worker-mail), dus check 11 grep't 'm niet. Stub, redirect of verwijderen = de target kan geen akkoord of wijzigingsverzoek meer geven en de identiteitsvrijgave aan de koper blokkeert. De pagina accepteert uitsluitend de worker-whitelist van marilyn.html. | Lokaal: node tests/n115-ui.mjs (ook via check 16 van audit-consistentie). Browser: npx playwright test tests/n115-introductie.spec.js (route-interceptie op de staging-host, geen echte data). Generieke targetflow: node tests/koopmandaat-targetflow-ui.mjs (ook via check 23) en npx playwright test tests/koopmandaat-targetflow.spec.js (lokaal geïntercepteerd; live op staging alleen met KVM_TARGETFLOW_LIVE=1). Handmatig op staging: maak met synthetische gegevens een versie en link aan in een test-koopmandaat, open de link, geef akkoord, en controleer dat het token na laden uit de adresbalk is verdwenen.
kandidaat.html | nee | Beveiligde kandidaatpagina (KVM-FUNC-WF-001). De worker mailt kandidaten een persoonlijke link kandidaat.html?t=<token> voor de teaser of de NDA-uitnodiging (worker/60-kandidaat-uitnodiging.js); de pagina praat met de worker /mna/kandidaat/uitnodiging. Stub of redirect = kandidaten kunnen niet reageren en de link in verstuurde e-mails werkt niet meer. | Verstuur een teaser naar een fictieve kandidaat op staging en open de link uit de proef (pkd).
akkoord.html | nee | Persoonlijke akkoordlink (#46, worker/65-akkoordlink.js, alleen actief op staging tot juridische toets). De begeleider maakt een eenmalige link akkoord.html#t=<token> (op staging met ?worker=); de pagina bekijkt en bevestigt via /mna/akkoordlink/bekijk en /bevestig. Niet verwijderen of vervangen door een redirect: lopende links kunnen anders niet meer worden afgerond.
document.html | nee | Persoonlijke documentlink (KVM-072, worker/85-doc-link.js). De worker mailt ontvangers van vertrouwelijke dossierstukken (LoI, NDA, BEM, exclusiviteit, dealvoorstel, bieding, eigen document, teaser, IM, composerdocument) een link document.html#t=<token>; de pagina vraagt een toegangscode en downloadt het vastgelegde stuk via /mna/doclink. Pagina weg = geen enkele ontvanger kan nog een verstuurd document openen. | Verstuur op staging een document aan een .invalid-adres, open de link uit het testpostvak, vraag een code aan (staat ook in het testpostvak) en download het stuk.
```
<!-- END-MANIFEST -->

**Nieuwe afhankelijkheid toevoegen?** Zodra de backend een nieuwe `koersvoormorgen.nl/<pagina>`-link
in een mail of redirect zet, hoort die pagina hier in dezelfde wijziging bij — anders faalt check 11
bij de volgende push.
