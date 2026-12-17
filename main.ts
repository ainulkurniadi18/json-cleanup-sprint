import * as fs from 'fs';
import * as path from 'path';

const solverPath = path.join(__dirname, 'solver.js');
const solverCode = fs.readFileSync(solverPath, 'utf-8');

const outputDir = path.join(process.cwd(), 'output');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

fs.writeFileSync(path.join(outputDir, 'entry.txt'), solverCode, 'utf-8');
