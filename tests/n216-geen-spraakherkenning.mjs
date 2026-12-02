// N-216 (GO Marcel 27-11-2026, KVM-015): externe spraakherkenning blijft uitgeschakeld zolang privacy en
// gegevensverwerking niet zijn vastgesteld. Statische bewaking over alle platformcode die in de browser draait.
import fs from 'fs';
import path from 'path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const bestanden = [...fs.readdirSync(path.join(ROOT, 'mna')).filter((f) => f.endsWith('.js')).map((f) => 'mna/' + f),
  ...fs.readdirSync(ROOT).filter((f) => f.endsWith('.html')), ...fs.readdirSync(ROOT).filter((f) => f.endsWith('.js')), ...(fs.existsSync(path.join(ROOT, 'platform')) ? fs.readdirSync(path.join(ROOT, 'platform')).filter((f) => f.endsWith('.html')).map((f) => 'platform/' + f) : [])];
const treffers = [];
for (const b of bestanden) {
  const s = fs.readFileSync(path.join(ROOT, b), 'utf8');
  s.split('\n').forEach((r, i) => { if (/SpeechRecognition|webkitSpeech|getUserMedia|MediaRecorder|Opnemen om|om te dicteren|live te dicteren/.test(r)) treffers.push(b + ':' + (i + 1)); });
}
if (treffers.length) { console.log('✗ externe spraakherkenning of microfoongebruik gevonden: ' + treffers.join(', ')); process.exit(1); }
console.log('N-216: ' + bestanden.length + ' bestanden, geen spraakherkenning of microfoongebruik ✓');
