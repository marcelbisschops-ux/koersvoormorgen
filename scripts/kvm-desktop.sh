#!/usr/bin/env bash
# Vanuit de frontend-root met de bestaande Playwright-installatie en Chromium.
set -eu
node --input-type=module <<'JS'
import {chromium} from 'playwright';
import fs from 'node:fs';
const src = 'data:image/svg+xml;base64,' + fs.readFileSync('assets/kvm-architectuur.svg').toString('base64');
const browser=await chromium.launch();
try {
 for(const [width,height,x,y,w] of [[4096,1728,466,88,3390],[2880,1800,375,355,2310]]){
   const page=await browser.newPage({viewport:{width,height}});
   await page.setContent(`<body style="margin:0;background:#001222"><img style="display:block;position:absolute;left:${x}px;top:${y}px;width:${w}px" src="${src}"></body>`);
   await page.locator('img').evaluate(img=>img.decode());
   await page.screenshot({path:`KVM-Desktop-${width}x${height}.png`});
   await page.close();
 }
} finally { await browser.close(); }
JS
