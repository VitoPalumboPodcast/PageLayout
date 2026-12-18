// Verifica la selezione delle voci e il sintetizzatore integrato in Chrome.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const url=process.argv[2]||pathToFileURL(path.resolve(__dirname,'../index.html')).href;
const lesson={titolo:'Il cielo',descrizione:'Buongiorno. Oggi studiamo le nuvole e la pioggia.'};

async function open(browser,withItalianVoice){
  const page=await browser.newPage();
  await page.addInitScript(withItalianVoice=>{
    const english={name:'Microsoft David Italian alias Paolo',lang:'en-US',voiceURI:'english',localService:true};
    const italian={name:'Microsoft Elsa',lang:'it-IT',voiceURI:'italian',localService:true};
    const voices=withItalianVoice?[english,italian]:[english];
    localStorage.setItem('layoutInclusivo:template:senzaSidebar:v3',JSON.stringify({voiceURI:'local::english'}));
    Object.defineProperty(speechSynthesis,'getVoices',{value:()=>voices});
    Object.defineProperty(speechSynthesis,'speak',{value:utterance=>{
      window.testSpokenVoice=utterance.voice?.lang||utterance.lang;
      if(window.failNativeSpeech)utterance.onerror?.({error:'voice-unavailable'});
      else utterance.onstart?.();
    }});
    window.SpeechSynthesisUtterance=class{
      constructor(text){this.text=text;}
    };
  },withItalianVoice);
  await page.goto(url,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>typeof window.ingestData==='function');
  await page.evaluate(data=>window.ingestData(data),lesson);
  return page;
}

(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const native=await open(browser,true);
    assert.equal(await native.inputValue('#voiceSel'),'local::italian');
    await native.click('#tbSpeak');
    assert.equal(await native.evaluate(()=>window.testSpokenVoice),'it-IT');
    await native.evaluate(()=>{window.failNativeSpeech=true;});
    await native.click('#tbSpeak');
    await native.waitForFunction(()=>currentRemoteAudio?.currentTime>0,{},{timeout:20000});
    assert.equal(await native.inputValue('#voiceSel'),'italian::integrated');
    await native.close();

    const page=await open(browser,false);
    assert.equal(await page.inputValue('#voiceSel'),'italian::integrated');
    await page.click('#tbSpeak');
    await page.waitForFunction(()=>currentRemoteAudio?.currentTime>0,{},{timeout:20000});
    assert.equal(await page.evaluate(()=>window.testSpokenVoice),undefined);
    await page.click('#tbPause');
    assert(await page.evaluate(()=>currentRemoteAudio.paused));
    await page.click('#tbPause');
    await page.click('#tbStop');
    assert.equal(await page.evaluate(()=>currentRemoteAudio),null);
    await page.click('#tbKaraoke');
    await page.waitForSelector('#content .word.active',{timeout:20000});
    await page.click('#tbStop');
    assert.equal(await page.locator('#content .word.active').count(),0);
    assert.equal(await page.getAttribute('#tbKaraoke','aria-pressed'),'false');
    console.log('Voce italiana nativa, rifiuto della voce inglese, audio integrato, pausa, ripresa, stop e karaoke OK');
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
