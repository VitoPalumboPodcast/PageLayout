const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('url');
const path=require('path');
const url=process.argv[2]||pathToFileURL(path.resolve(__dirname,'../index.html')).href;
const fixture=path.resolve(__dirname,'fixtures');
const leggo={title:'Il ciclo idrico',placeholders:{intro:{standard:'L’acqua evapora e forma le nuvole.',simplified:'L’acqua sale.'},seconda:'La pioggia arriva a terra.'},sectionTitles:{intro:'Evaporazione',seconda:'Precipitazione'},sectionIcons:{},quiz:[{question:'Che cosa evapora?',options:['Acqua','Sale'],answer:0}],glossario:[{term:'Evaporazione',def:'Passaggio a vapore'}],mermaid:{intro:'graph TD; A[Acqua]-->B[Vapore]',seconda:'graph TD; A[Nuvole]-->B[Pioggia]'}};
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const p=await browser.newPage({viewport:{width:1366,height:850}});
  p.on('dialog',async dialog=>{console.error(dialog.message());await dialog.dismiss();});
  await p.goto(url);
  for(const ext of ['pdf','docx']){
    await p.locator('#contentFile').setInputFiles(path.join(fixture,'leggo-prova.'+ext));
    const heading=ext==='pdf'?'Pagina 1':'Contenuto del documento';
    await p.waitForFunction(heading=>document.querySelector('#percorso').innerText.includes(heading)&&document.querySelector('#content').innerText.includes('L’acqua evapora'),heading,{timeout:20000});
    assert.match(await p.title(),/leggo-prova/);
    console.log('Importazione '+ext+' OK');
  }
  await p.evaluate(data=>window.ingestData(data),leggo);
  assert.equal(await p.title(),leggo.title);
  assert.match(await p.locator('#percorso').innerText(),/Precipitazione/);
  await p.locator('#tbSimplify').click();
  assert.match(await p.locator('#percorso').innerText(),/L’acqua sale/);
  await p.waitForFunction(()=>document.querySelectorAll('#schema .mermaid svg').length===2,{},{timeout:20000});
  await p.locator('#readingProfile').selectOption('clear');
  assert.equal(await p.locator('#content').evaluate(e=>getComputedStyle(e).letterSpacing),'0.7px');
  const before=await p.locator('#percorso').textContent();
  await p.locator('#tbSyllables').click();
  await p.waitForSelector('.syllable-separator',{state:'attached',timeout:20000});
  assert.equal(await p.locator('#percorso').textContent(),before);
  await p.locator('#tbSyllables').click();
  assert.equal(await p.locator('.syllable-separator').count(),0);
  await p.click('#tbSettings');
  const [exported]=await Promise.all([p.waitForEvent('download'),p.click('#tbExport')]);
  const html=(await exported.path())+'.html';
  await exported.saveAs(html);
  const reopened=await browser.newPage({offline:true});
  await reopened.goto(pathToFileURL(html).href);
  await reopened.waitForFunction(()=>[...document.querySelectorAll('#schema .mermaid img')].filter(image=>image.naturalWidth>0).length===2);
  assert.equal(await reopened.title(),leggo.title);
  await reopened.close();
  console.log('Formato LeggoChiaro, due mappe, profili e sillabazione OK');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
