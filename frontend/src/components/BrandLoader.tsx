import brandMark from '../../../theme/static/branding/tap2connect-logo-optimized.webp'

type BrandLoaderProps = {
  label?: string
  compact?: boolean
}

/** A lightweight loading state built around the actual Tap2Connect mark. */
export function BrandLoader({ label = "Loading…", compact = false }: BrandLoaderProps) {
  return (
    <div className={`brand-loader${compact ? " is-compact" : ""}`} role="status" aria-live="polite" aria-label={label}>
      <span className="brand-loader-orbit" aria-hidden="true">
        <span className="brand-loader-ring brand-loader-ring-one" />
        <span className="brand-loader-ring brand-loader-ring-two" />
        <span className="brand-loader-mark"><img src={brandMark} alt="" /></span>
        <span className="brand-loader-signal" />
      </span>
      <span className="brand-loader-name" aria-hidden="true">Tap<span>2</span>Connect</span>
      <span className="brand-loader-track" aria-hidden="true"><span /></span>
      <span className="brand-loader-label">{label}</span>
    </div>
  )
}
