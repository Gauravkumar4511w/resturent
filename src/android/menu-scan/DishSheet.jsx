// AI menu scan — bottom sheet to edit one scanned dish before publishing: name, price,
// category (existing or new), veg, spicy, half portion, description and allergens.
import { useId, useState } from 'react'
import { Check } from 'lucide-react'
import { Button, Chip, Sheet, Switch, TextField } from '../ui/kit.jsx'
import { ALLERGENS } from '../store/selectors.js'
import { clampPrice, cleanText, guessEmoji, guessMinutes, guessStation } from './normalize.js'

const NEW = '__new__'

export default function DishSheet({ row, categories, onSave, onClose }) {
  const [d, setD] = useState(() => ({ name: row.name, priceText: row.price ? String(row.price) : '', desc: row.desc ?? '', veg: !!row.veg, spicy: !!row.spicy, halfOk: !!row.halfOk, allergens: row.allergens ?? [] }))
  const [cat, setCat] = useState(row.category)
  const [newCat, setNewCat] = useState('')
  const [tried, setTried] = useState(false)
  const selectId = useId()
  const set = (patch) => setD((x) => ({ ...x, ...patch }))

  const name = cleanText(d.name, 60)
  const price = clampPrice(d.priceText)
  const category = cat === NEW ? cleanText(newCat, 40) : cat
  const errors = {
    name: !name ? 'Give the dish a name.' : '',
    price: !price ? 'Add the price as printed on the menu.' : '',
    category: !category ? 'Name the new category.' : '',
  }

  const save = () => {
    setTried(true)
    if (errors.name || errors.price || errors.category) return
    const renamed = name !== row.name
    const moved = category !== row.category
    const station = renamed || moved ? guessStation(name, category) : row.station
    onSave({
      name,
      price,
      category,
      desc: cleanText(d.desc, 160),
      veg: d.veg,
      spicy: d.spicy,
      halfOk: d.halfOk,
      allergens: d.allergens,
      station,
      minutes: renamed || moved ? guessMinutes(name, category, station) : row.minutes,
      emoji: renamed ? guessEmoji(name, category) : row.emoji,
      confidence: 'high', // the owner has checked it
    })
  }

  const toggleAllergen = (id) => set({ allergens: d.allergens.includes(id) ? d.allergens.filter((a) => a !== id) : [...d.allergens, id] })

  return (
    <Sheet
      open
      onClose={onClose}
      title="Edit dish"
      footer={
        <div className="flex gap-2.5">
          <Button variant="light" className="flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button className="flex-1" icon={Check} onClick={save}>
            Save
          </Button>
        </div>
      }
    >
      <div className="space-y-4 pt-1">
        <TextField label="Dish name" value={d.name} onChange={(e) => set({ name: e.target.value })} error={tried && errors.name} maxLength={60} autoComplete="off" data-autofocus />
        <TextField
          label="Price"
          prefix="₹"
          inputMode="numeric"
          value={d.priceText}
          onChange={(e) => set({ priceText: e.target.value.replace(/[^\d.]/g, '') })}
          error={tried && errors.price}
          hint={row.confidence === 'low' ? 'The AI wasn’t sure about this one — compare it with the printed menu.' : undefined}
          placeholder="0"
        />
        <div>
          <label htmlFor={selectId} className="mb-1.5 block text-[13px] font-bold text-ink-800">
            Category
          </label>
          <select
            id={selectId}
            value={cat}
            onChange={(e) => setCat(e.target.value)}
            className="h-12 w-full cursor-pointer rounded-2xl bg-white px-3.5 text-[15px] text-ink-900 shadow-[inset_0_1px_2px_rgb(29_25_21/0.06)] ring-1 ring-line-strong outline-none focus:ring-2 focus:ring-tomato-500"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
            <option value={NEW}>+ New category…</option>
          </select>
        </div>
        {cat === NEW && <TextField label="New category name" value={newCat} onChange={(e) => setNewCat(e.target.value)} error={tried && errors.category} maxLength={40} placeholder="e.g. South Indian" />}
        <div className="space-y-4 rounded-3xl bg-white p-4 shadow-clay ring-1 ring-line/70">
          <Switch label="Vegetarian" description="Shows the green veg mark to diners." checked={d.veg} onChange={(v) => set({ veg: v })} />
          <Switch label="Spicy" checked={d.spicy} onChange={(v) => set({ spicy: v })} />
          <Switch label="Half portion available" description="Diners can order Half or Full." checked={d.halfOk} onChange={(v) => set({ halfOk: v })} />
        </div>
        <TextField label="Description" multiline value={d.desc} onChange={(e) => set({ desc: e.target.value })} maxLength={160} placeholder="What’s in it? (optional)" />
        <fieldset>
          <legend className="mb-2 text-[13px] font-bold text-ink-800">Allergens</legend>
          <div className="flex flex-wrap gap-2">
            {Object.entries(ALLERGENS).map(([id, label]) => (
              <Chip key={id} selected={d.allergens.includes(id)} onClick={() => toggleAllergen(id)}>
                {label}
              </Chip>
            ))}
          </div>
        </fieldset>
      </div>
    </Sheet>
  )
}
