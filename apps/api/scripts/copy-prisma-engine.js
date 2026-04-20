/* eslint-disable */
/**
 * Copia os arquivos gerados em <root>/node_modules/.prisma/client para
 * <apps/api>/node_modules/.prisma/client para que o bundle do webpack
 * consiga localizar o query engine nativo do Prisma em Windows.
 */
const fs = require('node:fs');
const path = require('node:path');

const here = __dirname;
const root = path.resolve(here, '..', '..', '..');
const source = path.join(root, 'node_modules', '.prisma', 'client');
const dest = path.resolve(here, '..', 'node_modules', '.prisma', 'client');

if (!fs.existsSync(source)) {
  console.warn(`[copy-prisma-engine] nao encontrou ${source}. Rode "yarn db:generate" antes.`);
  process.exit(0);
}

fs.mkdirSync(dest, { recursive: true });
let copied = 0;
let skipped = 0;
for (const file of fs.readdirSync(source)) {
  const from = path.join(source, file);
  const to = path.join(dest, file);
  try {
    fs.copyFileSync(from, to);
    copied++;
  } catch (err) {
    if (err.code === 'EBUSY' || err.code === 'EPERM') {
      skipped++;
      continue;
    }
    throw err;
  }
}

console.log(`[copy-prisma-engine] ${copied} copiados, ${skipped} em uso (OK se ja rodou antes)`);
