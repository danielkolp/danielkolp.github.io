import graffitiGame1 from '../assets/images/graffitigamenew1.png'
import cratesImg1 from '../assets/images/cratesgallery/cratesimg1.png'
import cratesImg2 from '../assets/images/cratesgallery/cratesimg2.png'

// Every entry is a line the resume claims, paired with where it came from.
// `claim` is matched against the flattened text of the PDF, so it has to be the
// wording on the page, whitespace aside. If a line has nothing concrete behind
// it, it stays off this list and stays unmarked on the page: that restraint is
// the point of the whole layer.
//
// A source is somewhere the reader can go check. `to` is a route on this site,
// `href` is off-site.
export const resumeEvidence = [
  {
    id: 'summary-stack',
    heading: "Where I've used this stack",
    claim: "I build responsive client websites and React interfaces.",
    sources: [
      {
        title: 'Prompt Engine',
        detail: "React on the front end and a Node backend that calls Groq. The case study links to a live demo.",
        to: '/project/05',
      },
      {
        title: 'Council',
        detail: 'React and Vite on the front, Express on the back, running six AI characters at once.',
        to: '/project/06',
      },
      { title: 'Crates', detail: 'A React app that runs on the YouTube Data API.', to: '/project/02' },
    ],
  },
  {
    id: 'summary-design-dev',
    heading: 'API and mobile layout examples',
    claim: "API integration, mobile layout fixes and testing across desktop and mobile",
    image: cratesImg1,
    sources: [
      {
        title: 'Crates',
        detail: 'The swipe queue, search cache and API request handling are linked in the case study.',
        to: '/project/02',
      },
      {
        title: 'Freelance site work',
        detail: 'Mobile landing page and pricing revisions on a live product website.',
        to: '/#client-work',
      },
    ],
  },
  {
    id: 'skills-frontend',
    heading: 'What I use day to day',
    claim: 'HTML5, CSS3, JavaScript, TypeScript, React, Next.js, Tailwind CSS, responsive design',
    sources: [
      { title: 'This site', detail: "React, Vite and Tailwind, including the viewer you're reading this in.", to: '/' },
      {
        title: 'Prompt Engine',
        detail: 'The input is a set of pills for goals, constraints, style and format instead of one big text box.',
        to: '/project/05',
      },
    ],
  },
  {
    id: 'skills-creative',
    heading: 'The 3D and motion stuff',
    claim: "GSAP, Three.js, Web Audio API",
    image: graffitiGame1,
    sources: [
      {
        title: 'Graffiti Game',
        detail:
          'A Three.js world you walk around in. I rigged the character in Blender and pulled the animations from Mixamo, which was my first time touching either one.',
        to: '/project/01',
      },
      {
        title: 'This site',
        detail:
          'The name in the header uses WebGL to warp under the cursor; the site also includes a click splash and a theme wipe.',
        to: '/',
      },
    ],
  },
  {
    id: 'skills-backend',
    heading: 'The API work, and what it had to work around',
    claim: "REST APIs, API integration, Supabase, SQL, MongoDB",
    image: cratesImg1,
    sources: [
      {
        title: 'Crates',
        detail:
          'YouTube gives you 10,000 quota units a day and one search costs 100, so I load searches one at a time instead of firing six off up front.',
        to: '/project/02',
      },
      {
        title: 'Council',
        detail: 'An Express backend that handles the JSON generation, prompt-injection guards, cooldowns and token logging.',
        to: '/project/06',
      },
    ],
  },
  {
    id: 'skills-design',
    heading: "There's an actual file behind this",
    claim: "Figma, UI/UX design, wireframing, prototyping, Adobe Illustrator, Adobe Photoshop",
    sources: [
      {
        title: 'Council design system',
        detail: 'See the prototype’s topic setup, roster, and debate screens.',
        to: '/project/06#project-gallery',
      },
      { title: 'Council', detail: 'The case study explains how I designed the characters and interaction.', to: '/project/06' },
    ],
  },
  {
    id: 'skills-platforms',
    heading: 'How this stuff gets deployed',
    claim: 'Git, GitHub, Vercel, Squarespace, Chrome DevTools',
    sources: [
      { title: 'This site', detail: 'Builds and deploys from GitHub Actions every time I push.', to: '/' },
      {
        title: 'Graffiti Game',
        detail: 'The multiplayer backend runs on Render, and the fact that it wipes state on a timer is what makes the graffiti fade.',
        to: '/project/01',
      },
    ],
  },
  {
    id: 'skills-additional',
    heading: 'You can check this on the site itself',
    claim: "accessibility, performance optimization, SEO, structured data, CMS",
    sources: [
      {
        title: 'This site',
        detail: 'Every route ships its own title, description, canonical and JSON-LD, generated at build time.',
        to: '/',
      },
      {
        title: 'This viewer',
        detail: 'The PDF engine is a separate chunk that only downloads on this page, and you can get through the highlights with a keyboard.',
        to: '/resume',
      },
    ],
  },
  {
    id: 'education',
    heading: 'What I actually did there',
    claim: 'New Media Design and Web Development Diploma, British Columbia Institute of Technology',
    sources: [
      {
        title: 'About me',
        detail: 'Frontend, UI/UX, branding, motion graphics and 3D, which is why my work sits on both sides of design and code.',
        // Was '/about'. That route is gone; the block it pointed at is now a
        // section on the front page.
        to: '/#about',
      },
    ],
  },
  {
    id: 'freelance-projects',
    heading: 'My freelance work',
    claim: "Updated a client landing page so visitors could start a trial on mobile without scrolling.",
    sources: [
      { title: 'Freelance website case', detail: 'A real client project: landing page, mobile layout, pricing and trial copy.', to: '/#client-work' },
    ],
  },
  {
    id: 'projects-line',
    heading: "There's a write-up for each one",
    claim: 'Crates and Prompt Engine',
    sources: [
      { title: 'Crates', detail: 'Music discovery that ranks underground tracks by how buried they are.', to: '/project/02' },
      { title: 'Prompt Engine', detail: 'Turns a rough idea into a structured prompt.', to: '/project/05' },
    ],
  },
  {
    id: 'proj-shipped',
    heading: 'From a brief to a build',
    claim: "Build responsive pages and reusable sections based on client requirements",
    sources: [
      {
        title: 'Freelance website case',
        detail: "A live marketing page updated in response to client feedback.",
        to: '/#client-work',
      },
      { title: 'Crates', detail: 'A personal example of turning a discovery problem into a keep-or-skip flow.', to: '/project/02' },
    ],
  },
  {
    id: 'proj-react',
    heading: 'What I actually built with it',
    claim: "Crates: Built a React music discovery interface with API search, filters and an embedded player.",
    image: cratesImg1,
    sources: [
      {
        title: 'Crates',
        detail: 'A swipe deck, a Gem Score out of ten, and confidence badges that admit when the metadata is guessing.',
        to: '/project/02',
      },
    ],
  },
  {
    id: 'proj-animation',
    heading: 'The part that took longest to get right',
    claim: "motion and interaction, QA, and deployment workflows",
    image: graffitiGame1,
    sources: [
      {
        title: 'Graffiti Game',
        detail:
          'The first version only drew your stroke after you let go, and it felt disconnected. Previewing it live and baking it onto the wall when you release is what fixed it.',
        to: '/project/01',
      },
    ],
  },
  {
    id: 'proj-api',
    heading: 'Saving and revisiting discoveries',
    claim: "Crates: Added a separate track browsing view and local saves so listeners could revisit finds.",
    image: cratesImg2,
    sources: [
      {
        title: 'Crates',
        detail:
          "A dedicated swipe queue tracks which tracks have already been seen; local saves let listeners revisit finds.",
        to: '/project/02',
      },
    ],
  },
  {
    id: 'proj-figma',
    heading: 'Reusable UI and web quality',
    claim: "reusable components and web accessibility.",
    sources: [
      {
        title: 'Freelance website case',
        detail: 'Revisions to a live marketing site based on the trial flow and client feedback.',
        to: '/#client-work',
      },
      { title: 'This résumé viewer', detail: 'Keyboard-accessible highlights and image preview controls.', to: '/resume' },
    ],
  },
  {
    id: 'proj-responsive',
    heading: "Built for the screen it's meant for",
    claim: "Tested the deployed layout at mobile and desktop widths.",
    sources: [
      { title: 'Freelance website case', detail: 'Mobile and desktop QA on a deployed marketing website.', to: '/#client-work' },
      { title: 'This viewer', detail: 'Fits the whole page on a desktop and switches to fit-width on a phone.', to: '/resume' },
    ],
  },
  {
    id: 'portfolio-build',
    heading: 'This page is the example',
    claim: "Built with React, Vite, Tailwind CSS, and GSAP",
    sources: [
      {
        title: 'This viewer',
        detail:
          'pdf.js draws the page onto a canvas, and this highlight layer sits on the text above it, so the marks stay on the words at any zoom.',
        to: '/resume',
      },
      { title: 'The rest of the site', detail: 'Same stack, same repo.', to: '/' },
    ],
  },
  {
    id: 'portfolio-motion',
    heading: 'A couple of specific ones',
    claim: "including custom transitions, motion effects, responsive layouts, and interactive elements.",
    sources: [
      { title: 'Light and dark', detail: 'The theme switch is a circular wipe that starts from the button you pressed.', to: '/' },
      {
        title: 'The home page',
        detail: 'Every line of the hero slides up out of its own clipped box, and the name warps where your cursor crosses it.',
        to: '/',
      },
    ],
  },
  {
    id: 'portfolio-casestudies',
    heading: 'Read one and see',
    claim: "Added individual project pages, page metadata and a sitemap",
    sources: [
      {
        title: 'Council',
        detail: 'The longest one. Why an AI that agrees with everything is the problem, and how I built the characters to break that.',
        to: '/project/06',
      },
      { title: 'Crates', detail: 'Includes the confidence system, and why showing uncertainty beat faking precision.', to: '/project/02' },
    ],
  },
]

export const evidenceById = new Map(resumeEvidence.map((entry) => [entry.id, entry]))
