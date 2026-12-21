import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const BUDGET_KB = 150;
const assetsDir = path.resolve(process.cwd(), 'dist', 'assets');

if (!fs.existsSync(assetsDir)) {
  console.error(`Bundle budget check failed: ${assetsDir} does not exist. Run "npm run build" first.`);
  process.exit(1);
}

const jsFiles = fs
  .readdirSync(assetsDir)
  .filter((name) => name.endsWith('.js'))
  .sort();

if (jsFiles.length === 0) {
  console.error('Bundle budget check failed: no JavaScript bundles found in dist/assets/.');
  process.exit(1);
}

let totalRawBytes = 0;
let totalGzipBytes = 0;

for (const file of jsFiles) {
  const buf = fs.readFileSync(path.join(assetsDir, file));
  const gz = zlib.gzipSync(buf, { level: 9 });
  totalRawBytes += buf.length;
  totalGzipBytes += gz.length;
  console.log(
    `  ${file}: ${(buf.length / 1024).toFixed(2)} KB raw | ${(gz.length / 1024).toFixed(2)} KB gzip`
  );
}

const totalGzipKb = totalGzipBytes / 1024;
console.log(
  `Total JS: ${(totalRawBytes / 1024).toFixed(2)} KB raw | ${totalGzipKb.toFixed(2)} KB gzip (budget < ${BUDGET_KB} KB)`
);

if (totalGzipKb >= BUDGET_KB) {
  console.error(
    `FAIL: Initial gzipped JS (${totalGzipKb.toFixed(2)} KB) exceeds ${BUDGET_KB} KB budget.`
  );
  process.exit(1);
}

console.log(`PASS: Gzipped JS bundle is within the ${BUDGET_KB} KB production budget.`);
