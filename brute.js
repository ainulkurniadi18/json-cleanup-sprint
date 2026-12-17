const fs = require('fs');
const { spawnSync } = require('child_process');

// 1. Reference Implementation (Brute)
function referenceCleanup(jsonString) {
  if (!jsonString || !jsonString.trim()) return '[]';
  const records = JSON.parse(jsonString);
  const seen = new Set();
  const result = [];
  for (const record of records) {
    if (!seen.has(record.id)) {
      seen.add(record.id);
      result.push(record);
    }
  }
  result.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  return JSON.stringify(result);
}

// 2. Seeded Pseudo-Random Number Generator (PRNG)
function createPRNG(seed = 123456789) {
  let s = seed;
  return function () {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

// 3. Test Generator
function generateTestCases(count = 50, seed = 42) {
  const rng = createPRNG(seed);
  const cases = [];

  // Deterministic edge cases first
  cases.push([]); // Empty array
  cases.push([{ id: 1, name: 'single' }]);
  cases.push([
    { id: 2, val: 'second' },
    { id: 1, val: 'first' }
  ]);
  cases.push([
    { id: 10, data: 'first_10', extra: { a: 1 } },
    { id: 10, data: 'second_10', extra: { b: 2 } }, // duplicate id carrying different data
    { id: -5, data: 'neg_5' }, // negative id
    { id: Number.MAX_SAFE_INTEGER, data: 'max_safe' }, // large safe integer
    { id: Number.MIN_SAFE_INTEGER, data: 'min_safe' }, // negative large safe integer
    { id: 0, data: 'zero', unicode: '🚀 JSON Cleanup ✨' }
  ]);

  const unicodeChars = ['😀', '🔥', '✨', '日本語', 'Криллица', 'hello', '\\"quotes\\"', '\n\t'];

  // Random stress cases
  for (let i = 0; i < count; i++) {
    const len = Math.floor(rng() * 100);
    const arr = [];
    const poolSize = Math.max(1, Math.floor(len / 2)); // guarantee duplicates

    for (let j = 0; j < len; j++) {
      let id;
      const typeChoice = rng();
      if (typeChoice < 0.2) {
        // Small negatives & positives
        id = Math.floor(rng() * poolSize) - Math.floor(poolSize / 2);
      } else if (typeChoice < 0.4) {
        // Large safe integers
        const sign = rng() < 0.5 ? -1 : 1;
        id = sign * (Number.MAX_SAFE_INTEGER - Math.floor(rng() * 1000));
      } else {
        id = Math.floor(rng() * poolSize);
      }

      const record = {
        id: id,
        idx: j,
        str: unicodeChars[Math.floor(rng() * unicodeChars.length)],
        nested: {
          val: rng(),
          arr: [1, 2, rng() < 0.5 ? 'a' : null]
        },
        bool: rng() < 0.5
      };

      if (rng() < 0.3) {
        record.extraField = `diff_data_${j}`;
      }

      arr.push(record);
    }
    cases.push(arr);
  }

  return cases;
}

// 4. Stress Test Runner
function runStressTest(solverPath = './solver.js', caseCount = 100) {
  const testCases = generateTestCases(caseCount);
  console.log(`Running stress test over ${testCases.length} test cases...`);

  let passed = 0;
  for (let i = 0; i < testCases.length; i++) {
    const inputStr = JSON.stringify(testCases[i]);
    const expected = referenceCleanup(inputStr);

    const child = spawnSync('node', [solverPath], {
      input: inputStr,
      encoding: 'utf-8'
    });

    if (child.error) {
      console.error(`Case #${i} failed to execute solver:`, child.error);
      return false;
    }

    const actual = child.stdout;
    if (actual !== expected) {
      console.error(`❌ DISCREPANCY on test case #${i}:`);
      console.error('Input:', inputStr.slice(0, 200));
      console.error('Expected:', expected.slice(0, 200));
      console.error('Actual:  ', actual.slice(0, 200));
      return false;
    }
    passed++;
  }

  console.log(`✅ All ${passed} test cases matched reference output byte-for-byte!`);
  return true;
}

if (require.main === module) {
  const success = runStressTest();
  process.exit(success ? 0 : 1);
}

module.exports = {
  referenceCleanup,
  generateTestCases,
  runStressTest
};
