# Plan - JSON Cleanup Sprint

## 1. Exact I/O Format
- **Input**: A JSON array of objects read from `stdin`.
- **Output**: A single JSON array printed to `stdout`.
- **Constraint**: No extra logging or `stdout` noise. Exactly the resulting JSON array.

## 2. Dedupe/Sort/Output Rules
Quoted from `RULES.txt` and `competition.yaml`:
> "It reads a JSON array of objects from stdin, keeps the first record for each id, sorts the surviving records by ascending numeric id with negatives handled numerically, and writes the resulting JSON array to stdout with every field preserved. Inputs are always valid, ids are safe integers, duplicates can carry different data, and empty arrays are allowed."

> "Correctness on every case: the first record for each id survives with all its fields intact, later duplicates carrying different data are dropped, negative and large safe-integer ids sort numerically rather than as strings, and an empty array returns an empty array."

## 3. Open Questions
- **Field Name for ID**: The rules refer to "id". Is the field always named exactly `"id"` (lowercase)? (Assumption: Yes).
- **ID Type**: "ids are safe integers". Are they guaranteed to be type `Number` in the JSON, or can they be `String` representations of integers? (Assumption: Handled by numeric conversion if necessary, but rules imply they are integers).
- **Formatting**: Should the output be minified or pretty-printed?
    - `RULES.txt` says: "exact stdout match is the correctness gate" (from user prompt) and "output that is exactly the resulting JSON array".
    - Standard competitive programming practice is usually minified or default `JSON.stringify(data)`. I will aim for a standard format and use `harness.js` to verify if I can find any reference. Since there's no reference data in the kit, I'll assume `JSON.stringify(result)`.

## 4. Approach
### Simplest Correct Approach (The "Solver")
1. Read all input from `stdin`.
2. `JSON.parse` the input.
3. Use a `Map` to track IDs:
   - Iterate through the array.
   - If `id` is not in the `Map`, add it: `map.set(item.id, item)`.
   - This automatically "keeps the first record" because we only set if not present.
4. Convert `Map.values()` to an array.
5. Sort the array using `a.id - b.id` (handles numeric sort, including negatives).
6. `JSON.stringify` and print to `stdout`.

### Speed/Optimization Considerations
- **Memory**: For very large inputs, reading the whole string into memory might hit the 512MB limit. If necessary, we could use a streaming JSON parser, but "one pass to index" is requested, and `JSON.parse` is usually fast enough for typical bounty limits.
- **Sorting**: Standard `Array.prototype.sort` is efficient.
- **Byte Count**: The solver code must be under 1000 characters. The simple approach is very compact.

## 5. Files to Create
1. `solver.js`: The actual cleanup program (Node.js).
2. `main.ts`: The entry point for the bounty. It will write the contents of `solver.js` to `/output/entry.txt`.
3. `harness.js`: Test runner that verifies `solver.js` against sample cases and measures performance.
4. `brute.js`: A reference implementation and test case generator for stress testing.
5. `CLAUDE.md`: Rule enforcement and local command reference.
