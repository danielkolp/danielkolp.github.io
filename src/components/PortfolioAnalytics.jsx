// A disclosure, not a consent prompt. Cloudflare Web Analytics is installed
// in index.html and uses no analytics cookies or persistent visitor IDs.
export default function PortfolioAnalytics() {
  return (
    <aside aria-label="Analytics information" className="mt-5 max-w-[26rem] text-xs leading-relaxed text-secondary">
      <h2 className="mb-1 font-serif text-sm font-normal text-primary">Psst…</h2>
      <p className="m-0">
        Just a quick heads up, I collect anonymous usage statistics with Cloudflare Web Analytics to better understand how people use my portfolio.
        {' '}<a className="underline underline-offset-2 hover:text-primary focus-visible:outline focus-visible:outline-2" href="/privacy.html">Privacy details.</a>
      </p>
    </aside>
  )
}
