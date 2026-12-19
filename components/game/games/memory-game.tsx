'use client'

import { useEffect, useRef, useState } from 'react'
import { Cake, Cat, Crown, Fish, Gamepad2, Gift, Rocket, Star, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { GameProps } from '../types'

const FACES: { Icon: LucideIcon; color: string; label: string }[] = [
  { Icon: Rocket, color: 'text-secondary', label: 'Cohete' },
  { Icon: Cat, color: 'text-accent', label: 'Gato' },
  { Icon: Fish, color: 'text-secondary', label: 'Pez' },
  { Icon: Cake, color: 'text-accent', label: 'Pastel' },
  { Icon: Gamepad2, color: 'text-success', label: 'Control' },
  { Icon: Crown, color: 'text-foreground', label: 'Corona' },
  { Icon: Gift, color: 'text-accent', label: 'Regalo' },
  { Icon: Star, color: 'text-success', label: 'Estrella' },
]

const MAX_TRIES = 20

type Card = { id: number; face: number }

function buildDeck(): Card[] {
  const deck = FACES.flatMap((_, face) => [face, face]).map((face) => ({ face }))
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  return deck.map((card, id) => ({ id, face: card.face }))
}

export function MemoryGame({ onEnd }: GameProps) {
  const [deck] = useState(buildDeck)
  const [open, setOpen] = useState<number[]>([])
  const [matched, setMatched] = useState<Set<number>>(new Set())
  const [triesLeft, setTriesLeft] = useState(MAX_TRIES)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  function flip(id: number) {
    if (open.length === 2 || open.includes(id) || matched.has(id)) return
    const nextOpen = [...open, id]
    setOpen(nextOpen)
    if (nextOpen.length < 2) return

    const [first, second] = nextOpen
    const isMatch = deck[first].face === deck[second].face
    const nextTries = triesLeft - 1
    const nextMatched = new Set(matched)
    if (isMatch) {
      nextMatched.add(first)
      nextMatched.add(second)
    }

    timer.current = setTimeout(
      () => {
        setOpen([])
        setMatched(nextMatched)
        setTriesLeft(nextTries)
        if (nextMatched.size === deck.length) onEnd(true)
        else if (nextTries <= 0) onEnd(false)
      },
      isMatch ? 600 : 950,
    )
  }

  const pairsFound = matched.size / 2

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3 font-display text-lg font-semibold">
        <span className="sticker-sm rounded-full bg-card px-4 py-1">
          Parejas: {pairsFound} / {FACES.length}
        </span>
        <span
          className={cn(
            'sticker-sm rounded-full px-4 py-1',
            triesLeft <= 5 ? 'bg-accent text-accent-foreground' : 'bg-card',
          )}
        >
          Intentos: {triesLeft}
        </span>
      </div>

      <div className="mx-auto grid w-full max-w-md grid-cols-4 gap-2.5 sm:gap-3">
        {deck.map((card) => {
          const faceUp = open.includes(card.id) || matched.has(card.id)
          const { Icon, color, label } = FACES[card.face]
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => flip(card.id)}
              aria-label={faceUp ? label : 'Carta boca abajo'}
              aria-pressed={faceUp}
              className="group aspect-square cursor-pointer rounded-2xl focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-ring [perspective:600px]"
            >
              <span
                className="relative block size-full transition-transform duration-300 [transform-style:preserve-3d]"
                style={{ transform: faceUp ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
              >
                <span className="absolute inset-0 flex items-center justify-center rounded-2xl border-[3px] border-foreground bg-secondary shadow-[0_4px_0_0_var(--foreground)] [backface-visibility:hidden] group-hover:-translate-y-0.5">
                  <span className="size-1/3 rounded-full border-[3px] border-foreground bg-primary" />
                </span>
                <span
                  className={cn(
                    'absolute inset-0 flex items-center justify-center rounded-2xl border-[3px] border-foreground shadow-[0_4px_0_0_var(--foreground)] [backface-visibility:hidden]',
                    matched.has(card.id) ? 'bg-primary' : 'bg-card',
                  )}
                  style={{ transform: 'rotateY(180deg)' }}
                >
                  <Icon
                    className={cn('size-3/5', matched.has(card.id) ? 'text-foreground' : color)}
                    strokeWidth={2.5}
                  />
                </span>
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
