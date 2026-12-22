import aboutHome from '../assets/images/abouthome.png'
import ToolsMarquee from './ToolsMarquee'

const labelClass =
  'editorial-kicker font-mono text-[0.66rem] uppercase tracking-[0.2em] text-muted'

// This was a standfirst for /about. There is no /about, so it is the profile:
// the claim, the two paragraphs that were the other page's lede and ethos, and
// the tools. Nothing here links onward any more because there is nowhere
// onward to go.
//
// The based-in / focused-on / studying list that used to close this column is
// gone. It was a CV block in the middle of someone talking, and the page says
// Vancouver in the header and the footer already.

// Milliseconds between one letter starting to resolve and the next. Each
// letter's own fade is far longer than this (see `fade-letter-in`), so the
// step sets how tight the wave is, not how fast a letter arrives.
const LETTER_STEP = 12
// The beat held between paragraphs so the second reads as a new sentence
// starting rather than the first one continuing.
const PARAGRAPH_BEAT = 110

// The two body paragraphs, so the second one's start delay can be derived from
// how long the first actually takes rather than guessed at and re-guessed
// every time a word changes.
const paragraphs = [
  "Most of what I build starts as wondering whether something's possible, and then I get way too invested in finding out. Motion, sound, 3D and texture are what I keep coming back to.",
  'I studied New Media Design and Web Development at BCIT and now freelance on web design and front-end projects. I like turning feedback into specific improvements, from the first layout to the finished interface.',
]

/**
 * Splits `text` into per-letter spans for the fade-in, numbering them from
 * `start` so one wave can run unbroken across several paragraphs.
 *
 * Whitespace is left as plain text nodes rather than wrapped. Spaces are
 * invisible, so fading them would only buy dead time in the middle of the
 * run — and keeping them out of the spans leaves every break opportunity a
 * plain text-node boundary, which is what lets the paragraph wrap normally
 * instead of setting as one unbreakable line.
 *
 * Returns the nodes and the next free index, which is the letter count the
 * caller needs to time whatever follows.
 */
function splitLetters(text, start = 0) {
  const nodes = []
  let i = start

  text.split(/(\s+)/).forEach((part, p) => {
    if (part === '') return
    if (/^\s+$/.test(part)) {
      nodes.push(part)
      return
    }
    for (const char of part) {
      nodes.push(
        <span key={`${p}-${i}`} className="fade-letter" style={{ '--i': i }}>
          {char}
        </span>,
      )
      i += 1
    }
  })

  return { nodes, next: i }
}

// Built once at module scope, not per render: the copy is a constant, and the
// spans it splits into are the same several hundred elements every time.
//
// `--i` runs unbroken across the paragraphs, so each letter already carries
// its own position in the whole wave — the per-paragraph offset only has to
// add the beats accumulated before it, not the elapsed letters, or every
// paragraph after the first would be delayed by its own length twice over.
// Editing the words retimes the wave rather than desynchronising it.
const typeset = (() => {
  let cursor = 0
  return paragraphs.map((text, index) => {
    const { nodes, next } = splitLetters(text, cursor)
    cursor = next
    return { nodes, start: index * PARAGRAPH_BEAT }
  })
})()

export default function About() {
  return (
    <section
      id="about"
      className="editorial-about px-10 py-[clamp(4rem,8vh,6.5rem)] max-md:px-5"
    >
      <div className="mx-auto w-full max-w-[1400px]">
        <header className="editorial-section-head rule-draw reveal mb-[clamp(2rem,3.5vw,3rem)] flex items-end justify-between gap-x-8 gap-y-3 py-5 max-md:flex-col max-md:items-start">
          <h2 className="m-0 font-serif text-[clamp(2.8rem,6vw,5.75rem)] font-normal leading-[0.86] tracking-[-0.04em]">
            About
          </h2>
        </header>

        {/* `items-center`, not `items-start`. The plate is a 2:3 portrait and
            this column is under fifty words, so the drawing is always the
            taller of the two. Started at the top, all of that difference
            piles up as one lump of dead page under the last line — which is
            what made the section read as mostly nothing. Centred, the same
            difference is margin above and below the words, and the two
            columns read as a composition instead of a short one and a long
            one. */}
        <div className="grid gap-x-[clamp(2rem,5vw,5rem)] gap-y-[clamp(2rem,4vw,3rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:items-center">
          <div>
            {/* This lede used to be "I enjoy building things that feel alive,
                but I care just as much about the fundamentals" — a sentence
                that would fit under any developer's name. This one says what
                the job is and what you get. */}
            <p className="editorial-lede reveal max-w-[26ch] text-[clamp(1.6rem,3vw,2.7rem)]">
              I&apos;m a freelance web designer who does both the wireframes and the final product.
            </p>

            {/* One column, not two. Two columns of body copy is a broadsheet
                device, and this is a few dozen words in the first person —
                the split read as a layout being performed over someone
                talking, and it left one column a line shorter than the other
                every time.

                Set a step larger than `.editorial-copy` gives it elsewhere.
                At the shared 16.5px this is seventy words of print-dense
                serif adrift in a 1360px section, and no amount of gutter
                tuning fixes copy that small in a column that wide — the type
                has to carry its own side of the row. */}
            <div className="mt-[clamp(1.75rem,3vw,2.5rem)] grid max-w-[68ch] gap-y-[1.1em] text-[clamp(1.08rem,1.32vw,1.26rem)] leading-[1.62]">
              {/* One vermilion initial on the whole page. The drop cap is the
                  only decorative use of the accent anywhere on this site;
                  every other instance marks something you can act on. */}
              {/* /about is gone and these two carry what it said: what pulls
                  him into a project, then what he does before chasing any of
                  it. Both are first-hand and specific, which is more than the
                  paragraphs they replace managed — "structure is the
                  difference between a cool idea and a finished product" is
                  true of everyone who has ever shipped anything. */}
              <p
                className="editorial-copy dropcap reveal fade-letters max-w-none [font-size:inherit] [line-height:inherit]"
                style={{
                  '--letter-step': `${LETTER_STEP}ms`,
                  '--letter-start': `${typeset[0].start}ms`,
                }}
              >
                {typeset[0].nodes}
              </p>

              <p
                className="editorial-copy reveal fade-letters max-w-none [font-size:inherit] [line-height:inherit]"
                style={{
                  '--letter-step': `${LETTER_STEP}ms`,
                  '--letter-start': `${typeset[1].start}ms`,
                }}
              >
                {typeset[1].nodes}
              </p>
            </div>

            {/* "Read the full profile" pointed at /about. There is no /about
                any more, and this block is the profile now. */}
          </div>

          {/* The plate prints itself in from the top edge on entry — a clip
              wipe, so every edge in it stays a hard edge the whole way.

              The drawing is shown whole: no crop window, no drift inside it.
              It runs at its own 2:3, so nothing is ever cut off at any width.
              `width`/`height` are the file's real pixels, which reserves the
              box before the image decodes.

              No plate box either. `.editorial-figure` frames its contents
              with a rule, a pad and a tinted ground — the right treatment for
              a photograph, but a four-sided border around a drawing whose own
              ground has just been blended into the page.

              The column is a fixed 22rem rather than a fraction of the row.
              As a fraction it grew with the page and the 2:3 height grew half
              again as fast, so at 1440 the drawing stood 605px tall beside
              460px of words and got worse above that. Fixed, the plate is the
              same size on every desktop width and the gutter absorbs the
              difference.

              Capped at 22rem on tablets, where the grid is one column and the
              figure would otherwise take the full page.

              Dropped outright below that. On a phone the plate has no column
              to sit beside — it becomes a tall slab between the copy and the
              tools, and the thing it is there to do (balance the words across
              a wide row) is not a job that exists in a single column. It is
              decorative and `alt=""`, so nothing is lost with it gone.
              `display: none` also takes it out of the grid entirely, so no
              empty row or gap is left behind, and a lazy image that never
              enters the viewport is never fetched — phones stop paying for a
              1024×1536 PNG they were only going to scroll past. */}
          <figure
            className="print-wipe reveal m-0 max-lg:max-w-[22rem] max-md:hidden"
            style={{ '--reveal-delay': '90ms' }}
          >
            <img
              src={aboutHome}
              // Decorative: the figcaption underneath already names it, and
              // an alt that restates "a graphic" is noise in a screen reader.
              alt=""
              width={1024}
              height={1536}
              decoding="async"
              loading="lazy"
              className="plate-ink h-auto w-full"
            />
            <figcaption className="editorial-caption font-mono">
              <span>Fig. 01</span>
              <span>Abstractive Line Art</span>
            </figcaption>
          </figure>
        </div>

        <section id="client-work" className="reveal mt-[clamp(2.5rem,4.5vw,3.5rem)] grid gap-5 border-t border-line pt-5 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]" aria-labelledby="client-work-title">
          <div className="grid content-start gap-2">
            <p className="editorial-kicker m-0">Freelance work</p>
            <h3 id="client-work-title" className="m-0 font-serif text-[clamp(1.75rem,3vw,2.75rem)] font-normal leading-tight">
              A live product website
            </h3>
          </div>
          <div className="grid max-w-[68ch] gap-3 text-secondary">
            <p className="m-0">A recent client needed their marketing site to explain a software product and its trial more clearly. The work included reorganizing the mobile landing page, moving the product preview higher up, simplifying pricing, and updating the site copy to reflect the trial flow.</p>
            <p className="m-0">I worked through client feedback and shipped revisions to the live site. The marketing pages and the app are separate, so I coordinated with the client team on the parts of the sign-up and email flow that needed to be handled on the app side. I can talk through the work and the trade-offs in an interview.</p>
          </div>
        </section>

        {/* The tools, inherited from /about. They close the block rather than
            interrupt it: the two columns above are the claim, and this is the
            evidence, which is the order those two belong in. */}
        <div className="mt-[clamp(2.5rem,4.5vw,3.5rem)]">
          <p className={`${labelClass} reveal mb-4`}>Tools I use</p>
          <ToolsMarquee />
        </div>
      </div>
    </section>
  )
}
