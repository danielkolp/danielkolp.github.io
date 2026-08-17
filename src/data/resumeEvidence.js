import promptEngine1 from '../assets/images/promptenginegallery/promptengine1.png'
import graffitiGame1 from '../assets/images/graffitigamenew1.png'
import cratesImg1 from '../assets/images/cratesgallery/cratesimg1.png'
import cratesImg2 from '../assets/images/cratesgallery/cratesimg2.png'
import councilImg1 from '../assets/images/councilgallery/councilimg1.png'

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
    claim:
      'focused on building polished, responsive digital experiences with React, JavaScript, TypeScript, Tailwind CSS, and modern web APIs',
    sources: [
      {
        title: 'Prompt Engine',
        detail: "React on the front end with Groq and Llama 70B behind it. It's live, not a mockup.",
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
    heading: 'I did the design and the build on this one',
    claim: 'Combines frontend development with UI/UX design, creative problem-solving, and strong visual attention to detail',
    image: councilImg1,
    sources: [
      {
        title: 'Council',
        detail: 'I drew the design system and every screen in Figma first, then built the app from it.',
        to: '/project/06',
      },
      {
        title: 'The Figma file',
        detail: "It's public, so you can compare what I designed against what actually shipped.",
        href: 'https://www.figma.com/design/1WABdDN1EwMtr6vMkjJtko/The-Council-%E2%80%94-Design-System---Screens?node-id=3-4&t=rztgH2L7aaBHPvu1-1',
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
    claim: 'GSAP, Three.js, Web Audio API, interactive animation, motion design',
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
          'The name in the header is drawn in WebGL, so it warps under your cursor. I wrote that shader, the click splash and the theme wipe by hand.',
        to: '/',
      },
    ],
  },
  {
    id: 'skills-backend',
    heading: 'The API work, and what it had to work around',
    claim: 'REST APIs, API integration, MongoDB, SQL, Supabase',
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
    claim: 'Figma, Adobe Illustrator, Adobe Photoshop, UI/UX design, wireframing, prototyping',
    sources: [
      {
        title: 'Council design system',
        detail: 'The components and screens, published so anyone can open it.',
        href: 'https://www.figma.com/design/1WABdDN1EwMtr6vMkjJtko/The-Council-%E2%80%94-Design-System---Screens?node-id=3-4&t=rztgH2L7aaBHPvu1-1',
      },
      { title: 'Council', detail: 'The case study covers what changed between the file and the build.', to: '/project/06' },
    ],
  },
  {
    id: 'skills-platforms',
    heading: 'How this stuff gets deployed',
    claim: 'Git, GitHub, Vercel, Squarespace, WordPress, Chrome DevTools',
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
    claim: 'SEO, performance optimization, structured data, accessibility, content management systems',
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
    heading: 'When I built them',
    claim: 'Continue developing independent portfolio projects to expand technical, visual, and product-design capabilities.',
    sources: [
      { title: 'Council and Prompt Engine', detail: 'Both from 2026.', to: '/project/06' },
      { title: 'Crates and Graffiti Game', detail: 'Both from 2025.', to: '/project/02' },
    ],
  },
  {
    id: 'projects-line',
    heading: "There's a write-up for each one",
    claim: 'Crates, Council, Prompt Engine, Graffiti Game',
    sources: [
      { title: 'Crates', detail: 'Music discovery that ranks underground tracks by how buried they are.', to: '/project/02' },
      { title: 'Council', detail: 'A room of AI characters built to disagree with your idea.', to: '/project/06' },
      { title: 'Prompt Engine', detail: 'Turns a rough idea into a structured prompt.', to: '/project/05' },
      { title: 'Graffiti Game', detail: 'A multiplayer 3D world you spray paint.', to: '/project/01' },
    ],
  },
  {
    id: 'proj-shipped',
    heading: 'The whole process is written up',
    claim:
      'Designed and developed original digital products and interactive web experiences from initial concept through deployment.',
    sources: [
      {
        title: 'Council',
        detail: "Problem, research, design process, decisions, outcome, and the parts I'd change.",
        to: '/project/06',
      },
      { title: 'Crates', detail: 'Same structure, including how I tuned the ranking against tracks I already liked.', to: '/project/02' },
    ],
  },
  {
    id: 'proj-react',
    heading: 'What I actually built with it',
    claim:
      'Built responsive interfaces using React, JavaScript, TypeScript, Tailwind CSS, and modern component-based development practices.',
    image: promptEngine1,
    sources: [
      {
        title: 'Prompt Engine',
        detail: 'Intent gets split into goal, constraint, style and format pills, and the app puts the prompt together from those.',
        to: '/project/05',
      },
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
    claim: 'Created animations and interactive elements using GSAP, Three.js, and the Web Audio API.',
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
    heading: 'The messy part of this one',
    claim: 'Integrated external APIs and structured application data to support dynamic functionality.',
    image: cratesImg2,
    sources: [
      {
        title: 'Crates',
        detail:
          "Each session generates a seed that decides the genre, search terms and year range, then the app pulls the video details and filters out everything that isn't music.",
        to: '/project/02',
      },
      { title: 'Council', detail: "Locked to a JSON contract so the model and the interface don't drift apart.", to: '/project/06' },
    ],
  },
  {
    id: 'proj-figma',
    heading: 'The file is public',
    claim: 'Produced wireframes, interface designs, prototypes, and visual systems in Figma before development.',
    sources: [
      {
        title: 'Council design system',
        detail: 'The components and screens I built the app from.',
        href: 'https://www.figma.com/design/1WABdDN1EwMtr6vMkjJtko/The-Council-%E2%80%94-Design-System---Screens?node-id=3-4&t=rztgH2L7aaBHPvu1-1',
      },
    ],
  },
  {
    id: 'proj-responsive',
    heading: "Built for the screen it's meant for",
    claim:
      'Tested and refined layouts across desktop and mobile screen sizes to improve usability and visual consistency.',
    sources: [
      { title: 'Crates', detail: 'The whole thing is a swipe loop, which only really makes sense on a phone.', to: '/project/02' },
      { title: 'This viewer', detail: 'Fits the whole page on a desktop and switches to fit-width on a phone.', to: '/resume' },
    ],
  },
  {
    id: 'portfolio-build',
    heading: 'This page is the example',
    claim: 'Built the website using React, Vite, Tailwind CSS, and GSAP.',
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
    claim: 'Created custom transitions, motion effects, and interactive elements to strengthen presentation and user engagement.',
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
    claim: 'Organized project case studies to clearly communicate design decisions, development processes, and technical outcomes.',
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
