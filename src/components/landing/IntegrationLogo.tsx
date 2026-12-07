/* eslint-disable @next/next/no-img-element */
import type { LiveIntegration } from './liveIntegrations'

type Props = {
  integration: Pick<LiveIntegration, 'name' | 'logo'>
  /** 'tile' = square badge with logo or initials; 'mark' = logo or plain wordmark for the marquee */
  variant?: 'tile' | 'mark'
  /** Keeps text-only tiles strictly square (for radial rings and tight grids) */
  square?: boolean
  className?: string
  decorative?: boolean
}

const COMPACT_LABELS: Record<string, string> = {
  'Google Search Console': 'Search Console',
}

/**
 * Shows a tool's logo from /public. Tools without a logo file (Stripe, Chargebee, Paddle)
 * get a plain text wordmark, never copied brand artwork.
 */
export default function IntegrationLogo({ integration, variant = 'tile', square = false, className = '', decorative = false }: Props) {
  const alt = decorative ? '' : integration.name

  if (variant === 'mark') {
    return integration.logo ? (
      <img src={integration.logo} alt={alt} className={`h-7 w-auto max-w-[120px] object-contain ${className}`} />
    ) : (
      <span aria-hidden={decorative || undefined} className={`font-outfit text-xl font-semibold tracking-tight text-white ${className}`}>
        {integration.name}
      </span>
    )
  }

  const tileLabel = COMPACT_LABELS[integration.name] ?? integration.name

  return (
    <div
      title={integration.name}
      className={`flex items-center justify-center rounded-xl bg-white shadow-lg shadow-black/40 ${square ? 'p-1.5 sm:p-2 overflow-hidden' : 'p-2'} ${className} ${integration.logo || square ? '' : '!w-auto min-w-10 px-2.5'}`}
    >
      {integration.logo ? (
        <img src={integration.logo} alt={alt} className="h-full w-full object-contain" />
      ) : (
        <span
          aria-hidden={decorative || undefined}
          className={
            square
              ? 'text-center font-outfit text-[7px] sm:text-[9.5px] font-semibold leading-[1.05] tracking-tight text-[#2B2350] break-words'
              : 'whitespace-nowrap font-outfit text-[10px] sm:text-[11px] font-semibold leading-none tracking-tight text-[#2B2350]'
          }
        >
          {tileLabel}
        </span>
      )}
    </div>
  )
}
