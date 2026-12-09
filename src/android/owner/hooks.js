// Small owner-app hooks.
import { useStore } from '../store/store.js'
import { firstName } from './lib/owner.js'

/** The owner's first name — staff actions are logged under it ("Kavya sent #1044…"). */
export function useOwnerBy() {
  return useStore((s) => firstName(s.owner.name))
}
