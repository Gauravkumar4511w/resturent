// Shared status vocabulary + colours so guest, staff, kitchen and manager agree.

/** Table status (from selectors.tableView) → label + classes. */
export const TABLE_STATUS = {
  free: { label: 'Free', cls: 'bg-white text-ink-500 ring-line-strong', dot: 'bg-ink-300' },
  seated: { label: 'Seated', cls: 'bg-ocean-50 text-ocean-700 ring-ocean-200', dot: 'bg-ocean-500' },
  ordered: { label: 'New order', cls: 'bg-saffron-50 text-saffron-700 ring-saffron-200', dot: 'bg-saffron-400' },
  cooking: { label: 'Cooking', cls: 'bg-tomato-50 text-tomato-700 ring-tomato-200', dot: 'bg-tomato-500' },
  ready: { label: 'Food ready', cls: 'bg-basil-50 text-basil-700 ring-basil-200', dot: 'bg-basil-500' },
  eating: { label: 'Eating', cls: 'bg-plum-50 text-plum-700 ring-plum-200', dot: 'bg-plum-500' },
  paying: { label: 'Paying', cls: 'bg-saffron-50 text-saffron-700 ring-saffron-200', dot: 'bg-saffron-500' },
  paid: { label: 'Paid', cls: 'bg-basil-50 text-basil-700 ring-basil-200', dot: 'bg-basil-600' },
}

/** Guest-facing order stage (from selectors.orderStage). */
export const ORDER_STAGE = {
  ordered: { label: 'Ordered', cls: 'bg-saffron-50 text-saffron-700 ring-saffron-200' },
  cooking: { label: 'Cooking', cls: 'bg-tomato-50 text-tomato-700 ring-tomato-200' },
  ready: { label: 'Ready', cls: 'bg-basil-50 text-basil-700 ring-basil-200' },
  served: { label: 'Served', cls: 'bg-plum-50 text-plum-700 ring-plum-200' },
}

/** Kitchen item status. */
export const ITEM_STATUS = {
  queued: { label: 'Queued', cls: 'bg-paper-2 text-ink-700 ring-line-strong' },
  cooking: { label: 'Cooking', cls: 'bg-tomato-50 text-tomato-700 ring-tomato-200' },
  ready: { label: 'Ready', cls: 'bg-basil-50 text-basil-700 ring-basil-200' },
}

/** Guest request status. */
export const REQUEST_STATUS = {
  open: { label: 'Sent', cls: 'bg-tomato-50 text-tomato-700 ring-tomato-200' },
  ack: { label: 'On the way', cls: 'bg-saffron-50 text-saffron-700 ring-saffron-200' },
  done: { label: 'Done', cls: 'bg-basil-50 text-basil-700 ring-basil-200' },
}

/** Payment status. */
export const PAYMENT_STATUS = {
  pending: { label: 'Waiting for staff', cls: 'bg-saffron-50 text-saffron-700 ring-saffron-200' },
  paid: { label: 'Paid', cls: 'bg-basil-50 text-basil-700 ring-basil-200' },
}
