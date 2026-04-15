const { chromium } = require("playwright");
const { AxeBuilder } = require("@axe-core/playwright");

const AXE_TAGS = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22a",
  "wcag22aa",
  "best-practice",
];

const IMPACT_WEIGHT = {
  critical: 4,
  serious: 3,
  moderate: 2,
  minor: 1,
  null: 0,
};

const CHECKLIST_STATUS_WEIGHT = {
  fail: 3,
  partial: 2,
  pass: 1,
  untested: 0,
};

const DEFAULT_CRAWL_MAX_PAGES = 5;
const MAX_CRAWL_MAX_PAGES = 20;
const NON_HTML_FILE_PATTERN =
  /\.(pdf|docx?|xlsx?|pptx?|zip|rar|7z|png|jpe?g|gif|webp|svg|mp4|mp3|wav|avi|mov|csv|txt|xml|json)([#?].*)?$/i;

const RULE_GROUPS = {
  altText: [
    "area-alt",
    "image-alt",
    "image-redundant-alt",
    "input-image-alt",
    "object-alt",
    "svg-img-alt",
  ],
  structure: [
    "document-title",
    "frame-title",
    "heading-order",
    "landmark-banner-is-top-level",
    "landmark-complementary-is-top-level",
    "landmark-contentinfo-is-top-level",
    "landmark-main-is-top-level",
    "landmark-no-duplicate-banner",
    "landmark-no-duplicate-contentinfo",
    "landmark-one-main",
    "page-has-heading-one",
    "region",
  ],
  contrast: ["color-contrast"],
  keyboard: ["accesskeys", "aria-hidden-focus", "nested-interactive", "scrollable-region-focusable"],
  focus: ["aria-hidden-focus", "focus-order-semantics", "scrollable-region-focusable"],
  forms: [
    "aria-input-field-name",
    "aria-toggle-field-name",
    "autocomplete-valid",
    "button-name",
    "form-field-multiple-labels",
    "input-button-name",
    "input-image-alt",
    "label",
    "select-name",
    "textarea-name",
  ],
  media: ["audio-caption", "video-caption"],
  dynamic: [
    "aria-allowed-attr",
    "aria-command-name",
    "aria-dialog-name",
    "aria-hidden-focus",
    "aria-input-field-name",
    "aria-meter-name",
    "aria-progressbar-name",
    "aria-required-attr",
    "aria-required-children",
    "aria-required-parent",
    "aria-roles",
    "aria-text",
    "aria-toggle-field-name",
    "aria-tooltip-name",
    "aria-treeitem-name",
    "duplicate-id-aria",
    "nested-interactive",
    "presentation-role-conflict",
  ],
  language: ["html-has-lang", "html-lang-valid", "valid-lang"],
};

function makeValidationError(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

function normalizeTargetUrl(input) {
  const raw = String(input || "").trim();
  if (!raw) {
    throw makeValidationError("Inserisci un URL valido da analizzare.");
  }

  const candidate = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  let url;

  try {
    url = new URL(candidate);
  } catch {
    throw makeValidationError("Inserisci un URL http o https valido.");
  }

  if (!["http:", "https:"].includes(url.protocol)) {
    throw makeValidationError("Sono supportati solo URL http e https.");
  }

  url.hash = "";
  return url.toString();
}

function parsePositiveInteger(value, fallback) {
  if (value === undefined || value === null || value === "") {
    return fallback;
  }

  const parsed = Number.parseInt(String(value), 10);
  if (!Number.isFinite(parsed) || parsed < 1) {
    throw makeValidationError("Il numero massimo di pagine deve essere un intero positivo.");
  }

  return parsed;
}

function normalizeCrawlOptions(input) {
  if (input === undefined || input === null || input === false) {
    return {
      enabled: false,
      maxPages: 1,
    };
  }

  if (input === true) {
    return {
      enabled: true,
      maxPages: DEFAULT_CRAWL_MAX_PAGES,
    };
  }

  if (typeof input === "number" || typeof input === "string") {
    const parsed = parsePositiveInteger(input, DEFAULT_CRAWL_MAX_PAGES);
    if (parsed <= 1) {
      return {
        enabled: false,
        maxPages: 1,
      };
    }
    return {
      enabled: true,
      maxPages: Math.min(parsed, MAX_CRAWL_MAX_PAGES),
    };
  }

  const enabled = Boolean(input.enabled);
  const parsedMaxPages = parsePositiveInteger(
    input.maxPages,
    enabled ? DEFAULT_CRAWL_MAX_PAGES : 1
  );

  if (!enabled || parsedMaxPages <= 1) {
    return {
      enabled: false,
      maxPages: 1,
    };
  }

  return {
    enabled: true,
    maxPages: Math.min(parsedMaxPages, MAX_CRAWL_MAX_PAGES),
  };
}

function truncate(text, maxLength = 180) {
  const value = String(text || "").replace(/\s+/g, " ").trim();
  if (value.length <= maxLength) {
    return value;
  }
  return `${value.slice(0, maxLength - 1)}...`;
}

function compactUrl(urlValue) {
  try {
    const url = new URL(urlValue);
    const path = `${url.pathname || "/"}${url.search || ""}`;
    return path === "//" ? urlValue : path;
  } catch {
    return String(urlValue || "");
  }
}

function uniqueBy(items, keyFn, limit = items.length) {
  const seen = new Set();
  const output = [];

  for (const item of items) {
    const key = keyFn(item);
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    output.push(item);
    if (output.length >= limit) {
      break;
    }
  }

  return output;
}

function mergeCounts(items) {
  return items.reduce(
    (accumulator, item) => {
      accumulator[item] = (accumulator[item] || 0) + 1;
      return accumulator;
    },
    { fail: 0, partial: 0, pass: 0, untested: 0 }
  );
}

function compareChecklistEntry(left, right) {
  return (
    (CHECKLIST_STATUS_WEIGHT[right.status] || 0) - (CHECKLIST_STATUS_WEIGHT[left.status] || 0)
  );
}

function maxConfidence(entries) {
  const rank = { low: 1, medium: 2, high: 3 };
  return entries.reduce((best, entry) => {
    return rank[entry.confidence] > rank[best] ? entry.confidence : best;
  }, "low");
}

function normalizeNavigableUrl(input, baseUrl) {
  try {
    const url = baseUrl ? new URL(input, baseUrl) : new URL(input);
    if (!["http:", "https:"].includes(url.protocol)) {
      return null;
    }
    url.hash = "";
    return url.toString();
  } catch {
    return null;
  }
}

function isCrawlableUrl(urlValue, allowedOrigin) {
  if (!urlValue || NON_HTML_FILE_PATTERN.test(urlValue)) {
    return false;
  }

  try {
    const url = new URL(urlValue);
    return url.origin === allowedOrigin;
  } catch {
    return false;
  }
}

function ruleSet(items) {
  return new Set(items.map((item) => item.id));
}

function matchedRules(set, rules) {
  return rules.filter((ruleId) => set.has(ruleId));
}

function makeChecklistEntry(status, reason, ruleIds = [], confidence = "medium") {
  return { status, reason, ruleIds, confidence };
}

function buildAxeBuilder(page, useLegacyMode = false) {
  const builder = new AxeBuilder({ page }).withTags(AXE_TAGS);
  if (useLegacyMode) {
    builder.setLegacyMode();
  }
  return builder;
}

async function analyzeWithFallback(page) {
  try {
    return await buildAxeBuilder(page).analyze();
  } catch (error) {
    const message = String(error && error.message ? error.message : error);
    if (!/blank page|cross-origin|frame/i.test(message)) {
      throw error;
    }
    return buildAxeBuilder(page, true).analyze();
  }
}

async function extractPageSignals(page) {
  return page.evaluate(() => {
    const anchors = [...document.querySelectorAll("a[href]")];
    const docPattern = /\.(pdf|docx?|xlsx?|pptx?)([#?].*)?$/i;
    const accessibilityPattern = /(accessibil|accessibility|a11y|wcag)/i;
    const feedbackPattern = /(feedback|contact|support|assist|help|contatt|assistenza|segnal)/i;
    const criticalFlowPattern =
      /(checkout|cart|bag|basket|sign in|login|accedi|registrati|prenota|book now|apply|paga|pagamento)/i;
    const bodyText = document.body ? document.body.innerText || "" : "";

    const documentLinks = anchors
      .filter((link) => docPattern.test(link.href))
      .slice(0, 8)
      .map((link) => ({
        href: link.href,
        text: (link.textContent || "").trim(),
      }));

    const accessibilityStatementLinks = anchors
      .filter((link) =>
        accessibilityPattern.test(`${link.textContent || ""} ${link.href || ""}`)
      )
      .slice(0, 5)
      .map((link) => ({
        href: link.href,
        text: (link.textContent || "").trim(),
      }));

    const feedbackLinks = anchors
      .filter((link) => feedbackPattern.test(`${link.textContent || ""} ${link.href || ""}`))
      .slice(0, 5)
      .map((link) => ({
        href: link.href,
        text: (link.textContent || "").trim(),
      }));

    return {
      title: document.title || "",
      lang: document.documentElement.lang || "",
      headingCount: document.querySelectorAll("h1, h2, h3, h4, h5, h6").length,
      h1Count: document.querySelectorAll("h1").length,
      landmarkCount: document.querySelectorAll(
        "main, nav, header, footer, aside, [role='main'], [role='navigation'], [role='banner'], [role='contentinfo'], [role='complementary']"
      ).length,
      imageCount: document.querySelectorAll(
        "img, svg[role='img'], input[type='image'], area"
      ).length,
      formCount: document.querySelectorAll("form").length,
      mediaCount: document.querySelectorAll("video, audio").length,
      videoTrackCount: document.querySelectorAll("video track[kind='captions']").length,
      interactiveCount: document.querySelectorAll(
        "a[href], button, input, select, textarea, [role='button'], [tabindex]:not([tabindex='-1'])"
      ).length,
      textElementCount: [...document.querySelectorAll("p, li, a, button, label, td, th, h1, h2, h3, h4, h5, h6")].filter(
        (element) => (element.textContent || "").trim().length
      ).length,
      hasMetaViewport: Boolean(document.querySelector("meta[name='viewport']")),
      documentLinks,
      accessibilityStatementLinks,
      feedbackLinks,
      possibleAutoRotatingCount: document.querySelectorAll(
        "[aria-live], marquee, [data-carousel], .swiper, [class*='carousel'], [class*='slider']"
      ).length,
      hasCriticalFlowSignals: criticalFlowPattern.test(bodyText),
    };
  });
}

async function measureMobileOverflow(page) {
  const initialViewport = page.viewportSize() || { width: 1440, height: 900 };
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(250);

  const metrics = await page.evaluate(() => {
    const root = document.documentElement;
    const body = document.body;
    const scrollWidth = Math.max(root.scrollWidth, body ? body.scrollWidth : 0);
    const viewportWidth = window.innerWidth || 390;

    return {
      mobileOverflowRatio: Number((scrollWidth / viewportWidth).toFixed(2)),
      scrollWidth,
      viewportWidth,
    };
  });

  await page.setViewportSize(initialViewport);
  await page.waitForTimeout(150);
  return metrics;
}

async function measureKeyboardSignals(page) {
  const focusableCount = await page
    .locator(
      "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])"
    )
    .count();

  const uniqueTargets = new Set();
  const steps = Math.max(3, Math.min(focusableCount, 10));

  for (let index = 0; index < steps; index += 1) {
    try {
      await page.locator("body").press("Tab");
      const signature = await page.evaluate(() => {
        const element = document.activeElement;
        if (!element || element === document.body || element === document.documentElement) {
          return "";
        }

        const id = element.id ? `#${element.id}` : "";
        const classNames = [...element.classList].slice(0, 2).join(".");
        const classSuffix = classNames ? `.${classNames}` : "";
        return `${element.tagName.toLowerCase()}${id}${classSuffix}`;
      });

      if (signature) {
        uniqueTargets.add(signature);
      }
    } catch {
      break;
    }
  }

  return {
    focusableCount,
    tabStopsDetected: uniqueTargets.size,
  };
}

async function extractCrawlCandidates(page) {
  const hrefs = await page.evaluate(() => {
    return [...document.querySelectorAll("a[href]")]
      .map((link) => link.href || link.getAttribute("href") || "")
      .filter(Boolean)
      .slice(0, 400);
  });

  return uniqueBy(hrefs, (href) => href, 200);
}

function normalizeFindings(items, source, pageUrl) {
  return items.map((item) => ({
    id: item.id,
    impact: item.impact || "minor",
    source,
    pageUrl,
    help: item.help,
    helpUrl: item.helpUrl,
    description: truncate(item.description, 220),
    nodes: (item.nodes || []).slice(0, 3).map((node) => ({
      target: Array.isArray(node.target) ? node.target.join(" ") : String(node.target || ""),
      html: truncate(node.html, 160),
      summary: truncate(node.failureSummary || "", 180),
    })),
  }));
}

function deriveChecklist(axeResults, signals) {
  const violations = ruleSet(axeResults.violations);
  const incomplete = ruleSet(axeResults.incomplete);

  const altRules = matchedRules(violations, RULE_GROUPS.altText);
  const structureRules = matchedRules(violations, RULE_GROUPS.structure);
  const contrastRules = matchedRules(violations, RULE_GROUPS.contrast);
  const keyboardRules = matchedRules(violations, RULE_GROUPS.keyboard);
  const focusRules = matchedRules(violations, RULE_GROUPS.focus);
  const formRules = matchedRules(violations, RULE_GROUPS.forms);
  const mediaRules = matchedRules(violations, RULE_GROUPS.media);
  const dynamicRules = matchedRules(violations, RULE_GROUPS.dynamic);
  const languageRules = matchedRules(violations, RULE_GROUPS.language);

  const keyboardReviewRules = matchedRules(incomplete, RULE_GROUPS.keyboard);
  const focusReviewRules = matchedRules(incomplete, RULE_GROUPS.focus);
  const formReviewRules = matchedRules(incomplete, RULE_GROUPS.forms);
  const dynamicReviewRules = matchedRules(incomplete, RULE_GROUPS.dynamic);

  const checklist = {};

  checklist.altText = altRules.length
    ? makeChecklistEntry(
        "fail",
        `axe ha rilevato problemi su alternative testuali o nomi accessibili (${altRules.join(", ")}).`,
        altRules,
        "high"
      )
    : makeChecklistEntry(
        "pass",
        signals.imageCount
          ? "Nessuna violazione automatica su immagini e controlli con nome accessibile nella pagina analizzata."
          : "La pagina non mostra elementi grafici rilevanti o non emergono problemi automatici sulle alternative testuali.",
        [],
        "high"
      );

  checklist.structure = structureRules.length
    ? makeChecklistEntry(
        "fail",
        `La struttura semantica mostra gap automatici (${structureRules.join(", ")}).`,
        structureRules,
        "high"
      )
    : makeChecklistEntry(
        "pass",
        `Gerarchia e landmark senza failure automatiche nella pagina corrente. Heading rilevati: ${signals.headingCount}.`,
        [],
        "high"
      );

  checklist.contrast = contrastRules.length
    ? makeChecklistEntry(
        "fail",
        "axe ha rilevato problemi di contrasto colore nella vista analizzata.",
        contrastRules,
        "high"
      )
    : makeChecklistEntry(
        "pass",
        "Nessun contrasto insufficiente rilevato automaticamente nella pagina analizzata.",
        [],
        "high"
      );

  if (keyboardRules.length) {
    checklist.keyboard = makeChecklistEntry(
      "fail",
      `Sono emersi problemi che impattano la tastiera (${keyboardRules.join(", ")}).`,
      keyboardRules,
      "medium"
    );
  } else if (!signals.focusableCount) {
    checklist.keyboard = makeChecklistEntry(
      "untested",
      "La pagina non espone elementi interattivi sufficienti per una prova tastiera significativa.",
      [],
      "low"
    );
  } else if (!signals.tabStopsDetected) {
    checklist.keyboard = makeChecklistEntry(
      "fail",
      "La prova Tab non ha raggiunto elementi interattivi utili: il flusso tastiera appare a rischio.",
      keyboardReviewRules,
      "medium"
    );
  } else {
    checklist.keyboard = makeChecklistEntry(
      "partial",
      `La prova Tab ha rilevato ${signals.tabStopsDetected} stop su ${signals.focusableCount} elementi focusable. Serve comunque test manuale dei journey.`,
      keyboardReviewRules,
      "medium"
    );
  }

  if (focusRules.length) {
    checklist.focus = makeChecklistEntry(
      "fail",
      `Sono emerse criticita legate a focus e contenuti focusabili (${focusRules.join(", ")}).`,
      focusRules,
      "medium"
    );
  } else if (signals.tabStopsDetected) {
    checklist.focus = makeChecklistEntry(
      "partial",
      "Il focus appare navigabile in automatico, ma resta da verificare visibilita e copertura con sticky layer o modali.",
      focusReviewRules,
      "medium"
    );
  } else {
    checklist.focus = makeChecklistEntry(
      "untested",
      "La scansione automatica non basta per validare focus ring e occultamento del focus.",
      [],
      "low"
    );
  }

  if (!signals.formCount) {
    checklist.forms = makeChecklistEntry(
      "untested",
      "Nessun form rilevato nella pagina analizzata.",
      [],
      "medium"
    );
  } else if (formRules.length) {
    checklist.forms = makeChecklistEntry(
      "fail",
      `I moduli mostrano errori automatici di naming o labeling (${formRules.join(", ")}).`,
      formRules,
      "high"
    );
  } else {
    checklist.forms = makeChecklistEntry(
      "partial",
      "I form non mostrano failure automatiche principali, ma error handling e recovery vanno verificati manualmente.",
      formReviewRules,
      "medium"
    );
  }

  if (!signals.mediaCount) {
    checklist.media = makeChecklistEntry(
      "untested",
      "Nessun audio o video rilevato nella pagina analizzata.",
      [],
      "medium"
    );
  } else if (mediaRules.length) {
    checklist.media = makeChecklistEntry(
      "fail",
      `I media mostrano gap automatici su caption o alternative (${mediaRules.join(", ")}).`,
      mediaRules,
      "high"
    );
  } else if (!signals.videoTrackCount) {
    checklist.media = makeChecklistEntry(
      "partial",
      "Media rilevati senza failure automatiche, ma caption e transcript non risultano confermati per tutti i contenuti.",
      [],
      "medium"
    );
  } else {
    checklist.media = makeChecklistEntry(
      "pass",
      "La pagina mostra tracce caption e non emergono failure automatiche sui media rilevati.",
      [],
      "medium"
    );
  }

  if (signals.mobileOverflowRatio > 1.08) {
    checklist.reflow = makeChecklistEntry(
      "fail",
      `A 390px emerge overflow orizzontale significativo (ratio ${signals.mobileOverflowRatio}).`,
      [],
      "medium"
    );
  } else if (!signals.hasMetaViewport) {
    checklist.reflow = makeChecklistEntry(
      "partial",
      "La pagina non dichiara un meta viewport esplicito: il comportamento responsive va confermato manualmente.",
      [],
      "medium"
    );
  } else if (signals.mobileOverflowRatio > 1.02) {
    checklist.reflow = makeChecklistEntry(
      "partial",
      `Il layout mobile appare quasi stabile ma mostra un overflow residuo (ratio ${signals.mobileOverflowRatio}).`,
      [],
      "medium"
    );
  } else {
    checklist.reflow = makeChecklistEntry(
      "pass",
      "Test mobile a 390px senza overflow orizzontale significativo.",
      [],
      "medium"
    );
  }

  checklist.dynamic = dynamicRules.length
    ? makeChecklistEntry(
        "fail",
        `I componenti dinamici mostrano problemi ARIA o di robustezza (${dynamicRules.join(", ")}).`,
        dynamicRules,
        "high"
      )
    : signals.interactiveCount
      ? makeChecklistEntry(
          "pass",
          "Non emergono failure automatiche ARIA principali sui componenti interattivi della pagina.",
          dynamicReviewRules,
          "medium"
        )
      : makeChecklistEntry(
          "untested",
          "La pagina ha pochi componenti dinamici da valutare automaticamente.",
          [],
          "low"
        );

  checklist.timing = signals.possibleAutoRotatingCount
    ? makeChecklistEntry(
        "partial",
        `Rilevati ${signals.possibleAutoRotatingCount} pattern che possono richiedere verifica su autoplay, timeout o movimento.`,
        [],
        "low"
      )
    : makeChecklistEntry(
        "untested",
        "La scansione automatica non ha trovato segnali forti su timeout o contenuti che cambiano automaticamente.",
        [],
        "low"
      );

  checklist.documents = signals.documentLinks.length
    ? makeChecklistEntry(
        "partial",
        `Rilevati ${signals.documentLinks.length} link a documenti: l'accessibilita di PDF o file office va verificata a parte.`,
        [],
        "medium"
      )
    : makeChecklistEntry(
        "untested",
        "Nessun documento scaricabile rilevato nella pagina corrente.",
        [],
        "medium"
      );

  if (signals.accessibilityStatementLinks.length && signals.feedbackLinks.length) {
    checklist.governance = makeChecklistEntry(
      "pass",
      "La pagina mostra sia uno statement/accessibility link sia un canale di contatto o feedback.",
      [],
      "medium"
    );
  } else if (signals.accessibilityStatementLinks.length || signals.feedbackLinks.length) {
    checklist.governance = makeChecklistEntry(
      "partial",
      "La pagina mostra segnali di governance, ma non tutti gli elementi minimi risultano evidenti.",
      [],
      "medium"
    );
  } else {
    checklist.governance = makeChecklistEntry(
      "untested",
      "Non emergono statement o canali di feedback espliciti nella pagina analizzata.",
      [],
      "low"
    );
  }

  if (checklist.forms.status === "fail" || checklist.keyboard.status === "fail") {
    checklist.criticalFlows = makeChecklistEntry(
      "fail",
      "I segnali automatici mostrano che i flussi critici sono esposti a problemi reali su moduli o tastiera.",
      [],
      "medium"
    );
  } else if (signals.formCount || signals.hasCriticalFlowSignals) {
    checklist.criticalFlows = makeChecklistEntry(
      "partial",
      "La pagina contiene segnali di flusso critico, ma la scansione automatica non copre l'intero journey end-to-end.",
      [],
      "medium"
    );
  } else {
    checklist.criticalFlows = makeChecklistEntry(
      "untested",
      "Nessun journey critico evidente nella pagina analizzata.",
      [],
      "low"
    );
  }

  checklist.language = languageRules.length
    ? makeChecklistEntry(
        "fail",
        `Sono emersi errori automatici su lingua o validita del lang attribute (${languageRules.join(", ")}).`,
        languageRules,
        "high"
      )
    : makeChecklistEntry(
        "pass",
        `La pagina espone una lingua principale (${signals.lang || "non specificata"}) senza failure automatiche dedicate.`,
        [],
        "high"
      );

  return checklist;
}

async function analyzeLoadedPage(page, requestedUrl) {
  const axeResults = await analyzeWithFallback(page);
  const baseSignals = await extractPageSignals(page);
  const mobileSignals = await measureMobileOverflow(page);
  const keyboardSignals = await measureKeyboardSignals(page);

  const signals = {
    ...baseSignals,
    ...mobileSignals,
    ...keyboardSignals,
  };

  const findings = [
    ...normalizeFindings(axeResults.violations, "violations", page.url()),
    ...normalizeFindings(axeResults.incomplete, "needs-review", page.url()),
  ].sort((left, right) => {
    return (IMPACT_WEIGHT[right.impact] || 0) - (IMPACT_WEIGHT[left.impact] || 0);
  });

  const checklist = deriveChecklist(axeResults, signals);

  return {
    requestedUrl,
    finalUrl: page.url(),
    scannedAt: new Date().toISOString(),
    title: signals.title || page.url(),
    stats: {
      violations: axeResults.violations.length,
      incomplete: axeResults.incomplete.length,
      passes: axeResults.passes.length,
      inapplicable: axeResults.inapplicable.length,
    },
    signals: {
      lang: signals.lang,
      headingCount: signals.headingCount,
      h1Count: signals.h1Count,
      landmarkCount: signals.landmarkCount,
      imageCount: signals.imageCount,
      formCount: signals.formCount,
      mediaCount: signals.mediaCount,
      interactiveCount: signals.interactiveCount,
      documentLinksCount: signals.documentLinks.length,
      accessibilityStatementLinksCount: signals.accessibilityStatementLinks.length,
      feedbackLinksCount: signals.feedbackLinks.length,
      mobileOverflowRatio: signals.mobileOverflowRatio,
      focusableCount: signals.focusableCount,
      tabStopsDetected: signals.tabStopsDetected,
      hasMetaViewport: signals.hasMetaViewport,
      hasCriticalFlowSignals: signals.hasCriticalFlowSignals,
    },
    checklist,
    findings,
    sampleLinks: {
      documentLinks: signals.documentLinks,
      accessibilityStatementLinks: signals.accessibilityStatementLinks,
      feedbackLinks: signals.feedbackLinks,
    },
  };
}

async function scanPageAtUrl(context, requestedUrl) {
  const page = await context.newPage();

  try {
    await page.goto(requestedUrl, {
      timeout: 45000,
      waitUntil: "domcontentloaded",
    });
    await page.waitForTimeout(1200);

    const pageResult = await analyzeLoadedPage(page, requestedUrl);
    const crawlCandidates = await extractCrawlCandidates(page);

    return {
      pageResult,
      crawlCandidates,
    };
  } finally {
    await page.close();
  }
}

function aggregateStats(pageResults, pageErrors) {
  return {
    violations: pageResults.reduce((sum, page) => sum + page.stats.violations, 0),
    incomplete: pageResults.reduce((sum, page) => sum + page.stats.incomplete, 0),
    passes: pageResults.reduce((sum, page) => sum + page.stats.passes, 0),
    inapplicable: pageResults.reduce((sum, page) => sum + page.stats.inapplicable, 0),
    pagesScanned: pageResults.length,
    pageErrors: pageErrors.length,
  };
}

function aggregateSignals(pageResults) {
  const rootSignals = pageResults[0].signals;

  return {
    lang: rootSignals.lang,
    headingCount: pageResults.reduce((sum, page) => sum + page.signals.headingCount, 0),
    h1Count: pageResults.reduce((sum, page) => sum + page.signals.h1Count, 0),
    landmarkCount: pageResults.reduce((sum, page) => sum + page.signals.landmarkCount, 0),
    imageCount: pageResults.reduce((sum, page) => sum + page.signals.imageCount, 0),
    formCount: pageResults.reduce((sum, page) => sum + page.signals.formCount, 0),
    mediaCount: pageResults.reduce((sum, page) => sum + page.signals.mediaCount, 0),
    interactiveCount: pageResults.reduce((sum, page) => sum + page.signals.interactiveCount, 0),
    documentLinksCount: pageResults.reduce(
      (sum, page) => sum + page.signals.documentLinksCount,
      0
    ),
    accessibilityStatementLinksCount: pageResults.reduce(
      (sum, page) => sum + page.signals.accessibilityStatementLinksCount,
      0
    ),
    feedbackLinksCount: pageResults.reduce(
      (sum, page) => sum + page.signals.feedbackLinksCount,
      0
    ),
    mobileOverflowRatio: Number(
      Math.max(...pageResults.map((page) => page.signals.mobileOverflowRatio)).toFixed(2)
    ),
    focusableCount: pageResults.reduce((sum, page) => sum + page.signals.focusableCount, 0),
    tabStopsDetected: pageResults.reduce((sum, page) => sum + page.signals.tabStopsDetected, 0),
    hasMetaViewport: pageResults.every((page) => page.signals.hasMetaViewport),
    hasCriticalFlowSignals: pageResults.some((page) => page.signals.hasCriticalFlowSignals),
  };
}

function buildAggregateChecklistReason(itemId, worstStatus, counts, entries, pageResults) {
  if (pageResults.length === 1) {
    return entries[0].reason;
  }

  const matchingPages = pageResults
    .filter((page) => page.checklist[itemId].status === worstStatus)
    .slice(0, 3)
    .map((page) => compactUrl(page.finalUrl));
  const rules = uniqueBy(
    entries.flatMap((entry) => entry.ruleIds || []),
    (ruleId) => ruleId,
    6
  );
  const ruleSuffix = rules.length ? ` Regole emerse: ${rules.join(", ")}.` : "";
  const exampleSuffix = matchingPages.length ? ` Esempi: ${matchingPages.join(", ")}.` : "";

  if (worstStatus === "fail") {
    return truncate(
      `Crawl su ${pageResults.length} pagine: ${counts.fail} pagine mostrano criticita automatiche per questo controllo.${exampleSuffix}${ruleSuffix}`,
      240
    );
  }

  if (worstStatus === "partial") {
    return truncate(
      `Crawl su ${pageResults.length} pagine: nessun fail automatico, ma ${counts.partial} pagine richiedono verifica o copertura manuale.${exampleSuffix}${ruleSuffix}`,
      240
    );
  }

  if (worstStatus === "pass") {
    return `Crawl su ${pageResults.length} pagine: nessuna failure automatica rilevante per questo controllo. ${counts.pass} pagine risultano stabili.`;
  }

  return `Crawl su ${pageResults.length} pagine: il controllo non emerge automaticamente nelle viste analizzate.`;
}

function aggregateChecklist(pageResults) {
  const itemIds = Object.keys(pageResults[0].checklist);

  return Object.fromEntries(
    itemIds.map((itemId) => {
      const entries = pageResults.map((page) => page.checklist[itemId]);
      const worstEntry = [...entries].sort(compareChecklistEntry)[0];
      const counts = mergeCounts(entries.map((entry) => entry.status));
      const ruleIds = uniqueBy(
        entries.flatMap((entry) => entry.ruleIds || []),
        (ruleId) => ruleId,
        8
      );

      return [
        itemId,
        {
          status: worstEntry.status,
          reason: buildAggregateChecklistReason(itemId, worstEntry.status, counts, entries, pageResults),
          ruleIds,
          confidence: maxConfidence(entries),
          pages: counts,
        },
      ];
    })
  );
}

function aggregateFindings(pageResults) {
  const grouped = new Map();

  for (const page of pageResults) {
    for (const finding of page.findings) {
      const key = [finding.id, finding.source, finding.impact].join("::");
      if (!grouped.has(key)) {
        grouped.set(key, {
          ...finding,
          description: finding.description,
          pages: new Set(),
          nodes: [],
        });
      }

      const group = grouped.get(key);
      group.pages.add(finding.pageUrl || page.finalUrl);

      for (const node of finding.nodes) {
        group.nodes.push({
          ...node,
          target: `${compactUrl(finding.pageUrl || page.finalUrl)}${node.target ? ` :: ${node.target}` : ""}`,
        });
      }
    }
  }

  return [...grouped.values()]
    .map((group) => {
      const pages = [...group.pages];
      return {
        id: group.id,
        impact: group.impact,
        source: group.source,
        help: group.help,
        helpUrl: group.helpUrl,
        description:
          pages.length > 1
            ? `${group.description} Emerso in ${pages.length} pagine del crawl.`
            : group.description,
        nodes: uniqueBy(group.nodes, (node) => `${node.target}::${node.summary}`, 5),
        pageCount: pages.length,
        pages: pages.slice(0, 5),
      };
    })
    .sort((left, right) => {
      const impactDelta =
        (IMPACT_WEIGHT[right.impact] || 0) - (IMPACT_WEIGHT[left.impact] || 0);
      if (impactDelta !== 0) {
        return impactDelta;
      }
      return (right.pageCount || 0) - (left.pageCount || 0);
    });
}

function aggregateLinkSamples(pageResults, key, limit) {
  return uniqueBy(
    pageResults.flatMap((page) => page.sampleLinks[key] || []),
    (item) => item.href,
    limit
  );
}

function summarizePage(pageResult) {
  const topIssues = Object.entries(pageResult.checklist)
    .map(([id, entry]) => ({
      id,
      status: entry.status,
    }))
    .filter((entry) => entry.status !== "untested")
    .sort((left, right) => {
      return (CHECKLIST_STATUS_WEIGHT[right.status] || 0) - (CHECKLIST_STATUS_WEIGHT[left.status] || 0);
    })
    .slice(0, 3);

  return {
    title: pageResult.title,
    finalUrl: pageResult.finalUrl,
    stats: pageResult.stats,
    worstStatus: topIssues[0] ? topIssues[0].status : "untested",
    topIssues,
  };
}

function buildScanResult({ requestedUrl, crawlOptions, pageResults, pageErrors }) {
  const rootPage = pageResults[0];
  const stats = aggregateStats(pageResults, pageErrors);
  const signals = aggregateSignals(pageResults);

  return {
    requestedUrl,
    finalUrl: rootPage.finalUrl,
    scannedAt: new Date().toISOString(),
    title: rootPage.title,
    mode: crawlOptions.enabled ? "crawl" : "single",
    stats,
    signals,
    checklist: aggregateChecklist(pageResults),
    findings: aggregateFindings(pageResults),
    sampleLinks: {
      documentLinks: aggregateLinkSamples(pageResults, "documentLinks", 8),
      accessibilityStatementLinks: aggregateLinkSamples(
        pageResults,
        "accessibilityStatementLinks",
        5
      ),
      feedbackLinks: aggregateLinkSamples(pageResults, "feedbackLinks", 5),
    },
    crawl: {
      enabled: crawlOptions.enabled,
      maxPages: crawlOptions.maxPages,
      pages: pageResults.map(summarizePage),
      pageErrors: pageErrors.slice(0, 10),
    },
  };
}

async function runAccessibilityScan({ url, crawl }) {
  const crawlOptions = normalizeCrawlOptions(crawl);
  const browser = await chromium.launch({ headless: true });

  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      userAgent:
        "A11yAtlasBot/0.1 (+https://local.audit) Playwright accessibility scan",
    });

    const startUrl = normalizeTargetUrl(url);
    const pageResults = [];
    const pageErrors = [];
    const queue = [startUrl];
    const queued = new Set(queue);
    const visited = new Set();
    let crawlOrigin = null;

    while (queue.length && pageResults.length < crawlOptions.maxPages) {
      const nextUrl = queue.shift();
      queued.delete(nextUrl);

      if (visited.has(nextUrl)) {
        continue;
      }

      visited.add(nextUrl);

      try {
        const { pageResult, crawlCandidates } = await scanPageAtUrl(context, nextUrl);
        const finalUrl = normalizeNavigableUrl(pageResult.finalUrl) || pageResult.finalUrl;

        if (!crawlOrigin) {
          crawlOrigin = new URL(finalUrl).origin;
        }

        visited.add(finalUrl);
        pageResults.push(pageResult);

        if (!crawlOptions.enabled || !crawlOrigin) {
          continue;
        }

        for (const candidate of crawlCandidates) {
          const normalizedCandidate = normalizeNavigableUrl(candidate, finalUrl);
          if (!normalizedCandidate || !isCrawlableUrl(normalizedCandidate, crawlOrigin)) {
            continue;
          }

          if (visited.has(normalizedCandidate) || queued.has(normalizedCandidate)) {
            continue;
          }

          if (pageResults.length + queue.length >= crawlOptions.maxPages) {
            break;
          }

          queue.push(normalizedCandidate);
          queued.add(normalizedCandidate);
        }
      } catch (error) {
        if (!pageResults.length) {
          throw error;
        }

        pageErrors.push({
          requestedUrl: nextUrl,
          message: error && error.message ? error.message : "Pagina non analizzabile.",
        });
      }

      if (!crawlOptions.enabled) {
        break;
      }
    }

    if (!pageResults.length) {
      throw new Error("Nessuna pagina analizzabile nel perimetro richiesto.");
    }

    return buildScanResult({
      requestedUrl: startUrl,
      crawlOptions,
      pageResults,
      pageErrors,
    });
  } catch (error) {
    const wrapped = new Error(
      error && error.message
        ? `Scansione fallita: ${error.message}`
        : "Scansione fallita."
    );
    wrapped.statusCode = error && error.statusCode ? error.statusCode : 502;
    throw wrapped;
  } finally {
    await browser.close();
  }
}

module.exports = {
  normalizeTargetUrl,
  normalizeCrawlOptions,
  runAccessibilityScan,
};
