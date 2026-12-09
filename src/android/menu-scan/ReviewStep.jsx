// AI menu scan — step 3: review. Dishes grouped by category; tick what to publish, fix prices
// inline, open a sheet for everything else. Flags: low confidence ("Check this"), missing price
// (must be fixed or unticked) and duplicates of live dishes (Update price / Add as new / Skip).
import { useEffect, useMemo, useState } from 'react'
import { Pencil, Upload } from 'lucide-react'
import { Button, Card, EmptyState, IconButton, Pill, Screen, Segmented, SectionTitle, VegMark } from '../ui/kit.jsx'
import { navigate } from '../ui/nav.js'
import { haptic } from '../ui/hooks.js'
import { cx } from '../ui/tints.js'
import { getState, useStore } from '../store/store.js'
import { publishScan, saveScanDraft } from '../store/actions.js'
import { formatINR } from '../store/selectors.js'
import { buildRows, duplicateOf, groupRows, isIncluded, needsPrice, summarize, summaryText, toPublish } from './review.js'
import { clampPrice } from './normalize.js'
import { providerLabel } from './status.js'
import { BottomBar, StepHeading } from './parts.jsx'
import DishSheet from './DishSheet.jsx'

const DUP_OPTIONS = [
  { id: 'update', label: 'Update price' },
  { id: 'add', label: 'Add as new' },
  { id: 'skip', label: 'Skip' },
]

function PriceInput({ row, missing, onChange }) {
  return (
    <label className={cx('flex h-11 w-[96px] shrink-0 items-center gap-1 rounded-xl bg-white px-2.5 ring-1 transition focus-within:ring-2 focus-within:ring-tomato-500', missing ? 'ring-2 ring-tomato-500' : 'ring-line-strong')}>
      <span className="text-[14px] font-semibold text-ink-500" aria-hidden="true">
        ₹
      </span>
      <input
        type="number"
        inputMode="numeric"
        min="0"
        step="1"
        value={row.price || ''}
        placeholder="0"
        aria-label={`Price of ${row.name}, in rupees`}
        aria-invalid={missing || undefined}
        onChange={(e) => onChange(clampPrice(e.target.value))}
        className="w-full min-w-0 [appearance:textfield] bg-transparent font-gmono text-[15px] font-bold text-ink-900 outline-none placeholder:text-ink-400 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
    </label>
  )
}

function ReviewRow({ row, existing, onPatch, onEdit }) {
  const included = isIncluded(row)
  const missing = included && needsPrice(row)
  const id = `scan-row-${row.rowId}`
  return (
    <li className={cx('px-3 py-3 transition', !included && 'bg-canvas-2/70')}>
      <div className="flex items-start gap-2.5">
        <label className="-m-2 grid size-11 shrink-0 cursor-pointer place-items-center" htmlFor={id}>
          <input
            id={id}
            type="checkbox"
            checked={included}
            onChange={(e) => onPatch({ include: e.target.checked, action: e.target.checked && row.action === 'skip' ? (existing ? 'update' : 'add') : row.action })}
            className="size-5 cursor-pointer accent-tomato-600"
          />
        </label>
        <span className={cx('mt-0.5 text-xl leading-none', !included && 'opacity-50')} aria-hidden="true">
          {row.emoji}
        </span>
        <div className={cx('min-w-0 flex-1', !included && 'opacity-60')}>
          <label htmlFor={id} className="flex cursor-pointer items-start gap-1.5 text-[15px] leading-snug font-semibold text-ink-900">
            <VegMark veg={row.veg} className="mt-0.5" />
            <span className="min-w-0">{row.name}</span>
          </label>
          {row.desc && <p className="mt-0.5 line-clamp-2 text-[12.5px] leading-snug text-ink-500">{row.desc}</p>}
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {row.confidence === 'low' && included && (
              <button type="button" onClick={onEdit} aria-label={`Check ${row.name}: the AI wasn't sure`} className="cursor-pointer rounded-full">
                <Pill tint="saffron">Check this</Pill>
              </button>
            )}
            {missing && <Pill tint="tomato">Needs a price</Pill>}
            {existing && <Pill tint="ocean">On your menu</Pill>}
            {row.halfOk && <Pill>Half / Full</Pill>}
            <span className="ml-auto">
              <PriceInput row={row} missing={missing} onChange={(price) => onPatch({ price })} />
            </span>
          </div>
        </div>
        <IconButton icon={Pencil} label={`Edit ${row.name}`} onClick={onEdit} className="-mr-1" />
      </div>
      {existing && (
        <div className="mt-3 rounded-2xl bg-ocean-50 p-3 ring-1 ring-ocean-200">
          <p className="text-[13px] leading-snug text-ink-700">
            Already on your menu at <b className="font-gmono text-ink-900">{formatINR(existing.price)}</b>
            {row.price > 0 && row.price !== existing.price ? (
              <>
                {' '}
                — this scan says <b className="font-gmono text-ink-900">{formatINR(row.price)}</b>.
              </>
            ) : (
              ' — same price.'
            )}
          </p>
          <Segmented className="mt-2" label={`What to do with ${row.name}`} options={DUP_OPTIONS} value={row.include ? row.action : 'skip'} onChange={(action) => onPatch({ action, include: true })} />
        </div>
      )}
    </li>
  )
}

export default function ReviewStep({ scan }) {
  const s = useStore()
  const [rows, setRows] = useState(() => scan.draft ?? buildRows(scan.items, getState()))
  const [editId, setEditId] = useState(null)
  // Save ticks and edits as they happen, so leaving and reopening the scan keeps them.
  useEffect(() => {
    saveScanDraft(scan.id, rows)
  }, [scan.id, rows])
  const sum = summarize(rows, s)
  const groups = groupRows(rows)
  const categories = useMemo(() => [...new Set([...s.menu.categories, ...rows.map((r) => r.category)])], [s.menu.categories, rows])
  const editRow = rows.find((r) => r.rowId === editId)
  const count = sum.add + sum.update
  const blocked = sum.fix > 0 || count === 0

  const patch = (rowId, p) => setRows((rs) => rs.map((r) => (r.rowId === rowId ? { ...r, ...p } : r)))
  const selectAll = (include) => {
    const st = getState()
    setRows((rs) => rs.map((r) => ({ ...r, include, action: include && r.action === 'skip' ? (duplicateOf(st, r.name) ? 'update' : 'add') : r.action })))
  }
  const saveEdit = (next) => {
    const st = getState()
    setRows((rs) =>
      rs.map((r) => {
        if (r.rowId !== editId) return r
        const wasDup = !!duplicateOf(st, r.name)
        const isDup = !!duplicateOf(st, next.name)
        return { ...r, ...next, include: true, action: isDup ? (wasDup && r.action !== 'skip' ? r.action : 'update') : 'add' }
      }),
    )
    setEditId(null)
  }
  const publish = () => {
    if (blocked) return
    haptic(25)
    publishScan(scan.id, toPublish(rows, getState()))
  }

  if (!rows.length) {
    return (
      <Screen>
        <EmptyState
          emoji="🧐"
          title="No dishes found"
          body="The AI couldn't find any dishes in this photo. Try a brighter, straighter photo of the whole page."
          action={
            <div className="grid gap-2">
              <Button onClick={() => navigate('/o/menu/scan', { replace: true })}>Scan again</Button>
              <Button variant="ghost" onClick={() => navigate('/o/menu/new')}>
                Add dishes by hand
              </Button>
            </div>
          }
        />
      </Screen>
    )
  }

  return (
    <>
      <Screen padded={false} className="px-4 pt-4 pb-8">
        <Card className="p-4">
          <div className="flex gap-3.5">
            {scan.thumb ? <img src={scan.thumb} alt="Photo of the scanned menu page" className="h-20 w-16 shrink-0 rounded-xl object-cover shadow-clay ring-1 ring-line" /> : null}
            <div className="min-w-0 flex-1">
              <StepHeading>
                Check the <em className="accent text-tomato-700">dishes</em>
              </StepHeading>
              <p className="mt-0.5 text-[13.5px] text-ink-500">
                {rows.length} found on {scan.pages} page{scan.pages === 1 ? '' : 's'}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <Pill tint={scan.provider === 'demo' ? 'saffron' : 'basil'} dot>
                  {providerLabel(scan.provider)}
                </Pill>
                {sum.low > 0 && <Pill tint="saffron">{sum.low} to check</Pill>}
                {sum.fix > 0 && <Pill tint="tomato">{sum.fix} need a price</Pill>}
              </div>
            </div>
          </div>
          {scan.notes && <p className="mt-3 rounded-2xl bg-canvas-2 px-3 py-2 text-[12.5px] leading-snug text-ink-700">{scan.notes}</p>}
        </Card>

        <div className="mt-4 flex items-center gap-1">
          <Button variant="ghost" className="px-3" onClick={() => selectAll(true)}>
            Select all
          </Button>
          <Button variant="ghost" className="px-3" onClick={() => selectAll(false)}>
            Select none
          </Button>
        </div>

        {groups.map((g) => (
          <section key={g.category} aria-label={g.category}>
            <SectionTitle action={!s.menu.categories.includes(g.category) && <Pill tint="plum">New category</Pill>}>
              {g.category} · {g.rows.length}
            </SectionTitle>
            <Card as="ul" className="divide-y divide-line/70 overflow-hidden">
              {g.rows.map((r) => (
                <ReviewRow key={r.rowId} row={r} existing={duplicateOf(s, r.name)} onPatch={(p) => patch(r.rowId, p)} onEdit={() => setEditId(r.rowId)} />
              ))}
            </Card>
          </section>
        ))}
      </Screen>

      <BottomBar>
        <p id="scan-publish-hint" className="mb-2.5 text-center text-[13px] font-semibold text-ink-700" aria-live="polite">
          {summaryText(sum)}
          {sum.fix > 0 && <span className="text-tomato-700"> — add {sum.fix === 1 ? 'the missing price' : `${sum.fix} missing prices`} (or untick) to publish</span>}
        </p>
        <Button size="lg" block icon={Upload} disabled={blocked} aria-describedby="scan-publish-hint" onClick={publish}>
          {count ? `Publish ${count} dish${count === 1 ? '' : 'es'}` : 'Tick dishes to publish'}
        </Button>
      </BottomBar>

      {editRow && <DishSheet key={editRow.rowId} row={editRow} categories={categories} onSave={saveEdit} onClose={() => setEditId(null)} />}
    </>
  )
}
