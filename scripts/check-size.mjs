import fs from 'node:fs';
import path from 'node:path';

const MAX_LINES = 400;
const SCAN_DIRS = ['src', 'server/src', 'server/scripts'];
const SOURCE_EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.jsx', '.css']);

function collectSourceFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectSourceFiles(fullPath));
    } else if (entry.isFile() && SOURCE_EXTENSIONS.has(path.extname(entry.name))) {
      files.push(fullPath);
    }
  }

  return files;
}

const files = SCAN_DIRS.flatMap((relDir) => collectSourceFiles(path.resolve(process.cwd(), relDir)));
const violations = [];

for (const filePath of files) {
  const contents = fs.readFileSync(filePath, 'utf8');
  const lineCount = contents.length === 0 ? 0 : contents.split(/\r?\n/).length;
  if (lineCount > MAX_LINES) {
    violations.push({
      file: path.relative(process.cwd(), filePath).replace(/\\/g, '/'),
      lines: lineCount,
    });
  }
}

if (violations.length > 0) {
  violations.sort((a, b) => b.lines - a.lines);
  console.error(`File size check failed: ${violations.length} file(s) exceed ${MAX_LINES} lines:`);
  for (const v of violations) {
    console.error(`  - ${v.file}: ${v.lines} lines`);
  }
  process.exit(1);
}

console.log(
  `File size check passed: all ${files.length} source files under ${SCAN_DIRS.join(', ')} are <= ${MAX_LINES} lines.`,
);
