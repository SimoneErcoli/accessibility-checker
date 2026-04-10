const { normalizeTargetUrl, runAccessibilityScan } = require("./scanner");

async function main() {
  const rawTarget = process.argv[2];

  if (!rawTarget) {
    console.error("Uso: npm run scan -- https://esempio.com");
    process.exit(1);
  }

  const url = normalizeTargetUrl(rawTarget);
  const result = await runAccessibilityScan({ url });
  console.log(JSON.stringify(result, null, 2));
}

main().catch((error) => {
  console.error(error.message || "Scansione fallita.");
  process.exit(1);
});
