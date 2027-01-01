// Local preview only. Exercises shell geometry, not production or real devices.
const {chromium}=require('playwright');
const fs=require('node:fs'), path=require('node:path');
const base=process.env.BASE_URL||'http://127.0.0.1:8765';
const routes=fs.readdirSync(path.resolve(__dirname,'../public')).filter(f=>f.endsWith('.html')).concat('demo/index.html');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||'/usr/local/bin/chromium',args:['--no-sandbox']});
 const failures=[]; let checks=0;
 for(const theme of ['light','dark']) for(const width of [320,390,768,1440]) {
  const context=await browser.newContext({viewport:{width,height:844},reducedMotion:'reduce'});
  await context.addInitScript(t=>localStorage.setItem('ubTheme',t),theme);
  const page=await context.newPage();
  for(const route of routes){
   await page.goto(`${base}/${route}`,{waitUntil:'load'});
   await page.evaluate(()=>scrollTo(0,document.body.scrollHeight));
   const state=await page.evaluate(()=>{
    const el=document.querySelector('.floating-ai'), foot=document.querySelector('.footer-brand'), head=document.querySelector('.site-header .brand');
    if(!el||!foot||!head) return {error:'missing shell element'};
    const r=el.getBoundingClientRect(), c=getComputedStyle(el), nav=document.querySelector('.bottom-nav');
    const nr=nav&&getComputedStyle(nav).display!=='none'?nav.getBoundingClientRect():null;
    const word=foot.querySelector('.wordmark'), highlight=word?.querySelector('.brand-highlight');
    const hi=head.querySelector('.brand-icon img'),fi=foot.querySelector('.brand-icon img');
    return {label:el.getAttribute('aria-label'),text:el.textContent.trim(),display:c.display,position:c.position,z:parseInt(c.zIndex,10),r:{left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height},navTop:nr?.top??null,highlightPadding:highlight?getComputedStyle(highlight).paddingLeft:null,wordPadding:word?getComputedStyle(word).paddingLeft:null,headerSrc:hi?.src,footerSrc:fi?.src,wordmark:word?.childNodes[0]?.textContent.trim()+highlight?.textContent.trim()};
   });
   checks++;
   if(state.error||state.label!=='Buddy (not connected to AI)'||state.text!=='Buddy'||state.display==='none'||state.position!=='fixed'||state.z<91||state.r.left<0||state.r.right>width||state.r.top<0||state.r.bottom>844||state.r.width<44||state.r.height<44||(state.navTop!==null&&state.r.bottom>state.navTop)||state.highlightPadding!=='0px'||state.wordPadding!=='0px'||state.wordmark!=='UniBuddy'||!state.headerSrc||state.headerSrc!==state.footerSrc) failures.push(`${theme}/${width}/${route}: ${JSON.stringify(state)}`);
  }
  await context.close();
 }
 await browser.close();console.log(`Shared shell checks: ${checks}; failures: ${failures.length}`); failures.forEach(x=>console.log(x));process.exitCode=failures.length?1:0;
})().catch(e=>{console.error(e);process.exitCode=1});
