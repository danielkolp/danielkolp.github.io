/**
 * Zero-size SVG that holds the reusable liquid filters, mounted once near the
 * app root. Two filters power the whole liquid system:
 *
 *   #liquid-goo  — feGaussianBlur + an alpha-contrast feColorMatrix. Overlapping
 *                  blurred shapes get their alpha cranked back to hard edges, so
 *                  they fuse into one connected metaball surface (the "ooze and
 *                  blend into one another" core). Used by the divider and splash.
 *   #liquid-warp — static fractal-noise displacement that gives a straight edge
 *                  an irregular, liquid wobble. Used on the divider bar only
 *                  (never body text — it would wreck legibility).
 *
 * The filter regions are generous so drips hanging below an element are not
 * clipped by the default -10%/110% filter box.
 */
export default function LiquidDefs() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="0"
      height="0"
      style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}
    >
      <defs>
        <filter id="liquid-goo" x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceGraphic" stdDeviation="9" result="blur" />
          <feColorMatrix
            in="blur"
            type="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -9"
            result="goo"
          />
          <feComposite in="SourceGraphic" in2="goo" operator="atop" />
        </filter>

        <filter id="liquid-warp" x="-20%" y="-40%" width="140%" height="180%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.022" numOctaves="2" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="16" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  )
}
