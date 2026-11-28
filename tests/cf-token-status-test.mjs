import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { cfTokenAantoonbaarOngeldig } from '../scripts/cf-token-status.mjs';
const fixtures = [
  [{success:true,result:{status:'active'},errors:[],messages:[{code:10000,message:'This API Token is valid and active'}]},false],
  [{success:true,result:{status:'active'},messages:[{code:1000,message:'Invalid API Token is only informative here'}]},false],
  [{success:false,errors:[{code:1000,message:'Invalid API Token'}]},true],
  [{success:false,errors:[{code:10000,message:'Authentication error'}]},true],
  [{success:false,errors:[{code:99999,message:'Invalid API Token'}]},true],
  [{success:true,result:{status:'expired'}},true],
  [{success:true,result:{status:'disabled'}},true],
  [{success:false,errors:[{code:5000,message:'Temporary service failure'}]},false],
  [{success:false,messages:[{code:10000,message:'information'}]},false],
  [{success:true,result:{status:'active'},errors:[{code:10000}]},false],
  ['geen JSON',false],
  ['',false],
  [null,false],
];
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'kvm-tokenstatus-'));
let n=0;
try {
  fs.writeFileSync(path.join(tmp,'curl'),'#!/usr/bin/env node\n'+
    'const fs=require("node:fs"),assert=require("node:assert/strict");'+
    'assert(!process.argv.join(" ").includes("synth-token"));'+
    'assert(fs.readFileSync(0,"utf8").includes("Bearer synth-token"));'+
    'process.stdout.write(process.env.KVM_CF_TEST_REPLY);',{mode:0o700});
  const lib=fileURLToPath(new URL('./lib.mjs',import.meta.url));
  const shell=fileURLToPath(new URL('../scripts/cf-auth.sh',import.meta.url));
  for(const [value,ongeldig] of fixtures){
    const raw=typeof value==='string'?value:JSON.stringify(value);
    assert.equal(cfTokenAantoonbaarOngeldig(raw),ongeldig);n++;
    const env={...process.env,CLOUDFLARE_API_TOKEN:'synth-token',PATH:tmp+path.delimiter+process.env.PATH,KVM_CF_TEST_REPLY:raw};
    const node=spawnSync(process.execPath,['--input-type=module','-e',
      'import {wranglerEnv} from '+JSON.stringify(lib)+';console.log(wranglerEnv().CLOUDFLARE_API_TOKEN?"BEHOUDEN":"VERWIJDERD");'],{env,encoding:'utf8'});
    assert.equal(node.status,0,node.stderr);
    assert.equal(node.stdout.trim(),ongeldig?'VERWIJDERD':'BEHOUDEN');assert(!node.stderr.includes('synth-token'));n++;
    const sh=spawnSync('bash',['-c','source "$1"; cf_auth_opschonen; if [ -n "${CLOUDFLARE_API_TOKEN:-}" ]; then printf BEHOUDEN; else printf VERWIJDERD; fi','_',shell],{env,encoding:'utf8'});
    assert.equal(sh.status,0,sh.stderr);assert.equal(sh.stdout,ongeldig?'VERWIJDERD':'BEHOUDEN');assert(!sh.stderr.includes('synth-token'));n++;
  }
} finally {fs.rmSync(tmp,{recursive:true,force:true});}
console.log('Tokenstatus: '+n+'/'+n+' offline proeven PASS, inclusief echte Node- en Bash-aanroepers; geen netwerk/secretuitvoer.');
