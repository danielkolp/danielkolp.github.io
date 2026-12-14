const fs = require('node:fs')
const path = require('node:path')

const distDir = path.resolve(__dirname, '..', 'dist')
const indexPath = path.join(distDir, 'index.html')
const siteUrl = 'https://danielkolp.github.io'
const defaultImage = `${siteUrl}/favicon.svg`

// No 'about' shell: /about is not a route any more. The About block lives on
// the front page, which the root index.html already describes.
const routes = [
  {
    path: 'resume',
    heading: 'Daniel Kolpakov’s résumé',
    title: 'Resume | Daniel Kolpakov, Vancouver Frontend Developer',
    description:
      'The resume of Daniel Kolpakov, a Vancouver frontend developer and product designer, read in the browser with every claim marked and linked to the work that backs it.',
    type: 'profile',
  },
  {
    path: 'project/07',
    heading: 'Euroflo',
    title: 'Euroflo Open-Source Demo | Daniel Kolpakov Portfolio',
    description: 'Euroflo is an open-source demo of a mobile-friendly contractor workflow, from job request to invoice.',
    type: 'article',
  },
  {
    path: 'project/08',
    heading: 'Domino',
    title: 'Domino Trivia Game | Daniel Kolpakov Portfolio',
    description: 'Domino is a hard trivia game where the answer you type decides what question you get next.',
    type: 'article',
  },
  {
    path: 'project/06',
    heading: 'Council',
    title: 'Council Project | Daniel Kolpakov Portfolio',
    description:
      'Council is a multi-persona AI debate app where flawed characters argue over your ideas instead of politely agreeing.',
    type: 'article',
  },
  {
    path: 'project/05',
    heading: 'Prompt Engine',
    title: 'Prompt Engine Project | Daniel Kolpakov Portfolio',
    description:
      'Prompt Engine is an AI-powered prompt builder for turning rough ideas into structured, reusable prompts for better AI outputs.',
    type: 'article',
  },
  {
    path: 'project/02',
    heading: 'Crates',
    title: 'Crates Project | Daniel Kolpakov Portfolio',
    description:
      'Crates is a React music discovery app that ranks underground tracks with YouTube data, engagement signals, and rarity scoring.',
    type: 'article',
  },
  {
    path: 'project/01',
    heading: 'Graffiti Game',
    title: 'Graffiti Game Project | Daniel Kolpakov Portfolio',
    description:
      'Graffiti Game is a browser-based Three.js project with 3D movement, multiplayer sync, and real-time wall drawing mechanics.',
    type: 'article',
  },
]

function replaceTag(html, regex, replacement) {
  return html.replace(regex, replacement)
}

function renderRouteHtml(baseHtml, route) {
  const canonicalUrl = `${siteUrl}/${route.path}`
  let html = baseHtml

  html = replaceTag(html, /<title>.*?<\/title>/, `<title>${route.title}</title>`)
  html = replaceTag(html, /<meta name="description" content=".*?" \/>/, `<meta name="description" content="${route.description}" />`)
  html = replaceTag(html, /<link rel="canonical" href=".*?" \/>/, `<link rel="canonical" href="${canonicalUrl}" />`)
  html = replaceTag(html, /<meta property="og:type" content=".*?" \/>/, `<meta property="og:type" content="${route.type}" />`)
  html = replaceTag(html, /<meta property="og:title" content=".*?" \/>/, `<meta property="og:title" content="${route.title}" />`)
  html = replaceTag(html, /<meta property="og:description" content=".*?" \/>/, `<meta property="og:description" content="${route.description}" />`)
  html = replaceTag(html, /<meta property="og:url" content=".*?" \/>/, `<meta property="og:url" content="${canonicalUrl}" />`)
  html = replaceTag(html, /<meta property="og:image" content=".*?" \/>/, `<meta property="og:image" content="${defaultImage}" />`)
  html = replaceTag(html, /<meta name="twitter:card" content=".*?" \/>/, '<meta name="twitter:card" content="summary" />')
  html = replaceTag(html, /<meta name="twitter:title" content=".*?" \/>/, `<meta name="twitter:title" content="${route.title}" />`)
  html = replaceTag(html, /<meta name="twitter:description" content=".*?" \/>/, `<meta name="twitter:description" content="${route.description}" />`)
  html = replaceTag(html, /<meta name="twitter:image" content=".*?" \/>/, `<meta name="twitter:image" content="${defaultImage}" />`)

  return html
}

// Include the same core content and links before React loads. Keep this summary
// inside the mount node so React replaces it with the existing interactive UI.
function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char])
}

function addStaticContent(html, route) {
  const summary = route
    ? `<h1>${escapeHtml(route.heading)}</h1><p>${escapeHtml(route.description)}</p><p><a href="/">Daniel Kolpakov’s portfolio</a></p>`
    : `<h1>Daniel Kolpakov</h1><p>Web designer and front-end developer in Vancouver, BC.</p><p><a href="/resume">View my résumé</a></p>
      <h2>Selected work</h2><ul>${routes.filter(({ path }) => path.startsWith('project/')).map((project) =>
        `<li><a href="/${project.path}">${escapeHtml(project.heading)}</a>: ${escapeHtml(project.description)}</li>`).join('')}</ul>`
  const mount = '<div id="root"></div>'
  if (!html.includes(mount)) throw new Error('Missing app mount for static portfolio content.')
  return html.replace(mount, () => `<div id="root"><main aria-label="Portfolio" style="max-width:42rem;margin:2rem auto;padding:0 1rem;">${summary}</main></div>`)
}

const baseHtml = fs.readFileSync(indexPath, 'utf8')
fs.writeFileSync(indexPath, addStaticContent(baseHtml))

for (const route of routes) {
  const routeDir = path.join(distDir, ...route.path.split('/'))
  fs.mkdirSync(routeDir, { recursive: true })
  fs.writeFileSync(path.join(routeDir, 'index.html'), addStaticContent(renderRouteHtml(baseHtml, route), route))
}

console.log(`Generated static portfolio content for ${routes.length + 1} pages.`)
