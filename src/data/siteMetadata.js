export const siteUrl = 'https://danielkolp.github.io'

export const personProfile = {
  name: 'Daniel Kolpakov',
  email: 'danielkolpakov00@gmail.com',
  location: 'Vancouver, BC, Canada',
  jobTitle: 'Web Developer and New Media Designer',
  description:
    'Vancouver-based web developer and new media designer focused on React, UX/UI, creative coding, AI integration, Three.js, and interactive web experiences.',
  knowsAbout: [
    'React',
    'Vite',
    'JavaScript',
    'UX/UI design',
    'Creative coding',
    'Three.js',
    'WebGL',
    'AI integration',
    'Interactive web experiences',
    'New media design',
  ],
}

export const defaultSeo = {
  title: 'Daniel Kolpakov | Vancouver React Developer & New Media Designer',
  description:
    'Vancouver portfolio of Daniel Kolpakov, a React web developer and new media designer building AI tools, Three.js experiments, and interactive UX.',
  image: `${siteUrl}/favicon.svg`,
}

export function absoluteUrl(path = '/') {
  if (/^https?:\/\//i.test(path)) return path
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${siteUrl}${normalizedPath}`
}
