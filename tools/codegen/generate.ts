import { readdir, writeFile } from 'node:fs/promises';
import { resolve, dirname, basename, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@hey-api/openapi-ts';

const __dirname = dirname(fileURLToPath(import.meta.url));
const SPECS_DIR = resolve(__dirname, '../../packages/api-clients/specs');
const OUT_DIR = resolve(__dirname, '../../packages/api-clients/src');

const INDEX_TEMPLATE = `// Hand-written barrel — survives codegen.
export * from './hooks';
export * from './types.gen';
export * from './services.gen';
`;

const main = async () => {
  const files = await readdir(SPECS_DIR);
  const specs = files.filter((f) => f.endsWith('.openapi.yaml') || f.endsWith('.openapi.yml'));

  if (specs.length === 0) {
    console.error(`No specs found in ${SPECS_DIR}`);
    process.exit(1);
  }

  for (const spec of specs) {
    const name = basename(spec, '.openapi' + extname(spec));
    const input = resolve(SPECS_DIR, spec);
    const output = resolve(OUT_DIR, name);

    console.log(`▸ Generating ${name} from ${spec}`);

    await createClient({
      client: 'legacy/fetch',
      input,
      output: { path: output, format: 'prettier' },
    });

    await writeFile(resolve(output, 'index.ts'), INDEX_TEMPLATE);
  }

  console.log('✓ Codegen complete');
  console.log('  Hand-written hooks.ts and index.ts in each package are preserved.');
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
