import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { projectsData } from '../data/projects'
import { absoluteUrl, defaultSeo, personProfile, siteUrl } from '../data/siteMetadata'

const jsonLdScriptId = 'structured-data'

function upsertMeta(attribute, key, content) {
  if (!content) return

  let element = document.head.querySelector(`meta[${attribute}="${key}"]`)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.appendChild(element)
  }

  element.setAttribute('content', content)
}

function upsertLink(rel, href) {
  if (!href) return

  let element = document.head.querySelector(`link[rel="${rel}"]`)
  if (!element) {
    element = document.createElement('link')
    element.setAttribute('rel', rel)
    document.head.appendChild(element)
  }

  element.setAttribute('href', href)
}

function upsertJsonLd(graph) {
  let element = document.getElementById(jsonLdScriptId)
  if (!element) {
    element = document.createElement('script')
    element.id = jsonLdScriptId
    element.type = 'application/ld+json'
    document.head.appendChild(element)
  }

  element.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': graph,
  })
}

function truncateDescription(description) {
  if (!description) return defaultSeo.description
  if (description.length <= 158) return description

  return `${description.slice(0, 155).trim().replace(/[,.!?;:]+$/, '')}...`
}

function resolveProject(paramId) {
  const candidates = [paramId]
  if (paramId && paramId.length === 1) candidates.push(paramId.padStart(2, '0'))
  candidates.push(String(Number(paramId)))

  for (const candidate of candidates) {
    if (candidate && projectsData[candidate]) return projectsData[candidate]
  }

  return Object.values(projectsData).find((project) => project.id === paramId || project.id === String(Number(paramId)))
}

function buildBaseGraph() {
  const personId = `${siteUrl}/#daniel-kolpakov`
  const websiteId = `${siteUrl}/#website`

  return [
    {
      '@type': 'Person',
      '@id': personId,
      name: personProfile.name,
      url: `${siteUrl}/`,
      email: `mailto:${personProfile.email}`,
      jobTitle: personProfile.jobTitle,
      description: personProfile.description,
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Vancouver',
        addressRegion: 'BC',
        addressCountry: 'CA',
      },
      knowsAbout: personProfile.knowsAbout,
    },
    {
      '@type': 'WebSite',
      '@id': websiteId,
      name: 'Daniel Kolpakov Portfolio',
      url: `${siteUrl}/`,
      description: defaultSeo.description,
      inLanguage: 'en-CA',
      publisher: { '@id': personId },
    },
  ]
}

function getPageSeo(pathname) {
  // /about was a route with its own title, description and canonical. It is an
  // anchor on the front page now, so the home entry below describes it.
  if (pathname === '/resume') {
    return {
      title: 'Resume | Daniel Kolpakov, Vancouver Frontend Developer',
      description:
        'The resume of Daniel Kolpakov, a Vancouver frontend developer and product designer, read in the browser with every claim marked and linked to the work that backs it.',
      canonicalPath: '/resume',
      type: 'profile',
      image: defaultSeo.image,
      noindex: false,
      graph: [],
    }
  }

  if (pathname.startsWith('/project/')) {
    const projectId = pathname.split('/project/')[1]?.split('/')[0] ?? ''
    const project = resolveProject(projectId)

    if (project) {
      const canonicalPath = `/project/${project.id}`
      const isIndexable = Boolean(project.link && project.link !== '#') && !project.underConstruction

      return {
        title: `${project.title} Project | Daniel Kolpakov Portfolio`,
        description: truncateDescription(project.description || project.fullDescription),
        canonicalPath,
        type: 'article',
        image: project.image ? absoluteUrl(project.image) : defaultSeo.image,
        noindex: !isIndexable,
        graph: isIndexable
          ? [
              {
                '@type': 'SoftwareApplication',
                '@id': `${absoluteUrl(canonicalPath)}#software-application`,
                name: project.title,
                applicationCategory: 'WebApplication',
                operatingSystem: 'Web browser',
                url: project.link || absoluteUrl(canonicalPath),
                description: project.fullDescription || project.description,
                image: project.image ? absoluteUrl(project.image) : defaultSeo.image,
                dateCreated: project.year,
                keywords: project.technologies.join(', '),
                creator: { '@id': `${siteUrl}/#daniel-kolpakov` },
              },
              {
                '@type': 'CreativeWork',
                '@id': `${absoluteUrl(canonicalPath)}#portfolio-case-study`,
                name: `${project.title} case study`,
                url: absoluteUrl(canonicalPath),
                description: project.description,
                creator: { '@id': `${siteUrl}/#daniel-kolpakov` },
              },
            ]
          : [],
      }
    }
  }

  return {
    title: defaultSeo.title,
    description: defaultSeo.description,
    canonicalPath: '/',
    type: 'website',
    image: defaultSeo.image,
    noindex: false,
    graph: [],
  }
}

export default function Seo() {
  const { pathname } = useLocation()

  useEffect(() => {
    const seo = getPageSeo(pathname)
    const canonicalUrl = absoluteUrl(seo.canonicalPath)
    const graph = [...buildBaseGraph(), ...seo.graph]

    document.documentElement.lang = 'en-CA'
    document.title = seo.title

    upsertMeta('name', 'description', seo.description)
    upsertMeta('name', 'robots', seo.noindex ? 'noindex,follow' : 'index,follow')
    upsertMeta('name', 'author', personProfile.name)
    upsertMeta('name', 'theme-color', document.documentElement.dataset.theme === 'light' ? '#f4eee2' : '#181613')

    upsertMeta('property', 'og:site_name', 'Daniel Kolpakov Portfolio')
    upsertMeta('property', 'og:type', seo.type)
    upsertMeta('property', 'og:title', seo.title)
    upsertMeta('property', 'og:description', seo.description)
    upsertMeta('property', 'og:url', canonicalUrl)
    upsertMeta('property', 'og:image', seo.image)
    upsertMeta('property', 'og:locale', 'en_CA')

    upsertMeta('name', 'twitter:card', 'summary')
    upsertMeta('name', 'twitter:title', seo.title)
    upsertMeta('name', 'twitter:description', seo.description)
    upsertMeta('name', 'twitter:image', seo.image)

    upsertLink('canonical', canonicalUrl)
    upsertJsonLd(graph)
  }, [pathname])

  return null
}
