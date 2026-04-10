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

function normalizeTargetUrl(input) {
  const raw = String(input || "").trim();
  if (!raw) {
    const error = new Error("Inserisci un URL valido da analizzare.");
    error.statusCode = 400;
    throw error;
  }

  const candidate = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  let url;

  try {
    url = new URL(candidate);
  } catch {
    const error = new Error("Inserisci un URL http o https valido.");
    error.statusCode = 400;
    throw error;
  }

  if (!["http:", "https:"].includes(url.protocol)) {
    const error = new Error("Sono supportati solo URL http e https.");
    error.statusCode = 400;
    throw error;
  }

  return url.toString();
}

function truncate(text, maxLength = 180) {
  const value = String(text || "").replace(/\s+/g, " ").trim();
  if (value.length <= maxLength) {
    return value;
  }
  return `${value.slice(0, maxLength - 1)}...`;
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

function normalizeFindings(items, source) {
  return items.map((item) => ({
    id: item.id,
    impact: item.impact || "minor",
    source,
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

async function runAccessibilityScan({ url }) {
  const browser = await chromium.launch({ headless: true });

  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      userAgent:
        "A11yAtlasBot/0.1 (+https://local.audit) Playwright accessibility scan",
    });
    const page = await context.newPage();

    await page.goto(url, {
      timeout: 45000,
      waitUntil: "domcontentloaded",
    });
    await page.waitForTimeout(1200);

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
      ...normalizeFindings(axeResults.violations, "violations"),
      ...normalizeFindings(axeResults.incomplete, "needs-review"),
    ].sort((left, right) => {
      return (IMPACT_WEIGHT[right.impact] || 0) - (IMPACT_WEIGHT[left.impact] || 0);
    });

    const checklist = deriveChecklist(axeResults, signals);

    return {
      requestedUrl: url,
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
  } catch (error) {
    const wrapped = new Error(
      error && error.message
        ? `Scansione fallita: ${error.message}`
        : "Scansione fallita."
    );
    wrapped.statusCode = 502;
    throw wrapped;
  } finally {
    await browser.close();
  }
}

module.exports = {
  normalizeTargetUrl,
  runAccessibilityScan,
};
