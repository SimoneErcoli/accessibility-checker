const standards = [
  {
    id: "ada",
    short: "ADA",
    name: "ADA",
    region: "USA",
    kind: "Legge federale",
    focus: [
      "perceivable",
      "operable",
      "understandable",
      "robust",
      "forms",
      "media",
      "mobile",
      "governance",
      "documents",
    ],
    summary:
      "Legge antidiscriminazione. Per il digitale, la prova tecnica viene spesso costruita con controlli WCAG e journey reali.",
    bullets: [
      "Title II ha una regola specifica per web e mobile delle PA locali e statali.",
      "Per i siti di business aperti al pubblico, la misura tecnica resta spesso probatoria e non codificata nello stesso modo.",
    ],
  },
  {
    id: "wcag",
    short: "WCAG",
    name: "WCAG 2.2",
    region: "Globale",
    kind: "Standard tecnico",
    focus: [
      "perceivable",
      "operable",
      "understandable",
      "robust",
      "forms",
      "media",
      "mobile",
      "documents",
      "motion",
    ],
    summary:
      "Baseline tecnica del dashboard. Le issue vengono aggregate sulle quattro famiglie POUR e sui flussi critici.",
    bullets: [
      "Molte giurisdizioni citano ancora WCAG 2.1 o 2.0, ma 2.2 e la baseline consigliata per progetti nuovi.",
      "Il dashboard usa un linguaggio WCAG-oriented anche quando la norma non richiama WCAG in modo diretto.",
    ],
  },
  {
    id: "uk",
    short: "UK EA",
    name: "UK Equality Act 2010",
    region: "Regno Unito",
    kind: "Legge antidiscriminazione",
    focus: [
      "perceivable",
      "operable",
      "understandable",
      "robust",
      "forms",
      "media",
      "mobile",
      "governance",
      "documents",
    ],
    summary:
      "Inquadra il rischio come accesso non equo al servizio. Questo report usa i gap WCAG come indicatori operativi, non come automatica equivalenza legale.",
    bullets: [
      "Il sito valuta barriere che ostacolano accesso e fruizione del servizio.",
      "Per il pubblico settore UK esistono anche regole dedicate sull'accessibilita digitale.",
    ],
  },
  {
    id: "unruh",
    short: "Unruh",
    name: "California Unruh Civil Rights Act",
    region: "California",
    kind: "Legge statale",
    focus: [
      "perceivable",
      "operable",
      "understandable",
      "robust",
      "forms",
      "media",
      "mobile",
      "governance",
      "documents",
    ],
    summary:
      "Legge sui diritti civili usata spesso insieme ad ADA e prove WCAG nei contenziosi sul digitale.",
    bullets: [
      "Non definisce uno standard tecnico web proprio.",
      "Un sito con barriere nei servizi chiave espone rischio anche a livello statale.",
    ],
  },
  {
    id: "en301549",
    short: "EN 301 549",
    name: "EN 301 549",
    region: "Europa",
    kind: "Standard ICT",
    focus: [
      "perceivable",
      "operable",
      "understandable",
      "robust",
      "forms",
      "media",
      "mobile",
      "documents",
      "governance",
    ],
    summary:
      "Standard europeo per prodotti e servizi ICT. Per il web eredita una larga parte del nucleo WCAG e alza il peso di documenti, procurement e supporto.",
    bullets: [
      "Molto rilevante per public procurement e scenari europei regolati.",
      "Documenti scaricabili e flussi mobile hanno un impatto maggiore nel punteggio.",
    ],
  },
  {
    id: "israel",
    short: "SI 5568",
    name: "Israeli Standard 5568",
    region: "Israele",
    kind: "Standard nazionale",
    focus: [
      "perceivable",
      "operable",
      "understandable",
      "robust",
      "forms",
      "media",
      "documents",
      "governance",
    ],
    summary:
      "Standard nazionale per l'accessibilita dei contenuti web, storicamente basato su WCAG con adattamenti locali e legami alle regole di accessibilita del servizio.",
    bullets: [
      "Il mapping qui enfatizza AA, documenti digitali e dichiarazioni/accessibility statement.",
      "Serve sempre un controllo locale sul perimetro normativo applicabile al servizio.",
    ],
  },
  {
    id: "australia",
    short: "DDA",
    name: "Australian DDA",
    region: "Australia",
    kind: "Legge federale",
    focus: [
      "perceivable",
      "operable",
      "understandable",
      "robust",
      "forms",
      "media",
      "mobile",
      "governance",
      "documents",
    ],
    summary:
      "Legge antidiscriminazione. Le linee guida australiane trattano WCAG come standard di fatto per il digitale e spingono almeno verso AA.",
    bullets: [
      "Il rischio aumenta quando i servizi online sostituiscono canali fisici o telefonici.",
      "Sono rilevanti anche plain language e journey completi, non solo singoli template.",
    ],
  },
  {
    id: "canada",
    short: "ACA",
    name: "Accessible Canada Act",
    region: "Canada",
    kind: "Framework federale",
    focus: [
      "perceivable",
      "operable",
      "understandable",
      "robust",
      "forms",
      "media",
      "mobile",
      "governance",
      "documents",
    ],
    summary:
      "Framework federale che pesa non solo l'accessibilita tecnica, ma anche piano, feedback process e reporting dei soggetti regolati.",
    bullets: [
      "Nel report il framework ACA da peso extra agli elementi di governance.",
      "Il punteggio migliora se il sito ha feedback process e una traccia di piano/accessibility statement.",
    ],
  },
];

const checklist = [
  {
    id: "altText",
    title: "Alternative testuali",
    description:
      "Immagini informative, icone cliccabili e controlli personalizzati hanno nomi leggibili dalle tecnologie assistive.",
    weight: 8,
    tags: ["perceivable", "robust"],
    checks: [
      "Logo, CTA, icone e grafici non restano muti a screen reader.",
      "Le immagini decorative non vengono annunciate inutilmente.",
    ],
  },
  {
    id: "structure",
    title: "Struttura semantica e landmark",
    description:
      "Heading, regioni pagina, tabelle e sequenza logica rendono il contenuto orientabile e comprensibile.",
    weight: 7,
    tags: ["understandable", "robust"],
    checks: [
      "Le pagine hanno un H1 utile e una gerarchia coerente.",
      "Menu, main, footer e modali sono identificabili da tastiera e screen reader.",
    ],
  },
  {
    id: "contrast",
    title: "Contrasto e leggibilita",
    description:
      "Testo, focus ring, placeholder e stati UI restano percepibili anche in condizioni visive critiche.",
    weight: 9,
    tags: ["perceivable"],
    checks: [
      "Testo e sfondi superano i contrasti minimi.",
      "Non esistono stati comunicati soltanto dal colore.",
    ],
  },
  {
    id: "keyboard",
    title: "Navigazione da tastiera",
    description:
      "Tutti i flussi chiave possono essere completati senza mouse e senza trap di focus.",
    weight: 10,
    tags: ["operable", "forms", "mobile"],
    checks: [
      "Menu, search, datepicker, checkout e modali sono percorribili da tastiera.",
      "Non esistono scorciatoie che bloccano o confondono l'utente.",
    ],
  },
  {
    id: "focus",
    title: "Focus visibile e non nascosto",
    description:
      "L'utente sa sempre dove si trova e il focus non viene coperto da sticky bar, drawer o overlay.",
    weight: 8,
    tags: ["operable"],
    checks: [
      "Il focus indicator e chiaramente visibile.",
      "Cookie banner, popup o header sticky non nascondono il target attivo.",
    ],
  },
  {
    id: "forms",
    title: "Moduli, errori e assistenza",
    description:
      "Campi, label, hint, validazione ed error recovery supportano la compilazione senza ambiguita.",
    weight: 10,
    tags: ["forms", "understandable", "operable"],
    checks: [
      "Ogni campo ha etichetta, istruzioni e messaggi di errore collegati.",
      "L'utente puo correggere senza perdere dati o contesto.",
    ],
  },
  {
    id: "media",
    title: "Video, audio e media sincronizzati",
    description:
      "Media essenziali hanno caption, transcript o alternative equivalenti per i contenuti informativi.",
    weight: 7,
    tags: ["media", "perceivable"],
    checks: [
      "Video con parlato includono sottotitoli accurati.",
      "Audio o webinar hanno transcript o summary equivalente.",
    ],
  },
  {
    id: "reflow",
    title: "Zoom, reflow e mobile usability",
    description:
      "Il layout resta usabile a zoom elevato, in portrait e su viewport piccoli senza perdita di funzione.",
    weight: 7,
    tags: ["mobile", "perceivable", "operable"],
    checks: [
      "Contenuti e controlli non richiedono scroll in due direzioni.",
      "Menu e card non collassano in stati inutilizzabili su mobile.",
    ],
  },
  {
    id: "dynamic",
    title: "Componenti dinamici e ARIA",
    description:
      "Accordions, toast, dialog, tabs e menu custom espongono stato, ruolo e aggiornamenti ai lettori di schermo.",
    weight: 8,
    tags: ["robust", "operable"],
    checks: [
      "I componenti custom annunciano stato aperto/chiuso e selected.",
      "Gli aggiornamenti live non interrompono o disorientano.",
    ],
  },
  {
    id: "timing",
    title: "Timeout, movimento e contenuti che cambiano",
    description:
      "Auto-advance, carrelli, sessioni e animazioni non creano perdita di controllo o nausea.",
    weight: 6,
    tags: ["motion", "operable", "understandable"],
    checks: [
      "Esiste un modo per estendere sessioni o capire il timeout.",
      "Animazioni e caroselli possono essere fermati o ridotti.",
    ],
  },
  {
    id: "documents",
    title: "Documenti digitali e allegati",
    description:
      "PDF, moduli scaricabili e documenti office usati nel servizio sono accessibili o sostituiti da versioni equivalenti.",
    weight: 9,
    tags: ["documents", "perceivable", "robust"],
    checks: [
      "I PDF operativi non sono immagini mute o scansioni non taggate.",
      "Documenti necessari al servizio sono navigabili e leggibili da AT.",
    ],
  },
  {
    id: "governance",
    title: "Feedback, statement e ownership",
    description:
      "Esistono accessibility statement, contatto chiaro, processo di feedback e ownership interna dei fix.",
    weight: 8,
    tags: ["governance"],
    checks: [
      "Il sito espone un canale per segnalare barriere.",
      "La responsabilita interna e visibile o comunque definita.",
    ],
  },
  {
    id: "criticalFlows",
    title: "Autenticazione e flussi critici",
    description:
      "Login, pagamento, prenotazione, ricerca e step sensibili sono accessibili end-to-end, non solo in homepage.",
    weight: 10,
    tags: ["forms", "operable", "understandable"],
    checks: [
      "Captcha, OTP, password rules e step di conferma non bloccano utenti con disabilita.",
      "I task business-critical si completano senza workaround.",
    ],
  },
  {
    id: "language",
    title: "Lingua, plain language e istruzioni",
    description:
      "La pagina dichiara correttamente lingua e cambi lingua; i contenuti operativi evitano complessita inutile.",
    weight: 6,
    tags: ["understandable", "perceivable"],
    checks: [
      "La lingua della pagina e delle sezioni e impostata correttamente.",
      "Errori, help text e microcopy non usano formulazioni oscure o solo legali.",
    ],
  },
];

const references = [
  {
    title: "ADA web guidance",
    label: "ada.gov",
    href: "https://www.ada.gov/resources/web-guidance/",
    note:
      "Guida DOJ sui siti accessibili sotto ADA per enti pubblici e business aperti al pubblico.",
  },
  {
    title: "ADA Title II web rule",
    label: "ada.gov",
    href: "https://www.ada.gov/resources/2024-03-08-web-rule/",
    note:
      "Rulemaking 2024 per siti e app di state/local governments, con riferimento a WCAG 2.1 AA.",
  },
  {
    title: "WCAG 2.2",
    label: "w3.org",
    href: "https://www.w3.org/TR/WCAG22/",
    note: "Specifica W3C ufficiale usata come baseline tecnica del dashboard.",
  },
  {
    title: "Equality Act 2010",
    label: "legislation.gov.uk",
    href: "https://www.legislation.gov.uk/ukpga/2010/15/contents",
    note: "Testo ufficiale della legge UK di riferimento.",
  },
  {
    title: "California Unruh Civil Rights Act",
    label: "leginfo.legislature.ca.gov",
    href: "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=CIV&sectionNum=51",
    note: "Sezione 51 del Civil Code californiano.",
  },
  {
    title: "EN 301 549",
    label: "etsi.org",
    href: "https://www.etsi.org/human-factors-accessibility/en-301-549-v3-the-harmonized-european-standard-for-ict-accessibility",
    note: "Pagina ETSI sullo standard europeo per l'accessibilita ICT.",
  },
  {
    title: "Israeli Standard 5568",
    label: "gov.il",
    href: "https://www.gov.il/BlobFolder/legalinfo/israeli_accessibility_standards_pdf/he/sitedocs_si-5568-1-september-2023.pdf",
    note: "Documento ufficiale del part 1 pubblicato su gov.il.",
  },
  {
    title: "Australian DDA",
    label: "legislation.gov.au",
    href: "https://www.legislation.gov.au/C2004A04426/latest/text",
    note: "Testo consolidato della Disability Discrimination Act 1992.",
  },
  {
    title: "AHRC digital accessibility guidance",
    label: "humanrights.gov.au",
    href: "https://www.humanrights.gov.au/our-work/legal/web-accessibility-and-government-20-2009",
    note: "Guida australiana aggiornata su equal access ai servizi digitali.",
  },
  {
    title: "Accessible Canada Act",
    label: "laws-lois.justice.gc.ca",
    href: "https://laws-lois.justice.gc.ca/eng/acts/a-0.6/",
    note: "Testo ufficiale del framework federale canadese.",
  },
];

const sectorNotes = {
  ecommerce:
    "Per e-commerce il report pesa molto checkout, login, ricerca, varianti prodotto e customer care.",
  public:
    "Per il settore pubblico, documenti, moduli e accesso ai servizi prioritari vanno verificati in profondita.",
  saas:
    "Per SaaS e piattaforme il focus va su componenti dinamici, dashboard, tabelle e autenticazione.",
  education:
    "Per education sono spesso critici documenti, video didattici, registrazione e calendari.",
  healthcare:
    "Per healthcare il rischio cresce su referti, prenotazioni, form clinici e comunicazioni urgenti.",
  travel:
    "Per travel/booking servono test end-to-end su ricerca, datepicker, mappe, checkout e assistenza.",
};

const statusConfig = {
  pass: { label: "Conforme", value: 1 },
  partial: { label: "Parziale", value: 0.55 },
  fail: { label: "Critico", value: 0 },
  untested: { label: "Non testato", value: null },
};

const demoProfiles = {
  ecommerce: {
    url: "https://shop-demo.example",
    sector: "ecommerce",
    audit: {
      altText: "partial",
      structure: "pass",
      contrast: "fail",
      keyboard: "partial",
      focus: "fail",
      forms: "fail",
      media: "partial",
      reflow: "partial",
      dynamic: "partial",
      timing: "fail",
      documents: "fail",
      governance: "partial",
      criticalFlows: "fail",
      language: "partial",
    },
  },
  public: {
    url: "https://municipio-demo.gov",
    sector: "public",
    audit: {
      altText: "pass",
      structure: "partial",
      contrast: "partial",
      keyboard: "partial",
      focus: "partial",
      forms: "fail",
      media: "fail",
      reflow: "partial",
      dynamic: "partial",
      timing: "partial",
      documents: "fail",
      governance: "partial",
      criticalFlows: "partial",
      language: "pass",
    },
  },
};

const checklistById = Object.fromEntries(checklist.map((item) => [item.id, item]));
const scanStatusWeight = {
  fail: 3,
  partial: 2,
  pass: 1,
  untested: 0,
};

const state = {
  audit: Object.fromEntries(checklist.map((item) => [item.id, "untested"])),
  scan: {
    phase: "idle",
    result: null,
    error: "",
    options: {
      enabled: false,
      maxPages: 1,
    },
  },
};

const frameworkGrid = document.getElementById("frameworkGrid");
const marketOptions = document.getElementById("marketOptions");
const checklistGrid = document.getElementById("checklistGrid");
const frameworkScoreGrid = document.getElementById("frameworkScoreGrid");
const referenceGrid = document.getElementById("referenceGrid");
const overallScore = document.getElementById("overallScore");
const scoreRing = document.getElementById("scoreRing");
const riskBadge = document.getElementById("riskBadge");
const summaryLead = document.getElementById("summaryLead");
const summaryDetail = document.getElementById("summaryDetail");
const coverageChip = document.getElementById("coverageChip");
const priorityList = document.getElementById("priorityList");
const reportOutput = document.getElementById("reportOutput");
const copyFeedback = document.getElementById("copyFeedback");
const urlInput = document.getElementById("urlInput");
const sectorSelect = document.getElementById("sectorSelect");
const copyReportButton = document.getElementById("copyReportButton");
const commerceDemoButton = document.getElementById("commerceDemoButton");
const publicDemoButton = document.getElementById("publicDemoButton");
const resetButton = document.getElementById("resetButton");
const auditForm = document.getElementById("auditForm");
const scanButton = document.getElementById("scanButton");
const scanHint = document.getElementById("scanHint");
const crawlEnabledInput = document.getElementById("crawlEnabledInput");
const crawlMaxPagesInput = document.getElementById("crawlMaxPagesInput");
const scanHeading = document.getElementById("scanHeading");
const scanStatusBadge = document.getElementById("scanStatusBadge");
const scanMeta = document.getElementById("scanMeta");
const scanSummaryList = document.getElementById("scanSummaryList");
const findingList = document.getElementById("findingList");

function safeUrlLabel(value) {
  if (!String(value || "").trim()) {
    return "sito non indicato";
  }

  try {
    return new URL(value).href;
  } catch {
    return String(value).trim();
  }
}

function normalizeScanUrl(value) {
  const raw = String(value || "").trim();
  if (!raw) {
    throw new Error("Inserisci un URL da analizzare.");
  }

  const candidate = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  let url;

  try {
    url = new URL(candidate);
  } catch {
    throw new Error("Inserisci un URL http o https valido.");
  }

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("Sono supportati solo URL http e https.");
  }
  return url.toString();
}

function safeCompactUrl(value) {
  if (!String(value || "").trim()) {
    return "";
  }

  try {
    const url = new URL(value);
    return `${url.pathname || "/"}${url.search || ""}`;
  } catch {
    return String(value).trim();
  }
}

function parseCrawlMaxPages(value) {
  const parsed = Number.parseInt(String(value || "").trim(), 10);
  if (!Number.isFinite(parsed)) {
    return 5;
  }

  return Math.min(20, Math.max(2, parsed));
}

function currentCrawlOptions() {
  if (!crawlEnabledInput.checked) {
    return {
      enabled: false,
      maxPages: 1,
    };
  }

  return {
    enabled: true,
    maxPages: parseCrawlMaxPages(crawlMaxPagesInput.value),
  };
}

function syncCrawlControls(normalizeValue = false) {
  if (normalizeValue || !String(crawlMaxPagesInput.value || "").trim()) {
    crawlMaxPagesInput.value = String(parseCrawlMaxPages(crawlMaxPagesInput.value));
  }
  crawlMaxPagesInput.disabled = !crawlEnabledInput.checked;
}

function selectedStandards() {
  const checked = [...document.querySelectorAll('input[name="markets"]:checked')].map(
    (input) => input.value
  );

  return standards.filter((standard) =>
    (checked.length ? checked : standards.map((item) => item.id)).includes(standard.id)
  );
}

function testedItemsCount() {
  return Object.values(state.audit).filter((value) => value !== "untested").length;
}

function scoreStandard(standard) {
  const relevant = checklist.filter((item) =>
    item.tags.some((tag) => standard.focus.includes(tag))
  );
  const tested = relevant.filter((item) => state.audit[item.id] !== "untested");

  if (!tested.length) {
    return { score: null, coverage: 0 };
  }

  const totalWeight = tested.reduce((sum, item) => sum + item.weight, 0);
  const weightedValue = tested.reduce(
    (sum, item) => sum + item.weight * statusConfig[state.audit[item.id]].value,
    0
  );

  return {
    score: Math.round((weightedValue / totalWeight) * 100),
    coverage: Math.round((tested.length / relevant.length) * 100),
  };
}

function scoreOverall(scoredStandards) {
  const values = scoredStandards.map((entry) => entry.score).filter((score) => score !== null);
  if (!values.length) {
    return 0;
  }

  return Math.round(values.reduce((sum, score) => sum + score, 0) / values.length);
}

function scoreTone(score) {
  if (score >= 82) {
    return {
      className: "risk-low",
      label: "Base solida",
      detail: "Il sito mostra una maturita buona, ma richiede comunque validazione manuale.",
    };
  }

  if (score >= 60) {
    return {
      className: "risk-mid",
      label: "Rischio controllabile",
      detail: "Esiste una base utile, ma i gap attuali possono impattare servizi chiave o procurement.",
    };
  }

  return {
    className: "risk-high",
    label: "Rischio elevato",
    detail: "Le barriere attuali sono troppo esposte per un'affermazione forte di readiness normativa.",
  };
}

function frameworkRiskLabel(score) {
  if (score === null) {
    return { className: "", text: "n/d" };
  }
  if (score >= 82) {
    return { className: "pass", text: "buona tenuta" };
  }
  if (score >= 60) {
    return { className: "partial", text: "gap da chiudere" };
  }
  return { className: "fail", text: "esposizione alta" };
}

function coverageTone(tested) {
  if (tested >= 11) {
    return "Copertura buona";
  }
  if (tested >= 6) {
    return "Copertura media";
  }
  return "Copertura bassa";
}

function priorityItems(activeStandards) {
  return checklist
    .map((item) => {
      const status = state.audit[item.id];
      const impacted = activeStandards.filter((standard) =>
        item.tags.some((tag) => standard.focus.includes(tag))
      );
      const severity = status === "fail" ? 2 : status === "partial" ? 1 : 0;
      return {
        ...item,
        status,
        impacted,
        score: severity * item.weight * Math.max(impacted.length, 1),
      };
    })
    .filter((item) => item.status === "fail" || item.status === "partial")
    .sort((left, right) => right.score - left.score)
    .slice(0, 5);
}

function currentScanAutomation() {
  return state.scan.result ? state.scan.result.checklist : {};
}

function renderFrameworkCards() {
  frameworkGrid.innerHTML = standards
    .map(
      (standard, index) => `
        <article class="framework-card" style="animation-delay: ${index * 60}ms">
          <header>
            <div>
              <p class="eyebrow">${standard.short}</p>
              <h3>${standard.name}</h3>
            </div>
            <span class="type-pill">${standard.kind}</span>
          </header>
          <p>${standard.summary}</p>
          <span class="region-pill">${standard.region}</span>
          <ul>
            ${standard.bullets.map((item) => `<li>${item}</li>`).join("")}
          </ul>
        </article>
      `
    )
    .join("");
}

function renderMarketOptions() {
  marketOptions.innerHTML = standards
    .map(
      (standard) => `
        <div class="market-option">
          <input
            checked
            type="checkbox"
            id="market-${standard.id}"
            value="${standard.id}"
            name="markets"
          />
          <label for="market-${standard.id}">
            <span class="market-code">${standard.short}</span>
            <span class="market-meta">
              <strong>${standard.name}</strong>
              <span>${standard.region} · ${standard.kind}</span>
            </span>
          </label>
        </div>
      `
    )
    .join("");
}

function renderChecklist() {
  const automation = currentScanAutomation();

  checklistGrid.innerHTML = checklist
    .map((item, index) => {
      const current = state.audit[item.id];
      const autoSignal = automation[item.id];
      const automationMarkup = autoSignal
        ? `
            <p class="automation-note ${autoSignal.status}">
              <span class="type-pill">Auto</span>
              ${autoSignal.reason}
            </p>
          `
        : "";

      return `
        <article class="check-card" style="animation-delay: ${index * 45}ms">
          <header>
            <div>
              <p class="eyebrow">Control ${String(index + 1).padStart(2, "0")}</p>
              <h3>${item.title}</h3>
            </div>
            <span class="weight-pill">Peso ${item.weight}</span>
          </header>
          <p>${item.description}</p>
          ${automationMarkup}
          <ul>
            ${item.checks.map((check) => `<li>${check}</li>`).join("")}
          </ul>
          <div class="status-group" role="group" aria-label="Stato controllo ${item.title}">
            ${Object.entries(statusConfig)
              .map(
                ([status, config]) => `
                  <button
                    class="status-button ${current === status ? "is-active" : ""}"
                    type="button"
                    data-item="${item.id}"
                    data-status="${status}"
                    aria-pressed="${current === status ? "true" : "false"}"
                  >
                    ${config.label}
                  </button>
                `
              )
              .join("")}
          </div>
        </article>
      `;
    })
    .join("");

  checklistGrid.querySelectorAll(".status-button").forEach((button) => {
    button.addEventListener("click", () => {
      state.audit[button.dataset.item] = button.dataset.status;
      renderChecklist();
      updateReport();
    });
  });
}

function renderReferences() {
  referenceGrid.innerHTML = references
    .map(
      (source) => `
        <article class="reference-card">
          <header>
            <div>
              <p class="eyebrow">${source.label}</p>
              <h3>${source.title}</h3>
            </div>
          </header>
          <p>${source.note}</p>
          <footer>
            <a href="${source.href}" target="_blank" rel="noreferrer">Apri fonte esterna</a>
            <small>${source.label}</small>
          </footer>
        </article>
      `
    )
    .join("");
}

function renderScanPanel() {
  syncCrawlControls();
  const selectedCrawl = currentCrawlOptions();

  if (window.location.protocol === "file:") {
    scanButton.disabled = true;
    scanHint.textContent =
      "Per usare lo scanner automatico e il crawl avvia il progetto con `npm start` e apri il sito via http://localhost.";
  } else {
    scanButton.disabled = state.scan.phase === "running";
    scanHint.textContent =
      selectedCrawl.enabled
        ? `Analizza la pagina iniziale e segue fino a ${selectedCrawl.maxPages} pagine interne dello stesso dominio.`
        : "Analizza la pagina live e precompila la checklist con evidenze automatiche. Le correzioni manuali restano possibili.";
  }

  if (state.scan.phase === "running") {
    const runningOptions = state.scan.options || { enabled: false, maxPages: 1 };
    scanHeading.textContent = "Scansione in corso";
    scanStatusBadge.className = "scan-badge scan-running";
    scanStatusBadge.textContent = "Running";
    scanMeta.textContent =
      runningOptions.enabled
        ? `Playwright sta seguendo i link interni e aggregando i controlli automatici axe fino a ${runningOptions.maxPages} pagine.`
        : "Playwright sta caricando la pagina e avviando i controlli automatici axe.";
    scanSummaryList.innerHTML =
      "<li>Attendi il completamento della scansione. I controlli manuali resteranno modificabili.</li>";
    findingList.innerHTML = "";
    return;
  }

  if (state.scan.phase === "error") {
    scanHeading.textContent = "Scanner non riuscito";
    scanStatusBadge.className = "scan-badge scan-error";
    scanStatusBadge.textContent = "Errore";
    scanMeta.textContent = state.scan.error || "Errore sconosciuto durante la scansione.";
    scanSummaryList.innerHTML =
      "<li>Controlla che il server Node sia avviato, che l'URL sia raggiungibile e che Playwright abbia Chromium disponibile.</li>";
    findingList.innerHTML = "";
    return;
  }

  if (state.scan.phase === "ready" && state.scan.result) {
    const { result } = state.scan;
    const isCrawl = result.mode === "crawl";
    const highlights = Object.entries(result.checklist)
      .map(([id, entry]) => ({
        id,
        title: checklistById[id].title,
        ...entry,
      }))
      .filter((entry) => entry.status !== "untested")
      .sort((left, right) => {
        return scanStatusWeight[right.status] - scanStatusWeight[left.status];
      })
      .slice(0, 6);

    scanHeading.textContent = isCrawl
      ? `${result.stats.violations} violazioni, ${result.stats.incomplete} review item, ${result.stats.pagesScanned} pagine`
      : `${result.stats.violations} violazioni, ${result.stats.incomplete} review item`;
    scanStatusBadge.className = "scan-badge scan-ready";
    scanStatusBadge.textContent = "Ready";
    scanMeta.textContent = isCrawl
      ? `Crawl interno su ${result.stats.pagesScanned}/${result.crawl.maxPages} pagine · root ${result.finalUrl} · scansionato il ${new Date(
          result.scannedAt
        ).toLocaleString("it-IT")}`
      : `${result.title} · ${result.finalUrl} · scansionato il ${new Date(
          result.scannedAt
        ).toLocaleString("it-IT")}`;

    const summaryItems = [];

    if (isCrawl) {
      const pagesPreview = result.crawl.pages
        .slice(0, 4)
        .map((page) => {
          const label = statusConfig[page.worstStatus]
            ? statusConfig[page.worstStatus].label.toLowerCase()
            : "non classificato";
          return `${safeCompactUrl(page.finalUrl)} (${label})`;
        })
        .join(", ");
      const extraPages =
        result.crawl.pages.length > 4 ? `, +${result.crawl.pages.length - 4} altre` : "";

      summaryItems.push(`
        <li>
          <strong>Perimetro</strong>: visitate ${result.stats.pagesScanned}/${result.crawl.maxPages} pagine interne.
          ${pagesPreview}${extraPages}.
        </li>
      `);
    }

    if (result.crawl.pageErrors.length) {
      summaryItems.push(`
        <li>
          <strong>Pagine non lette</strong>: ${result.crawl.pageErrors.length} URL hanno restituito errore o timeout durante il crawl.
        </li>
      `);
    }

    if (highlights.length) {
      summaryItems.push(
        ...highlights.map(
          (entry) => `
            <li>
              <strong>${entry.title}</strong>: ${statusConfig[entry.status].label}.
              ${entry.reason}
            </li>
          `
        )
      );
    } else {
      summaryItems.push(
        `<li>${
          isCrawl
            ? "Nessun highlight automatico rilevante nel set di pagine analizzato."
            : "Nessun highlight automatico rilevante. La pagina appare stabile sul perimetro scansionato."
        }</li>`
      );
    }

    scanSummaryList.innerHTML = summaryItems.join("");

    findingList.innerHTML = result.findings.length
      ? result.findings.slice(0, 6).map(renderFindingCard).join("")
      : `<div class="finding-card"><p>${
          isCrawl
            ? "Nessuna violazione automatica esposta dal motore axe nel crawl analizzato."
            : "Nessuna violazione automatica esposta dal motore axe nella pagina analizzata."
        }</p></div>`;
    return;
  }

  scanHeading.textContent = "Nessuna scansione eseguita";
  scanStatusBadge.className = "scan-badge scan-idle";
  scanStatusBadge.textContent = "Idle";
  scanMeta.textContent =
    "Avvia il server locale e lancia una scansione o un crawl per importare evidenze tecniche automatiche.";
  scanSummaryList.innerHTML =
    "<li>Lo scanner usa Playwright + axe e puo seguire link interni dello stesso dominio per aggregare i controlli automatici.</li>";
  findingList.innerHTML =
    '<div class="finding-card"><p>I finding automatici compariranno qui dopo la prima scansione.</p></div>';
}

function renderFindingCard(finding) {
  const scopePill =
    finding.pageCount > 1
      ? `<span class="finding-pill">${finding.pageCount} pagine</span>`
      : "";
  const pagesMarkup =
    finding.pages && finding.pages.length
      ? `<p class="finding-pages">Pagine: ${finding.pages
          .map((pageUrl) => safeCompactUrl(pageUrl))
          .join(", ")}</p>`
      : finding.pageUrl
        ? `<p class="finding-pages">Pagina: ${safeCompactUrl(finding.pageUrl)}</p>`
        : "";

  return `
    <article class="finding-card">
      <div class="finding-card-header">
        <div>
          <p class="eyebrow">${finding.id}</p>
          <h5>${finding.help}</h5>
        </div>
        <div class="finding-meta">
          <span class="finding-pill ${finding.impact}">${finding.impact}</span>
          <span class="finding-pill ${finding.source}">${finding.source}</span>
          ${scopePill}
        </div>
      </div>
      <p>${finding.description}</p>
      ${pagesMarkup}
      ${
        finding.nodes.length
          ? `
            <ul class="finding-node-list">
              ${finding.nodes
                .map(
                  (node) => `
                    <li>
                      <strong>${node.target || "target non disponibile"}</strong>
                      ${node.summary ? ` · ${node.summary}` : ""}
                    </li>
                  `
                )
                .join("")}
            </ul>
          `
          : ""
      }
    </article>
  `;
}

function applyAutomatedChecklist(scanResult) {
  const nextAudit = { ...state.audit };

  for (const [itemId, autoSignal] of Object.entries(scanResult.checklist || {})) {
    if (autoSignal.status !== "untested") {
      nextAudit[itemId] = autoSignal.status;
    }
  }

  state.audit = nextAudit;
}

function reportText({ overall, activeStandards, scored, priorities, tested }) {
  const sector = sectorSelect.options[sectorSelect.selectedIndex].text;
  const site = safeUrlLabel(urlInput.value);
  const standardsLine = activeStandards.map((standard) => standard.short).join(", ");

  if (!tested) {
    return [
      "A11y Atlas - Report sintetico",
      `Sito target: ${site}`,
      `Settore: ${sector}`,
      `Framework inclusi: ${standardsLine}`,
      "",
      "Checklist non ancora compilata.",
      "Marca almeno un controllo o lancia una scansione automatica per generare uno screening operativo.",
      "",
      "Avvertenza: questo tool non sostituisce audit manuale o consulenza legale.",
    ].join("\n");
  }

  const breakdown = scored
    .map((entry) => {
      if (entry.score === null) {
        return `- ${entry.short}: n/d (copertura ${entry.coverage}%)`;
      }
      return `- ${entry.short}: ${entry.score}/100 (copertura ${entry.coverage}%)`;
    })
    .join("\n");

  const priorityLines = priorities.length
    ? priorities
        .map(
          (item) =>
            `- ${item.title}: ${statusConfig[item.status].label} | impatta ${item.impacted
              .map((standard) => standard.short)
              .join(", ")}`
        )
        .join("\n")
    : "- Nessuna priorita rilevata: servono piu test o il set attuale risulta stabile.";

  const automatedLines =
    state.scan.phase === "ready" && state.scan.result
      ? [
          "",
          "Scanner automatico:",
          `- Modalita: ${
            state.scan.result.mode === "crawl"
              ? `crawl interno (${state.scan.result.stats.pagesScanned}/${state.scan.result.crawl.maxPages} pagine)`
              : "pagina singola"
          }`,
          `- Root analizzata: ${state.scan.result.finalUrl}`,
          `- Axe violations: ${state.scan.result.stats.violations}`,
          `- Axe review items: ${state.scan.result.stats.incomplete}`,
          `- Mobile overflow ratio massimo: ${state.scan.result.signals.mobileOverflowRatio}`,
          ...(state.scan.result.mode === "crawl"
            ? [
                `- Pagine visitate: ${state.scan.result.crawl.pages
                  .slice(0, 5)
                  .map((page) => safeCompactUrl(page.finalUrl))
                  .join(", ")}`,
              ]
            : []),
        ]
      : [];

  return [
    "A11y Atlas - Report sintetico",
    `Sito target: ${site}`,
    `Settore: ${sector}`,
    `Framework inclusi: ${standardsLine}`,
    "",
    `Score complessivo: ${overall}/100`,
    `Copertura checklist: ${tested}/${checklist.length}`,
    "",
    "Breakdown per framework:",
    breakdown,
    "",
    "Priorita immediate:",
    priorityLines,
    ...automatedLines,
    "",
    `Nota settore: ${sectorNotes[sectorSelect.value]}`,
    "Avvertenza: questo report e uno screening operativo e non sostituisce audit manuale, test con tecnologie assistive o consulenza legale.",
  ].join("\n");
}

function updateReport() {
  syncCrawlControls();
  const activeStandards = selectedStandards();
  const scored = activeStandards.map((standard) => ({
    ...standard,
    ...scoreStandard(standard),
  }));
  const overall = scoreOverall(scored);
  const tested = testedItemsCount();
  const priorities = priorityItems(activeStandards);
  const siteLabel = safeUrlLabel(urlInput.value);

  coverageChip.textContent = `${coverageTone(tested)} ${tested}/${checklist.length}`;

  if (!tested) {
    overallScore.textContent = "--";
    scoreRing.style.setProperty("--score", "0");
    riskBadge.className = "risk-badge";
    riskBadge.textContent = "Screening iniziale";
    summaryLead.textContent =
      "Compila la checklist o usa lo scanner automatico per generare una lettura operativa del rischio.";
    summaryDetail.textContent = `${sectorNotes[sectorSelect.value]} Mercati inclusi: ${activeStandards
      .map((standard) => standard.short)
      .join(", ")}.`;
    priorityList.innerHTML =
      "<li>Nessuna priorita calcolata: servono dati di audit per classificare il rischio.</li>";
  } else {
    const tone = scoreTone(overall);
    overallScore.textContent = String(overall);
    scoreRing.style.setProperty("--score", String(overall));
    riskBadge.className = `risk-badge ${tone.className}`;
    riskBadge.textContent = tone.label;

    const scanPrefix =
      state.scan.phase === "ready" && state.scan.result
        ? state.scan.result.mode === "crawl"
          ? `Lo score include una precompilazione automatica Playwright + axe su ${state.scan.result.stats.pagesScanned} pagine.`
          : "Lo score include una precompilazione automatica Playwright + axe."
        : "Lo score deriva dalla checklist corrente.";

    summaryLead.textContent = `${siteLabel} mostra uno score di ${overall}/100 sui framework selezionati.`;
    summaryDetail.textContent = `${scanPrefix} ${tone.detail} ${sectorNotes[sectorSelect.value]} Mercati inclusi: ${activeStandards
      .map((standard) => standard.short)
      .join(", ")}.`;
    priorityList.innerHTML = priorities.length
      ? priorities
          .map(
            (item) => `
              <li>
                <strong>${item.title}</strong> in stato ${statusConfig[item.status].label.toLowerCase()}.
                Mercati impattati: ${item.impacted.map((standard) => standard.short).join(", ")}.
              </li>
            `
          )
          .join("")
      : "<li>Nessuna priorita visibile. Compila altri controlli per aumentare copertura e affidabilita.</li>";
  }

  frameworkScoreGrid.innerHTML = scored
    .map((entry) => {
      const risk = frameworkRiskLabel(entry.score);
      return `
        <article class="framework-score-card">
          <p class="eyebrow">${entry.short}</p>
          <h4>${entry.name}</h4>
          <p>${entry.score === null ? "n/d" : `${entry.score}/100`}</p>
          <p>Copertura ${entry.coverage}% del perimetro valutato</p>
          <span class="status-inline ${risk.className}">${risk.text}</span>
        </article>
      `;
    })
    .join("");

  reportOutput.textContent = reportText({
    overall,
    activeStandards,
    scored,
    priorities,
    tested,
  });

  renderScanPanel();
}

function resetAutomationState() {
  state.scan = {
    phase: "idle",
    result: null,
    error: "",
    options: {
      enabled: false,
      maxPages: 1,
    },
  };
}

function loadDemo(profileName) {
  const profile = demoProfiles[profileName];
  if (!profile) {
    return;
  }

  urlInput.value = profile.url;
  sectorSelect.value = profile.sector;
  crawlEnabledInput.checked = false;
  crawlMaxPagesInput.value = "5";
  state.audit = {
    ...Object.fromEntries(checklist.map((item) => [item.id, "untested"])),
    ...profile.audit,
  };
  resetAutomationState();
  copyFeedback.textContent = "";
  syncCrawlControls(true);
  renderChecklist();
  updateReport();
}

function resetAudit() {
  auditForm.reset();
  document.querySelectorAll('input[name="markets"]').forEach((input) => {
    input.checked = true;
  });
  state.audit = Object.fromEntries(checklist.map((item) => [item.id, "untested"]));
  resetAutomationState();
  copyFeedback.textContent = "";
  syncCrawlControls(true);
  renderChecklist();
  updateReport();
}

async function copyReport() {
  try {
    await navigator.clipboard.writeText(reportOutput.textContent);
    copyFeedback.textContent = "Report copiato negli appunti.";
  } catch {
    copyFeedback.textContent =
      "Clipboard non disponibile in questo contesto. Seleziona il testo del report e copialo manualmente.";
  }
}

async function runScan() {
  try {
    const targetUrl = normalizeScanUrl(urlInput.value);
    const crawl = currentCrawlOptions();
    state.scan = {
      phase: "running",
      result: null,
      error: "",
      options: crawl,
    };
    copyFeedback.textContent = "";
    updateReport();

    const response = await fetch("/api/scan", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ url: targetUrl, crawl }),
    });

    const payload = await response.json().catch(() => ({}));

    if (!response.ok || !payload.ok) {
      throw new Error(payload.error || "La scansione automatica non e riuscita.");
    }

    state.scan = {
      phase: "ready",
      result: payload.scan,
      error: "",
      options: crawl,
    };

    applyAutomatedChecklist(payload.scan);
    renderChecklist();
    updateReport();
  } catch (error) {
    state.scan = {
      phase: "error",
      result: null,
      error: error.message || "Errore sconosciuto durante la scansione.",
      options: state.scan.options,
    };
    updateReport();
  }
}

function bindEvents() {
  document.querySelectorAll('input[name="markets"]').forEach((input) => {
    input.addEventListener("change", updateReport);
  });

  urlInput.addEventListener("input", updateReport);
  sectorSelect.addEventListener("change", updateReport);
  crawlEnabledInput.addEventListener("change", () => {
    syncCrawlControls(true);
    updateReport();
  });
  crawlMaxPagesInput.addEventListener("input", updateReport);
  crawlMaxPagesInput.addEventListener("blur", () => {
    syncCrawlControls(true);
    updateReport();
  });
  copyReportButton.addEventListener("click", copyReport);
  commerceDemoButton.addEventListener("click", () => loadDemo("ecommerce"));
  publicDemoButton.addEventListener("click", () => loadDemo("public"));
  resetButton.addEventListener("click", resetAudit);
  scanButton.addEventListener("click", runScan);
}

renderFrameworkCards();
renderMarketOptions();
renderChecklist();
renderReferences();
bindEvents();
updateReport();
