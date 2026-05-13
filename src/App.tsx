import { useState, useEffect, useRef, useCallback } from 'react'

type Phase = 'inhale' | 'hold' | 'exhale'

interface PhaseConfig {
  label: string
  guide: string
  duration: number
  next: Phase
}

const PHASES: Record<Phase, PhaseConfig> = {
  inhale: { label: 'Inhale',  guide: 'breathe in slowly',  duration: 4, next: 'hold'   },
  hold:   { label: 'Hold',    guide: 'hold your breath',   duration: 4, next: 'exhale' },
  exhale: { label: 'Exhale',  guide: 'breathe out slowly', duration: 6, next: 'inhale' },
}

// Circle sizes in px — sized for a 320px container
const CIRCLE_SMALL = 110
const CIRCLE_LARGE = 246

export default function App() {
  const [running, setRunning]       = useState(false)
  const [phase, setPhase]           = useState<Phase | null>(null)
  const [secondsLeft, setSecondsLeft] = useState(0)
  const [cycles, setCycles]         = useState(0)

  const timeoutRef  = useRef<ReturnType<typeof setTimeout> | null>(null)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const clearTimers = useCallback(() => {
    if (timeoutRef.current)  clearTimeout(timeoutRef.current)
    if (intervalRef.current) clearInterval(intervalRef.current)
  }, [])

  const startPhase = useCallback((p: Phase) => {
    const cfg = PHASES[p]
    clearTimers()
    setPhase(p)
    setSecondsLeft(cfg.duration)

    intervalRef.current = setInterval(() => {
      setSecondsLeft(s => Math.max(0, s - 1))
    }, 1000)

    timeoutRef.current = setTimeout(() => {
      clearInterval(intervalRef.current!)
      if (p === 'exhale') setCycles(c => c + 1)
      startPhase(cfg.next)
    }, cfg.duration * 1000)
  }, [clearTimers]) // eslint-disable-line react-hooks/exhaustive-deps

  const stop = useCallback(() => {
    clearTimers()
    setRunning(false)
    setPhase(null)
    setSecondsLeft(0)
  }, [clearTimers])

  const toggle = useCallback(() => {
    if (running) {
      stop()
    } else {
      setCycles(0)
      setRunning(true)
      startPhase('inhale')
    }
  }, [running, stop, startPhase])

  useEffect(() => () => clearTimers(), [clearTimers])

  // Derive visual state from phase
  const expanded   = phase === 'inhale' || phase === 'hold'
  const circleSize = expanded ? CIRCLE_LARGE : CIRCLE_SMALL
  const glowSize   = circleSize + 44

  // Transition durations match phase durations for smooth synchronisation
  const transMs =
    phase === 'inhale' ? 4000 :
    phase === 'exhale' ? 6000 : 200

  const glowIntensity = expanded
    ? '0 0 80px 28px rgba(99,102,241,0.35), 0 0 140px 50px rgba(139,92,246,0.15)'
    : '0 0 24px 8px rgba(99,102,241,0.15)'

  return (
    <div className="min-h-screen flex flex-col items-center justify-center select-none px-6 py-10"
         style={{ background: 'radial-gradient(ellipse at 50% 30%, #12123a 0%, #080818 70%)' }}>

      {/* Header text */}
      <div className="text-center mb-10 space-y-1">
        <p className="text-xs tracking-[0.35em] uppercase text-indigo-400/50">
          {phase ? PHASES[phase].guide : 'follow your breath'}
        </p>
        <h1 className="text-4xl font-thin tracking-[0.15em] text-indigo-100">
          {phase ? PHASES[phase].label : 'Breathe'}
        </h1>
      </div>

      {/* Circle stage */}
      <div className="relative flex items-center justify-center mb-10 w-full max-w-xs"
           style={{ height: 320 }}>

        {/* Outer glow ring */}
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-violet-400/20"
          style={{
            width:  glowSize,
            height: glowSize,
            transition: `width ${transMs}ms ease-in-out, height ${transMs}ms ease-in-out`,
          }}
        />

        {/* Main circle */}
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center"
          style={{
            width:      circleSize,
            height:     circleSize,
            background: 'radial-gradient(circle at 38% 32%, #93c5fd, #6366f1 55%, #7c3aed)',
            boxShadow:  glowIntensity,
            transition: [
              `width ${transMs}ms ease-in-out`,
              `height ${transMs}ms ease-in-out`,
              `box-shadow ${transMs}ms ease-in-out`,
            ].join(', '),
          }}
        >
          {phase && (
            <span className={[
              'text-white/90 font-extralight tabular-nums transition-none',
              expanded ? 'text-5xl' : 'text-3xl',
            ].join(' ')}>
              {secondsLeft}
            </span>
          )}
        </div>
      </div>

      {/* Cycle counter */}
      <div className="h-6 mb-8 text-sm tracking-widest text-indigo-400/50">
        {cycles > 0 && `${cycles} cycle${cycles !== 1 ? 's' : ''} complete`}
      </div>

      {/* Start / Stop */}
      <button
        onClick={toggle}
        className={[
          'px-14 py-4 rounded-full text-sm font-medium tracking-[0.2em] uppercase',
          'border transition-all duration-300 active:scale-95',
          running
            ? 'border-rose-400/40 text-rose-300/90 bg-rose-500/10 hover:bg-rose-500/20 hover:border-rose-400/70'
            : 'border-indigo-400/40 text-indigo-200/90 bg-indigo-500/10 hover:bg-indigo-500/20 hover:border-indigo-400/70 hover:text-white',
        ].join(' ')}
      >
        {running ? 'Stop' : 'Start'}
      </button>

      {/* Phase guide */}
      {!running && (
        <p className="mt-8 text-indigo-500/35 text-xs tracking-wider">
          4s inhale · 4s hold · 6s exhale
        </p>
      )}
    </div>
  )
}
