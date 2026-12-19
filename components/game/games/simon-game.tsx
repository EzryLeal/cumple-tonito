'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Heart } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { GameProps } from '../types'

const GOAL_LENGTH = 6
const START_LIVES = 2

const PADS = [
  { label: 'Verde', base: 'bg-success', lit: 'brightness-125 saturate-150', tone: 330 },
  { label: 'Rojo', base: 'bg-accent', lit: 'brightness-125 saturate-150', tone: 262 },
  { label: 'Amarillo', base: 'bg-primary', lit: 'brightness-110 saturate-150', tone: 392 },
  { label: 'Azul', base: 'bg-secondary', lit: 'brightness-125 saturate-150', tone: 494 },
]

type Phase = 'watching' | 'playing' | 'done'

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))
const randomPad = () => Math.floor(Math.random() * PADS.length)

export function SimonGame({ onEnd }: GameProps) {
  const [phase, setPhase] = useState<Phase>('watching')
  const [litPad, setLitPad] = useState<number | null>(null)
  const [lives, setLives] = useState(START_LIVES)
  const [length, setLength] = useState(1)
  const [message, setMessage] = useState('Mira con atención...')

  const sequence = useRef<number[]>([randomPad()])
  const inputIndex = useRef(0)
  const livesRef = useRef(START_LIVES)
  const alive = useRef(true)
  const run = useRef(0)
  const audio = useRef<AudioContext | null>(null)

  const beep = useCallback((tone: number) => {
    try {
      audio.current ??= new AudioContext()
      const ctx = audio.current
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.value = tone
      gain.gain.setValueAtTime(0.0001, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35)
      osc.connect(gain).connect(ctx.destination)
      osc.start()
      osc.stop(ctx.currentTime + 0.4)
    } catch {
      // El sonido es opcional: si el navegador lo bloquea, el juego sigue funcionando.
    }
  }, [])

  const flash = useCallback(
    async (pad: number, duration = 420) => {
      setLitPad(pad)
      beep(PADS[pad].tone)
      await sleep(duration)
      if (!alive.current) return
      setLitPad(null)
    },
    [beep],
  )

  const playSequence = useCallback(async () => {
    const runId = ++run.current
    setPhase('watching')
    setMessage('Mira con atención...')
    inputIndex.current = 0
    await sleep(700)
    for (const pad of sequence.current) {
      if (!alive.current || run.current !== runId) return
      await flash(pad)
      await sleep(180)
    }
    if (!alive.current || run.current !== runId) return
    setPhase('playing')
    setMessage('¡Tu turno! Repite los colores')
  }, [flash])

  useEffect(() => {
    alive.current = true
    void playSequence()
    return () => {
      alive.current = false
      audio.current?.close().catch(() => {})
      audio.current = null
    }
  }, [playSequence])

  async function press(pad: number) {
    if (phase !== 'playing') return
    const expected = sequence.current[inputIndex.current]
    void flash(pad, 260)

    if (pad === expected) {
      inputIndex.current += 1
      if (inputIndex.current < sequence.current.length) return

      setPhase('watching')
      if (sequence.current.length >= GOAL_LENGTH) {
        setMessage('¡Perfecto!')
        await sleep(800)
        if (alive.current) onEnd(true)
        return
      }
      setMessage('¡Muy bien!')
      await sleep(900)
      if (!alive.current) return
      sequence.current = [...sequence.current, randomPad()]
      setLength(sequence.current.length)
      void playSequence()
      return
    }

    livesRef.current -= 1
    setLives(livesRef.current)
    setPhase('watching')
    if (livesRef.current <= 0) {
      setMessage('¡Ups! Ese no era...')
      await sleep(900)
      if (alive.current) onEnd(false)
      return
    }
    setMessage('¡Ups! Mira otra vez')
    await sleep(1000)
    if (alive.current) void playSequence()
  }

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex w-full max-w-md items-center justify-between font-display text-lg font-semibold">
        <span className="sticker-sm rounded-full bg-card px-4 py-1">
          Ronda {length} / {GOAL_LENGTH}
        </span>
        <span className="flex items-center gap-1" aria-label={`Vidas: ${lives}`}>
          {Array.from({ length: START_LIVES }).map((_, i) => (
            <Heart
              key={i}
              className={cn('size-7 stroke-foreground transition-colors', i < lives ? 'fill-accent' : 'fill-muted')}
              strokeWidth={2.5}
            />
          ))}
        </span>
      </div>

      <p
        className={cn(
          'sticker-sm rounded-full px-5 py-2 text-center font-display text-xl font-semibold',
          phase === 'playing' ? 'bg-primary' : 'bg-card',
        )}
        aria-live="polite"
      >
        {message}
      </p>

      <div className="grid w-full max-w-md grid-cols-2 gap-3 sm:gap-4">
        {PADS.map((pad, i) => (
          <button
            key={pad.label}
            type="button"
            aria-label={pad.label}
            disabled={phase !== 'playing'}
            onClick={() => press(i)}
            className={cn(
              'aspect-square cursor-pointer rounded-[2rem] border-[3px] border-foreground shadow-[0_6px_0_0_var(--foreground)] transition-all duration-100',
              'focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-ring',
              'disabled:cursor-default',
              pad.base,
              litPad === i ? cn('translate-y-1 scale-95 shadow-[0_2px_0_0_var(--foreground)]', pad.lit) : 'opacity-75',
              phase === 'playing' && litPad !== i && 'opacity-100 hover:-translate-y-0.5',
            )}
          />
        ))}
      </div>
    </div>
  )
}
