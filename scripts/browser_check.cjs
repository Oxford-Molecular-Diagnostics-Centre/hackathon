const {chromium} = require('playwright');
const path = require('node:path');
const assert = require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true, channel:process.env.BROWSER_CHANNEL || 'chrome'});
 const page=await browser.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:1});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const base='http://127.0.0.1:8000/v3/';
 for(const size of [{width:1440,height:1000},{width:390,height:844}]){
  await page.setViewportSize(size);
  for(const slug of ['index','challenges','quantum','programme','resources','vaccines','precedents','propose']){
   await page.goto(base+slug+'.html');
   await page.evaluate(()=>document.fonts.ready);
   await page.locator('img').evaluateAll(async imgs=>{
    imgs.forEach(i=>i.loading='eager');
    await Promise.all(imgs.map(i=>i.decode()));
   });
   await page.emulateMedia({reducedMotion:'reduce'});
   const overflow=await page.evaluate(()=>({body:document.documentElement.scrollWidth,viewport:innerWidth}));
   assert.ok(overflow.body<=overflow.viewport+1,`${slug} at ${size.width}: horizontal overflow ${JSON.stringify(overflow)}`);
   assert.equal(await page.locator('h1').count(),1);
   const broken=await page.locator('img').evaluateAll(imgs=>imgs.filter(i=>i.complete&&i.naturalWidth===0).map(i=>i.src));
   assert.deepEqual(broken,[],`${slug} broken images`);
   if(['index','quantum'].includes(slug)) await page.screenshot({path:path.resolve(__dirname,`../preview-${slug}-${size.width}.png`),fullPage:true});
  }
 }
 await page.setViewportSize({width:1440,height:1000});
 await page.goto(base+'challenges.html');
 assert.equal(await page.locator('.ch').count(),14);
 await page.locator('#challenge-filters button[data-v="partner"]').click();
 assert.equal(await page.locator('#theme-quantum').isVisible(),false);
 await page.locator('#challenge-filters button[data-v="open"]').click();
 assert.equal(await page.locator('#theme-quantum').isVisible(),true);
 assert.equal(await page.locator('#theme-quantum .ch:visible').count(),3);
 await page.goto(base+'challenges.html#quantum-features');
 assert.equal(await page.locator('#quantum-features details').getAttribute('open'),'');
 await page.locator('#quantum-features a[href^="propose"]').click();
 assert.equal(await page.locator('#challenge-0').inputValue(),'Choose a compact biomarker panel');
 assert.ok((await page.locator('#draft-text').innerText()).includes('Choose a compact biomarker panel'));
 await page.goto(base+'propose.html?theme=quantum#join');
 assert.equal(await page.locator('#challenge-compute').inputValue(),'Quantum simulation or QPU access may be relevant');
 await page.getByRole('tab',{name:'Future team interest'}).click();
 assert.equal(await page.locator('#form-team').isVisible(),true);
 assert.equal(await page.locator('#team-3 option').filter({hasText:'Test what a quantum kernel adds'}).count(),1);
 await page.getByRole('tab',{name:'Propose a research challenge'}).click();
 await page.locator('#challenge-0').fill('A test proposal');
 await page.locator('#challenge-1').fill('Test researcher');
 await page.locator('#challenge-2').fill('test@example.org');
 await page.locator('#challenge-4').fill('Select a useful compact panel for a reproducible synthetic benchmark.');
 await page.locator('#challenge-consent').check();
 let posts=0; page.on('request',r=>{if(r.method()==='POST')posts++;});
 await page.locator('#form-challenge button[type=submit]').click();
 assert.match(await page.locator('#draft-status').innerText(),/Nothing has been submitted/);
 assert.equal(posts,0);
 await page.setViewportSize({width:390,height:844});
 await page.goto(base+'index.html');
 await page.locator('.nav-toggle').click();
 assert.equal(await page.locator('#site-nav').isVisible(),true);
 await page.keyboard.press('Escape');
 assert.equal(await page.locator('#site-nav').isVisible(),false);
 assert.deepEqual(errors,[]);
 console.log('PASS: 8 pages at desktop/mobile widths; no overflow, broken images or page errors. 14 briefs; readiness filters, deep links, proposal prefill, tabs, local draft preparation and mobile menu verified.');
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
