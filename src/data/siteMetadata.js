export const siteUrl = 'https://danielkolp.github.io'

export const personProfile = {
  name: 'Daniel Kolpakov',
  email: 'danielkolpakov00@gmail.com',
  location: 'Vancouver, BC, Canada',
  jobTitle: 'Web Designer and Front-End Developer',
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
  title: 'Daniel Kolpakov | Web Designer & Front-End Developer in Vancouver',
  description:
    'Daniel Kolpakov is a Vancouver web designer and front-end developer. See his React projects, interactive web experiences, case studies and résumé.',
  image: `${siteUrl}/favicon.svg`,
}

export function absoluteUrl(path = '/') {
  if (/^https?:\/\//i.test(path)) return path
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${siteUrl}${normalizedPath}`
}
