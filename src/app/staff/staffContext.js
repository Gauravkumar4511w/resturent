import { createContext, useContext } from 'react'

/**
 * Shared console context:
 *   s         latest store state
 *   by        staff member signed in on this device (passed to every action)
 *   now       ticking clock (ms), settings: store settings (demo speed)
 *   openTable(id)  open the table details sheet
 *   askClear(id)   open the "clear table" confirmation
 */
export const StaffContext = createContext(null)

export const useStaff = () => useContext(StaffContext)
