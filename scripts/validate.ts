// npm run validate [-- --maps]   lint all content; --maps prints each map with units.
import { CHAPTER_LIST } from '../src/content';
import { mapPicture, validateContent } from '../src/content/validate';

const errors = validateContent();
if (process.argv.includes('--maps')) for (const ch of CHAPTER_LIST) console.log(`\n${ch.id} — ${ch.title}\n${mapPicture(ch)}`);
if (errors.length) {
  console.error(`${errors.length} error(s):\n${errors.map((e) => `  ✗ ${e}`).join('\n')}`);
  process.exit(1);
}
console.log(`content ok — ${CHAPTER_LIST.length} chapters`);
