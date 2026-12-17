# Lokale testomgeving (zonder staging, zonder kosten)

De backend draait volledig op de eigen computer met een eigen, lege database en documentopslag. Er gaat niets naar staging of
productie, er wordt niets verstuurd en er zijn geen betaalde diensten nodig. Geschikt voor ontwikkelen en ketentests terwijl
staging bezet is. Niet geschikt voor: AI-functies, echte e-mail, gedrag van de Cloudflare-infrastructuur zelf en de
vrijgavetest; die blijft op staging.

1. Maak een bestand met een verzonnen sleutel, buiten de repo: `ADMIN_KEY=lokaal-synthetisch-<willekeurig>`.
2. Start in de backendmap:
   `npx wrangler dev cloudflare-worker.js --env=staging --local --port 8790 --persist-to <map> --env-file <bestand>`
   `--local` is verplicht: de database staat dan in `<map>`. Laat `--remote` altijd weg.
3. Draai de test, bijvoorbeeld:
   `KVM_LOKAAL=http://localhost:8790 KVM_LOKAAL_ADMIN=<sleutel> KVM_LOKAAL_D1=<map> KVM_BE_DIR=<backendmap> node tests/kvm045-keten-lokaal.mjs`
   (leadstraject: `node tests/kvm041-keten-lokaal.mjs`, zelfde instellingen; maximaal twee keer per vijf minuten door de inloglimiet)

Een lege database mist enkele kolommen die bestaande omgevingen bij eerste gebruik hebben gekregen; de test vult ze aan.
Herstart de server na een wijziging in de backend, zodat zeker de nieuwe versie draait. Elke sessie gebruikt een eigen poort en map.
