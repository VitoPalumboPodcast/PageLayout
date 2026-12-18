# PageLayout · Lezioni inclusive

Apri `index.html` su GitHub Pages o usa la copia portatile. Nella pagina iniziale puoi scrivere una lezione, importare un JSON o esplorare gli esempi sulle emozioni e sulla crisi della Repubblica romana.

## Preparare la lezione

1. Premi **Scrivi una lezione**. Inizia dal titolo e compila le sezioni che servono. Il menu nell'editor porta direttamente a immagini, mappa, glossario e quiz.
2. Premi **Applica contenuti** e leggi l'anteprima. **Semplifica** mostra le versioni brevi scritte dal docente. Quando mancano, mantiene il testo di base del modulo.
3. Nel menu **Lezione** scegli **Salva JSON modificabile** per conservare i dati, oppure **Esporta lezione HTML** per condividere la pagina interattiva. Il file HTML contiene anche i dati delle risposte e gli eventuali appunti del docente. È pensato per lo studio e l'autoverifica.
4. Per continuare in un altro momento riapri il JSON o l'HTML esportato. Nel browser si conservano le preferenze di lettura. Salva il file prima di uscire.

## Formati supportati

**Scarica modello JSON** fornisce una lezione completa e modificabile sulle emozioni. **Scarica esempio di storia** fornisce una lezione con quiz e mappa. Il file `modello-import.json` nel repository descrive i campi del formato esteso. Il titolo si trova in `placeholders.TITOLO_ARGOMENTO`. I blocchi facoltativi comprendono `sectionTitles`, `sectionIcons`, `image`, `mermaid`, `glossario` e `quiz`.

**Apri JSON, PDF o Word** carica anche i documenti DOCX e i PDF con testo selezionabile. Il testo viene estratto nel browser, senza inviarlo a un servizio di conversione. I PDF scansionati richiedono un OCR preliminare. Il formato JSON di LeggoChiaro viene convertito in moduli PageLayout, con le due versioni del testo, le immagini, i quiz, il glossario e le mappe. Le attività specifiche di ciascun editor possono assumere una forma diversa dopo la conversione.

Si può usare anche il formato breve dell'articolo su vitopalumbo.it. Per provarlo scegli **Incolla JSON** e usa questo esempio.

```json
{
  "titolo": "Il ciclo dell’acqua",
  "descrizione": "Osserviamo che cosa accade dopo la pioggia.",
  "obiettivi": ["Riconoscere l’evaporazione"],
  "prerequisiti": ["Conoscere gli stati dell’acqua"],
  "sezioni": [
    {
      "titolo": "Evaporazione",
      "testo": "L’acqua liquida passa allo stato di vapore.",
      "semplificato": "L’acqua diventa vapore."
    }
  ],
  "glossario": [{"termine": "Vapore acqueo", "definizione": "Acqua allo stato gassoso."}],
  "quiz": [{"q": "Che cosa diventa l’acqua che evapora?", "choices": ["Vapore", "Ghiaccio"], "correct": 0}]
}
```

Per ogni domanda servono almeno due opzioni. Il valore di `correct` è la posizione della risposta giusta contando da zero. L'importazione converte il formato breve in quello esteso. La sequenza dell'attività guidata usa tre passaggi e due suggerimenti. L'editor visuale offre tre moduli di testo.

## Lettura e risorse esterne

I profili di lettura impostano grandezza del testo, carattere, larghezza e spaziatura. Sono punti di partenza modificabili. **Sillabe** mostra i punti di divisione tipografica con le regole italiane della libreria [hyphen](https://github.com/ytiurin/hyphen). Si tratta di un supporto indicativo alla lettura. Il testo usato dalla sintesi vocale rimane integro.

Su smartphone apri **Strumenti** per cambiare caratteri, spaziatura, contrasto e voce. La sintesi vocale sceglie una voce italiana del dispositivo quando disponibile. La voce italiana integrata usa [Spellophone](https://spellophone.spellingcreator.org/) (eSpeak NG, GPL-3.0-or-later) anche per il karaoke. Il motore e il dizionario vengono caricati via CDN, mentre il testo è elaborato nel browser. La voce integrata è sintetica e non richiede una chiave API. Le voci OpenAI sono facoltative e richiedono una chiave personale. Il loro uso invia il testo al servizio e può generare costi. Evita di salvare chiavi su dispositivi condivisi.

La generazione di una nuova mappa richiede la libreria Mermaid. L'HTML esportato incorpora una copia del diagramma già disegnato. Immagini esterne, librerie, font e servizi online possono richiedere rete. Per le immagini incorporate è possibile usare `image.inlineSvg` e un testo alternativo in `image.inlineAlt`.

## Copia portatile e prove

Con Node.js esegui `node tools/portatile.cjs` per creare `PageLayout-portatile.html` con i due esempi inclusi. È possibile indicare un percorso di destinazione come primo argomento. Aprendo direttamente il solo `index.html` dal disco, gli esempi vengono richiesti da GitHub Pages.

Con Chrome e Playwright disponibili, esegui `node tests/lezioni.cjs`. Il test usa profili temporanei, verifica importazioni consecutive, gestione degli errori, salvataggio, riapertura senza rete, modifica manuale e visualizzazioni da 320 e 390 pixel. Il primo caricamento usa la rete per Mermaid. Per provare la copia portatile esegui `node tests/lezioni.cjs PageLayout-portatile.html`.
