# Report criticita - `index (4).html`

> Aggiornamento post-fix del 2026-05-10: le criticita principali elencate in questo report sono state risolte in `index (4).html` in ottica pubblicazione su GitHub Pages. Il resto del documento conserva la diagnosi originaria come traccia delle verifiche svolte.
> Aggiornamento demo ELIZA: e' stata aggiunta una struttura `worker/` per collegare la chat a Gemini tramite Cloudflare Worker, lasciando nel browser un fallback locale senza esporre chiavi API.

Analisi eseguita il 2026-05-10 sul file `C:\Users\marco\Desktop\storiaAI\index (4).html`.

Il file HTML non e' stato modificato. Questo documento raccoglie criticita tecniche, accessibilita, contenuto e manutenibilita emerse da una lettura statica del codice. Non e' stato eseguito un test runtime completo in browser; `node` non risulta installato nell'ambiente, quindi non e' stato possibile fare un controllo sintattico JS con `node --check`.

## Sintesi priorita

- Alta: possibile DOM XSS nella demo chat ELIZA.
- Alta: molti contenuti `.reveal` restano invisibili se JavaScript o `IntersectionObserver` falliscono.
- Media: `id="timeline"` duplicato.
- Media: accessibilita incompleta su chat, focus, landmark, icone e motion.
- Media: canvas animato sempre attivo con costo potenzialmente alto su schermi grandi.
- Media: navigazione mobile rimossa senza alternativa.
- Media: formulazione normativa sull'AI Act da chiarire.

## Criticita rilevate

### 1. DOM XSS nella chat ELIZA

**Severita:** alta  
**Righe:** `1871-1875`, uso da `1944`

La funzione `addMsg(who, text, cls)` concatena il testo utente dentro `innerHTML`:

```js
div.innerHTML = whoSpan + text;
```

Il valore `text` arriva dall'input utente in `handleSend()` e puo' contenere HTML. Un payload come `<img src=x onerror=alert(1)>` verrebbe inserito nel DOM. Anche se la pagina e' locale e didattica, e' una vulnerabilita reale se il file viene pubblicato, condiviso o riusato.

**Rimedio consigliato:** costruire i nodi con `document.createElement()` e assegnare il contenuto utente con `textContent`, mai con `innerHTML`. Valutare anche una Content Security Policy se la pagina andra' online.

### 2. Contenuti invisibili se JavaScript fallisce

**Severita:** alta  
**Righe:** CSS `1044-1051`, JS `1554-1565`

Gli elementi `.reveal` partono con:

```css
opacity: 0;
transform: translateY(30px);
```

Diventano visibili solo quando lo script aggiunge `.visible`. Se JavaScript e' disabilitato, se `IntersectionObserver` non e' disponibile, o se uno script precedente genera un errore, gran parte del contenuto resta invisibile.

**Rimedio consigliato:** usare un approccio progressivo: contenuto visibile di default, classe tipo `.js .reveal` applicata solo dopo inizializzazione JS, e fallback se `IntersectionObserver` non esiste.

### 3. `id="timeline"` duplicato

**Severita:** media  
**Righe:** `1227`, `1233`

Sono presenti due elementi con lo stesso id:

```html
<section class="timeline-section" id="timeline">
...
<div class="timeline" id="timeline">
```

Gli id duplicati rendono l'HTML non valido e possono creare ambiguita per ancore, CSS, test automatici, screen reader e futuri `document.getElementById('timeline')`.

**Rimedio consigliato:** mantenere `id="timeline"` sulla sezione di destinazione del menu e rinominare il contenitore interno, per esempio `id="timeline-list"` o rimuoverne l'id se non serve.

### 4. Accessibilita della chat e dei controlli incompleta

**Severita:** media  
**Righe:** `1178`, `1188-1196`, `765-780`, `795-825`

Problemi principali:

- L'input testuale ha solo placeholder, ma non una label esplicita (`1195`).
- Il campo input rimuove `outline` (`803`) e non esiste uno stile `:focus-visible` equivalente.
- I bottoni hanno stile `:hover`, ma non un chiaro stato focus.
- La finestra chat non ha `role="log"` o `aria-live`, quindi i nuovi messaggi potrebbero non essere annunciati dagli screen reader.

**Rimedio consigliato:** aggiungere label o `aria-label`, ripristinare focus visibile, usare `role="log"` e `aria-live="polite"` sulla finestra chat, e definire stati `:focus-visible` per link e bottoni.

### 5. Landmark e struttura semantica migliorabili

**Severita:** medio-bassa  
**Righe:** assenza di `<main>`, headings `1082`, `1120`, `1324-1359`, `1416-1429`

La pagina ha `nav`, `header`, `section` e `footer`, ma manca un landmark `<main>`. Inoltre nella sezione applicazioni si passa da `h2` a `h4`, e nel footer si usano `h5` senza una gerarchia intermedia.

**Rimedio consigliato:** racchiudere il contenuto principale in `<main>` e rendere la gerarchia dei titoli piu' lineare, per esempio usando `h3` per le card applicative e titoli footer coerenti.

### 6. Icone SVG e canvas decorativi non marcati come tali

**Severita:** medio-bassa  
**Righe:** canvas `1079`, SVG `1323`, `1328`, `1333`, `1338`, `1343`, `1348`, `1353`, `1358`

Il canvas hero e le icone SVG sembrano decorativi, ma non sono marcati con `aria-hidden="true"` o testo alternativo. Alcuni screen reader possono esporli come elementi grafici poco utili.

**Rimedio consigliato:** per elementi decorativi usare `aria-hidden="true"` e `focusable="false"` sugli SVG; per il canvas, se decorativo, usare `aria-hidden="true"`, altrimenti fornire fallback testuale.

### 7. Reduced motion incompleto

**Severita:** media  
**Righe:** CSS `1054-1058`, canvas loop `1529-1534`, dot animation `842-850`

La media query `prefers-reduced-motion` riduce durata di animazioni e transizioni, ma non ferma il canvas animato che continua con `requestAnimationFrame()`. Restano inoltre scroll smooth, animazioni continue e aggiornamenti visivi della chat.

**Rimedio consigliato:** se `prefers-reduced-motion: reduce` e' attivo, disattivare o semplificare canvas, scroll smooth e animazioni decorative.

### 8. Possibile costo prestazionale del canvas hero

**Severita:** media  
**Righe:** `1462`, `1512-1517`, `1529-1534`

Il numero di nodi dipende dall'area del canvas:

```js
const target = Math.floor((w * h) / 14000);
```

Le connessioni vengono poi calcolate con doppio ciclo annidato. Su schermi grandi o ad alta risoluzione il numero di confronti cresce quadraticamente. Inoltre il loop resta sempre attivo anche se la pagina e' in background o l'hero non e' visibile.

**Rimedio consigliato:** limitare il numero massimo di nodi, usare una struttura spaziale semplice o ridurre la frequenza di aggiornamento, e sospendere il loop quando l'hero non e' visibile o `document.hidden` e' true.

### 9. Divisione per zero possibile nella repulsione mouse

**Severita:** bassa  
**Righe:** `1494-1499`

Se il puntatore coincide esattamente con un nodo, `dist` puo' essere `0` e le istruzioni `dx / dist` e `dy / dist` producono valori non numerici. E' raro, ma puo' corrompere la posizione di un nodo.

**Rimedio consigliato:** controllare `dist > 0.001` prima della divisione.

### 10. Navigazione mobile nascosta senza alternativa

**Severita:** media  
**Righe:** CSS `112-114`, markup `1067-1074`

Sotto `720px` i link di navigazione vengono nascosti:

```css
nav .nav-links { display: none; }
```

Non c'e' un menu mobile alternativo. Da smartphone resta solo il logo e l'utente perde l'accesso rapido alle sezioni.

**Rimedio consigliato:** introdurre un menu mobile, un pulsante menu accessibile o una navigazione compatta orizzontale scrollabile.

### 11. Contrasto basso in alcune microcopie del terminale

**Severita:** media  
**Righe:** `656-667`, `722-725`, `827-832`

Alcuni testi piccoli usano colori molto attenuati. Verifica rapida:

- `#6b6357` su `#0d0d0a`: contrasto circa `3.29:1`, sotto il requisito WCAG AA `4.5:1` per testo normale.
- `#4a443a` su `#0d0d0a`: contrasto circa `2.02:1`, molto basso per placeholder o microcopy.

**Rimedio consigliato:** aumentare luminosita' dei testi muted nel terminale, soprattutto quando la dimensione e' 10-12px.

### 12. Formulazione AI Act potenzialmente ambigua

**Severita:** media  
**Righe:** `1097`, confronto con `1251` e `1391-1393`

Nel footer hero compare:

```html
<span><strong>2026</strong>AI Act in vigore</span>
```

La formulazione puo' essere fuorviante. L'AI Act e' entrato in vigore il 1 agosto 2024; la piena applicazione generale e' prevista dal 2 agosto 2026, con eccezioni e fasi diverse.

**Rimedio consigliato:** sostituire concettualmente la dicitura con qualcosa come "Piena applicazione AI Act" o "Applicazione generale AI Act", indicando la data precisa `2 agosto 2026`.

Fonti ufficiali consultate:

- Commissione europea: https://commission.europa.eu/news/ai-act-enters-force-2024-08-01_en
- EU AI Act Service Desk, articolo 113: https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-113
- Shaping Europe's Digital Future, timeline applicativa: https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai

### 13. Dipendenza esterna da Google Fonts

**Severita:** bassa  
**Righe:** `9-11`

La pagina e' un singolo file HTML, ma il rendering tipografico dipende da richieste a Google Fonts. In assenza di rete il layout resta leggibile grazie ai fallback, ma puo' cambiare aspetto e misure tipografiche.

**Rimedio consigliato:** se il file deve essere consegnato/offline, valutare font locali o una versione senza dipendenze esterne.

### 14. Manutenibilita: HTML, CSS e JS molto concentrati nello stesso file

**Severita:** bassa  
**Righe:** CSS `13-1060`, JS `1445-1975`

Il file e' autonomo, ma contiene circa 68 KB con CSS e JS inline. Per una consegna didattica va bene; per manutenzione o pubblicazione, debugging e versionamento diventano piu' difficili.

**Rimedio consigliato:** per evoluzioni future separare almeno `style.css` e `script.js`, oppure mantenere il single-file solo come build finale.

## Note positive

- Il file dichiara `lang="it"` e `charset="UTF-8"`.
- I link esterni con `target="_blank"` usano `rel="noopener"`.
- Sono presenti breakpoint responsive principali.
- Le fonti primarie e normative sono indicate nel footer.
- La demo ELIZA e' locale e non invia dati a servizi esterni, coerentemente con la nota in pagina.

## Priorita di intervento suggerita

1. Risolvere l'uso di `innerHTML` con testo utente nella chat.
2. Rendere i contenuti `.reveal` visibili anche senza JavaScript.
3. Eliminare l'id duplicato `timeline`.
4. Sistemare label, focus visibile e annunci della chat.
5. Completare `prefers-reduced-motion` e limitare il canvas.
6. Chiarire la dicitura sull'AI Act nella hero.
