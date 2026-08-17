import {
  SiFigma,
  SiGithub,
  SiGreensock,
  SiJavascript,
  SiNextdotjs,
  SiNodedotjs,
  SiOpenai,
  SiReact,
  SiThreedotjs,
  SiTypescript,
  SiVite,
  SiWebgl,
} from 'react-icons/si'

// The /about list paired tools two to a row ("JavaScript / TypeScript") because
// it was a list of rules with text on them. A strip of marks wants one mark per
// thing, so the pairs are split back out. Same twelve tools, fifteen glyphs.
//
// Simple Icons dropped every Adobe and Ableton mark over trademark policy, so
// three of these have no brand glyph to ship. Mixing solid brand marks with
// stroked generic ones from another set reads as a mistake, so the three gaps
// are set as short marks in the mono face instead: same ink, same optical size,
// obviously a decision rather than a missing asset.
const tools = [
  { name: 'JavaScript', Icon: SiJavascript },
  { name: 'TypeScript', Icon: SiTypescript },
  { name: 'React', Icon: SiReact },
  { name: 'Next.js', Icon: SiNextdotjs },
  { name: 'Three.js', Icon: SiThreedotjs },
  { name: 'WebGL', Icon: SiWebgl },
  { name: 'GSAP', Icon: SiGreensock },
  { name: 'Node.js', Icon: SiNodedotjs },
  { name: 'OpenAI API', Icon: SiOpenai },
  { name: 'Figma', Icon: SiFigma },
  { name: 'GitHub', Icon: SiGithub },
  { name: 'Vite', Icon: SiVite },
  { name: 'Illustrator', mark: 'Ai' },
  { name: 'Photoshop', mark: 'Ps' },
  { name: 'Ableton Live', mark: 'Live' },
]

function ToolCell({ tool }) {
  const { name, Icon, mark } = tool

  return (
    <li className="tools-marquee__cell">
      <span className="tools-marquee__glyph" aria-hidden="true">
        {Icon ? <Icon /> : <span className="tools-marquee__mark">{mark}</span>}
      </span>
      <span className="tools-marquee__label font-mono">{name}</span>
    </li>
  )
}

export default function ToolsMarquee() {
  return (
    <div className="tools-marquee reveal" aria-label="Tools I use">
      {/* Two passes of the same list, translated by exactly half the track, so
          the loop closes on itself. The second is out of the accessibility tree
          — a screen reader should hear the tools once, not twice. */}
      <div className="tools-marquee__track">
        <ul className="tools-marquee__run">
          {tools.map((tool) => (
            <ToolCell key={tool.name} tool={tool} />
          ))}
        </ul>
        <ul className="tools-marquee__run" aria-hidden="true">
          {tools.map((tool) => (
            <ToolCell key={`${tool.name}-repeat`} tool={tool} />
          ))}
        </ul>
      </div>
    </div>
  )
}
