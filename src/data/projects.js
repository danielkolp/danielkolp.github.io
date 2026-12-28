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
// Transparent project logos for the hero reel. Case-study images stay separate.
import eurofloLogo from '../assets/images/hero/euroflo-logo.svg'
import dominoLogo from '../assets/images/hero/domino-logo.svg'
import councilHero from '../assets/images/hero/councilhero.png'
import cratesHero from '../assets/images/hero/crateshero.png'
import graffitiHero from '../assets/images/hero/graffitihero.png'
import promptHero from '../assets/images/hero/prompthero.png'

// The front page's running order, exported rather than declared twice.
// The work index and the hero reel both number this list on screen, and two
// components counting the same projects differently is exactly the kind
// of thing this layout is not allowed to do. Deliberate rather than
// chronological: strongest thing first.
export const featuredOrder = ['02', '05', '08', '07', '06', '01']

export const projectsData = {
  '07': {
    id: '07',
    title: 'Euroflo',
    kind: 'Open-source demo',
    context: 'Open-source demo',
    heroArt: eurofloLogo,
    image: eurofloCover,
    imageAlt: 'Euroflo’s public Today preview showing example invoices, estimates, and follow-ups.',
    subtitle: "An open-source demo for sending estimates, tracking invoices, and following up on jobs.",
    description: "Euroflo brings job requests, estimates, invoices, and follow-ups into one place. It’s an open-source demo, not a live service.",
    overviewParagraphs: [
      "Imagine you’re out on a job and a client asks what it’ll cost to redo their deck. They send the photos in a text, you email them an estimate, and a week later you can’t remember if they ever got back to you. Now imagine doing that for ten jobs at once.",
      "That’s basically what I built Euroflo around. The contractor sends one link, the client tells them what they need, and the contractor sends back an estimate. If the client accepts it, the contractor can send an invoice. It’s an open-source demo, not a live service. I wanted to see if I could make that whole thing quicker to do on a phone than it is over text and email.",
    ],
    summary: "I designed the contractor dashboard and the screens a client sees when they request a job or get an estimate.",
    demoLabel: 'See the workspace preview',
    demoGuide: 'Try the Today, Estimates, and Invoices tabs. The preview uses example jobs and doesn’t require an account.',
    link: 'https://contractor-mvp.vercel.app/#product',
    sourceLink: 'https://github.com/danielkolp/contractor_mvp',
    technologies: ['NEXT.JS', 'TYPESCRIPT', 'SUPABASE', 'STRIPE CONNECT', 'TAILWIND CSS'],
    year: '2026',
    role: 'Product Design & Development',
    details: [
      {
        label: "Problem",
        text: "A contractor and a client don’t need to see the same thing. The contractor wants to know which quotes are still out and who hasn’t paid. The client just wants to know what it’ll cost and where to say yes or no.",
      },
      {
        label: "From a request to an invoice",
        text: "I started with a link the contractor can text to a client. The client describes the job and can add photos without making an account. The request lands in the contractor’s queue, where they can put together an itemized estimate and send the client back to a guest page to accept or decline it.",
        text2: "Once the client says yes, the contractor can turn the estimate into a draft invoice. Euroflo carries over the line items, amount, notes, and job reference, so the contractor isn’t typing the same job out a second time.",
      },
      {
        label: "How payments work",
        text: "I didn’t want the contractor to send an estimate in one place and chase the deposit somewhere else. I wired the guest page to Stripe Checkout so the client can pay a deposit, the remaining balance, or the full amount without entering their card details in Euroflo.",
        text2: "Stripe Connect routes the payment to the contractor’s connected account. Back in Euroflo, a signed notification from Stripe updates the job to show whether the deposit or the whole amount is paid. I didn’t want the app calling it paid just because someone landed on a success page.",
      },
      {
        label: "What needs a follow-up?",
        text: "I wanted the Today screen to answer one question: who do I need to get back to? A quote that went quiet is different from a bill that’s weeks overdue. I used rules to separate those cases and draft a reminder based on how late the invoice is. The contractor can read and edit the message before sending it, or copy it and send it themselves.",
      },
      {
        label: "How the preview is built",
        text: "The public preview is a set of interactive React tabs with example jobs. Today is a short queue with the next action next to each job. Estimates and Invoices give you the longer lists. The status colours do some of the work: a due-today job shouldn’t look the same as a bill that’s weeks overdue. You can click through it without signing in or sending anything.",
      },
      {
        label: "Reflection",
        text: "The part I cared about wasn’t how much I could fit into the app. It was whether you could open it between jobs and know what to do next without going through three different screens.",
      },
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
    heroArt: dominoLogo,
    image: dominoCover,
    imageAlt: 'Domino’s main menu with a row of white domino tiles and Start Run.',
    subtitle: "Every answer determines your next question.",
    description: "A timed trivia game where you type your answers and see how long you can keep the chain going.",
    overviewParagraphs: [
      "Say the game asks you to name a country that borders France. You type Germany, so the next question asks for a German carmaker. You say Porsche, and now you’re trying to remember who founded it. If you’d said BMW instead, the rest of your run would’ve gone somewhere else.",
      "That’s Domino. Every answer determines your next question. I wanted it to be hard enough that you’d think twice about what you typed, even when you already knew a right answer.",
    ],
    summary: "I built the archive, the rules that turn a fact into a question, and the 3D scenes that turn a run into a row of dominoes.",
    demoLabel: 'Play Domino',
    demoGuide: 'Pick a topic and a difficulty, then see how long you can keep the chain going.',
    link: 'https://danielkolp.github.io/domino/',
    sourceLink: 'https://github.com/danielkolp/domino',
    technologies: ['TYPESCRIPT', 'REACT', 'THREE.JS', 'CANNON-ES', 'OPEN DATA'],
    year: '2026',
    role: 'Game Design & Development',
    details: [
      {
        label: "Problem",
        text: "Getting the answer right is usually the end of a trivia question. I wanted it to be the part that makes the next one interesting. If you’re good at cars but know nothing about geography, what you choose to type actually matters.",
      },
      {
        label: "Building the knowledge graph",
        text: "I started with snapshots of Wikidata for things like people, films, clubs, and countries. I used WordNet and ConceptNet for everyday categories like tools and animals, then merged in lists and links I’d curated separately. Each thing gets its own entry with names and aliases. Facts like “played for,” “founded,” or “borders” become links between entries. Categories are entries too: a question like “Name a footballer” can accept any member, not just the handful I thought of first.",
        text2: "The build also works out some links instead of storing them twice. If France borders Germany, Germany borders France too. If someone was born in a city and the graph knows which country that city is in, it can ask about the country. The finished graph gets packed into a JSON archive, so the browser can load it and rebuild the lookups instead of merging all those sources every time you start the game.",
      },
      {
        label: "Turning a link into a clue",
        text: "The same fact can work in both directions. “Porsche was founded by Ferdinand Porsche” can become “Who founded Porsche?” or “Name a company Ferdinand Porsche founded.” After you answer, the game looks for a clue about that answer or a closely related category. It checks for repeats and clues that give away the answer.",
        text2: "One of my test runs went chess → knight → pawn → chess. All the links made sense on their own, but it still felt like the game was going in circles. The other tricky part is knowing when an answer is wrong versus missing from the archive. The matcher checks aliases and spelling first. On supported Free Play clues, it can check an unknown answer against Wikidata instead of immediately ending your run.",
      },
      {
        label: "Building the visuals",
        text: "I wanted the chain to look like something you could actually knock over. In Three.js the tiles are rounded 3D blocks, with the pips and labels drawn as canvas textures. The menu uses lighting, shadows, and a reflective floor to make the tiles feel solid. The idle topple is scripted; when you grab a tile, Cannon physics takes over so you can pull it out of the row and knock into the others.",
        text2: "The in-game row is a separate scene. A right answer drops in a new tile and the previous one tips toward it. The camera follows the newest tile, and when the run breaks the row collapses. I kept the question, input, and timer in React rather than drawing them into the 3D scene. The screen gets darker as the difficulty goes up, and there’s a flat tile view if WebGL isn’t available.",
      },
      {
        label: "Reflection",
        text: "A good chain makes you think “of course that’s where it went,” even if you didn’t see it coming. That’s a better test for the game than just counting how many questions are in it.",
      },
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
    fullDescription: 'Council started as a funny idea: what if AI personas argued with each other instead of politely agreeing?',
    overviewParagraphs: [
      'Council is an AI debate app. Instead of one polished answer, you give it a topic, pick a few AI characters, and watch them argue it out from completely different points of view. The whole thing is built to pressure-test an idea.',
      'The characters are messy, opinionated, and biased on purpose. The point is to see the strengths and weak spots of an idea from angles you would not have reached on your own.'
    ],
    summary: "Designed the topic-to-verdict flow and built the React interface and structured responses.",
    context: "Personal prototype",
    demoGuide: "Preview the topic setup and debate in the screenshots below.",
    technologies: ['REACT', 'VITE', 'EXPRESS', 'TAILWIND CSS', 'GROQ', 'LM STUDIO', 'QWEN'],
    year: '2026',
    role: 'Product Designer & Frontend Developer',
    image: councilImg2,
    imageAlt: "Council debate interface with personas, discussion and a verdict panel.",
    detailImage: councilImg2,
    gallery: [
      { src: councilImg3, title: 'Debate transcript and verdict', alt: 'Council interface showing a debate in progress.' },
      { src: councilImg1, title: 'Council character artwork', alt: 'Illustrated Council personas sitting around a table.' },
    ],
    details: [
      {
        label: 'Problem',
        text: 'Ask any AI a question and you get one answer back: polished, composed, and almost always agreeable. That is great when you need a quick fact. It is the worst possible thing when you are trying to figure out whether your own idea is actually good. One confident voice nodding along tells you nothing about where the idea falls apart.',
        text2: 'I wanted to build the opposite of that. Something that would argue with you, push back, hold a grudge, and drag the weak parts of an idea into the open from angles you are too close to see yourself.',
      },
      {
        label: 'Research / Insight',
        text: 'The spark was those Instagram videos where someone sets ChatGPT on one phone and Gemini on another and just lets the two of them talk. Watching two AIs react to each other was more interesting than either one answering alone. My first thought was simply: why do we need the two phones?',
        text2: 'The insight underneath it is that the friction between perspectives is the whole value. People pressure-test ideas by arguing with friends who think differently, and you learn more from the disagreement than from any one opinion. The problem is that models are trained to be helpful and avoid conflict, so by default they collapse into agreement. I started calling that AI agreement syndrome, and beating it became the actual design challenge: how do you manufacture genuine, stubborn, emotional disagreement without the output turning into unreadable noise?',
      },
      {
        label: 'Design Process',
        text: 'I spent most of my time on the characters, not the AI plumbing, because the characters are the whole product.',
        text2: 'Each character starts with a domain bias, a lens they see everything through. Ray reads the world as systems, scalability, and whether something is technically feasible. Victor thinks in markets, leverage, ROI, and whether the upside is actually real. Ava pushes momentum and emotional ambition. Nina cares about how the user feels and whether the idea has enough craft behind it. Marcus attacks weak logic. Samson is mostly there to cause a ruckus.',
        text3: 'Then I shaped how each one talks, because a worldview is nothing without a voice. Marcus had to sound blunt and skeptical without getting boring. Ava needed confidence and drive without sounding blindly positive. Ray needed practical technical objections, Victor a strategic and slightly dismissive tone, Nina emotional intelligence and polish, and Samson fragmented thoughts, sudden pivots, and overreactions.',
        text4: 'The thing that finally made the council feel alive was conflict hooks. Marcus hates weak reasoning, Victor dismisses emotional thinking, Ava fights back against too much caution, Ray attacks unrealistic systems, Nina defends the user experience, and Samson misunderstands things confidently enough to accidentally expose a real truth. Once those hooks existed, the characters had their own reasons to collide and I did not have to script a single argument by hand.',
      },
      {
        label: 'Key Design Decisions',
        text: 'The first real decision was separating a character\'s worldview from the debate mode. The worldview controls how a persona thinks and sounds. The mode controls the kind of situation they are reacting to, whether that is a startup idea, a life decision, a definition fight, a thought experiment, or full Absolute Chaos. A debate about a startup and a debate about a definition should feel completely different, but Marcus still has to feel like Marcus in every one of them.',
        text2: 'Pacing turned out to matter as much as personality. Long AI responses killed the experience. Shorter replies felt smarter, interruptions made it feel real, and a sharp emotional jab landed better than a detailed essay every time. So I designed around brevity, especially in the chaotic modes where the whole thing lives or dies on the characters staying reactive and punchy.',
        text3: 'Emotional modes (Calm, Heated, Divided, and Absolute Disaster) control the weather of the room without rebuilding the app. They change how aggressive the responses get, how the characters perceive each other, how certain they sound, and how volatile the whole thing feels. The same practical startup idea can feel measured in Calm and completely unstable in Absolute Disaster, which gave the product real replay value for free.',
        text4: 'The Council Verdict became the anchor of the experience. It acts almost like its own character, the most level-headed member of the group, summing everything up and giving a final recommendation with a confidence score. Without it, people walked away from a debate with no takeaway. With it, they get closure and an actual point of view to react to.',
        text5: 'Samson taught me the most about restraint. Pure randomness was funny for about five seconds and then it was just annoying. He works when he says dumb but emotionally understandable things, derails the conversation, overreacts, and every so often stumbles into a valid point by accident. That gap, between nonsense and a character who genuinely adds something, is where most of the careful writing went.',
      },
      {
        label: 'Final Solution',
        text: 'The flow is simple on purpose. You type a topic, pick a debate mode to set the tone, choose which characters you want in the room, and generate. The interface leans warm and a little theatrical, closer to a council chamber than a chat app, with a serif typeface and a warm palette to make it feel inviting rather than clinical.',
        text2: 'From there you can trigger rebuttal rounds, save debates, read the verdict and its confidence score, copy and share results, and switch between light and dark. Underneath, the backend handles the unglamorous parts that make it a real product instead of a prompt demo: structured JSON generation, response cleanup, prompt-injection guardrails, cooldowns, rate limiting, and token logging. I also compress the debate context, summarizing previous arguments into short neutral points instead of passing full transcripts into every call, which keeps both the pacing tight and the token cost sane.',
      },
      {
        label: 'Outcome',
        text: 'The product only clicked once I stopped chasing a correct answer. Council is a perspective and pressure-test tool, not a source of truth, and naming that honestly made everything better. The characters got funnier, more human, and more useful the moment I let them stop trying to be right.',
        text2: 'I tested most of this locally with LM Studio and Qwen, specifically the Qwen 3.5 9B model, so I could tune personalities and emotional modes without burning API credits, then moved to a Groq-backed path for the live version. That phase taught me something I did not expect. Different models have wildly different temperaments: some collapsed into agreement or went flat after one round, while others held conflict, improvised, and stayed distinct. For an entertainment-driven product like this, a model\'s personality can matter almost as much as its raw intelligence.',
      },
      {
        label: 'Reflection',
        text: 'This was less about building an AI app than about directing one. For a product whose entire value is how it feels, model behavior is a design material, and tone, pacing, and personality got as much of my attention as the layout did.',
      },
    ],
  },
  '05': {
    id: '05',
    title: 'Prompt Engine',
    kind: 'Tool',
    heroArt: promptHero,
    subtitle: "A React tool that turns a rough instruction into a reusable AI prompt without inventing requirements.",
    description: "A prompt builder that preserves the user’s constraints and asks for missing context when it matters.",
    fullDescription: 'Prompt Engine is a prompt-building tool for turning rough AI requests into structured, reusable instructions. You drop your intent into separate fields for goals, constraints, output style, and format, and it assembles a single refined prompt you can paste into whatever AI you use.',
    overviewParagraphs: [
      'Prompt Engine turns a rough, half-formed AI request into a structured, reusable prompt. You break your intent into pieces instead of dumping everything into one box, and it hands back something cleaner to paste into whatever AI you use.',
      'It runs on Groq and Llama 70B, but the actual product is the way it makes you think about what you are asking for.'
    ],
    summary: "Designed the input workflow, built the React interface, and defined the API response format.",
    sourceLink: 'https://github.com/danielkolp/promptengine',
    proof: {
      title: 'Handling a broken API response',
      text: 'A working request can still come back with the wrong data. The client checks the response content type, parses JSON and verifies the required fields before the interface uses the result. A missing API route that returns HTML gets a different error from malformed JSON or a network failure.',
      try: 'Use the demo to refine a request with a specific constraint, then check that the constraint survives in the refined version.',
      links: [
        { label: 'Response parsing and error handling', href: 'https://github.com/danielkolp/promptengine/blob/0bf4191f064ba51b03e86267aa931eae19897996/src/utils/groqClient.js#L185-L257' },
      ],
    },
    context: "Personal project",
    demoGuide: "Try: “Write a five-item packing checklist for a rainy day hike.”",
    technologies: ['REACT', 'VITE', 'NODE.JS', 'GROQ', 'UX DESIGN'],
    year: '2026',
    role: 'Product Designer & Frontend Developer',
    link: 'https://danielkolp.github.io/promptengine/',
    image: promptEngine1,
    imageAlt: "Prompt Engine input form with colour-coded fields and the Refine action.",
    imageCaption: "The input workflow keeps task, context and constraints separate before refinement.",
    detailImage: promptEngine2,
    gallery: [
      { src: promptEngine2, title: 'Structured prompt fields', alt: 'Prompt Engine input workflow with colour-coded fields.' },
      { src: promptEngine3, title: 'Refined prompt and breakdown', alt: 'Prompt Engine results showing a refined prompt and structured breakdown.' },
    ],
    details: [
      {
        label: 'Intro',
        text: 'Imagine you walk into a hot pot place at 3AM, half-concious. You grab a bowl and start throwing stuff in: beef, mushrooms, shrimp, bok choy. None of these choices were thought out at all. They all sound good individually, so you throw them together and hope they somehow work as a meal. Then, you hand the bowl over and let the kitchen do the rest. The kitchen figures out the broth, seasoning, so that you receive a coherent meal where everything works together.',
        text2: 'Essentially, that\'s what Prompt Engine is. You give a pile of different ideas, and it figures out how those different ideas would work together before handing them back to your favourite AI chatbot.'
      },
      {
        label: 'Research / Insight',
        text: 'The first version of Prompt Engine was much simpler: Goal, Constraints, Output Format, and Style. It worked, but the prompts came out too broad. I needed to create an avenue for users to be more specific with what they want by adding a variety of different pills you can use',
        text2: 'So I rebuilt the structure around eight parts: Task, Context Files, Reference, Success Brief, Rules, Conversation, Plan, and Alignment. That gave the model much better material to work with, and the interface still did not turn into a giant form. You can drop pills you do not need or add the same type twice, so the structure guides the prompt instead of forcing every request into one shape.',
      },
      { label: 'Design Process', 
        text: 'I wanted Prompt Engine to feel more like a tool than another friendly AI chatbot. I built the interface around a neo-brutalist visual system: hard borders, monospace text, colour-coded prompt categories, and very little decorative UI. Each category keeps the same colour from input to breakdown, so once you learn the system you can scan it without constantly rereading labels. The bright yellow Refine button is intentionally the loudest thing on the page because it is the one action everything leads toward.', 
        text2: 'Most of the functional iteration happened inside the system prompt. I kept tightening it every time the model found a new way to be vague: use directive language, quantify outputs where possible, cut filler words, preserve every rule the user gives it, never contradict a constraint, and commit to a recommendation instead of dumping a neutral list of options. I also stopped treating the AI response like normal text. Groq returns a fixed JSON structure that gets normalized and validated before the UI sees it, because getting an AI to produce structure is much easier than being able to trust the structure it hands back.' },
      {
        label: 'Key Design Decisions',
        text: 'The pills decide what the backend actually receives. It gets the exact active fields, repeated categories included, and anything the user removed counts as deliberately removed. The system prompt is told not to quietly add those sections back in, so the UI and the model always work off the same list.',
        text2: 'The output has hard boundaries too. The main prompt stays roughly between 120 and 220 words, important deliverables have to be named explicitly, weak instructions get expanded into concrete actions, and the alternate versions have to actually differ instead of rewording one answer three times.',
      },
      {
        label: 'Final Solution',
        text: 'Prompt Engine is a React and Vite frontend talking to a small Node backend that sends structured prompt data to Groq. You write normally, fill in whichever prompt components matter, drop the ones that do not, and repeat a component when one value is not enough.',
        text2: 'What comes back is a finished prompt, a breakdown of how your input was read, three alternatives (concise, detailed, and creative), and a short note on what the system changed and why.',
      },
      {
        label: 'Outcome',
        text: 'Four prompt categories became a much stricter system for turning half-finished instructions into something another AI can execute. Most of that came from making the model commit to decisions, deliverables, constraints, and a predictable response structure instead of letting it fill the gaps with generic language.',
        text2: 'A lot of the work had nothing to do with prompt wording: malformed model responses, empty responses, rate limits, backend timeouts, CORS, retries, deployment errors, and a frontend that received HTML when it expected API JSON. None of that is prompt design, and every one of them had to be handled before the feature worked at all.',
      },
      {
        label: 'Reflection',
        text: 'An AI feature is mostly the system around the model. The Groq request itself is tiny. Everything else is deciding what information goes in, defining what good output means, forcing the response into a contract, validating what comes back, and handling the moments when the model or the network ignores all of that.',
        text2: 'If I rebuilt it, I would spend less time on the model and more on designing the input and output contract. That is the part that decides whether swapping models later is a small job or a rewrite.',
      },
    ],
  },
  '01': {
    id: '01',
    title: 'Graffiti Game',
    kind: 'Game',
    heroArt: graffitiHero,
    subtitle: "A browser-based 3D sandbox for spray-painting walls and drawing with other players.",
    description: "A Three.js prototype with live stroke feedback, character animation, and multiplayer sync.",
    fullDescription: 'Graffiti Game is a browser 3D world where you walk around a shared space and spray graffiti on the walls in real time. Other players move and draw alongside you, and the backend wipes its state on a timer, so the graffiti fades on its own.',
    overviewParagraphs: [
      'Graffiti Game is a 3D experience in the browser where you walk around a virtual space and paint graffiti on the walls in real time, alongside other people. Creative name still pending.',
      'The goal was to make a browser 3D world that feels like a place you move through rather than a demo you click at.',
    ],
    summary: "Built the painting interaction and tuned character movement; synchronized drawing and movement with Socket.IO.",
    sourceLink: 'https://github.com/danielkolp/graffiti-game',
    proof: {
      title: 'Seeing a stroke before letting go',
      text: 'Drawing used to feel a step behind the pointer. The drawing system separates the temporary preview from the finished stroke. Pointer movement updates the preview, and releasing the pointer commits the stroke. The same cleanup runs on pointer cancellation.',
      try: 'On desktop, hold down the drawing control and move across a wall. Look for immediate feedback before releasing the control.',
      links: [
        { label: 'Pointer events and stroke finalization', href: 'https://github.com/danielkolp/graffiti-game/blob/cea1d28601b9144b8a67e846d777173cc0173e4e/public/game/DrawingSystem.js#L445-L552' },
      ],
    },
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
      {
        label: 'Problem',
        text: "Most browser-based 3D feels like a tech demo. You poke at it for a minute, think neat, and close the tab. I wanted the opposite. The goal was to see how far a browser 3D interface could go before it stopped feeling playful, and to make moving through it feel physical, like you were actually in a space instead of clicking through a demo.",
        text2: "Underneath the 3D ambition the idea was small and social: a simple environment, simple mechanics, and graffiti you spray on the walls. Basically walk around a space and do dumb creative stuff with random people.",
      },
      {
        label: 'Research / Insight',
        text: "The reference point in my head was Roblox and those social sandbox games where the fun comes from what the players do, not from the game itself. That told me what to optimize for. The world did not need goals or polish, it needed to feel alive with other people in it.",
        text2: "The other realization was that the drawing mechanic is the entire experience. If spraying on a wall feels laggy or disconnected, the whole thing is dead on arrival no matter how good the rest looks. I also kept thinking about how real graffiti works: it is temporary and it is social. That pointed me straight at shared, fading state, which ended up shaping the technical backbone of the whole project.",
      },
      {
        label: 'Design Process',
        text: "This was my first time ever touching Blender, so I learned it on the fly with a lot of trial and error. I started with a royalty-free character model, rigged it with a basic skeleton, then pulled in Mixamo animations and worked on converting them into reusable actions. That meant structuring the animation states so they could transition smoothly and fixing orientation issues so the character did not move in unnatural ways.",
        text2: "A huge amount of the work was the stuff AI genuinely could not help with: making movement feel right. Things like tuning player speed to match the walk cycle, or making sure the character does not do a full 360 spin before turning to face a new direction. Tiny details, but exactly the kind of thing you only notice when they are wrong. It is the same rule as UX. When movement is done right, nobody notices. When it is off, it quietly ruins the whole experience. The animation is still a little rough around the edges, and I am not going to pretend otherwise. There used to be a jump, but it never synced cleanly with its animation, so it had to go.",
        text3: "The drawing mechanic went through the most important iteration. In my first version you would draw a stroke, but you could not see it until you lifted off and finished the stroke. It felt clunky and disconnected, like the wall was a step behind your hand. That failure was actually useful, because it told me exactly what the experience needed: immediate feedback.",
      },
      {
        label: 'Key Design Decisions',
        text: "The decision that fixed drawing was previewing each stroke live as you draw it, then baking it onto the wall the moment you let go. That one change made spraying feel a million times more responsive and satisfying, and it is the difference between a toy and something that actually feels like painting.",
        text2: "The other defining decision was about state, and it solved two problems at once. I deployed the backend on Render, which wipes state after a set amount of time. That single choice meant graffiti fades on its own, exactly like it does in real life, and the same wiping backend made multiplayer possible. Adding multiplayer was a big lift. I had to get into socket.io and figure out how to sync state across clients in real time, so drawing and movement now live-sync between everyone in the world.",
        text3: "On top of that I added a basic chat. It is simple, but it changed the feel of the place completely. Once people could talk while they drew, the world stopped feeling empty and started feeling like somewhere things actually happen.",
      },
      {
        label: 'Final Solution',
        text: "The result is a fully interactive browser 3D space. You move through the environment, draw directly onto surfaces in real time, see other players moving and drawing alongside you, and chat with them while you do it. It is a small shared creative sandbox rather than a game with objectives, and the fun comes from whatever the people inside it decide to do.",
      },
      {
        label: 'Outcome',
        text: "Drawing feels responsive, the space feels physical, and having other people in it changes the entire mood. Their drawings, their movement, and the chat all sync live, so it became the kind of place where the point is just being in there with other people and making a mess together. That was exactly the social, Roblox-style energy I was chasing.",
      },
      {
        label: 'Reflection',
        text: "What surprised me most was how much the tiny movement details mattered. The animation still has rough edges I want to go back and fix, but the core thing I cared about, making the space feel alive and the drawing feel good, is there.",
      },
    ],
  },
  '02': {
    id: '02',
    title: 'Crates',
    kind: 'Web app',
    heroArt: cratesHero,
    subtitle: "A music discovery app that makes digging for underground tracks feel like sorting through records.",
    description: "A React music discovery app with swipe controls and a ranking system built on YouTube metadata.",
    fullDescription: 'Crates is a music discovery app that ranks underground tracks from YouTube on view count, engagement, how recent they are, and how reliable the source is. It scores each track one to ten, and you swipe to keep or skip.',
    overviewParagraphs: [
      'Crates is a music discovery app for finding underground tracks before they break. It pulls from YouTube and ranks songs by engagement, rarity, and momentum, so the experience feels like digging through a crate of records at the back of a thrift shop. Tinder, but for music.',
      'You swipe to keep or skip, mark the ones you love as gems, and send anything good straight to your streaming platform of choice.'
    ],
    summary: "Designed the keep-or-skip flow and built the search, ranking, and playlist interactions.",
    sourceLink: 'https://github.com/danielkolp/crates',
    proof: {
      title: 'Keeping the next track ready',
      text: 'The swipe queue tracks which video IDs have already been seen, so skipping a song advances to the next unvisited one. New discovery results load when the queue runs low. The API client also caches matching searches and shares duplicate requests that are already in flight, rather than spending quota twice.',
      try: 'Open Crates, start a discovery session, enter Swipe mode and use Skip. The card should advance without having to start a new search.',
      links: [
        { label: 'Swipe queue and actions', href: 'https://github.com/danielkolp/crates/blob/c22944e467dd47d52668b353a64dcc25647ee13d/src/App.jsx#L1214-L1286' },
        { label: 'Search cache and request deduplication', href: 'https://github.com/danielkolp/crates/blob/c22944e467dd47d52668b353a64dcc25647ee13d/src/api/youtubeClient.js#L2995-L3035' },
      ],
    },
    context: "Personal project",
    demoGuide: "Start a discovery session, then try keeping or skipping a track.",
    technologies: ['REACT', 'YOUTUBE DATA', 'RANKING SIGNALS', 'UX DESIGN'],
    year: '2025',
    role: 'Product Designer & Frontend Developer',
    link: 'https://danielkolp.github.io/crates/',
    image: cratesImg2,
    imageAlt: "Crates swipe interface showing a track card, discovery filters and playback controls.",
    imageCaption: "Swipe mode: preview, keep or skip a track without leaving the session.",
    detailImage: cratesDetailImage,
    gallery: [
      { src: cratesImg1, title: 'Discovery results and player', alt: 'Crates track list with a player and track metadata.' },
      { src: cratesImg3, title: 'Artwork-driven colour in swipe mode', alt: 'Crates swipe view with a pink gradient behind an album-art card.' },
      { src: cratesImage, title: 'Wordmark and icon spacing study', alt: 'Crates icon and wordmark spacing diagram.' },
    ],
    details: [
      {
        label: 'Problem',
        text: 'Finding new music is a chore. You can browse SoundCloud playlists, or use Spotify\'s DJ, but one means digging through piles of junk and the other puts a weird guy in your ear talking to you while you are trying to listen. Both keep feeding you mainstream songs that sound like every other song. None of it feels built for someone who actually wants to find something new.',
        text2: 'I deal with this first-hand. I listen to a lot of UK garage, old-school house, and deep house, and every algorithm I used kept handing me the safe, popular version of the genre. So the problem I set out to solve was narrow and personal: how do you surface music a person has genuinely never heard, without making them wade through garbage to get to it?',
      },
      {
        label: 'Research / Insight',
        text: 'The thing I kept coming back to is that discovery tools are not really built to help you discover. They are built to keep you comfortable, so they lean on what is already popular. The people who actually like digging want the opposite. They want the grunt work removed but the control kept.',
        text2: 'A couple of observations shaped the whole product. First, view count is a decent proxy for how underground a track is, since lower views usually means fewer people have found it. Second, YouTube is the single biggest pile of obscure uploads anywhere, full of vinyl rips and topic-channel releases you will not find cleanly on Spotify. The catch is that YouTube is also full of Shorts, gaming videos, and random junk, so the real design problem became separating actual music from noise using nothing but metadata.',
        text3: 'I also kept thinking about the feeling I wanted, which was crate-digging at the back of a thrift shop. That image is where the swipe came from. Tinder already trained everyone to make a fast keep-or-skip judgment, so borrowing that interaction meant people could move through a lot of tracks without thinking about the interface at all.',
      },
      {
        label: 'Design Process',
        text: 'I started with the core loop before anything else: one track at a time, swipe right to keep, left to skip, mark it as a gem if it really hits. Everything else had to serve that loop.',
        text2: 'The hard part was teaching the app what “good” even means when all it has is YouTube metadata. So I built a seed system. Each session generates an 8 to 16 digit number, and that number is not the results, it is the instructions for how to find them. The seed decides the style or genre to look for, the search terms to use (things like “official audio” or “vinyl rip”), the year range, and how results get ordered. It builds a little seedProfile with a style, format, context, year, and upload window. Each seed basically has a personality, so one might lean toward 2-step garage and another toward deep house, and the same seed shows you the same type of music without locking you to the exact same songs every time.',
        text3: 'From that profile the app builds a search plan, something like "underground house vinyl rip, provided to YouTube by topic release, 2-step garage". It does not fire all of those at once. It runs the first one and only loads the next if you keep swiping. YouTube\'s Data API gives you 10,000 quota units a day and a single search.list call costs 100. If I ran six searches up front for every session, the app would burn through its budget fast and cost real money to keep alive. Lazy-loading one search at a time keeps it quick and keeps it free to run.',
        text4: 'A single search comes back thin, just a list of videos, not enough to judge quality. So the app takes those video IDs and asks YouTube for the details: title, description, tags, view count, likes, comments, duration. Then it normalizes everything into a clean shape the front-end can render and runs it through a filter that tries to throw out anything that is not music. The tricky balance there is that plenty of real tracks describe themselves badly, so I had to tune the filter to drop obvious garbage without killing a good song just because the uploader was lazy with the metadata.',
        text5: 'To tune the ranking, I grabbed a handful of reference tracks I personally love, all under a thousand views, and ran them through the system to see what they scored. Then I adjusted the weights over and over until those tracks reliably came back high. That gave me a ground truth to design against instead of guessing.',
      },
      {
        label: 'Key Design Decisions',
        text: 'The Gem Score, one to ten, is how I made “quality” something a user can actually see and trust. It weighs view count (lower means more underground), engagement (likes and comments relative to views), how recent the track is, whether it comes from a reliable source, and how strong the signal is that the thing is even music.',
        text2: 'The most honest decision was the confidence system. The app cannot truly know that a “rap” track is actually rap, so instead of faking certainty I made it admit what it does not know, on three levels. High confidence means the metadata strongly says rap, like the word “rap” sitting right there in the tags. Medium means there are clues but no proof, say “hip-hop, freestyle, drill, boom bap” in the tags but never the word rap. Low means nothing in the metadata says rap at all, and the only reason it showed up is that YouTube returned it from a rap-focused search. Surfacing that uncertainty instead of hiding it is what keeps the app trustworthy.',
        text3: 'I also leaned on YouTube Topic channels as a strong quality signal. Filtering toward topic-only channels cut out a huge amount of junk and non-music in one move. And there is a second, hidden score running underneath the Gem Score whose only job is to keep results varied, so the same artist does not show up three times in one session.',
      },
      {
        label: 'Final Solution',
        text: 'What you get feels like flipping through a curated record bin. You swipe through tracks in swipe mode, keep the ones you like, skip the rest, and flag the real finds as gems.',
        text2: 'There are quick-action buttons to jump a track over to the streaming platform of your choice so you can save it to your real library, plus a playlist feature that saves to your browser locally if you want to organize what you have liked. The whole thing is meant to be fast, curated, and easy to move through.',
      },
      {
        label: 'Outcome',
        text: 'It consistently surfaces music that feels underground and intentional, and my reference tracks land right where I expect them to. It is not perfect, but it reliably shows me songs I have never heard before, which is exactly the problem I started with.',
      },
      {
        label: 'Reflection',
        text: 'The limit I could not design around is that an app can never be fully sure a track is rap or house from metadata alone. Showing that uncertainty costs less than faking precision and losing a user’s trust the first time you are wrong, and next time I would design for it from the start instead of building the confidence system around a limit I had already hit.',
      },
    ],
  },
}
