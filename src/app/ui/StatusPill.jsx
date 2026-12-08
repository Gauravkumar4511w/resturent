/** Small status chip. Pass an entry from status.js, e.g. <StatusPill meta={TABLE_STATUS.cooking} />. */
export default function StatusPill({ meta, children, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap ring-1 ${meta.cls} ${className}`}>
      {children ?? meta.label}
    </span>
  )
}
