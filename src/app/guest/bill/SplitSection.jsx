import { useId } from 'react'
import { formatINR } from '../../../data/menu.js'
import { METHOD_LABEL, fmtTime } from '../../store/selectors.js'
import { CARD, CARD_TITLE, COMPANION_METHOD, MINI_LABEL, PILL_GHOST, PILL_OUTLINE, SPLIT_MODES } from './billCopy.js'
import ChoiceGroup from './ChoiceGroup.jsx'
import GuestAvatar from './GuestAvatar.jsx'

const LEGEND = `${MINI_LABEL} mb-2`

/**
 * How the table splits what it still owes: Pay all / Split equally / By item,
 * then everyone's share with paid / waiting / unpaid status. Other people's
 * open shares can be paid from this phone, and demo companions can be made to
 * pay from "their" phone so the table can be settled.
 */
export default function SplitSection({ plan, mode, onMode, people, onPeople, peopleOptions, iPaid, listHeadingRef, onPayFor, onSimulate }) {
  const uid = useId()
  const others = plan.open.filter((s) => !s.isMe && s.amount > 0)
  const canSimulate = others.some((s) => s.bot)
  const iOwe = (plan.mine?.amount ?? 0) > 0
  let title = 'Split the bill'
  if (iPaid) title = iOwe ? 'Split what’s left' : 'Settle the rest of the table'

  return (
    <section aria-labelledby={`${uid}-title`} className={CARD}>
      <h2 id={`${uid}-title`} className={CARD_TITLE}>
        {title}
      </h2>
      {iPaid && iOwe && mode !== 'full' && (
        <p className="mt-1 text-[13px] leading-snug text-ink-700">
          The table still owes <span className="mono font-bold text-ink-900">{formatINR(plan.remaining)}</span>. Your part of it is
          below.
        </p>
      )}

      <ChoiceGroup
        className="mt-3"
        legend="How do you want to pay?"
        legendClassName="sr-only"
        name={`${uid}-mode`}
        value={mode}
        onChange={onMode}
        options={SPLIT_MODES}
        listClassName="grid grid-cols-3 gap-1 rounded-2xl bg-paper-2 p-1 ring-1 ring-line"
        optionClass={(on) =>
          `rounded-xl px-1 py-2.5 text-center text-[13px] leading-tight font-bold ${
            on ? 'bg-white text-ink-900 shadow-soft ring-1 ring-line' : 'text-ink-700 hover:text-ink-900'
          }`
        }
      />

      {mode === 'equal' && (
        <ChoiceGroup
          className="mt-4"
          legend="Split between"
          legendClassName={LEGEND}
          name={`${uid}-people`}
          value={people}
          onChange={onPeople}
          options={peopleOptions}
          listClassName="flex flex-wrap gap-1.5"
          optionClass={(on) =>
            `grid h-9 min-w-11 place-items-center rounded-full px-3 text-sm font-bold ${
              on ? 'bg-ocean-600 text-white' : 'bg-white text-ink-900 ring-1 ring-line-strong hover:bg-paper-2'
            }`
          }
          renderOption={(o) => (
            <span>
              {o.value}
              <span className="sr-only"> people</span>
            </span>
          )}
        />
      )}
      {mode === 'items' && (
        <p className="mt-3 text-xs leading-snug text-ink-500">
          Everyone pays for what they ordered, plus an equal part of anything shared. GST is split the same way.
        </p>
      )}
      {mode === 'full' && (
        <p className="mt-3 text-xs leading-snug text-ink-500">You pay everything the table still owes. Nobody else needs to pay.</p>
      )}

      <div className="mt-5 flex items-baseline justify-between gap-3">
        <h3 ref={listHeadingRef} tabIndex={-1} className={MINI_LABEL}>
          Who pays what
        </h3>
        <p className="text-xs font-semibold text-ink-500">
          <span className="mono font-bold text-ink-900">{formatINR(plan.remaining)}</span> left
        </p>
      </div>
      <ul className="mt-2 space-y-1.5">
        {plan.slots.map((slot) => (
          <ShareRow key={slot.id} slot={slot} onPayFor={onPayFor} onSimulate={onSimulate} />
        ))}
      </ul>

      {canSimulate && (
        <p className="mt-3 rounded-2xl border border-dashed border-line-strong px-3 py-2.5 text-xs leading-snug text-ink-700">
          Others at the table pay from their own phones. In this demo, tap a companion’s button to have them pay, or pay for
          them yourself.
        </p>
      )}
    </section>
  )
}

function ShareRow({ slot, onPayFor, onSimulate }) {
  const { covered } = slot
  const name = slot.isMe ? 'You' : slot.name
  const open = !covered && !slot.isMe && slot.amount > 0
  const simMethod = COMPANION_METHOD[slot.name] ?? 'card'

  let chip
  if (covered?.status === 'paid') {
    chip = <span className="chip bg-basil-50 px-2 py-0.5 text-[11px] font-bold text-basil-700 ring-1 ring-basil-200">Paid</span>
  } else if (covered) {
    chip = <span className="chip bg-saffron-50 px-2 py-0.5 text-[11px] font-bold text-saffron-700 ring-1 ring-saffron-200">Waiting for staff</span>
  } else if (slot.isMe && slot.amount > 0) {
    chip = <span className="chip bg-tomato-50 px-2 py-0.5 text-[11px] font-bold text-tomato-700 ring-1 ring-tomato-200">Your share</span>
  } else if (slot.amount > 0) {
    chip = <span className="chip chip-neutral px-2 py-0.5 text-[11px] font-bold">{slot.paidSoFar ? 'Part paid' : 'Unpaid'}</span>
  } else {
    chip = <span className="chip chip-neutral px-2 py-0.5 text-[11px] font-bold">Nothing to pay</span>
  }

  const detail = covered
    ? `${covered.methods.map((m) => METHOD_LABEL[m] ?? m).join(' + ')} · ${fmtTime(covered.payments[covered.payments.length - 1].at)}`
    : slot.detail

  return (
    <li className={`rounded-2xl px-3 py-2.5 ${slot.isMe && !covered ? 'bg-tomato-50/60 ring-1 ring-tomato-100' : 'bg-paper/70 ring-1 ring-line'}`}>
      <div className="flex items-center gap-3">
        <GuestAvatar guest={slot} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="text-sm leading-tight font-bold text-ink-900">
            {name}
            {slot.isMe && <span className="font-semibold text-ink-500"> · {slot.name}</span>}
            {slot.placeholder && <span className="font-semibold text-ink-500"> · no phone</span>}
          </p>
          {detail && <p className="mt-0.5 text-xs leading-snug text-ink-500">{detail}</p>}
        </div>
        <div className="shrink-0 text-right">
          <p className="mono text-sm font-bold text-ink-900">{formatINR(covered ? covered.amount : slot.amount)}</p>
          <p className="mt-0.5">{chip}</p>
        </div>
      </div>
      {open && (
        <div className="mt-2 flex flex-wrap gap-1.5 pl-10">
          <button type="button" className={PILL_OUTLINE} onClick={() => onPayFor(slot)}>
            Pay for {slot.name}
          </button>
          {slot.bot && (
            <button type="button" className={PILL_GHOST} onClick={() => onSimulate(slot)}>
              {slot.name} pays <span className="mono">{formatINR(slot.amount)}</span>
              <span className="sr-only">
                {' '}
                by {METHOD_LABEL[simMethod]} (demo: simulates their phone)
              </span>
            </button>
          )}
        </div>
      )}
    </li>
  )
}
