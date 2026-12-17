const fs = require('fs');

const input = fs.readFileSync(0, 'utf-8');
if (!input.trim()) {
  process.stdout.write('[]');
  process.exit(0);
}

const data = JSON.parse(input);
const map = new Map();

for (let i = 0; i < data.length; i++) {
  const item = data[i];
  if (!map.has(item.id)) {
    map.set(item.id, item);
  }
}

const result = Array.from(map.values());
result.sort((a, b) => (a.id < b.id ? -1 : 1));

process.stdout.write(JSON.stringify(result));
