from pathlib import Path
import tempfile, subprocess, os, shutil, json
ROOT=Path(__file__).resolve().parents[1]
HOOK=ROOT/'.githooks/pre-push'
SCRIPT=ROOT/'scripts/suite-certificaat.mjs'
if not HOOK.is_file():
    HOOK=ROOT/'candidate/pre-push'
    SCRIPT=ROOT/'candidate/suite-certificaat.mjs'
CASES=0
def run(args,cwd,env=None,stdin=None,check=True):
    return subprocess.run(args,cwd=cwd,env=env,input=stdin,text=True,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,check=check)
def verify(ok, msg, out=''):
    global CASES
    if not ok: raise AssertionError(msg+'\n'+out)
    CASES+=1; print('PASS',msg)
with tempfile.TemporaryDirectory() as tmp:
    t=Path(tmp); repo=t/'repo'; repo.mkdir(); bin=t/'bin'; bin.mkdir(); log=t/'calls'; log.write_text('')
    env=os.environ.copy(); env.update({'PATH':str(bin)+':'+env['PATH'],'KVM_BE_DIR':str(repo),'WORKER_URL':'https://kantoorinzicht-staging.marcel-bisschops.workers.dev','HOOK_TEST_LOG':str(log),'HOOK_TEST_STAGE':'00000000-0000-0000-0000-000000000001'})
    env.pop('ADMIN_KEY',None)
    fake=bin/'npx';fake.write_text("""#!/bin/bash
set -eu
if [ "$1" = wrangler ]; then echo "(100%) $HOOK_TEST_STAGE"; exit 0; fi
if [ "$1" = playwright ]; then
  echo "suite $*" >> "$HOOK_TEST_LOG"
  if [ -n "${PLAYWRIGHT_JSON_OUTPUT_NAME:-}" ]; then printf '{\"stats\":{\"expected\":267,\"unexpected\":0,\"flaky\":0}}' > "$PLAYWRIGHT_JSON_OUTPUT_NAME"; fi
  exit 0
fi
exit 9
""");fake.chmod(0o755)
    def git(*args):return run(['git',*args],repo,env).stdout.strip()
    git('init','-q','-b','main');git('config','user.email','fixture@example.test');git('config','user.name','Fixture')
    for folder in ['scripts','tests','assets','.githooks']: (repo/folder).mkdir()
    shutil.copy(SCRIPT,repo/'scripts/suite-certificaat.mjs');shutil.copy(HOOK,repo/'.githooks/pre-push')
    (repo/'scripts/fe-suite-slot.sh').write_text('fe_suite_slot_pak(){ echo slot; }\n')
    for name in ['audit-consistentie.mjs','n216-geen-spraakherkenning.mjs','n224-omgevingsscheiding.mjs']:(repo/'tests'/name).write_text('process.exit(0)\n')
    for name in ['deploy-voorcontrole.test.sh','releaseherkomst-schone-werkboom.test.sh','backup-deelstatus.test.sh','backup-export-watchdog.test.sh','suite-certificaat.test.sh']:(repo/'tests'/name).write_text('exit 0\n')
    html='<!doctype html>\n<html><head>\n<style>\n.wrap{width:80%}\n</style>\n</head><body><script>const role="owner";</script></body></html>\n'
    (repo/'marilyn.html').write_text(html);(repo/'assets/shared.js').write_text('const r=1;\n')
    (repo/'.gitignore').write_text('tests/.env.staging.local\n');(repo/'tests/.env.staging.local').write_text('FIXTURE=1\n')
    def commit(msg):git('add','.');git('commit','-qm',msg);return git('rev-parse','HEAD')
    base=commit('baseline');git('update-ref','refs/remotes/origin/main',base)
    def reset():git('reset','--hard',base);log.write_text('')
    def classify(c):return run(['node','scripts/suite-certificaat.mjs','visuele-delta',base,c],repo,env,check=False).returncode
    def push(c,refs,env2=None):
        data=''.join(f'refs/heads/local {c} {ref} {base}\n' for ref in refs)
        return run(['bash','.githooks/pre-push'],repo,env2 or env,data,check=False)
    def seq():return log.read_text().splitlines()
    (repo/'marilyn.html').write_text(html.replace('80%','95%')); c=commit('pure CSS')
    verify(classify(c)==0,'zuivere head-CSS herkend')
    r=push(c,['refs/heads/claude/ui']);verify(r.returncode==0 and not seq() and 'presentatie-delta' in r.stdout,'dev visueel: geen volledige mocksuite',r.stdout)
    r=push(c,['refs/heads/main']);verify(r.returncode==0 and len(seq())==1,'main: volledige mocksuite blijft',r.stdout)
    r=push(c,['refs/heads/main']);verify(r.returncode==0 and len(seq())==1 and 'Identieke volledige suite' in r.stdout,'main: exacte bewijsreuse',r.stdout)
    changed=env|{'HOOK_TEST_STAGE':'00000000-0000-0000-0000-000000000002'};r=push(c,['refs/heads/main'],changed);verify(r.returncode==0 and len(seq())==2,'gewijzigde staging: nieuwe integrale mocksuite',r.stdout)
    (repo/'tests/.env.staging.local').write_text('FIXTURE=2\n');r=push(c,['refs/heads/main'],changed);verify(r.returncode==0 and len(seq())==3,'gewijzigde testconfig: nieuwe integrale mocksuite',r.stdout)
    (repo/'tests/.env.staging.local').write_text('FIXTURE=1\n')
    # use a new tree for mixed refs so no earlier cert is valid.
    reset();(repo/'marilyn.html').write_text(html.replace('80%','92%')); c=commit('second CSS')
    r=push(c,['refs/heads/claude/ui','refs/heads/main']);verify(r.returncode==0 and len(seq())==1,'gemengde refs inclusief main: volledige mocksuite',r.stdout)
    reset();(repo/'marilyn.html').write_text(html.replace('owner','guest'));c=commit('role change')
    verify(classify(c)!=0,'auth/JS-wijziging niet visueel')
    r=push(c,['refs/heads/claude/ui']);verify(r.returncode==0 and len(seq())==1,'auth/JS op dev: volledige mocksuite',r.stdout)
    reset();(repo/'assets/shared.js').write_text('const r=2;\n');c=commit('shared code')
    verify(classify(c)!=0,'gedeelde code niet visueel')
    reset();(repo/'marilyn.html').write_text(html.replace('width:80%','background:url(https://example.test/a)'));c=commit('external CSS')
    verify(classify(c)!=0,'nieuwe CSS bron niet visueel')
    reset();(repo/'assets/new.webp').write_bytes(b'RIFF'+b'\x08\x00\x00\x00'+b'WEBP'+b'demo');c=commit('raster sample')
    verify(classify(c)==0,'rasterheader herkend (synthetische fixture, geen decoderbewijs)')
    reset();(repo/'assets/new.webp').write_text('<html>not an image</html>');c=commit('invalid raster')
    verify(classify(c)!=0,'onjuiste rasterheader valt terug naar volledig')
    reset();(repo/'marilyn.html').write_text(html.replace('.wrap{width:80%}','.wrap{width:75%}'));c=commit('dirty CSS')
    (repo/'marilyn.html').write_text(html.replace('80%','60%'))
    r=push(c,['refs/heads/claude/ui']);verify(r.returncode==0 and len(seq())==1 and 'presentatie-delta' not in r.stdout,'vuile werkboom geen snelle route',r.stdout)
    reset();(repo/'marilyn.html').write_text(html.replace('80%','88%'));c=commit('non-head candidate')
    (repo/'marilyn.html').write_text(html.replace('80%','89%'));commit('other HEAD')
    r=push(c,['refs/heads/claude/ui']);verify(r.returncode==0 and len(seq())==1 and 'presentatie-delta' not in r.stdout,'niet-HEAD-push geen snelle route',r.stdout)
print(f'{CASES}/{CASES} lokale fixturecontroles; de echte Playwright-suite draait hier NIET.')
