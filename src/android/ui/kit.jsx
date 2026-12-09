// EmberTable for Android — UI kit.
// Material 3 structure (top app bar, navigation bar, FAB, bottom sheets, snackbars, switches)
// dressed in the landing page's "clay" light theme: canvas ground, Geist + Instrument Serif
// accents, raised white clay cards, tactile 3D buttons and the five brand tints.
//
// Tailwind only generates classes it can see as full strings — pick tints from the maps below,
// never build class names dynamically.

import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeft, Check, Loader2, Minus, Plus, X } from 'lucide-react'
import { dismissToast, useToasts } from './toast.js'
import { haptic } from './hooks.js'

import { PILL, TILE, WASH, DOT, cx } from './tints.js'

/* ------------------------------------------------------------- structure */

/** Scrollable screen body between the app bar and the navigation bar. */
export function Screen({ children, className = '', padded = true, ...rest }) {
  return (
    <main data-scroll-root className={cx('relative min-h-0 flex-1 overflow-y-auto overscroll-contain scroll-thin', padded && 'px-4 pt-3', padded && !/(^|\s)pb-/.test(className) && 'pb-28', className)} {...rest}>
      {children}
    </main>
  )
}

/**
 * Top app bar. `large` shows a kicker line + big title (tab roots); otherwise a compact
 * centre-aligned title with a back arrow when `onBack` is set.
 * title can include an accent word: title="Your" accent="order".
 */
export function AppBar({ title, accent, kicker, onBack, actions, large = false, className = '' }) {
  return (
    <header className={cx('relative z-20 shrink-0 border-b border-line/60 bg-canvas/90 px-2 backdrop-blur-xl', className)} style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      <div className="flex h-14 items-center gap-1">
        {onBack ? <IconButton icon={ArrowLeft} label="Back" onClick={onBack} /> : <span className="w-2" />}
        <div className="min-w-0 flex-1 px-1">
          {large ? (
            kicker && <p className="truncate font-gmono text-[10.5px] font-semibold tracking-[0.14em] text-ink-500 uppercase">{kicker}</p>
          ) : (
            <h1 className="truncate text-[17px] font-bold tracking-[-0.01em] text-ink-900">
              {title} {accent && <em className="accent text-tomato-700">{accent}</em>}
            </h1>
          )}
        </div>
        {actions && <div className="flex items-center gap-0.5 pr-1">{actions}</div>}
      </div>
      {large && (
        <h1 className="px-3 pb-3 text-[30px] leading-[1.02] font-extrabold tracking-[-0.04em] text-ink-900">
          {title} {accent && <em className="accent text-tomato-700">{accent}</em>}
        </h1>
      )}
    </header>
  )
}

/**
 * Material 3 navigation bar. items: [{ id, label, icon: LucideIcon, badge?: number|boolean }]
 */
export function BottomNav({ items, active, onChange, label = 'Main' }) {
  return (
    <nav aria-label={label} className="relative z-30 shrink-0 border-t border-line/70 bg-white/92 backdrop-blur-xl" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <ul className="flex h-[72px] items-stretch">
        {items.map((it) => {
          const on = it.id === active
          const Icon = it.icon
          return (
            <li key={it.id} className="flex-1">
              <button
                type="button"
                onClick={() => {
                  haptic(8)
                  onChange(it.id)
                }}
                aria-current={on ? 'page' : undefined}
                className="group flex h-full w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-none focus-visible:outline-offset-[-4px]"
              >
                <span className={cx('relative grid h-8 w-14 place-items-center rounded-full transition-all duration-200', on ? 'bg-tomato-100 text-tomato-700 shadow-[inset_0_1px_0_#fff,0_2px_0_var(--color-tomato-200)]' : 'text-ink-500 group-hover:bg-canvas-2')}>
                  <Icon className="size-[22px]" strokeWidth={on ? 2.4 : 2} aria-hidden="true" />
                  {!!it.badge && (
                    <span className="absolute -top-1 right-1.5 grid min-w-[18px] place-items-center rounded-full bg-tomato-600 px-1 text-[10px] leading-[18px] font-bold text-white ring-2 ring-white">
                      {it.badge === true ? '' : it.badge}
                      <span className="sr-only"> new</span>
                    </span>
                  )}
                </span>
                <span className={cx('text-[11.5px] leading-none font-semibold', on ? 'text-ink-900' : 'text-ink-500')}>{it.label}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

/** Floating action button (sits above the navigation bar). */
export function Fab({ icon: Icon, label, onClick, extended = true, className = '', pulse = false, ...rest }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        haptic(15)
        onClick?.(e)
      }}
      aria-label={extended ? undefined : label}
      className={cx(
        'absolute right-4 z-30 inline-flex h-14 cursor-pointer items-center gap-2 rounded-2xl px-4 text-[15px] font-bold text-white transition-transform active:translate-y-1',
        'bg-linear-to-b from-tomato-600 to-[#c23a17] shadow-[inset_0_1px_0_rgb(255_255_255/0.32),0_4px_0_var(--color-tomato-800),0_14px_24px_-8px_rgb(211_64_26/0.6)]',
        pulse && 'animate-pulse-ring',
        !/(^|\s)bottom-/.test(className) && !rest.style?.bottom && 'bottom-[88px]',
        className,
      )}
      {...rest}
    >
      <Icon className="size-6" aria-hidden="true" />
      {extended && <span>{label}</span>}
    </button>
  )
}

/* --------------------------------------------------------------- controls */

const BTN = {
  primary: 'btn-clay',
  light: 'btn-clay-light',
  ink: 'btn-clay-ink',
  ghost: 'inline-flex cursor-pointer items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold text-tomato-700 hover:bg-tomato-50 disabled:cursor-not-allowed disabled:opacity-50',
  tonal: 'inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-tomato-100 px-5 py-3 text-sm font-bold text-tomato-800 transition hover:bg-tomato-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50',
  danger: 'inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-tomato-700 ring-1 ring-tomato-200 transition hover:bg-tomato-50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50',
}

/** Button. variant: primary (clay tomato) | light | ink | tonal | ghost | danger. */
export function Button({ variant = 'primary', size = 'md', block = false, icon: Icon, iconRight: IconR, loading = false, className = '', children, type = 'button', onClick, ...rest }) {
  const clay = variant === 'primary' || variant === 'light' || variant === 'ink'
  return (
    <button
      type={type}
      onClick={(e) => {
        haptic(8)
        onClick?.(e)
      }}
      className={cx(BTN[variant], clay && size === 'sm' && 'btn-sm', clay && size === 'lg' && 'py-4 text-base', block && 'w-full', className)}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : Icon && <Icon className="size-[18px]" aria-hidden="true" />}
      {children}
      {IconR && <IconR className="size-[18px]" aria-hidden="true" />}
    </button>
  )
}

/** 40px round icon button with an accessible label (and optional badge). */
export function IconButton({ icon: Icon, label, onClick, badge, tone = 'plain', className = '', ...rest }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cx(
        !/(^|\s)(absolute|fixed|sticky)(\s|$)/.test(className) && 'relative',
        'grid size-10 shrink-0 cursor-pointer place-items-center rounded-full transition active:scale-95',
        tone === 'plain' && 'text-ink-800 hover:bg-ink-900/[0.06]',
        tone === 'clay' && 'bg-white text-ink-800 shadow-clay ring-1 ring-line',
        tone === 'tomato' && 'bg-tomato-100 text-tomato-700',
        className,
      )}
      {...rest}
    >
      <Icon className="size-[22px]" aria-hidden="true" />
      {!!badge && <span className="absolute top-1.5 right-1.5 size-2.5 rounded-full bg-tomato-600 ring-2 ring-canvas" aria-hidden="true" />}
    </button>
  )
}

/** Filter / choice chip (Material 3). */
export function Chip({ selected = false, onClick, icon: Icon, children, className = '', ...rest }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cx(
        'inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 text-[13.5px] font-semibold whitespace-nowrap transition active:scale-[0.97]',
        selected ? 'bg-ink-900 text-white shadow-[0_2px_0_#000]' : 'bg-white text-ink-700 shadow-[inset_0_1px_0_#fff] ring-1 ring-line-strong hover:bg-canvas-2',
        className,
      )}
      {...rest}
    >
      {selected ? <Check className="size-4" aria-hidden="true" /> : Icon && <Icon className="size-4" aria-hidden="true" />}
      {children}
    </button>
  )
}

/** Small status pill. tint: neutral | tomato | saffron | basil | ocean | plum | ink */
export function Pill({ tint = 'neutral', children, className = '', dot = false }) {
  return (
    <span className={cx('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] leading-none font-bold whitespace-nowrap', PILL[tint], className)}>
      {dot && <span className={cx('size-1.5 rounded-full', DOT[tint] ?? 'bg-white')} aria-hidden="true" />}
      {children}
    </span>
  )
}

/** Material 3 switch. */
export function Switch({ checked, onChange, label, description, id: idProp, disabled = false }) {
  const auto = useId()
  const id = idProp ?? auto
  return (
    <div className="flex items-center gap-3">
      <div className="min-w-0 flex-1">
        <label htmlFor={id} className="block text-[15px] font-semibold text-ink-900">
          {label}
        </label>
        {description && <p className="mt-0.5 text-[13px] leading-snug text-ink-500">{description}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => {
          haptic(8)
          onChange(!checked)
        }}
        className={cx('relative h-8 w-[52px] shrink-0 cursor-pointer rounded-full transition-colors disabled:opacity-50', checked ? 'bg-tomato-600' : 'bg-canvas-3 ring-2 ring-ink-400/60 ring-inset')}
      >
        <span className={cx('absolute top-1/2 grid -translate-y-1/2 place-items-center rounded-full bg-white shadow transition-all', checked ? 'left-[24px] size-6' : 'left-[6px] size-4 bg-ink-500')}>
          {checked && <Check className="size-3.5 text-tomato-700" aria-hidden="true" />}
        </span>
      </button>
    </div>
  )
}

/** Segmented buttons. options: [{ id, label, icon? }] */
export function Segmented({ options, value, onChange, label, className = '' }) {
  return (
    <div role="radiogroup" aria-label={label} className={cx('flex rounded-full bg-canvas-2 p-1 ring-1 ring-line', className)}>
      {options.map((o) => {
        const on = o.id === value
        const Icon = o.icon
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.id)}
            className={cx('flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 py-2 text-[13.5px] font-bold transition', on ? 'bg-white text-ink-900 shadow-clay' : 'text-ink-500 hover:text-ink-800')}
          >
            {Icon && <Icon className="size-4" aria-hidden="true" />}
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

/** Scrollable tab row (e.g. menu categories). tabs: [{ id, label, count? }] */
export function Tabs({ tabs, value, onChange, label, className = '' }) {
  return (
    <div role="tablist" aria-label={label} className={cx('no-scrollbar flex gap-1 overflow-x-auto', className)}>
      {tabs.map((t) => {
        const on = t.id === value
        return (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(t.id)}
            className={cx('relative shrink-0 cursor-pointer px-3.5 pt-2 pb-3 text-[14px] font-bold whitespace-nowrap transition', on ? 'text-tomato-700' : 'text-ink-500 hover:text-ink-800')}
          >
            {t.label}
            {t.count != null && <span className="ml-1 font-gmono text-[11px] text-ink-400">{t.count}</span>}
            <span className={cx('absolute inset-x-3 bottom-0 h-[3px] rounded-t-full transition', on ? 'bg-tomato-600' : 'bg-transparent')} aria-hidden="true" />
          </button>
        )
      })}
    </div>
  )
}

/** Quantity stepper. */
export function Stepper({ value, onChange, min = 0, max = 20, label = 'Quantity', size = 'md' }) {
  const s = size === 'sm' ? 'size-8' : 'size-10'
  return (
    <div className="inline-flex items-center gap-1 rounded-full bg-white p-1 shadow-clay ring-1 ring-line" role="group" aria-label={label}>
      <button type="button" className={cx(s, 'grid cursor-pointer place-items-center rounded-full text-ink-800 hover:bg-canvas-2 disabled:opacity-40')} onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label={`Less (${label})`}>
        <Minus className="size-4" aria-hidden="true" />
      </button>
      <span className="min-w-6 text-center font-gmono text-[15px] font-bold text-ink-900" aria-live="polite">
        {value}
      </span>
      <button type="button" className={cx(s, 'grid cursor-pointer place-items-center rounded-full bg-tomato-600 text-white hover:bg-tomato-700 disabled:opacity-40')} onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label={`More (${label})`}>
        <Plus className="size-4" aria-hidden="true" />
      </button>
    </div>
  )
}

/** Outlined text field with a label above. Pass multiline for a textarea. */
export function TextField({ label, hint, error, prefix, multiline = false, className = '', inputClassName = '', id: idProp, ...rest }) {
  const auto = useId()
  const id = idProp ?? auto
  const Tag = multiline ? 'textarea' : 'input'
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-[13px] font-bold text-ink-800">
          {label}
        </label>
      )}
      <div className={cx('flex items-center gap-2 rounded-2xl bg-white px-3.5 shadow-[inset_0_1px_2px_rgb(29_25_21/0.06)] ring-1 transition focus-within:ring-2 focus-within:ring-tomato-500', error ? 'ring-tomato-500' : 'ring-line-strong')}>
        {prefix && <span className="shrink-0 text-[15px] font-semibold text-ink-500">{prefix}</span>}
        <Tag
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={hint || error ? `${id}-hint` : undefined}
          className={cx('w-full min-w-0 bg-transparent py-3 text-[15px] text-ink-900 outline-none placeholder:text-ink-400', multiline && 'min-h-20 resize-none', inputClassName)}
          {...rest}
        />
      </div>
      {(hint || error) && (
        <p id={`${id}-hint`} className={cx('mt-1.5 text-[12.5px]', error ? 'font-semibold text-tomato-700' : 'text-ink-500')}>
          {error || hint}
        </p>
      )}
    </div>
  )
}

/* -------------------------------------------------------------- surfaces */

/** Raised white clay card. Pass onClick to make the whole card a button. */
export function Card({ as, onClick, className = '', tint = 'neutral', children, ...rest }) {
  const Tag = as ?? (onClick ? 'button' : 'div')
  return (
    <Tag
      onClick={onClick}
      type={Tag === 'button' ? 'button' : undefined}
      className={cx(!/(^|\s)(flex|grid|inline-\S+|hidden)(\s|$)/.test(className) && 'block', 'rounded-3xl shadow-clay ring-1 ring-line/70', WASH[tint], onClick && 'w-full cursor-pointer text-left transition active:scale-[0.99]', className)}
      {...rest}
    >
      {children}
    </Tag>
  )
}

/** One row in a list. */
export function ListItem({ leading, title, subtitle, trailing, onClick, className = '', ...rest }) {
  const Tag = onClick ? 'button' : 'div'
  return (
    <Tag type={onClick ? 'button' : undefined} onClick={onClick} className={cx('flex w-full items-center gap-3 px-4 py-3 text-left', onClick && 'cursor-pointer transition hover:bg-canvas-2/70 active:bg-canvas-2', className)} {...rest}>
      {leading && <div className="shrink-0">{leading}</div>}
      <div className="min-w-0 flex-1">
        <div className="truncate text-[15px] font-semibold text-ink-900">{title}</div>
        {subtitle && <div className="mt-0.5 text-[13px] leading-snug text-ink-500">{subtitle}</div>}
      </div>
      {trailing && <div className="shrink-0">{trailing}</div>}
    </Tag>
  )
}

/** Raised tinted icon tile. */
export function Tile({ tint = 'tomato', icon: Icon, emoji, size = 'md', className = '' }) {
  const s = size === 'sm' ? 'size-9 rounded-xl text-lg' : size === 'lg' ? 'size-14 rounded-2xl text-3xl' : 'size-11 rounded-2xl text-2xl'
  return (
    <span className={cx('grid shrink-0 place-items-center', s, TILE[tint], className)} aria-hidden="true">
      {Icon ? <Icon className={size === 'lg' ? 'size-7' : 'size-5'} /> : emoji}
    </span>
  )
}

export function SectionTitle({ children, action, className = '' }) {
  return (
    <div className={cx('mt-6 mb-2.5 flex items-end justify-between gap-3 px-1', className)}>
      <h2 className="text-[13px] font-bold tracking-[0.06em] text-ink-500 uppercase">{children}</h2>
      {action}
    </div>
  )
}

export function Stat({ label, value, sub, tint = 'neutral', icon }) {
  return (
    <div className={cx('rounded-3xl p-3.5 shadow-clay ring-1 ring-line/70', WASH[tint])}>
      <div className="flex items-center gap-2 text-[12px] font-bold text-ink-500">
        {icon && <Tile tint={tint === 'neutral' ? 'neutral' : tint} icon={icon} size="sm" className="size-7 rounded-lg" />}
        {label}
      </div>
      <div className="mt-2 font-gmono text-[22px] leading-none font-bold tracking-tight text-ink-900">{value}</div>
      {sub && <div className="mt-1 text-[12px] text-ink-500">{sub}</div>}
    </div>
  )
}

export function ProgressBar({ value, tint = 'tomato', label, className = '' }) {
  const pct = Math.max(0, Math.min(100, Math.round(value * 100)))
  return (
    <div className={cx('h-2.5 overflow-hidden rounded-full bg-canvas-3', className)} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className={cx('h-full rounded-full transition-all duration-500', DOT[tint])} style={{ width: `${pct}%` }} />
    </div>
  )
}

export function Avatar({ name = '?', tint = 'ocean', size = 'md', bot = false }) {
  const letters = name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
  const s = size === 'sm' ? 'size-8 text-[11px]' : size === 'lg' ? 'size-14 text-lg' : 'size-10 text-[13px]'
  return (
    <span className={cx('relative grid shrink-0 place-items-center rounded-full font-bold', s, TILE[tint])} aria-hidden="true">
      {letters || '?'}
      {bot && <span className="absolute -right-0.5 -bottom-0.5 rounded-full bg-white px-1 text-[8px] leading-3 font-bold text-ink-500 ring-1 ring-line">AI</span>}
    </span>
  )
}


export function EmptyState({ emoji = '🍽️', title, body, action, className = '' }) {
  return (
    <div className={cx('flex flex-col items-center px-6 py-10 text-center', className)}>
      <div className="grid size-20 place-items-center rounded-[28px] bg-white text-4xl shadow-clay ring-1 ring-line" aria-hidden="true">
        {emoji}
      </div>
      <h3 className="mt-4 text-[18px] font-extrabold tracking-[-0.02em] text-ink-900">{title}</h3>
      {body && <p className="mt-1.5 max-w-72 text-[14px] leading-relaxed text-ink-500">{body}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

/** Green / red square veg mark (Indian menu convention). */
export function VegMark({ veg, className = '' }) {
  return (
    <span className={cx('inline-grid size-4 shrink-0 place-items-center rounded-[4px] border-2 bg-white', veg ? 'border-basil-600' : 'border-tomato-700', className)} role="img" aria-label={veg ? 'Vegetarian' : 'Non-vegetarian'}>
      <span className={cx('size-1.5 rounded-full', veg ? 'bg-basil-600' : 'bg-tomato-700')} />
    </span>
  )
}

export function Spinner({ className = '', label = 'Loading' }) {
  return <Loader2 className={cx(!/(^|\s)size-/.test(className) && 'size-5', 'animate-spin text-tomato-600', className)} aria-label={label} />
}

/* ------------------------------------------------------- sheets & dialogs */

function useEscape(open, onClose) {
  useEffect(() => {
    if (!open) return
    const k = (e) => e.key === 'Escape' && onClose?.()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, onClose])
}

function useFocusIn(open, ref) {
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement
    const t = setTimeout(() => {
      const root = ref.current
      ;(root?.querySelector('[data-autofocus]') ?? root?.querySelector('button, input, select, textarea, [tabindex]'))?.focus()
    }, 30)
    return () => {
      clearTimeout(t)
      prev?.focus?.()
    }
  }, [open, ref])
}

/** Modal bottom sheet. */
export function Sheet({ open, onClose, title, children, footer, label, className = '' }) {
  const ref = useRef(null)
  useEscape(open, onClose)
  useFocusIn(open, ref)
  if (!open) return null
  return createPortal(
    <div className="fixed inset-0 z-[60] font-geist text-ink-700 flex flex-col justify-end">
      <button type="button" aria-label="Close" tabIndex={-1} className="absolute inset-0 cursor-default bg-ink-900/40 backdrop-blur-[2px] animate-[fadein_.2s_ease]" onClick={onClose} />
      <div ref={ref} role="dialog" aria-modal="true" aria-label={label ?? (typeof title === 'string' ? title : undefined)} className={cx('relative flex max-h-[92%] flex-col rounded-t-[28px] bg-canvas shadow-[0_-20px_60px_-20px_rgb(29_25_21/0.4)] animate-[sheetup_.28s_cubic-bezier(.2,.8,.2,1)]', className)}>
        <div className="mx-auto mt-2.5 h-1.5 w-10 shrink-0 rounded-full bg-ink-300" aria-hidden="true" />
        {title && (
          <div className="flex items-center gap-2 px-5 pt-3 pb-2">
            <h2 className="min-w-0 flex-1 text-[19px] font-extrabold tracking-[-0.02em] text-ink-900">{title}</h2>
            <IconButton icon={X} label="Close" onClick={onClose} />
          </div>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5 scroll-thin">{children}</div>
        {footer && <div className="shrink-0 border-t border-line/70 bg-white/80 px-5 pt-3 pb-4 backdrop-blur" style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}>{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

/** Centred dialog for confirmations. actions: ReactNode (buttons). */
export function Dialog({ open, onClose, title, children, actions, icon }) {
  const ref = useRef(null)
  useEscape(open, onClose)
  useFocusIn(open, ref)
  if (!open) return null
  return createPortal(
    <div className="fixed inset-0 z-[70] font-geist text-ink-700 grid place-items-center p-6">
      <button type="button" aria-label="Close" tabIndex={-1} className="absolute inset-0 cursor-default bg-ink-900/45" onClick={onClose} />
      <div ref={ref} role="alertdialog" aria-modal="true" aria-label={title} className="relative w-full max-w-sm rounded-[28px] bg-canvas p-6 shadow-[0_30px_80px_-20px_rgb(29_25_21/0.5)] animate-pop-in">
        {icon && <div className="mb-3 flex justify-center">{icon}</div>}
        <h2 className={cx('text-[20px] font-extrabold tracking-[-0.02em] text-ink-900', icon && 'text-center')}>{title}</h2>
        {children && <div className="mt-2 text-[14.5px] leading-relaxed text-ink-700">{children}</div>}
        {actions && <div className="mt-6 flex flex-wrap justify-end gap-2">{actions}</div>}
      </div>
    </div>,
    document.body,
  )
}

/** Snackbar host — mount once in the app shell. */
export function Snackbars({ bottom = 156 }) {
  const items = useToasts()
  return (
    <div className="pointer-events-none fixed inset-x-0 z-[80] flex flex-col items-center gap-2 px-4" style={{ bottom }} aria-live="polite" role="status">
      {items.map((t) => (
        <div key={t.id} className={cx('pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-2xl px-4 py-3 text-[14px] font-semibold text-white shadow-float animate-pop-in', t.tone === 'success' ? 'bg-basil-700' : t.tone === 'error' ? 'bg-tomato-700' : 'bg-ink-900')}>
          <span className="min-w-0 flex-1">{t.text}</span>
          {t.action && (
            <button
              type="button"
              className="shrink-0 cursor-pointer rounded-full px-2 py-1 text-[13px] font-bold text-saffron-200 hover:bg-white/10"
              onClick={() => {
                t.action.onClick()
                dismissToast(t.id)
              }}
            >
              {t.action.label}
            </button>
          )}
        </div>
      ))}
    </div>
  )
}
