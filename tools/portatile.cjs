// Prepara una copia per l'apertura diretta da disco, con i due esempi integrati.
const fs=require('node:fs');
const path=require('node:path');
const dir=path.resolve(__dirname,'..');
const files=['demo-contenuti-emozioni.json','demo-crisi-repubblicana.json'];
const examples=Object.fromEntries(files.map(file=>[file,require(path.join(dir,file))]));
const template=fs.readFileSync(path.join(dir,'index.html'),'utf8');
const json=JSON.stringify(examples).replaceAll('<','\\u003c');
const output=template.replace('<script id="reader">',()=>'<script type="application/json" id="examplesData">'+json+'</script>\n<script id="reader">');
fs.writeFileSync(process.argv[2]||'PageLayout-portatile.html',output);
