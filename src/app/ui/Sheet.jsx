import { useEffect, useId, useRef } from 'react'
import { X } from 'lucide-react'

/**
 * Accessible bottom sheet / dialog built on native <dialog> (focus trap, Escape,
 * inert background for free). On wide screens it becomes a centred dialog.
 *
 *   <Sheet open={open} onClose={() => setOpen(false)} title="Butter Chicken">…</Sheet>
 *
 * - title: dialog heading (also its accessible name)
 * - footer: optional sticky footer (e.g. the main action button)
 * - size: 'md' (default, max-w-md) | 'lg' (max-w-2xl, for staff/manager details)
 */
export default function Sheet({ open, onClose, title, subtitle, footer, size = 'md', children }) {
  const ref = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        // Click on the backdrop (the dialog element itself) closes it.
        if (e.target === ref.current) onClose()
      }}
      className={`m-0 mt-auto max-h-[92dvh] w-full max-w-none overflow-hidden rounded-t-[1.75rem] bg-white p-0 text-ink-800 shadow-lift backdrop:bg-ink-900/40 backdrop:backdrop-blur-[2px] sm:m-auto sm:rounded-[1.75rem] ${
        size === 'lg' ? 'sm:max-w-2xl' : 'sm:max-w-md'
      } open:animate-pop-in`}
    >
      {open && (
        <div className="flex max-h-[92dvh] flex-col">
          <div className="flex items-start gap-3 border-b border-line px-5 pt-4 pb-3">
            <div className="min-w-0 flex-1">
              <h2 id={titleId} className="font-display text-xl font-bold tracking-tight text-ink-900">
                {title}
              </h2>
              {subtitle && <p className="mt-0.5 text-sm text-ink-500">{subtitle}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="grid size-9 shrink-0 place-items-center rounded-full bg-paper-2 text-ink-700 hover:bg-line"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
          <div className="scroll-thin min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
          {footer && <div className="border-t border-line bg-white px-5 py-3">{footer}</div>}
        </div>
      )}
    </dialog>
  )
}
