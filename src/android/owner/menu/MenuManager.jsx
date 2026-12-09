// Menu manager: AI scan entry, search + categories, dishes with sold-out switches, combos.
import { useState } from 'react'
import { Sparkles, History, Search, Plus, FolderTree, ChevronRight, Camera } from 'lucide-react'
import { Screen, Card, Chip, Fab, Pill, SectionTitle, Switch, TextField, EmptyState, VegMark, Tile } from '../../ui/kit.jsx'
import { navigate } from '../../ui/nav.js'
import { toast } from '../../ui/toast.js'
import { cx } from '../../ui/tints.js'
import { useStore } from '../../store/store.js'
import { setDishAvailable, setComboAvailable } from '../../store/actions.js'
import { searchMenu, formatINR, menuItems } from '../../store/selectors.js'
import { OwnerBar } from '../ui.jsx'
import { categoryCounts } from '../lib/dish.js'

function DishRow({ d }) {
  const on = d.available !== false
  return (
    <li className="flex items-center gap-2 py-1.5 pr-4 pl-2">
      <button type="button" onClick={() => navigate(`/o/menu/dish/${d.id}`)} className="flex min-h-12 min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-2xl px-2 py-1 text-left transition hover:bg-canvas-2" aria-label={`Edit ${d.name}`}>
        <span className={cx('grid size-11 shrink-0 place-items-center rounded-2xl bg-canvas-2 text-2xl ring-1 ring-line', !on && 'grayscale')} aria-hidden="true">
          {d.emoji}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5">
            <VegMark veg={d.veg} />
            <span className={cx('truncate text-[14.5px] font-bold', on ? 'text-ink-900' : 'text-ink-500')}>{d.name}</span>
          </span>
          <span className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[12.5px] text-ink-500">
            <span className="font-gmono font-bold text-ink-800">{formatINR(d.price)}</span>
            <span>· {d.category}</span>
            {d.source === 'ai' && (
              <Pill tint="plum" className="px-1.5 py-0.5 text-[10px]">
                AI
              </Pill>
            )}
            {!on && (
              <Pill tint="tomato" className="px-1.5 py-0.5 text-[10px]">
                Sold out
              </Pill>
            )}
          </span>
        </span>
      </button>
      <div className="shrink-0">
        <Switch
          checked={on}
          label={<span className="sr-only">{d.name} available</span>}
          onChange={(v) => {
            setDishAvailable(d.id, v)
            toast(v ? `${d.name} is back on the menu` : `${d.name} marked sold out`, {
              action: { label: 'Undo', onClick: () => setDishAvailable(d.id, !v) },
            })
          }}
        />
      </div>
    </li>
  )
}

export default function MenuManager() {
  const s = useStore()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState(null)
  const counts = categoryCounts(s)
  const category = cat && s.menu.categories.includes(cat) ? cat : null
  const dishes = searchMenu(s, q, { category })
  const total = menuItems(s).length
  const soldOut = menuItems(s).filter((d) => !d.available).length
  const scans = s.menuScans?.length ?? 0

  return (
    <>
      <OwnerBar large kicker={`${total} dishes · ${soldOut} sold out`} title="Your" accent="menu" />
      <Screen>
        <Card onClick={() => navigate('/o/menu/scan')} tint="tomato" className="relative overflow-hidden p-4">
          <span className="absolute -top-8 -right-6 size-28 rounded-full bg-tomato-200/60 blur-2xl" aria-hidden="true" />
          <span className="relative flex items-center gap-3.5">
            <Tile tint="tomato" icon={Camera} size="lg" />
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.1em] text-tomato-700 uppercase">
                <Sparkles className="size-3.5" aria-hidden="true" /> AI menu scan
              </span>
              <span className="mt-0.5 block text-[17px] leading-tight font-extrabold tracking-[-0.02em] text-ink-900">Scan your printed menu with AI</span>
              <span className="mt-0.5 block text-[13px] text-ink-700">Snap a photo — we add the dishes. You review before anything goes live.</span>
            </span>
            <ChevronRight className="size-5 shrink-0 text-ink-500" aria-hidden="true" />
          </span>
        </Card>
        <div className="mt-2.5 grid grid-cols-2 gap-2.5">
          <Card onClick={() => navigate('/o/menu/scans')} className="flex min-h-14 items-center gap-2.5 px-3.5 py-3">
            <History className="size-5 text-ink-700" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="block text-[14px] font-bold text-ink-900">Scan history</span>
              <span className="block text-[12px] text-ink-500">{scans ? `${scans} scan${scans > 1 ? 's' : ''}` : 'No scans yet'}</span>
            </span>
          </Card>
          <Card onClick={() => navigate('/o/menu/categories')} className="flex min-h-14 items-center gap-2.5 px-3.5 py-3">
            <FolderTree className="size-5 text-ink-700" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="block text-[14px] font-bold text-ink-900">Categories</span>
              <span className="block text-[12px] text-ink-500">{s.menu.categories.length} · reorder</span>
            </span>
          </Card>
        </div>

        <TextField className="mt-4" type="search" placeholder="Search dishes" aria-label="Search dishes" value={q} onChange={(e) => setQ(e.target.value)} prefix={<Search className="size-4" aria-hidden="true" />} />
        <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="Filter by category">
          <Chip selected={!category} onClick={() => setCat(null)}>
            All {total}
          </Chip>
          {s.menu.categories.map((c) => (
            <Chip key={c} selected={category === c} onClick={() => setCat(c)}>
              {c} {counts[c] ?? 0}
            </Chip>
          ))}
        </div>

        <SectionTitle>{category ?? 'All dishes'}</SectionTitle>
        <p className="sr-only" aria-live="polite">
          {dishes.length} dishes shown
        </p>
        {dishes.length ? (
          <Card className="overflow-hidden">
            <ul aria-label="Dishes" className="divide-y divide-line/70">
              {dishes.map((d) => (
                <DishRow key={d.id} d={d} />
              ))}
            </ul>
          </Card>
        ) : (
          <EmptyState emoji="🔍" title="No dishes found" body={q ? `Nothing matches “${q}”.` : 'This category is empty.'} />
        )}

        <SectionTitle>Combos</SectionTitle>
        <Card className="overflow-hidden">
          <ul aria-label="Combos" className="divide-y divide-line/70">
            {s.menu.combos.map((c) => (
              <li key={c.id} className="flex items-center gap-3 px-4 py-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-plum-50 text-2xl ring-1 ring-plum-200" aria-hidden="true">
                  {c.emoji}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14.5px] font-bold text-ink-900">{c.name}</span>
                  <span className="block truncate text-[12.5px] text-ink-500">
                    <span className="font-gmono font-bold text-ink-800">{formatINR(c.price)}</span> · {c.items.map((id) => s.menu.items[id]?.name).filter(Boolean).join(', ')}
                  </span>
                </span>
                <Switch checked={c.available !== false} label={<span className="sr-only">{c.name} available</span>} onChange={(v) => setComboAvailable(c.id, v)} />
              </li>
            ))}
          </ul>
        </Card>
      </Screen>
      <Fab icon={Plus} label="Add dish" onClick={() => navigate('/o/menu/new')} />
    </>
  )
}
