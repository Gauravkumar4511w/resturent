// Add / edit a dish. /o/menu/new and /o/menu/dish/:id. Saves straight to the live menu.
import { useState } from 'react'
import { Trash2, Save, Sparkles } from 'lucide-react'
import { Screen, Card, Button, Dialog, EmptyState, Segmented, Stepper, Switch, TextField, Tile, SectionTitle, VegMark } from '../../ui/kit.jsx'
import { navigate, goBack } from '../../ui/nav.js'
import { toast } from '../../ui/toast.js'
import { useStore, getState } from '../../store/store.js'
import { addDish, updateDish, deleteDish } from '../../store/actions.js'
import { STATIONS, formatINR, portionPrice } from '../../store/selectors.js'
import { OwnerBar } from '../ui.jsx'
import { emptyForm, dishToForm, validateDish, formToDish, NEW_CATEGORY } from '../lib/dish.js'
import { EmojiPicker, CategoryPicker, AllergenChips, FieldLabel } from './DishFields.jsx'

export default function DishEditor({ id = null }) {
  const s = useStore()
  const dish = id ? s.menu.items[id] : null
  const [form, setForm] = useState(() => {
    const st = getState()
    const d = id ? st.menu.items[id] : null
    return d ? dishToForm(d) : emptyForm(st.menu.categories.includes('Mains') ? 'Mains' : st.menu.categories[0] ?? NEW_CATEGORY)
  })
  const [errors, setErrors] = useState({})
  const [tried, setTried] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  if (id && (!dish || dish.archived))
    return (
      <>
        <OwnerBar title="Dish not found" back="/o/menu" />
        <Screen>
          <EmptyState emoji="🍽️" title="This dish isn’t on the menu" body="It may have been deleted on another phone." action={<Button onClick={() => navigate('/o/menu', { replace: true })}>Back to menu</Button>} />
        </Screen>
      </>
    )

  const set = (patch) => {
    const next = { ...form, ...patch }
    setForm(next)
    if (tried) setErrors(validateDish(next, s, id))
  }

  const save = () => {
    const e = validateDish(form, s, id)
    setTried(true)
    setErrors(e)
    if (Object.keys(e).length) {
      toast('Please fix the highlighted fields', { tone: 'error' })
      return
    }
    const data = formToDish(form)
    if (id) {
      updateDish(id, data)
      toast(`${data.name} saved — diners see it now`, { tone: 'success' })
    } else {
      const newId = addDish(data, { source: 'manual' })
      if (!newId) return toast('Could not add the dish', { tone: 'error' })
      toast(`${data.name} added to ${data.category}`, { tone: 'success', action: { label: 'Edit', onClick: () => navigate(`/o/menu/dish/${newId}`) } })
    }
    goBack('/o/menu')
  }

  const remove = () => {
    deleteDish(id)
    setConfirmDelete(false)
    toast(`${dish.name} removed from the menu`)
    navigate('/o/menu', { replace: true })
  }

  const price = Number(form.price) || 0

  return (
    <>
      <OwnerBar title={id ? 'Edit' : 'Add a'} accent="dish" back="/o/menu" />
      <Screen>
        <Card className="flex items-center gap-3 p-4">
          <span className="grid size-16 shrink-0 place-items-center rounded-3xl bg-canvas-2 text-4xl ring-1 ring-line" aria-hidden="true">
            {form.emoji}
          </span>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 truncate text-[17px] font-extrabold tracking-[-0.02em] text-ink-900">
              <VegMark veg={form.veg} /> {form.name.trim() || 'New dish'}
            </p>
            <p className="text-[13px] text-ink-500">
              {price > 0 ? formatINR(price) : '₹—'}
              {form.halfOk && price > 0 ? ` · Half ${formatINR(portionPrice({ price }, 'Half'))}` : ''} · {form.category === NEW_CATEGORY ? form.newCategory || 'New category' : form.category}
            </p>
          </div>
        </Card>
        {dish?.source === 'ai' && (
          <p className="mt-2 flex items-center gap-1.5 px-1 text-[12.5px] font-semibold text-plum-700">
            <Sparkles className="size-4" aria-hidden="true" /> Added by the AI menu scan — check the details.
          </p>
        )}

        <div className="mt-4 space-y-4">
          <TextField label="Dish name" placeholder="e.g. Masala Dosa" value={form.name} onChange={(e) => set({ name: e.target.value })} error={errors.name} maxLength={60} autoComplete="off" />
          <CategoryPicker categories={s.menu.categories} value={form.category} newValue={form.newCategory} onChange={(v) => set({ category: v })} onNewChange={(v) => set({ newCategory: v })} error={errors.category} />
          <TextField label="Price (full portion)" prefix="₹" inputMode="numeric" placeholder="0" value={form.price} onChange={(e) => set({ price: e.target.value.replace(/[^\d]/g, '').slice(0, 6) })} error={errors.price} />
          <TextField label="Description" multiline placeholder="What makes it good, in a line or two" value={form.desc} onChange={(e) => set({ desc: e.target.value })} error={errors.desc} hint={errors.desc ? undefined : `${form.desc.length}/240`} />
          <div>
            <FieldLabel>Type</FieldLabel>
            <Segmented
              label="Vegetarian or not"
              value={form.veg ? 'veg' : 'nonveg'}
              onChange={(v) => set({ veg: v === 'veg' })}
              options={[
                { id: 'veg', label: 'Veg' },
                { id: 'nonveg', label: 'Non-veg' },
              ]}
            />
          </div>
        </div>

        <SectionTitle>Options</SectionTitle>
        <Card className="space-y-4 p-4">
          <Switch checked={form.spicy} onChange={(v) => set({ spicy: v })} label="Spicy" description="Diners pick a spice level (Mild to Extra hot)." />
          <Switch checked={form.halfOk} onChange={(v) => set({ halfOk: v })} label="Half portion offered" description="Half costs 60% of the full price." />
          <Switch checked={form.available} onChange={(v) => set({ available: v })} label="Available now" description={form.available ? 'Diners can order it.' : 'Shown as Sold out.'} />
        </Card>

        <SectionTitle>Allergens & kitchen</SectionTitle>
        <div className="space-y-4">
          <AllergenChips value={form.allergens} onChange={(v) => set({ allergens: v })} />
          <div>
            <FieldLabel>Kitchen station</FieldLabel>
            <Segmented label="Kitchen station" value={form.station} onChange={(v) => set({ station: v })} options={STATIONS.map((x) => ({ id: x, label: x }))} />
          </div>
          <div className="flex items-center justify-between gap-3">
            <div>
              <FieldLabel as="span">Prep time</FieldLabel>
              <p className="text-[12.5px] text-ink-500">{errors.minutes ?? `${form.minutes} min — sets the diner’s countdown`}</p>
            </div>
            <Stepper value={Number(form.minutes) || 1} min={1} max={90} label="Prep minutes" onChange={(n) => set({ minutes: n })} />
          </div>
          <EmojiPicker value={form.emoji} onChange={(e) => set({ emoji: e })} />
        </div>

        {id && (
          <Button variant="danger" block icon={Trash2} className="mt-8" onClick={() => setConfirmDelete(true)}>
            Delete dish
          </Button>
        )}
      </Screen>

      <div className="relative z-20 shrink-0 border-t border-line/70 bg-white/92 px-4 pt-3 backdrop-blur-xl" style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}>
        <Button block size="lg" icon={Save} onClick={save}>
          {id ? 'Save changes' : 'Add to menu'}
        </Button>
      </div>

      <Dialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title={`Delete ${dish?.name ?? 'dish'}?`}
        icon={<Tile tint="tomato" icon={Trash2} />}
        actions={
          <>
            <Button variant="ghost" onClick={() => setConfirmDelete(false)}>
              Cancel
            </Button>
            <Button onClick={remove}>Delete</Button>
          </>
        }
      >
        It disappears from every diner’s menu right away. Past orders and bills keep it. Combos that include it are switched off.
      </Dialog>
    </>
  )
}
