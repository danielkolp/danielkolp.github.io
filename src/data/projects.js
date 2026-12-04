import eurofloCover from '../assets/images/project-covers/euroflo-product.webp'
import eurofloEstimates from '../assets/images/project-covers/euroflo-estimates.webp'
import dominoCover from '../assets/images/project-covers/domino-menu.webp'
import dominoPlay from '../assets/images/project-covers/domino-play.webp'
import dominoSetup from '../assets/images/project-covers/domino-setup.webp'
import blenderDemo from '../assets/video/blenderdemo.mp4'
import blenderDemo2 from '../assets/video/blenderdemo2.mp4'
import graffitiGame1 from '../assets/images/graffitigamenew1.png'
import graffitiGame2 from '../assets/images/graffitigamenew2.png'
import projectImage from '../assets/images/image.png'
import cratesImage from '../assets/images/crates.png'
import cratesDetailImage from '../assets/images/cratesdetail.png'
import cratesImg1 from '../assets/images/cratesgallery/cratesimg1.png'
import cratesImg2 from '../assets/images/cratesgallery/cratesimg2.png'
import cratesImg3 from '../assets/images/cratesgallery/cratesimg3.png'
import promptEngine1 from '../assets/images/promptenginegallery/promptengine1.png'
import promptEngine2 from '../assets/images/promptenginegallery/promptengine2.png'
import promptEngine3 from '../assets/images/promptenginegallery/promptengine3.png'
import councilImg1 from '../assets/images/councilgallery/councilimg1.png'
import councilImg2 from '../assets/images/councilgallery/councilimg2.png'
import councilImg3 from '../assets/images/councilgallery/councilimg3.png'
// Transparent hero-reel wordmarks for the other projects.
import councilHero from '../assets/images/hero/councilhero.png'
import cratesHero from '../assets/images/hero/crateshero.png'
import graffitiHero from '../assets/images/hero/graffitihero.png'
import promptHero from '../assets/images/hero/prompthero.png'

// The front page's running order, exported rather than declared twice.
// The work index and the hero reel both number this list on screen, and two
// components counting the same projects differently is exactly the kind
// of thing this layout is not allowed to do. Deliberate rather than
// chronological: strongest thing first.
export const featuredOrder = ['07', '05', '02', '08', '06', '01']

export const projectsData = {
  '07': {
    id: '07',
    title: 'Euroflo',
    kind: 'Open-source demo',
    context: 'Open-source demo',
    heroArt: eurofloCover,
    image: eurofloCover,
    imageAlt: 'Euroflo’s public Today preview showing example invoices, estimates, and follow-ups.',
    subtitle: 'I wanted to make it easier for contractors to go from a job request to an invoice.',
    description: 'An open-source demo for contractors to handle job requests, estimates, and invoices from their phone.',
    overviewParagraphs: [
      'The flow is simple. A contractor sends their client a link, the client tells them what needs doing, and the contractor sends an estimate back. The client can accept or decline it. If they accept, the contractor can send an invoice.',
      'I wanted it to be easy to use on your phone when you’re out on a job. The whole point was to get from point A to point B faster than with texts and spreadsheets. It’s an open-source demo, not a real product.',
    ],
    summary: 'I designed both sides of the job: what the contractor sends and what the client sees.',
    demoLabel: 'See the workspace preview',
    demoGuide: 'Try the Today, Estimates, and Invoices tabs. The preview uses example jobs and doesn’t require an account.',
    link: 'https://contractor-mvp.vercel.app/#product',
    sourceLink: 'https://github.com/danielkolp/contractor_mvp',
    technologies: ['NEXT.JS', 'TYPESCRIPT', 'SUPABASE', 'TAILWIND CSS'],
    year: '2026',
    role: 'Product Design & Development',
    details: [
      { label: 'Start with a link', text: 'I didn’t want the client to have to learn another app just to ask for a quote. They get a link, describe the job, and send it over.' },
      { label: 'Two sides of the job', text: 'The contractor needs to see what’s open and what needs a follow-up. The client mostly needs to know what it’ll cost and what to do next. I built a different view for each.' },
      { label: 'What went quiet?', text: 'An estimate nobody replied to isn’t the same as an overdue invoice. I split those up so it’s clear what you’re following up on.' },
    ],
    gallery: [
      { src: eurofloEstimates, title: 'Estimates tab in the public workspace preview', alt: 'Euroflo’s public Estimates tab displaying example estimates and their statuses.' },
    ],
  },
  '08': {
    id: '08',
    title: 'Domino',
    kind: 'Game',
    context: 'Personal game',
    heroArt: dominoCover,
    image: dominoCover,
    imageAlt: 'Domino’s main menu with a row of white domino tiles and Start Run.',
    subtitle: 'Every answer determines your next question.',
    description: 'A hard trivia game where the answer you type decides what question you get next.',
    overviewParagraphs: [
      'Every answer determines your next question. Say Germany and the game might ask you for a German carmaker. Say Porsche and now it can ask who founded Porsche. Say BMW instead and you’re playing a different run.',
      'I wanted this to be really hard. But there’s a difference between getting stumped and typing a right answer that the game refuses to take. That’s the part I’ve been trying to get right.',
    ],
    summary: 'I built the game, the links between questions, and the part that checks what you type.',
    demoLabel: 'Play Domino',
    demoGuide: 'Pick a topic and a difficulty, then see how long you can keep the chain going.',
    link: 'https://danielkolp.github.io/domino/',
    sourceLink: 'https://github.com/danielkolp/domino',
    technologies: ['TYPESCRIPT', 'REACT', 'VITE', 'OPEN DATA'],
    year: '2026',
    role: 'Game Design & Development',
    details: [
      { label: 'Why it’s a chain', text: 'I didn’t want a list of trivia questions you’d eventually memorize. I linked people, places, and things so the game can pick the next question based on what you said.' },
      { label: 'Right answers should count', text: 'If you know the answer, you shouldn’t have to know the exact spelling the game has on file. I added tests for accents, aliases, and different ways of writing the same answer.' },
      { label: 'Hard, not random', text: 'A tough clue is fun if it makes sense coming off the last one. If the game jumps to something unrelated or sends you around in a loop, it defeats the whole idea.' },
    ],
    gallery: [
      { src: dominoPlay, title: 'A live run with the timer and typed answer field', alt: 'Domino gameplay showing the opening trivia question, countdown, and answer field.' },
      { src: dominoSetup, title: 'Choosing the topic, answer count, and difficulty', alt: 'Domino’s setup screen with topic, answer count, and difficulty controls.' },
    ],
  },
  '06': {
    id: '06',
    title: 'Council',
    // `kind` is the category the reel's caption prints — what the thing is,
    // where `technologies` is what it is made of.
    kind: 'Web app',
    // `heroArt` is the wordmark the reel carries; `image` stays the
    // screenshot every other surface on the site uses.
    heroArt: councilHero,
    subtitle: "An AI debate prototype that lets you pressure-test an idea from conflicting perspectives.",
    description: "A debate prototype that separates character design from debate tone and ends with a verdict.",
    fullDescription: "Council is a personal prototype for pressure-testing ideas. Pick a topic, choose the people you want in the room, and see where their perspectives disagree.",
    overviewParagraphs: ["Council is a personal prototype for pressure-testing ideas. Pick a topic, choose the people you want in the room, and see where their perspectives disagree.","I focused on two things: making each persona recognizably different and giving the debate a clear conclusion. It is a tool for exploring perspectives, not a source of truth."],
    summary: "Designed the topic-to-verdict flow and built the React interface and structured responses.",
    context: "Personal prototype",
    demoGuide: "Preview the topic setup and debate in the screenshots below.",
    technologies: ['REACT', 'VITE', 'EXPRESS', 'TAILWIND CSS', 'GROQ', 'LM STUDIO', 'QWEN'],
    year: '2026',
    role: 'Product Designer & Frontend Developer',
    image: councilImg1,
    detailImage: councilImg2,
    gallery: [councilImg1, councilImg2, councilImg3],
    details: [
      { label: "Design", text: "I separated a persona’s worldview from the mood of the room. The same characters can have a calm discussion or a heated argument without having to change the cast." },
      { label: "Iteration", text: "Early exchanges dragged when each persona made a long, polished speech. I tightened the turns and gave each persona a specific kind of argument to push back on." },
      { label: "Build", text: "I used React for setup, debate, and rebuttal flows. I prototyped persona behavior locally with LM Studio and Qwen, then used structured responses from Groq for the hosted implementation." },
      { label: "Takeaway", text: "A disagreement was more useful when it ended with a clear synthesis. The verdict summarizes the trade-offs; it is not a fact-check or a guarantee." },
    ],
  },
  '05': {
    id: '05',
    title: 'Prompt Engine',
    kind: 'Tool',
    heroArt: promptHero,
    subtitle: "A React tool that turns a rough instruction into a reusable AI prompt without inventing requirements.",
    description: "A prompt builder that preserves the user’s constraints and asks for missing context when it matters.",
    fullDescription: "Prompt Engine turns a rough request into something you can paste into an AI tool. Instead of one long text box, you add only the building blocks you need, such as a task, reference, or rule.",
    overviewParagraphs: ["Prompt Engine turns a rough request into something you can paste into an AI tool. Instead of one long text box, you add only the building blocks you need, such as a task, reference, or rule.","I designed the input and results screens, then built the connection between the React frontend and a small Node backend using Groq."],
    summary: "Designed the input workflow, built the React interface, and defined the API response format.",
    context: "Personal project",
    demoGuide: "Try: “Write a five-item packing checklist for a rainy day hike.”",
    technologies: ['REACT', 'VITE', 'NODE.JS', 'GROQ', 'UX DESIGN'],
    year: '2026',
    role: 'Product Designer & Frontend Developer',
    link: 'https://danielkolp.github.io/promptengine/',
    image: promptEngine1,
    detailImage: promptEngine2,
    gallery: [promptEngine1, promptEngine2, promptEngine3],
    details: [
      { label: "Design", text: "I started with four fixed fields. I moved to optional, repeatable blocks when the fixed form could not represent multiple references or rules without burying them in one field." },
      { label: "Iteration", text: "An earlier version padded simple requests and occasionally invented constraints. I replaced the blanket length target with a simpler rule: keep explicit requirements, omit empty sections, and ask for clarification when needed." },
      { label: "Build", text: "The API returns a main prompt, a breakdown, and concise, detailed, and creative variants in a predictable format, so the interface can render and copy each part separately." },
      { label: "Validation", text: "I tested three situations after deployment: a simple request stayed short, a request with explicit limits kept them, and a vague announcement request asked for the missing subject and audience." },
    ],
  },
  '01': {
    id: '01',
    title: 'Graffiti Game',
    kind: 'Game',
    heroArt: graffitiHero,
    subtitle: "A browser-based 3D sandbox for spray-painting walls and drawing with other players.",
    description: "A Three.js prototype with live stroke feedback, character animation, and multiplayer sync.",
    fullDescription: "Graffiti Game is a shared 3D space where you can walk around and paint on walls. I wanted drawing to feel immediate even in a browser-based multiplayer environment.",
    overviewParagraphs: ["Graffiti Game is a shared 3D space where you can walk around and paint on walls. I wanted drawing to feel immediate even in a browser-based multiplayer environment.","I built the interactions in Three.js and worked in Blender with a royalty-free character model and Mixamo animations."],
    summary: "Built the painting interaction and tuned character movement; synchronized drawing and movement with Socket.IO.",
    context: "Personal prototype",
    demoGuide: "Best tried on desktop. The gallery also shows the in-game view and Blender experiments.",
    technologies: ['THREE.JS', 'WEBGL', 'JAVASCRIPT', 'VITE', 'BLENDER'],
    year: '2025',
    role: 'Product Designer & Frontend Developer',
    link: 'https://danielkolp.github.io/graffiti-game/',
    image: graffitiGame1,
    detailImage: projectImage,
    gallery: [
      {
        type: 'video',
        src: blenderDemo,
        title: 'Graffiti Game Blender Demo 1',
      },
      {
        type: 'video',
        src: blenderDemo2,
        title: 'Graffiti Game Blender Demo 2',
      },
      {
        type: 'image',
        src: graffitiGame1,
        title: 'Graffiti Game In-Game Screenshot',
      },
      {
        type: 'image',
        src: graffitiGame2,
        title: 'Graffiti Game In-Game Screenshot',
      }
    ],
    details: [
      { label: "Design", text: "I focused on the main interaction first: walking up to a wall and seeing the paint respond immediately. The space is a sandbox rather than a game with objectives." },
      { label: "Iteration", text: "Early strokes were invisible until you let go. I added a live preview while drawing and committed the finished stroke onto the wall when you released." },
      { label: "Build", text: "Socket.IO synchronizes player movement, drawing, and chat. The prototype does not promise permanent storage for artwork." },
      { label: "Takeaway", text: "Matching movement speed to the walk cycle did as much for the feel of the prototype as the visual work. It taught me to test motion and input together." },
    ],
  },
  '02': {
    id: '02',
    title: 'Crates',
    kind: 'Web app',
    heroArt: cratesHero,
    subtitle: "A music discovery app that makes digging for underground tracks feel like sorting through records.",
    description: "A React music discovery app with swipe controls and a ranking system built on YouTube metadata.",
    fullDescription: "Crates is a music discovery app for people who want to dig beyond popular recommendations. It uses YouTube metadata to surface lesser-heard tracks rather than ranking by popularity alone.",
    overviewParagraphs: ["Crates is a music discovery app for people who want to dig beyond popular recommendations. It uses YouTube metadata to surface lesser-heard tracks rather than ranking by popularity alone.","I designed a one-track-at-a-time flow and built the search, ranking, and browser-local playlist features."],
    summary: "Designed the keep-or-skip flow and built the search, ranking, and playlist interactions.",
    context: "Personal project",
    demoGuide: "Start a discovery session, then try keeping or skipping a track.",
    technologies: ['REACT', 'YOUTUBE DATA', 'RANKING SIGNALS', 'UX DESIGN'],
    year: '2025',
    role: 'Product Designer & Frontend Developer',
    link: 'https://danielkolp.github.io/crates/',
    image: cratesImage,
    detailImage: cratesDetailImage,
    gallery: [cratesImg1, cratesImg2, cratesImg3],
    details: [
      { label: "Design", text: "I started with the smallest useful loop: play a track, keep or skip it, and flag the best finds. That kept the interaction quick without hiding why a track surfaced." },
      { label: "Build", text: "A session seed shapes the searches, which run as needed instead of all at once. The app gathers video metadata and scores results by rarity, engagement, and source signals." },
      { label: "Validation", text: "I adjusted the ranking against a small set of underground tracks I knew well. That was a practical tuning check, not a claim that the app objectively measures music quality." },
      { label: "Takeaway", text: "Metadata is an imperfect signal for genre. Showing confidence separately helped distinguish a promising find from a confident genre match." },
    ],
  },
}
