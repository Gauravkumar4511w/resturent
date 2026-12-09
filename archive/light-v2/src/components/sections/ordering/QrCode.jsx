import { QR_N, qrPath } from './qr.js'

/**
 * QR-style code for a table tent, with the table id in the centre.
 * Decorative (aria-hidden): the surrounding text names the table.
 */
export default function QrCode({ seed, label, className = '' }) {
  return (
    <svg
      viewBox={`-1 -1 ${QR_N + 2} ${QR_N + 2}`}
      className={`block aspect-square w-full ${className}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="-1" y="-1" width={QR_N + 2} height={QR_N + 2} className="fill-white" />
      <path d={qrPath(seed)} className="fill-ink-900" />
      {label && (
        <g shapeRendering="geometricPrecision">
          <rect x="9.4" y="9.4" width="6.2" height="6.2" rx="1.4" className="fill-tomato-600 stroke-white" strokeWidth="0.5" />
          <text
            x="12.5"
            y="12.62"
            textAnchor="middle"
            dominantBaseline="central"
            className="fill-white font-display font-bold"
            fontSize="2.9"
          >
            {label}
          </text>
        </g>
      )}
    </svg>
  )
}
