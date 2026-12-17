const fs = require('fs');
const { spawnSync } = require('child_process');
const path = require('path');
const { referenceCleanup, generateTestCases } = require('./brute.js');

const SOLVER_PATH = path.join(__dirname, 'solver.js');

function getByteAndCharCount(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const byteLength = Buffer.byteLength(content, 'utf-8');
  const charLength = content.length;
  return { byteLength, charLength, content };
}

function runSolverOnce(inputStr) {
  const start = process.hrtime.bigint();
  const res = spawnSync('node', [SOLVER_PATH], {
    input: inputStr,
    encoding: 'utf-8'
  });
  const end = process.hrtime.bigint();
  const durationMs = Number(end - start) / 1e6;

  if (res.error) {
    throw res.error;
  }
  if (res.status !== 0) {
    throw new Error(`Solver exited with code ${res.status}: ${res.stderr}`);
  }

  return { stdout: res.stdout, durationMs };
}

function main() {
  console.log('=== HARNESS: JSON Cleanup Sprint ===\n');

  // 1. Check byte count of solver.js
  const { byteLength, charLength } = getByteAndCharCount(SOLVER_PATH);
  console.log(`[1] File Size Checks:`);
  console.log(`    solver.js: ${byteLength} bytes, ${charLength} characters`);
  if (charLength > 1000 || byteLength > 1000) {
    console.error(`    ❌ FAILED: Exceeds 1000 byte/character cap!`);
    process.exit(1);
  } else {
    console.log(`    ✅ PASSED: Well within 1000 character limit (remaining: ${1000 - charLength} chars)\n`);
  }

  // 2. Correctness Testing over edge cases and generated suite
  console.log(`[2] Correctness Verification:`);
  const cases = generateTestCases(100, 42);
  let allMatched = true;

  for (let i = 0; i < cases.length; i++) {
    const inputStr = JSON.stringify(cases[i]);
    const expected = referenceCleanup(inputStr);
    const { stdout } = runSolverOnce(inputStr);

    if (stdout !== expected) {
      console.error(`    ❌ Discrepancy on test case #${i}:`);
      console.error(`       Expected: ${expected.slice(0, 100)}...`);
      console.error(`       Actual:   ${stdout.slice(0, 100)}...`);
      allMatched = false;
      break;
    }
  }

  if (allMatched) {
    console.log(`    ✅ PASSED: ${cases.length} cases verified byte-for-byte against reference.\n`);
  } else {
    process.exit(1);
  }

  // 3. Timing Benchmark over 3 runs on a larger synthetic dataset
  console.log(`[3] Performance Benchmark (3 runs on large dataset):`);
  // Generate a large dataset (~10,000 records with duplicate IDs)
  const rng = (s => () => (s = (s * 9301 + 49297) % 233280) / 233280)(999);
  const largeData = [];
  for (let i = 0; i < 10000; i++) {
    largeData.push({
      id: Math.floor(rng() * 5000) - 2500,
      name: `item_${i}`,
      score: rng() * 100,
      tags: ['a', 'b', 'c']
    });
  }
  const largeInput = JSON.stringify(largeData);

  const runs = [];
  for (let r = 1; r <= 3; r++) {
    const { durationMs } = runSolverOnce(largeInput);
    runs.push(durationMs);
    console.log(`    Run ${r}: ${durationMs.toFixed(2)} ms`);
  }

  runs.sort((a, b) => a - b);
  const medianTime = runs[1];
  console.log(`    Median duration (10k items): ${medianTime.toFixed(2)} ms\n`);

  console.log('=== All Harness Checks PASSED ===');
}

main();
