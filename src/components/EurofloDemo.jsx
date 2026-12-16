import { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { LuArrowRight, LuCheck, LuClipboardList, LuReceipt, LuRotateCcw } from 'react-icons/lu'
import './EurofloDemo.css'

const JOB_ID = 'EF-104'
const ESTIMATE_ID = 'EST-104'
const INVOICE_ID = 'INV-104'
const BASE_LINES = [
  { label: 'Replace damaged cedar boards', cents: 78000 },
  { label: 'Reinforce the deck railing', cents: 46000 },
  { label: 'Labour and site cleanup', cents: 56000 },
]
const SEALING = { label: 'Seal the new cedar', cents: 28000 }
const FLOW = [
  { id: 'request', title: 'Request', event: 'Deck repair request received', phase: 0 },
  { id: 'estimate', title: 'Estimate', event: 'Itemized estimate prepared', phase: 1 },
  { id: 'approval', title: 'Approval', event: 'Estimate shared with client', phase: 2 },
  { id: 'invoice', title: 'Invoice', event: 'Estimate accepted by client', phase: 3 },
  { id: 'payment', title: 'Payment', event: 'Invoice issued for payment', phase: 4 },
]
const FORMAT = new Intl.NumberFormat('en-CA', {
  style: 'currency', currency: 'CAD', minimumFractionDigits: 2,
})
const money = (cents) => FORMAT.format(cents / 100)

const initial = {
  phase: 0,
  role: 'contractor',
  includeSealing: false,
  declined: false,
  announcement: '',
}

function advance(state, phase, role, announcement) {
  return { ...state, phase, role, announcement }
}

function reducer(state, action) {
  switch (action.type) {
    case 'role':
      return { ...state, role: action.role }
    case 'sealing':
      return state.phase === 1 && state.role === 'contractor'
        ? { ...state, includeSealing: !state.includeSealing }
        : state
    case 'reset':
      return { ...initial, announcement: 'Demo reset. The job request is ready to open.' }
    case 'primary':
      if (state.declined) return { ...initial, announcement: 'Demo reset.' }
      if (state.phase === 0 && state.role === 'contractor') return advance(state, 1, 'contractor', 'Estimate draft created.')
      if (state.phase === 1 && state.role === 'contractor') return advance(state, 2, 'client', 'Sample estimate sent. You’re now in the client view.')
      if (state.phase === 2 && state.role === 'client') return advance(state, 3, 'contractor', 'Estimate approved. You’re now in the contractor workspace.')
      if (state.phase === 3 && state.role === 'contractor') return advance(state, 4, 'client', 'Invoice created with the same line items. You’re now in the client view.')
      if (state.phase === 4 && state.role === 'client') return advance(state, 5, 'client', 'Sample deposit recorded. The remaining balance is shown.')
      if (state.phase === 5 && state.role === 'client') return advance(state, 6, 'contractor', 'Sample payment complete. You’re now in the contractor workspace.')
      return { ...state, role: action.nextRole || state.role }
    case 'decline':
      return state.phase === 2 && state.role === 'client'
        ? { ...state, declined: true, role: 'contractor', announcement: 'Sample estimate declined. No invoice was created.' }
        : state
    case 'pay-full':
      return state.phase === 4 && state.role === 'client'
        ? advance(state, 6, 'contractor', 'Sample payment complete. You’re now in the contractor workspace.')
        : state
    default:
      return state
  }
}

function getScene({ phase, role, declined }, deposit, remaining) {
  if (declined) return {
    tag: 'Estimate declined', tone: 'waiting', title: 'The estimate was declined',
    copy: 'This request stays in the workspace, but no invoice is created.',
    primary: 'Restart walkthrough', nextRole: 'contractor', kind: 'estimate',
  }
  if (phase === 6) return {
    tag: 'Paid', tone: 'complete', title: 'Invoice paid',
    copy: role === 'contractor' ? 'The invoice is settled and there’s nothing left to collect.' : 'Thanks. No balance remains on this invoice.',
    primary: 'Open contractor view', nextRole: 'contractor', kind: 'paid',
  }
  if (role === 'contractor') {
    if (phase === 0) return {
      tag: 'New request', tone: 'active', title: 'Cedar deck repair',
      copy: 'Jordan asked for a few soft boards and a loose railing to be fixed.',
      primary: 'Draft estimate', kind: 'request',
    }
    if (phase === 1) return {
      tag: 'Draft', tone: 'active', title: 'Prepare an estimate',
      copy: 'Review the work and add sealing if the client wants it.',
      primary: 'Send sample estimate', kind: 'estimate',
    }
    if (phase === 2) return {
      tag: 'Awaiting approval', tone: 'waiting', title: 'The client has the estimate',
      copy: 'Jordan can review the scope and approve or decline it from the client page.',
      primary: 'Open client view', nextRole: 'client', kind: 'estimate',
    }
    if (phase === 3) return {
      tag: 'Approved', tone: 'complete', title: 'Ready to invoice',
      copy: 'The approved line items carry over to the invoice. There’s no need to type them in again.',
      primary: 'Create sample invoice', kind: 'invoice',
    }
    return {
      tag: phase === 5 ? 'Deposit received' : 'Awaiting payment',
      tone: phase === 5 ? 'complete' : 'waiting', title: 'Invoice sent',
      copy: phase === 5 ? 'The deposit is recorded and the balance is still open.' : 'Jordan can pay the deposit or the whole invoice from the client page.',
      primary: 'Open client view', nextRole: 'client', kind: 'payment',
    }
  }
  if (phase < 2) return {
    tag: 'Request received', tone: 'waiting', title: 'No estimate yet',
    copy: 'The contractor has received the request. Come back here once they share an estimate.',
    primary: 'Open contractor view', nextRole: 'contractor', kind: 'request',
  }
  if (phase === 2) return {
    tag: 'Ready for review', tone: 'active', title: 'Review your estimate',
    copy: 'Check what’s included and decide whether to go ahead with the work.',
    primary: 'Approve estimate', kind: 'estimate', secondary: 'Decline',
  }
  if (phase === 3) return {
    tag: 'Approved', tone: 'complete', title: 'Estimate approved',
    copy: 'The invoice will appear here after the contractor sends it.',
    primary: 'Open contractor view', nextRole: 'contractor', kind: 'estimate',
  }
  if (phase === 4) return {
    tag: 'Due', tone: 'active', title: 'Your invoice',
    copy: 'Try the 30% deposit or settle the invoice in one go. No payment details are needed.',
    primary: 'Simulate ' + money(deposit) + ' deposit', secondary: 'Simulate full payment', kind: 'payment',
  }
  return {
    tag: 'Deposit received', tone: 'complete', title: 'The balance is ready',
    copy: 'Your deposit is recorded below. You can now simulate the remaining payment.',
    primary: 'Simulate ' + money(remaining) + ' payment', kind: 'payment',
  }
}

function Document({ scene, state, lines, total, paid, dispatch }) {
  if (scene.kind === 'request') {
    return (
      <div className="ef-demo__request">
        <div className="ef-demo__request-avatar" aria-hidden="true">JL</div>
        <div>
          <strong>Jordan Lee</strong>
          <span>Maple House · North Vancouver, BC</span>
          <p>“A few cedar boards feel soft, and the railing moves at the top of the stairs. Could you take a look before the weather turns?”</p>
        </div>
      </div>
    )
  }

  const isMoneyStage = scene.kind === 'payment' || scene.kind === 'paid'
  const invoiceView = isMoneyStage || scene.kind === 'invoice'
  const canEdit = state.role === 'contractor' && state.phase === 1
  return (
    <div className="ef-demo__document">
      <div className="ef-demo__document-head">
        <span>{invoiceView ? (scene.kind === 'invoice' ? 'Invoice preview' : INVOICE_ID) : ESTIMATE_ID}</span>
        <span>{invoiceView ? <LuReceipt aria-hidden="true" /> : <LuClipboardList aria-hidden="true" />}</span>
      </div>
      <dl className="ef-demo__lines">
        {lines.map(({ label, cents }) => (
          <div key={label}><dt>{label}</dt><dd>{money(cents)}</dd></div>
        ))}
        {canEdit && (
          <div className="ef-demo__optional">
            <dt><label><input type="checkbox" checked={state.includeSealing} onChange={() => dispatch({ type: 'sealing' })} /> Add cedar sealing</label></dt>
            <dd>+{money(SEALING.cents)}</dd>
          </div>
        )}
        {state.includeSealing && !canEdit && <div><dt>{SEALING.label}</dt><dd>{money(SEALING.cents)}</dd></div>}
      </dl>
      <dl className="ef-demo__totals">
        <div><dt>{isMoneyStage ? 'Invoice total' : 'Total'}</dt><dd>{money(total)}</dd></div>
        {isMoneyStage && paid > 0 && <div><dt>Simulated payments</dt><dd>{money(paid)}</dd></div>}
        {isMoneyStage && <div className="ef-demo__balance"><dt>Balance due</dt><dd>{money(total - paid)}</dd></div>}
      </dl>
    </div>
  )
}

function Timeline({ state, paid }) {
  const currentPhase = Math.min(state.phase, 4)
  const latest = state.declined
    ? 'Client declined the estimate'
    : state.phase === 6
      ? 'Sample invoice marked paid'
      : state.phase === 5
        ? 'Sample deposit received'
        : FLOW[currentPhase].event
  return (
    <aside className="ef-demo__rail" aria-label="Job progress">
      <div className="ef-demo__rail-meta">
        <span>Demo job <strong>{JOB_ID}</strong></span>
        <span>Maple House</span>
      </div>
      <ol className="ef-demo__steps">
        {FLOW.map(({ id, title, phase }, index) => {
          const complete = state.phase === 6 || currentPhase > phase
          const current = !complete && currentPhase === phase
          const status = complete ? 'Complete' : current ? (state.declined ? 'Declined' : 'In progress') : 'Next'
          return (
            <li key={id} data-state={complete ? 'done' : current ? 'current' : 'next'} aria-current={current ? 'step' : undefined}>
              <span className="ef-demo__step-number" aria-hidden="true">{complete ? <LuCheck /> : '0' + (index + 1)}</span>
              <span><span className="ef-demo__step-label">{title}</span><small>{status}</small></span>
            </li>
          )
        })}
      </ol>
      <div className="ef-demo__latest">
        <span>Latest activity</span>
        <strong>{latest}</strong>
        {paid > 0 && <span>{money(paid)} simulated</span>}
      </div>
    </aside>
  )
}

// Keep checkout and approval confirmation close to the action, including on short
// screens where the top of the embedded workspace is above the viewport.
function Receipt({ receipt }) {
  if (!receipt) return null
  const style = {
    '--ef-receipt-x': receipt.x + 'px',
    '--ef-receipt-y': receipt.y + 'px',
    '--ef-receipt-from': receipt.from,
    '--ef-receipt-to': receipt.to,
  }
  return createPortal(
    <div className="ef-receipt-position" style={style} aria-hidden="true">
      <div className="ef-receipt">
        <span className="ef-receipt__check">
          <svg viewBox="0 0 24 24" fill="none"><path d="m5 12 4 4L19 6" pathLength="1" /></svg>
        </span>
        <div className="ef-receipt__text">
          <strong>{receipt.title}</strong>
          <span>{receipt.detail}</span>
        </div>
        {receipt.to !== undefined && <div className="ef-receipt__progress"><span /></div>}
      </div>
    </div>,
    document.body,
  )
}

const PANEL_EASE = [0.22, 0.68, 0.35, 1]

function ScenePanel({ identity, children }) {
  const reduced = useReducedMotion()
  const frame = useRef(null)
  const content = useRef(null)

  useLayoutEffect(() => {
    const box = frame.current
    const inner = content.current
    if (reduced || typeof ResizeObserver === 'undefined' || !box || !inner) return
    const syncHeight = () => {
      box.style.height = inner.getBoundingClientRect().height + 'px'
    }
    syncHeight()
    const observer = new ResizeObserver(syncHeight)
    observer.observe(inner)
    return () => {
      observer.disconnect()
      box.style.height = ''
    }
  }, [reduced])

  return (
    <div className="ef-demo__screen-frame" ref={frame}>
      <div className="ef-demo__screen-inner" ref={content}>
        {reduced ? <div className="ef-demo__screen">{children}</div> : (
          <AnimatePresence initial={false} mode="wait">
            <motion.div
              className="ef-demo__screen"
              key={identity}
              initial={{ opacity: 0, y: 7 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.25, ease: PANEL_EASE } }}
              exit={{ opacity: 0, y: -5, transition: { duration: 0.12, ease: 'easeIn' } }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  )
}

export default function EurofloDemo() {
  const [state, dispatch] = useReducer(reducer, initial)
  const primaryRef = useRef(null)
  const [receipt, setReceipt] = useState(null)
  const receiptId = useRef(0)
  const total = BASE_LINES.reduce((sum, line) => sum + line.cents, state.includeSealing ? SEALING.cents : 0)
  const deposit = Math.round(total * 0.3)
  const paid = state.phase === 6 ? total : state.phase === 5 ? deposit : 0
  const scene = getScene(state, deposit, total - paid)
  const hasChanged = state.phase > 0 || state.role === 'client' || state.declined
  const activityOnly = state.phase === 6 && state.role === 'contractor'
  const primaryText = activityOnly ? 'Run again' : scene.primary

  useEffect(() => {
    if (!receipt) return
    const timer = window.setTimeout(() => setReceipt(null), 3400)
    return () => window.clearTimeout(timer)
  }, [receipt])

  const showReceipt = (target, title, detail, from, to) => {
    const rect = target.getBoundingClientRect()
    setReceipt({ id: ++receiptId.current, x: rect.left + rect.width / 2, y: rect.top, title, detail, from, to })
  }

  const enterPrimary = (event) => {
    if (activityOnly) setReceipt(null)
    else if (state.phase === 2 && state.role === 'client') {
      showReceipt(event.currentTarget, 'Estimate approved', 'The contractor can now invoice.')
    } else if (state.phase === 4 && state.role === 'client') {
      showReceipt(event.currentTarget, 'Deposit received', money(total - deposit) + ' remaining', 0, deposit / total)
    } else if (state.phase === 5 && state.role === 'client') {
      showReceipt(event.currentTarget, 'Invoice paid', money(0) + ' balance due', deposit / total, 1)
    }
    dispatch({ type: activityOnly ? 'reset' : 'primary', nextRole: scene.nextRole })
  }

  const reset = () => {
    primaryRef.current?.focus({ preventScroll: true })
    setReceipt(null)
    dispatch({ type: 'reset' })
  }
  const enterSecondary = (event) => {
    if (!scene.secondary) return
    if (state.phase === 4) showReceipt(event.currentTarget, 'Invoice paid', money(0) + ' balance due', 0, 1)
    primaryRef.current?.focus({ preventScroll: true })
    dispatch({ type: state.phase === 2 ? 'decline' : 'pay-full' })
  }

  return (
    <div className="ef-demo">
      <div className="ef-demo__bar">
        <div className="ef-demo__identity">
          <strong>Euroflo</strong>
          <span className="ef-demo__simulation">Demo</span>
        </div>
        <div className="ef-demo__role" data-active={state.role} role="group" aria-label="Whose view to show">
          <button type="button" aria-pressed={state.role === 'contractor'} onClick={() => dispatch({ type: 'role', role: 'contractor' })}>Contractor</button>
          <button type="button" aria-pressed={state.role === 'client'} onClick={() => dispatch({ type: 'role', role: 'client' })}>Client</button>
        </div>
        <button type="button" className="ef-demo__reset" disabled={!hasChanged} onClick={reset}>
          <LuRotateCcw aria-hidden="true" /> Reset<span> demo</span>
        </button>
      </div>

      <div className="ef-demo__layout">
        <Timeline state={state} paid={paid} />
        <section className="ef-demo__work" aria-labelledby="euroflo-demo-screen">
          <ScenePanel identity={state.role + state.phase + state.declined}>
            <div className="ef-demo__status">
              <span data-tone={scene.tone}><span aria-hidden="true" />{scene.tag}</span>
              <span>{state.role === 'client' ? 'Client portal' : 'Contractor workspace'}</span>
            </div>
            <h3 id="euroflo-demo-screen">{scene.title}</h3>
            <p>{scene.copy}</p>
            <Document scene={scene} state={state} lines={BASE_LINES} total={total} paid={paid} dispatch={dispatch} />
          </ScenePanel>
          <div className="ef-demo__actions">
            <button type="button" ref={primaryRef} className="ef-demo__primary" onClick={enterPrimary}>
              <span className="ef-demo__action-label" key={primaryText}>{primaryText}</span>
              {activityOnly || state.declined ? <LuRotateCcw aria-hidden="true" /> : <LuArrowRight aria-hidden="true" />}
            </button>
            <div className="ef-demo__extra-action" data-show={!!scene.secondary} inert={!scene.secondary}>
              <div>
                <button type="button" className="ef-demo__secondary" onClick={enterSecondary}>
                  <span className="ef-demo__action-label" key={scene.secondary}>{scene.secondary}</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
      <div className="ef-demo__foot">
        <span>Fictional job and prices · CAD</span>
        <span>No account, messages or payments</span>
      </div>
      <span role="status" aria-atomic="true" className="sr-only">{state.announcement}</span>
      <Receipt key={receipt?.id} receipt={receipt} />
    </div>
  )
}
