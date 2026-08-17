// Verifies that every claim in src/data/resumeEvidence.js still appears in the
// resume PDF.
//
// Why this exists: markClaims() matches each claim as a substring of the
// flattened page text and silently skips anything it cannot find. Re-export the
// resume with one reworded bullet and that line just stops being highlighted —
// no error, no warning, nothing in the console. The failure is invisible until
// somebody notices a mark missing. Run this after replacing the PDF.
//
//   npm run check:resume
//
// Exits non-zero if any claim no longer matches, so it can gate a build.

import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, resolve } from 'node:path'

const require = createRequire(import.meta.url)
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')

const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs')
// pdf.js imports this specifier itself, so it has to be a file:// URL — a bare
// Windows path (`D:\…`) is rejected by the ESM loader as an unknown protocol.
pdfjs.GlobalWorkerOptions.workerSrc = pathToFileURL(
  require.resolve('pdfjs-dist/legacy/build/pdf.worker.mjs'),
).href

// The data module imports PNGs for the evidence cards, which Vite resolves and
// Node cannot. Only `id` and `claim` matter here, so the asset imports and the
// `image:` fields are stripped and the rest is imported as a data URL — no temp
// file dropped in the repo.
const evidenceSource = readFileSync(resolve(root, 'src/data/resumeEvidence.js'), 'utf8')
  .split('\n')
  .filter((line) => !line.startsWith('import '))
  .join('\n')
  .replace(/^\s*image:\s*\w+,\s*$/gm, '')

const { resumeEvidence } = await import(
  `data:text/javascript,${encodeURIComponent(evidenceSource)}`
)

// Mirrors markClaims(): runs are joined with a space, except before a run that
// opens with punctuation — pdf.js emits ", British Columbia…" as its own run,
// and joining that with a space would put a space before the comma and break an
// otherwise exact match.
function flatten(runs) {
  let flat = ''
  for (const text of runs) {
    if (!text) continue
    const startsWithPunctuation = /^[,.;:!?')\]]/.test(text)
    if (flat.length && !/\s$/.test(flat) && !startsWithPunctuation) flat += ' '
    flat += text
  }
  return flat.replace(/\s+/g, ' ').trim().toLowerCase()
}

const pdfPath = resolve(root, 'src/assets/DanielKolpakovFrontEndResume.pdf')
const doc = await pdfjs.getDocument({
  data: new Uint8Array(readFileSync(pdfPath)),
}).promise

let haystack = ''
for (let page = 1; page <= doc.numPages; page += 1) {
  const content = await (await doc.getPage(page)).getTextContent()
  haystack += ` ${flatten(content.items.map((item) => item.str))}`
}

const missing = resumeEvidence.filter(
  (entry) => !haystack.includes(entry.claim.replace(/\s+/g, ' ').trim().toLowerCase()),
)

const matched = resumeEvidence.length - missing.length
console.log(`${matched}/${resumeEvidence.length} claims match ${pathToFileURL(pdfPath).pathname}`)

if (missing.length) {
  console.log('\nThese claims are no longer in the PDF and will not be highlighted:\n')
  for (const entry of missing) {
    console.log(`  ${entry.id}`)
    console.log(`    ${entry.claim}\n`)
  }
  console.log('Fix: reword the `claim` string to the wording now on the page, or drop the entry.')
  process.exit(1)
}
