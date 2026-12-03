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
 assert.equal(await page.locator('#selected-challenge').textContent(),'Choose a compact biomarker panel');
 assert.equal(await page.locator('.participation-card').count(),3);
 assert.equal(await page.locator('[data-form]').count(),4);
 const forms=await page.locator('[data-form]').evaluateAll(links=>links.map(a=>a.href));
 assert.equal(new Set(forms).size,4);
 assert.ok(forms.every(url=>url.startsWith('https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=')));
 await page.goto(base+'propose.html?role=team#join');
 assert.equal(await page.locator('.audience-selected').getAttribute('data-audience'),'ai-teams');
 await page.goto(base+'propose.html?role=infrastructure#join');
 assert.equal(await page.locator('.audience-selected').getAttribute('data-audience'),'supporters');
 await page.goto(base+'resources.html');
 assert.ok(await page.locator('a[href="https://www.cancergrandchallenges.org/"]').count());
 assert.ok(await page.locator('a[href$="/data-interest-groups"]').count());
 await page.goto(base+'index.html');
 assert.equal(await page.locator('.clinical-loop>span').count(),4);
 assert.equal(await page.locator('.clinical-loop').evaluate(el=>getComputedStyle(el).backgroundColor),'rgba(0, 0, 0, 0)');
 await page.setViewportSize({width:390,height:844});
 await page.goto(base+'index.html');
 await page.locator('.nav-toggle').click();
 assert.equal(await page.locator('#site-nav').isVisible(),true);
 await page.keyboard.press('Escape');
 assert.equal(await page.locator('#site-nav').isVisible(),false);
 assert.deepEqual(errors,[]);
 console.log('PASS: 8 pages at desktop/mobile widths; no overflow, broken images or page errors. 14 briefs; readiness filters, deep links, three participation routes, four Microsoft Forms links, community resources, workflow and mobile menu verified.');
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
