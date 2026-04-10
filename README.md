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
- precompila la checklist con evidenze tecniche automatiche e finding prioritizzati
- genera uno score multi-giurisdizione
- produce un report copiabile per team prodotto/compliance

## Scanner da CLI

Puoi anche lanciare una scansione diretta da terminale:

```bash
npm run scan -- https://example.com
```

## Limiti del MVP

- analizza una pagina alla volta, non un intero crawl del sito
- non sostituisce test assistive tech, journey completi, verifica PDF o consulenza legale
- alcuni controlli restano volutamente `partial` o `untested` perche non sono affidabili in sola automazione

## Possibile step successivo

Estendere il backend con crawl multi-pagina, autenticazione per journey protetti, export PDF e storico scansioni.
