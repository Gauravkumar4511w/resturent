import { useEffect, useId, useRef, useState } from 'react'
import { formatINR } from '../../../data/menu.js'
import { copyText } from '../../../lib/clipboard.js'
import { prefersReducedMotion } from '../../../lib/motion.js'
import { METHOD_INFO, METHOD_LABEL, PROCESSING_MS, REFERENCE, SIM_METHOD, computeBill } from './bill.js'

/**
 * State of the split / tip / pay demo.
 * phase: 'bill' | 'transfer' (bank details) | 'processing' | 'done'
 * paid:  guestId -> payment method id
 */
export default function usePayment() {
  const uid = useId()
  const [mode, setModeState] = useState('equal')
  const [people, setPeopleState] = useState(4)
  const [tipPct, setTipState] = useState(10)
  const [method, setMethodState] = useState('card')
  const [phase, setPhase] = useState('bill')
  const [paid, setPaid] = useState({})
  const [copied, setCopied] = useState(false)
  const [announce, setAnnounce] = useState('')
  const timer = useRef(null)
  const payBtn = useRef(null)
  const sheetTitle = useRef(null)
  const lastPhase = useRef(phase)

  useEffect(() => () => clearTimeout(timer.current), [])

  // Move focus with the flow: into each sheet as it opens, back to Pay when it closes.
  useEffect(() => {
    if (lastPhase.current === phase) return
    lastPhase.current = phase
    const el = phase === 'bill' ? payBtn.current : sheetTitle.current
    el?.focus({ preventScroll: true })
  }, [phase])

  const bill = computeBill({ mode, people, tipPct })
  const yours = bill.shares[0]
  const settled = bill.shares.every((s) => paid[s.guest.id])

  /** Re-announce the totals after any change to the split or the tip. */
  function update(next) {
    const b = computeBill({ mode, people, tipPct, ...next })
    const share = b.shares[0].amount
    setAnnounce(
      `Total ${formatINR(b.total)}. ${b.shares.length === 1 ? 'You pay for the table' : `Your share ${formatINR(share)}`}.`,
    )
  }
  const setMode = (v) => {
    setModeState(v)
    update({ mode: v })
  }
  const setPeople = (v) => {
    setPeopleState(v)
    update({ people: v })
  }
  const setTipPct = (v) => {
    setTipState(v)
    update({ tipPct: v })
  }
  const setMethod = (v) => {
    setMethodState(v)
    setAnnounce(`${METHOD_LABEL[v]} selected.`)
  }

  function finish(m, amount) {
    const info = METHOD_INFO[m]
    setPaid({ you: m })
    setPhase('done')
    const allDone = bill.shares.length === 1
    setAnnounce(`${info.title}. ${formatINR(amount)} paid. ${info.follow}${allDone ? ' Table 5 is settled.' : ''}`)
  }

  function startPayment() {
    if (method === 'bank' && phase === 'bill') {
      setCopied(false)
      setPhase('transfer')
      setAnnounce(`Bank transfer details for ${formatINR(yours.amount)}. Reference ${REFERENCE}.`)
      return
    }
    const m = method
    const amount = yours.amount
    if (prefersReducedMotion()) {
      finish(m, amount)
      return
    }
    setPhase('processing')
    setAnnounce(METHOD_INFO[m].working)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => finish(m, amount), PROCESSING_MS)
  }

  function simulate(id) {
    const m = SIM_METHOD[id]
    const share = bill.shares.find((s) => s.guest.id === id)
    const next = { ...paid, [id]: m }
    setPaid(next)
    const nowSettled = bill.shares.every((s) => next[s.guest.id])
    setAnnounce(`${share.guest.name} paid ${formatINR(share.amount)} with ${METHOD_LABEL[m]}.${nowSettled ? ' Table 5 is settled.' : ''}`)
  }

  function reset() {
    clearTimeout(timer.current)
    setPaid({})
    setCopied(false)
    setPhase('bill')
    setAnnounce('Started over. Nothing is paid yet.')
  }

  function back() {
    setPhase('bill')
    setAnnounce('Back to the bill.')
  }

  async function copyReference() {
    const ok = await copyText(REFERENCE)
    setCopied(ok)
    setAnnounce(ok ? 'Reference copied.' : `Couldn’t copy. The reference is ${REFERENCE}.`)
  }

  return {
    uid,
    mode,
    setMode,
    people,
    setPeople,
    tipPct,
    setTipPct,
    method,
    setMethod,
    phase,
    paid,
    copied,
    announce,
    bill,
    yours,
    settled,
    startPayment,
    simulate,
    reset,
    back,
    copyReference,
    payBtn,
    sheetTitle,
  }
}
