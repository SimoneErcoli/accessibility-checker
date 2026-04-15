const { normalizeTargetUrl, runAccessibilityScan } = require("./scanner");

function parseCliArgs(argv) {
  const args = [...argv];
  let url = "";
  let crawlEnabled = false;
  let maxPages = 5;

  while (args.length) {
    const arg = args.shift();

    if (arg === "--crawl") {
      crawlEnabled = true;
      continue;
    }

    if (arg === "--max-pages") {
      maxPages = args.shift();
      continue;
    }

    if (arg && arg.startsWith("--max-pages=")) {
      maxPages = arg.slice("--max-pages=".length);
      continue;
    }

    if (!url) {
      url = arg;
      continue;
    }

    throw new Error("Argomenti non riconosciuti. Usa solo URL, --crawl e --max-pages.");
  }

  return {
    url,
    crawl: crawlEnabled
      ? {
          enabled: true,
          maxPages,
        }
      : {
          enabled: false,
        },
  };
}

async function main() {
  const options = parseCliArgs(process.argv.slice(2));
  const rawTarget = options.url;

  if (!rawTarget) {
    console.error(
      "Uso: npm run scan -- https://esempio.com [--crawl] [--max-pages 5]"
    );
    process.exit(1);
  }

  const url = normalizeTargetUrl(rawTarget);
  const result = await runAccessibilityScan({ url, crawl: options.crawl });
  console.log(JSON.stringify(result, null, 2));
}

main().catch((error) => {
  console.error(error.message || "Scansione fallita.");
  process.exit(1);
});
