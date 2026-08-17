// Screenshot harness for the home page design audit.
// Usage: node scripts/shoot.mjs <label>   (label = baseline | after | ...)
import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'

const label = process.argv[2] ?? 'shot'
const base = process.env.SHOOT_URL ?? 'http://localhost:5173/'
const outDir = `screenshots/${label}`
await mkdir(outDir, { recursive: true })

const widths = [
  { name: 'desktop', w: 1440, h: 900 },
  { name: 'laptop', w: 1100, h: 820 },
  { name: 'tablet', w: 768, h: 1024 },
  { name: 'mobile', w: 390, h: 844 },
]

const browser = await chromium.launch()

async function shoot(page, file, { fullPage = false } = {}) {
  await page.screenshot({ path: `${outDir}/${file}.png`, fullPage })
  console.log('  wrote', `${outDir}/${file}.png`)
}

// Scroll through the page in steps so IntersectionObserver-driven `.reveal`
// sections animate in before a full-page capture, then return to top.
async function revealAll(page) {
  await page.evaluate(async () => {
    const step = window.innerHeight * 0.8
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y)
      await new Promise((r) => setTimeout(r, 180))
    }
    window.scrollTo(0, 0)
    await new Promise((r) => setTimeout(r, 250))
  })
}

for (const { name, w, h } of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 })
  const page = await ctx.newPage()
  await page.goto(base, { waitUntil: 'networkidle' })
  // Let the sphere lazy-load (requestIdleCallback) and settle a couple morph beats.
  await page.waitForTimeout(2600)
  await shoot(page, `${name}-hero`)
  await revealAll(page)
  await shoot(page, `${name}-full`, { fullPage: true })
  // Capture a later morph beat on desktop/laptop so we see a logo formation.
  if (name === 'desktop' || name === 'laptop') {
    await page.waitForTimeout(3200)
    await shoot(page, `${name}-hero-morph`)
  }
  await ctx.close()
}

// Reduced-motion pass (desktop).
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: 'reduce' })
  const page = await ctx.newPage()
  await page.goto(base, { waitUntil: 'networkidle' })
  await page.waitForTimeout(2000)
  await shoot(page, 'desktop-hero-reducedmotion')
  await ctx.close()
}

await browser.close()
console.log('done:', label)
