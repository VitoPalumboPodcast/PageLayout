// Con Playwright disponibile, eseguire "node tests/lezioni.cjs" dalla cartella del progetto.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const dir=path.resolve(__dirname,'..');
const file=pathToFileURL(path.resolve(dir,process.argv[2]||'index.html')).href;
const emotions=require('../demo-contenuti-emozioni.json');
const history=require('../demo-crisi-repubblicana.json');
const short={titolo:'Il ciclo idrico',descrizione:'I passaggi di stato',obiettivi:['Capire'],prerequisiti:['Acqua'],
  sezioni:[{titolo:'Vapore',testo:'Passaggio a gas',semplificato:'Sale il vapore'}],
  mermaid:'flowchart TD; A[Acqua]-->B[Vapore];',attivita:{step:['Osserva','Analizza','Nomina'],aiuti:['Una nube']},
  quiz:[{q:'Che cosa cade dalle nubi?',choices:['Pioggia','Fuoco','Vento','Sale'],correct:0,hint:'È liquida',explain:'Cade la pioggia'}],
  glossario:[{termine:'Nuvola',definizione:'Insieme di gocce'}]};
const errors=[];
async function page(browser,width,offline=false,url=file){
  const p=await browser.newPage({viewport:{width,height:844},isMobile:width<600,hasTouch:width<600,offline});
  p.setDefaultTimeout(5500);
  p.on('pageerror',err=>{errors.push(err.message);console.error(err.stack)});
  p.on('dialog',async d=>{errors.push(d.message());await d.dismiss()});
  await p.goto(url,{waitUntil:'domcontentloaded',timeout:30000});
  return p;
}
async function menu(p,id){
  await p.click('#tbSettings');
  await p.click('#'+id);
}
async function download(p,id){
  const [d]=await Promise.all([p.waitForEvent('download'),menu(p,id)]);
  return await d.path();
}
async function paste(p,obj){
  await menu(p,'tbPasteImport');
  await p.fill('#importTextarea',JSON.stringify(obj));
  await p.click('#importConfirm');
}
async function fit(p){
  const [w,actual]=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]);
  assert.equal(actual,w,'Scorrimento orizzontale');
}
async function lesson(p,d){
  const title=d.placeholders.TITOLO_ARGOMENTO;
  assert.equal(await p.title(),title);
  assert.equal((await p.textContent('#content h1')).trim(),title);
  assert.equal(await p.textContent('#glossario dt:first-child'),d.glossario[0].term);
  assert.ok((await p.locator('.qtext').first().textContent()).includes(d.quiz[0].q));
  assert.equal(await p.locator('.quiz-item').count(),d.quiz.length);
  assert.doesNotMatch(await p.innerText('#content'),/\[[A-Z_]{3,}/);
  await fit(p);
}
async function trial(browser){
  const p=await page(browser,1366);
  for(const d of [emotions,history,emotions,history]){
    await p.setInputFiles('#contentFile',{name:'lezione.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(d))});
    await p.waitForFunction(title=>document.title===title,d.placeholders.TITOLO_ARGOMENTO);
    await lesson(p,d);
  }
  console.log('Import consecutivi in entrambi gli ordini OK');
  await paste(p,{titolo:'Prova',quiz:[{q:'Trova',choices:['A','B'],correct:3}]});
  assert.match(await p.innerText('#importError'),/Domanda 1/);
  await p.click('#importCancel');
  await lesson(p,history);
  await p.locator('.quiz-item.active .choice').nth(history.quiz[0].correct).press('Enter');
  await p.click('#btnNext');
  assert.match(await p.innerText('#quizState'),/2\/3/);
  await p.waitForSelector('#mermaidMap svg');
  const json=JSON.parse(fs.readFileSync(await download(p,'tbSaveJson'),'utf8'));
  assert.equal(json.placeholders.TITOLO_ARGOMENTO,history.placeholders.TITOLO_ARGOMENTO);
  assert.deepEqual(json.quiz,history.quiz);
  const [exported]=await Promise.all([p.waitForEvent('download'),menu(p,'tbExport')]);
  const html=(await exported.path())+'.html';
  await exported.saveAs(html);
  const q=await page(browser,1366,true,pathToFileURL(html).href);
  await lesson(q,history);
  assert.match(await q.innerText('#quizState'),/1\/3/);
  await q.waitForFunction(()=>document.querySelector('#mermaidMap img')?.naturalWidth>0);
  await q.click('#tbContrast');
  assert.equal(await q.getAttribute('#tbContrast','aria-pressed'),'true');
  await q.close();
  console.log('File errato respinto, quiz, JSON, HTML offline e mappa OK');
  await paste(p,short);
  assert.equal(await p.title(),short.titolo);
  assert.match(await p.innerText('#glossario'),/Nuvola/);
  assert.match(await p.innerText('#percorso'),/Passaggio a gas/);
  await p.click('#tbSimplify');
  assert.match(await p.innerText('#percorso'),/Sale il vapore/);
  assert.doesNotMatch(await p.innerText('#content'),/\[[A-Z_]{3,}|Gracchi|emozioni/);
  await p.click('#tbRuler');
  assert.ok(await p.isVisible('#readingRuler'));
  await p.click('#tbFontPlus');
  assert.equal(await p.locator('#content p').first().evaluate(e=>getComputedStyle(e).fontSize),'20px');
  await p.click('#tbSpeak');
  assert.doesNotMatch(await p.innerText('#pillStateTop'),/API/);
  await p.click('#tbStop');
  console.log('Formato del sito, testo semplificato e comandi di lettura OK');
  await menu(p,'tbManualEditor');
  const keys=await p.locator('[data-field]').evaluateAll(items=>items.map(i=>i.dataset.field));
  assert.equal(keys[0],'TITOLO_ARGOMENTO');
  assert(keys.every(k=>/^[A-ZÀ-Ü_0-9]+$/.test(k)));
  await p.locator('[data-field="TITOLO_ARGOMENTO"] .manual-rich-area').fill('Nuovo titolo');
  await p.click('#manualEditorApply');
  assert.equal(await p.title(),'Nuovo titolo');
  assert.match(await p.innerText('#glossario'),/Nuvola/);
  console.log('Modifica manuale su lezione importata OK, campi di testo',keys.length);
  await p.close();
}
async function mobile(browser,width){
  const p=await page(browser,width);
  await fit(p);
  await p.click('#createLesson');
  await p.locator('[data-field="TITOLO_ARGOMENTO"] .manual-rich-area').fill('Il cielo');
  await p.click('#manualEditorApply');
  assert.equal(await p.title(),'Il cielo');
  assert.equal(await p.locator('#content section:visible').count(),0);
  await fit(p);
  const saved=JSON.parse(fs.readFileSync(await download(p,'tbSaveJson'),'utf8'));
  assert.equal(saved.placeholders.TITOLO_ARGOMENTO,'Il cielo');
  await paste(p,history);
  await lesson(p,history);
  const bar=await p.locator('.toolbar').evaluate(el=>el.offsetHeight);
  assert(bar<130);
  await p.click('#moreTools');
  await p.click('#tbFontPlus');
  await fit(p);
  console.log('Vista da '+width+' px OK, barra chiusa '+bar+' px');
}
(async()=>{
  const b=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',headless:true});
  try{
    await Promise.all([trial(b),mobile(b,390),mobile(b,320)]);
    assert.deepEqual(errors,[]);
  }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
