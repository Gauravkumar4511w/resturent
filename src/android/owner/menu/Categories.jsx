// Menu categories: add, rename, reorder (the diner's tab order) and delete empty ones.
import { useState } from 'react'
import { ArrowUp, ArrowDown, Pencil, Trash2, Plus, FolderTree } from 'lucide-react'
import { Screen, Card, Button, Dialog, IconButton, TextField, Tile, SectionTitle } from '../../ui/kit.jsx'
import { toast } from '../../ui/toast.js'
import { useStore } from '../../store/store.js'
import { addCategory, renameCategory, deleteCategory, moveCategory } from '../../store/actions.js'
import { OwnerBar } from '../ui.jsx'
import { plural } from '../lib/owner.js'
import { categoryCounts } from '../lib/dish.js'

export default function Categories() {
  const s = useStore()
  const counts = categoryCounts(s)
  const cats = s.menu.categories
  const [name, setName] = useState('')
  const [addError, setAddError] = useState('')
  const [renaming, setRenaming] = useState(null) // { from, to, error }
  const [deleting, setDeleting] = useState(null) // category name

  const add = (e) => {
    e.preventDefault()
    const n = name.trim()
    if (!n) return setAddError('Type a category name.')
    if (cats.some((c) => c.toLowerCase() === n.toLowerCase())) return setAddError(`“${n}” already exists.`)
    addCategory(n)
    setName('')
    setAddError('')
    toast(`Added ${n}`, { tone: 'success' })
  }

  const rename = () => {
    const to = renaming.to.trim()
    if (!to) return setRenaming({ ...renaming, error: 'Type a name.' })
    if (to !== renaming.from && cats.some((c) => c.toLowerCase() === to.toLowerCase())) return setRenaming({ ...renaming, error: `“${to}” already exists.` })
    if (to !== renaming.from) {
      renameCategory(renaming.from, to)
      toast(`Renamed to ${to}`, { tone: 'success' })
    }
    setRenaming(null)
  }

  const delCount = deleting ? (counts[deleting] ?? 0) : 0

  return (
    <>
      <OwnerBar title="Menu" accent="categories" back="/o/menu" />
      <Screen>
        <p className="px-1 text-[13.5px] text-ink-500">Diners see the categories as tabs in this order.</p>
        <Card className="mt-3 overflow-hidden">
          <ol aria-label="Categories in menu order" className="divide-y divide-line/70">
            {cats.map((c, i) => (
              <li key={c} className="flex items-center gap-1 py-2 pr-2 pl-4">
                <span className="w-6 font-gmono text-[13px] font-bold text-ink-400" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-bold text-ink-900">{c}</span>
                  <span className="block text-[12.5px] text-ink-500">{plural(counts[c] ?? 0, 'dish', 'dishes')}</span>
                </span>
                <IconButton icon={ArrowUp} label={`Move ${c} up`} disabled={i === 0} className="disabled:opacity-30" onClick={() => moveCategory(c, -1)} />
                <IconButton icon={ArrowDown} label={`Move ${c} down`} disabled={i === cats.length - 1} className="disabled:opacity-30" onClick={() => moveCategory(c, 1)} />
                <IconButton icon={Pencil} label={`Rename ${c}`} onClick={() => setRenaming({ from: c, to: c, error: '' })} />
                <IconButton icon={Trash2} label={`Delete ${c}`} onClick={() => setDeleting(c)} />
              </li>
            ))}
          </ol>
        </Card>

        <SectionTitle>Add a category</SectionTitle>
        <form onSubmit={add} className="flex items-start gap-2">
          <TextField
            className="flex-1"
            aria-label="New category name"
            placeholder="e.g. South Indian"
            value={name}
            maxLength={30}
            onChange={(e) => {
              setName(e.target.value)
              setAddError('')
            }}
            error={addError}
          />
          <Button type="submit" icon={Plus} className="mt-0.5">
            Add
          </Button>
        </form>
      </Screen>

      <Dialog
        open={!!renaming}
        onClose={() => setRenaming(null)}
        title={`Rename ${renaming?.from ?? ''}`}
        actions={
          <>
            <Button variant="ghost" onClick={() => setRenaming(null)}>
              Cancel
            </Button>
            <Button onClick={rename}>Save</Button>
          </>
        }
      >
        {renaming && (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              rename()
            }}
          >
            <TextField label="New name" value={renaming.to} maxLength={30} onChange={(e) => setRenaming({ ...renaming, to: e.target.value, error: '' })} error={renaming.error} data-autofocus />
            <p className="mt-2 text-[13px] text-ink-500">Its dishes move with it.</p>
          </form>
        )}
      </Dialog>

      <Dialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title={delCount ? `${deleting} isn’t empty` : `Delete ${deleting}?`}
        icon={<Tile tint={delCount ? 'saffron' : 'tomato'} icon={delCount ? FolderTree : Trash2} />}
        actions={
          delCount ? (
            <Button onClick={() => setDeleting(null)}>OK</Button>
          ) : (
            <>
              <Button variant="ghost" onClick={() => setDeleting(null)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  if (deleteCategory(deleting)) toast(`Deleted ${deleting}`)
                  setDeleting(null)
                }}
              >
                Delete
              </Button>
            </>
          )
        }
      >
        {delCount ? `It still has ${plural(delCount, 'dish', 'dishes')}. Move them to another category (edit each dish) or delete them first — then you can delete the category.` : 'Diners won’t see this tab any more.'}
      </Dialog>
    </>
  )
}
