import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const TARGET_DIRS = ['server/src', 'client/src'];

const RULES = [
  {
    id: 'NO_DANGEROUS_INNER_HTML',
    regex: /dangerouslySetInnerHTML/,
    severity: 'HIGH',
    description: 'Potential Stored XSS via dangerouslySetInnerHTML',
  },
  {
    id: 'NO_RAW_SQL_UNSAFE',
    regex: /\$(queryRawUnsafe|executeRawUnsafe)\s*\(/,
    severity: 'HIGH',
    description: 'SQL Injection risk via Prisma *RawUnsafe',
  },
  {
    id: 'NO_DYNAMIC_EVAL',
    regex: /\beval\s*\(/,
    severity: 'HIGH',
    description: 'Arbitrary code execution via eval()',
  },
  {
    id: 'NO_HARDCODED_PRIVATE_KEY',
    regex: /-----BEGIN (RSA |EC )?PRIVATE KEY-----/,
    severity: 'CRITICAL',
    description: 'Hardcoded private cryptographic key in source',
  },
];

function walkFiles(dir, acc = []) {
  const full = path.join(ROOT, dir);
  if (!fs.existsSync(full)) return acc;
  for (const entry of fs.readdirSync(full, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === '__tests__') {
      continue;
    }
    const rel = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(rel, acc);
    } else if (/\.(ts|tsx|js|mjs)$/.test(entry.name)) {
      acc.push(rel);
    }
  }
  return acc;
}

const findings = [];
const scannedFiles = TARGET_DIRS.flatMap((d) => walkFiles(d));

for (const relPath of scannedFiles) {
  const lines = fs.readFileSync(path.join(ROOT, relPath), 'utf8').split(/\r?\n/);
  lines.forEach((line, idx) => {
    for (const rule of RULES) {
      if (rule.regex.test(line)) {
        findings.push({
          rule: rule.id,
          severity: rule.severity,
          file: `${relPath}:${idx + 1}`,
          description: rule.description,
        });
      }
    }
  });
}

const appTsPath = path.join(ROOT, 'server/src/app.ts');
if (fs.existsSync(appTsPath)) {
  const appSource = fs.readFileSync(appTsPath, 'utf8');
  if (!appSource.includes("disable('x-powered-by')")) {
    findings.push({
      rule: 'EXPRESS_X_POWERED_BY_ENABLED',
      severity: 'MEDIUM',
      file: 'server/src/app.ts',
      description: 'Express X-Powered-By header should be disabled',
    });
  }
}

console.log(`[security-scan] Audited ${scannedFiles.length} source files across client & server.`);
if (findings.length > 0) {
  console.error(`[security-scan] FAILED with ${findings.length} finding(s):`);
  for (const f of findings) {
    console.error(`  - [${f.severity}] ${f.rule} at ${f.file}: ${f.description}`);
  }
  process.exit(1);
}

console.log('[security-scan] PASSED — 0 SAST findings detected.');
