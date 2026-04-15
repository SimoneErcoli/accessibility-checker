# accessibility-checker

Applicazione locale per valutare un sito web rispetto a:

- ADA
- WCAG 2.2
- UK Equality Act 2010
- California Unruh Civil Rights Act
- EN 301 549
- Israeli Standard 5568
- Australian DDA
- Accessible Canada Act

## Avvio

1. Installa le dipendenze:

   ```bash
   npm install
   ```

2. Se Playwright non ha ancora Chromium disponibile:

   ```bash
   npx playwright install chromium
   ```

3. Avvia il server locale:

   ```bash
   npm start
   ```

4. Apri `http://127.0.0.1:3000`.

## Cosa fa

- presenta i framework normativi in modo sintetico
- permette un audit guidato su 14 controlli ad alto impatto
- lancia una scansione automatica con Playwright + axe su un URL reale
- puo eseguire un crawl interno multi-pagina sullo stesso dominio con limite configurabile
- precompila la checklist con evidenze tecniche automatiche e finding prioritizzati
- genera uno score multi-giurisdizione
- produce un report copiabile per team prodotto/compliance

## Scanner da CLI

Puoi anche lanciare una scansione diretta da terminale:

```bash
npm run scan -- https://example.com
```

Per attivare il crawl multi-pagina:

```bash
npm run scan -- https://example.com --crawl --max-pages 5
```

## Limiti del MVP

- il crawl segue solo link interni dello stesso dominio e non gestisce journey autenticati
- non sostituisce test assistive tech, journey completi, verifica PDF o consulenza legale
- alcuni controlli restano volutamente `partial` o `untested` perche non sono affidabili in sola automazione

## Possibile step successivo

Estendere il backend con autenticazione per journey protetti, export PDF, storico scansioni e politiche di crawl piu avanzate.
