import * as fs from 'fs';
import * as path from 'path';

const solverPath = path.join(__dirname, 'solver.js');
const solverCode = fs.readFileSync(solverPath, 'utf-8');

const outputDir = path.join(process.cwd(), 'output');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

const entryPath = path.join(outputDir, 'entry.txt');
fs.writeFileSync(entryPath, solverCode, 'utf-8');
process.stderr.write(`wrote ${entryPath} (${solverCode.length} bytes)\n`);
