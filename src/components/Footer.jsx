import PortfolioAnalytics from './PortfolioAnalytics'

const labelClass =
  'editorial-kicker font-mono text-[0.66rem] uppercase tracking-[0.2em] text-muted'

export default function Footer() {
  return (
    <footer
      id="contact"
      className="editorial-footer relative z-[1] px-10 pb-9 pt-[clamp(5rem,11vh,8.5rem)] max-md:px-5"
    >
      <div className="mx-auto w-full max-w-[1400px]">
        <header className="editorial-section-head rule-draw reveal flex items-end justify-between gap-x-8 gap-y-3 py-5 max-md:flex-col max-md:items-start">
          <h2 className="m-0 font-serif text-[clamp(2.8rem,6vw,5.75rem)] font-normal leading-[0.86] tracking-[-0.04em]">
            Contact
          </h2>
        </header>

        {/* The deck used to be a 12-column grid holding one sentence pinned to
            column 4 and one link spanning all 12 — a grid doing nothing a
            stack could not, with a band of dead space between the two. It also
            said "the fastest way to reach me is email" directly above the only
            contact method on the page. The address now leads. */}
        <div
          className="editorial-deck reveal pb-[clamp(2.5rem,6vw,5rem)] pt-[clamp(2rem,4vw,3.25rem)]"
          style={{ '--reveal-delay': '70ms' }}
        >
          <a
            href="mailto:danielkolpakov00@gmail.com"
            className="link-sweep inline-block w-fit max-w-full font-serif text-[clamp(1.75rem,5.4vw,5.25rem)] leading-[0.98] tracking-[-0.045em] [overflow-wrap:anywhere] transition-colors duration-200 hover:text-accent"
          >
            danielkolpakov00@gmail.com
          </a>

          <p className="mt-8 max-w-[18rem] font-serif text-[0.66rem] uppercase tracking-[0.2em] text-serif">
            YES, GMAIL. IT GETS THE JOB DONE. 
          </p>
        </div>

        {/* One rule closes the page. The colophon used to be boxed top and
            bottom with a divider between each of its three cells — five
            hairlines under three mono labels. */}
        <div
          className={`grid grid-cols-1 gap-y-1 border-t border-line pt-4 ${labelClass} md:grid-cols-3`}
        >
          <p className="m-0 py-1 md:pr-6">&copy; 2026 Daniel Kolpakov</p>
          <p className="m-0 py-1 md:px-6 md:text-center">Vancouver, BC</p>
          <a
            href="https://github.com/danielkolp"
            target="_blank"
            rel="noreferrer"
            className="py-1 transition-colors duration-200 hover:text-primary md:pl-6 md:text-right"
          >
            <span className="link-sweep">GitHub &#8599;</span>
          </a>
        </div>
        <PortfolioAnalytics />
      </div>
    </footer>
  )
}
