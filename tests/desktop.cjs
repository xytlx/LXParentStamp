'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'), os=require('node:os');
const path=require('node:path'), {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const html=path.resolve(process.argv[2]||path.join(__dirname,'../LXParentStamp.html'));
const out=fs.mkdtempSync(path.join(process.argv[3]||os.tmpdir(),'desktop-'));
console.log(out);
const drop=path.join(out,'Session');
fs.mkdirSync(path.join(drop,'Morning'),{recursive:true});
for(let i=0;i<126;i++) fs.writeFileSync(path.join(drop,'Morning',i+'.txt'),String(i));
const duplicate=path.join(out,'Session2');
fs.mkdirSync(path.join(duplicate,'Morning'),{recursive:true});
fs.writeFileSync(path.join(duplicate,'Morning','1.txt'),'second');
const targets=[[1440,920],[1366,768],[1280,800],[1200,850],[1920,1080],[1024,768]];
async function run(channel) {
  const browser=await chromium.launch({channel,headless:true});
  try{
    const ctx=await browser.newContext({offline:true,acceptDownloads:true});
    const p=await ctx.newPage();
    p.setDefaultTimeout(20000);
    let downloaded=0;
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('download',()=>downloaded++);
    await p.goto(pathToFileURL(html).href);
    const el=s=>p.locator(s), click=s=>el(s).click();
    const failures=[];
    for(const [width,height] of targets) {
      await p.setViewportSize({width,height});
      const sizes=await p.evaluate(()=>{
        const gap=s=>{const e=document.querySelector(s);return e.scrollHeight-e.clientHeight};
        return {page:document.documentElement.scrollHeight-innerHeight,side:gap('aside'),table:gap('#sheet'),
          footer:Math.round(document.querySelector('footer').getBoundingClientRect().bottom-innerHeight)};
      });
      console.log(channel,width,height,sizes);
      if(Object.values(sizes).some(n=>n>2)) failures.push({width,height,...sizes});
    }
    await p.setViewportSize({width:1440,height:920});
    await p.keyboard.press('Tab');
    assert.equal(await p.evaluate(()=>document.activeElement.id),'help');
    await p.keyboard.press('Enter');
    await el('dialog[open]').waitFor();
    await p.keyboard.press('Escape');
    await p.keyboard.press('Tab');
    assert.equal(await p.evaluate(()=>document.activeElement.id),'en');
    await p.keyboard.press('Tab');
    await p.keyboard.press('Space');
    assert.equal(await el('html').getAttribute('lang'),'zh-CN');
    fs.writeFileSync(path.join(out,channel+'-accessibility.txt'),await el('body').ariaSnapshot());
    await p.screenshot({path:path.join(out,channel+'-zh.png')});
    await click('#en');
    await el('#search').fill('not-in-sample');
    assert.ok(await el('#blank').isVisible());
    await click('#recover');
    assert.equal(await el('#rows tr').count(),8);
    await click('[data-depth="2"]');
    assert.match(await el('#rows').innerText(),/North_May_Coast.svg/);
    await click('#undo');
    assert.match(await el('#rows').innerText(),/May_Coast \(2\).svg/);
    await click('#dismiss');
    const session=await ctx.newCDPSession(p);
    for (const type of ['dragEnter','dragOver','drop']) {
      await session.send('Input.dispatchDragEvent',{type,x:204,y:190,
        data:{items:[],files:[drop,duplicate],dragOperationsMask:1}});
    }
    await p.waitForFunction(()=>document.querySelector('#count').textContent==='127');
    assert.equal(await el('#warnCount').textContent(),'1');
    await p.screenshot({path:path.join(out,channel+'-drop.png')});
    await el('#search').fill('1 (2).txt');
    await click('#issues');
    assert.equal(await el('#rows tr').count(),1);
    await el('#rows button').first().click();
    assert.match(await el('dialog[open]').innerText(),/Session2\/Morning\/1.txt/);
    assert.match(await el('dialog[open]').innerText(),/Input number.*\s+2\b/);
    await p.keyboard.press('Escape');
    await p.evaluate(()=>{
      const read=File.prototype.arrayBuffer;
      File.prototype.arrayBuffer=async function(){
        await new Promise(resolve=>setTimeout(resolve,30));
        return read.call(this);
      };
    });
    await click('#export');
    await el('#message[data-kind=busy]').waitFor();
    await click('#zh');
    await p.screenshot({path:path.join(out,channel+'-busy.png')});
    await click('#dismiss');
    await el('#message[data-kind=info]').waitFor();
    assert.match(await el('#message').innerText(),/已取消/);
    assert.equal(downloaded,0);
    assert.equal(await el('#count').textContent(),'127');
    assert.equal(await el('#search').inputValue(),'1 (2).txt');
    await click('#sample');
    assert.equal(await el('#count').textContent(),'8');
    await p.evaluate(()=>{
      const read=File.prototype.arrayBuffer;
      let first=true;
      File.prototype.arrayBuffer=async function(){
        if(first){first=false;throw Error('read blocked')}
        return read.call(this);
      };
    });
    await click('#export');
    await el('#message[data-kind=error]').waitFor();
    assert.equal(downloaded,0);
    const done=p.waitForEvent('download');
    await click('#export');
    await done;
    assert.equal(downloaded,1);
    if(await el('footer').evaluate(e=>e.getBoundingClientRect().bottom>innerHeight+1)) failures.push('footer after export');
    assert.deepEqual(errors,[]);
    console.log(channel,'127 dropped, cancellation, retry, tab navigation PASS');
    assert.deepEqual(failures,[]);
  }finally{await browser.close()}
}
(async()=>{for (const channel of ['msedge','chrome']) await run(channel)})().catch(e=>{console.error(e);process.exitCode=1});
