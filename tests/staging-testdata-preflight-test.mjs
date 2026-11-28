import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { controleerStagingToegang, DOEL } from './staging-testdata-preflight.mjs';
let n = 0;
const env = { WORKER_URL: DOEL.worker, CLOUDFLARE_ACCOUNT_ID: DOEL.account,
  CLOUDFLARE_API_TOKEN: 'synth-read-token', TEST_CLEANUP_KEY: 'synth-cleanup' };
const goed = [{ success: true, results: [{ leescontrole: 1 }] }];
assert.equal(controleerStagingToegang(env, () => goed), true); n++;
for (const patch of [{ WORKER_URL: DOEL.worker.replace('-staging','') }, { CLOUDFLARE_ACCOUNT_ID:'ander-account' },
  { CLOUDFLARE_API_TOKEN:'' }, { TEST_CLEANUP_KEY:' ' }, { WORKER_URL:undefined }]) {
  let aangeroepen = false;
  assert.throws(() => controleerStagingToegang({ ...env, ...patch }, () => { aangeroepen = true; return goed; }));
  assert.equal(aangeroepen, false, 'verkeerde context/missende toegang mag geen D1-verzoek doen'); n++;
}
for (const antwoord of [null, {}, [], [{ success: false, results:[{leescontrole:1}] }],
  [{ success:true, results:[] }], [{ success:true, results:[{leescontrole:0}] }],
  [{ success:true, results:[{leescontrole:1}], errors:['weigering'] }],
  [{ success:true, results:[{leescontrole:1}], error:'weigering' }],
  [...goed,...goed]]) {
  assert.throws(() => controleerStagingToegang(env, () => antwoord)); n++;
}
assert.throws(() => controleerStagingToegang(env, () => { throw new Error(env.CLOUDFLARE_API_TOKEN); }),
  e => !e.message.includes(env.CLOUDFLARE_API_TOKEN) && e.message.includes('geen testdata')); n++;

// Echte CLI-grens offline: onderschep alleen npx en beoordeel argv, stagingbinding en credentialomgeving.
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kvm-leespoort-proef-'));
try {
  const record = path.join(tmp,'config.json');
  const npx = path.join(tmp,'npx');
  fs.writeFileSync(npx, '#!/usr/bin/env node\n'+
    'const fs=require("node:fs"),assert=require("node:assert/strict");const a=process.argv.slice(2);'+
    'assert.equal(process.env.CLOUDFLARE_API_KEY,undefined);assert.equal(process.env.CLOUDFLARE_EMAIL,undefined);'+
    'assert.equal(process.env.CLOUDFLARE_API_TOKEN,"synth-read-token");'+
    'fs.writeFileSync('+JSON.stringify(record)+',JSON.stringify({argv:a,config:JSON.parse(fs.readFileSync(a[a.indexOf("--config")+1],"utf8"))}));'+
    'console.log(JSON.stringify([{success:true,results:[{leescontrole:1}]}]));', {mode:0o700});
  const cli = fileURLToPath(new URL('./staging-testdata-preflight.mjs', import.meta.url));
  const ce = {...process.env,...env,PATH:tmp+path.delimiter+process.env.PATH,
    CLOUDFLARE_API_KEY:'synth-verboden-fallback',CLOUDFLARE_EMAIL:'synth@example.invalid'};
  let r = spawnSync(process.execPath,[cli],{env:ce,encoding:'utf8'});
  assert.equal(r.status,0,r.stderr);
  const x=JSON.parse(fs.readFileSync(record,'utf8'));
  assert.equal(x.config.account_id,DOEL.account);
  assert.deepEqual(x.config.d1_databases,[{binding:'DB',database_name:'kantoorinzicht-staging',database_id:'c0b3c4f9-936f-40ed-ae2e-21bd67372870'}]);
  assert.equal(x.argv[x.argv.indexOf('--command')+1],'SELECT 1 AS leescontrole');
  assert(x.argv.includes('--remote'));assert(!fs.existsSync(x.argv[x.argv.indexOf('--config')+1]));n++;
  fs.writeFileSync(npx,'#!/usr/bin/env node\nconsole.error("synth-read-token");process.exit(1);',{mode:0o700});
  r=spawnSync(process.execPath,[cli],{env:ce,encoding:'utf8'});
  assert.equal(r.status,1);assert(!r.stdout.includes('PASS'));assert(!(r.stdout+r.stderr).includes('synth-read-token'));n++;
} finally { fs.rmSync(tmp,{recursive:true,force:true}); }
// Werkelijke workflowexpressies: onbetrouwbare triggers krijgen geen admin-key of 3-rollenjob.
const yml=fs.readFileSync(new URL('../.github/workflows/checks.yml',import.meta.url),'utf8');
const secretExpr=yml.match(/STAGING_ADMIN_KEY: \$\{\{ (.+) \}\}/)[1];
const jobExpr=yml.match(/  e2e-3rollen:\n    needs: checks\n    if: \$\{\{ (.+) \}\}/)[1];
for(const [event,ref,branch,verwacht] of [
 ['push','refs/heads/main','main',true],['push','refs/heads/feature','main',false],
 ['pull_request','refs/pull/1/merge','main',false],['pull_request_target','refs/heads/main','main',false],
 ['schedule','refs/heads/main','main',true],['workflow_dispatch','refs/heads/feature','main',true],
 ['workflow_run','refs/heads/main','main',false],['push','refs/heads/main','ander',false],
 ['push','refs/heads/ander','ander',true]]) {
 const c={github:{event_name:event,ref,event:{repository:{default_branch:branch}}},secrets:{STAGING_ADMIN_KEY:'synth-admin'},format:(t,v)=>t.replace('{0}',v)};
 assert.equal(vm.runInNewContext(secretExpr,c),verwacht?'synth-admin':'');n++;
 assert.equal(Boolean(vm.runInNewContext(jobExpr,c)),verwacht);n++;
}
console.log('Staging-leespoort: '+n+'/'+n+' offline veiligheidsproeven PASS; geen netwerk of testdata.');
