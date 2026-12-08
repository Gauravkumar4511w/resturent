// Table status palette for the staff floor map (colour + icon + label, never colour alone).
// All on-brand: charcoal / cream / ember / saffron / herb. "Paying" is the one solid cream
// tile on the dark floor — the bill is out, like a cream card on the table.
import { ChefHat, CookingPot, CupSoda, Flame, GlassWater, IndianRupee, Layers, Receipt, ScrollText, Users, Utensils } from 'lucide-react'

export const TABLE_STATUS = {
  free: {
    label: 'Free',
    icon: null,
    tile: 'border-dashed border-cream-50/15 bg-transparent',
    id: 'text-cream-50/70',
    text: 'text-cream-200/45',
    swatch: 'border border-dashed border-cream-50/40',
    seat: 'bg-cream-50/15',
    top: 'bg-cream-50/10',
  },
  seated: {
    label: 'Seated',
    icon: Users,
    tile: 'border-cream-300/35 bg-cream-300/[0.07]',
    id: 'text-cream-50',
    text: 'text-cream-200',
    swatch: 'border border-cream-300/70 bg-cream-300/15',
    seat: 'bg-cream-300',
    top: 'bg-cream-300/40',
  },
  ordering: {
    label: 'Ordering',
    icon: ScrollText,
    tile: 'border-ember-400/50 bg-ember-400/10',
    id: 'text-cream-50',
    text: 'text-ember-300',
    swatch: 'bg-ember-400',
    seat: 'bg-ember-400',
    top: 'bg-ember-400/50',
  },
  kitchen: {
    label: 'In kitchen',
    icon: ChefHat,
    tile: 'border-saffron-400/45 bg-saffron-400/10',
    id: 'text-cream-50',
    text: 'text-saffron-400',
    swatch: 'bg-saffron-400',
    seat: 'bg-saffron-400',
    top: 'bg-saffron-400/50',
  },
  eating: {
    label: 'Eating',
    icon: Utensils,
    tile: 'border-herb-400/40 bg-herb-400/10',
    id: 'text-cream-50',
    text: 'text-herb-400',
    swatch: 'bg-herb-400',
    seat: 'bg-herb-400',
    top: 'bg-herb-400/50',
  },
  paying: {
    label: 'Paying',
    icon: IndianRupee,
    tile: 'border-cream-100 bg-cream-100 shadow-[0_8px_24px_-12px_rgb(0_0_0/0.8)]',
    id: 'text-char-900',
    text: 'text-ember-700',
    swatch: 'bg-cream-100 ring-1 ring-ember-500/60',
    seat: 'bg-ember-600',
    top: 'bg-char-900/20',
  },
}

export const STATUS_ORDER = ['free', 'seated', 'ordering', 'kitchen', 'eating', 'paying']

/** Icons for the guest quick-request chips. */
export const HELP_ICON = { Water: GlassWater, Napkins: Layers, Bill: Receipt }

/** Station icons for the KDS and ops kitchen-load bars. */
export const STATION_ICON = { Tandoor: Flame, Curry: CookingPot, Drinks: CupSoda }
