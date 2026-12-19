'use client'

import { useState } from 'react'
import { ArrowLeft, Map, Play, RotateCcw, Trophy } from 'lucide-react'
import { ChunkyButton } from './chunky-button'
import { COINS_PER_GAME } from './coin-bar'
import { Coin } from './coin'
import type { GameDefinition } from './games'
import { cn } from '@/lib/utils'

type Phase = 'howto' | 'play' | 'won' | 'lost'

type GameShellProps = {
  game: GameDefinition
  onWin: () => void
  onExit: () => void
}

export function GameShell({ game, onWin, onExit }: GameShellProps) {
  const [phase, setPhase] = useState<Phase>('howto')
  const [attempt, setAttempt] = useState(0)
  const { Icon, Component } = game

  return (
    <section aria-labelledby="game-title" className="flex flex-col gap-5">
      <header className="flex items-center gap-3">
        <button
          type="button"
          onClick={onExit}
          aria-label="Volver al mapa de juegos"
          className="sticker-sm flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-2xl bg-card transition-transform hover:-translate-y-0.5 focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <ArrowLeft className="size-6" strokeWidth={3} />
        </button>
        <div className="min-w-0">
          <p className="text-sm font-bold uppercase tracking-wide text-muted-foreground">{game.skill}</p>
          <h2 id="game-title" className="truncate text-2xl font-bold leading-tight sm:text-3xl">
            {game.title}
          </h2>
        </div>
      </header>

      {phase === 'howto' && (
        <div className="sticker animate-pop flex flex-col gap-5 rounded-3xl bg-card p-5 sm:p-7">
          <div className="flex items-center gap-4">
            <span className={cn('sticker-sm flex size-16 shrink-0 items-center justify-center rounded-2xl', game.tint)}>
              <Icon className="size-9" strokeWidth={2.5} />
            </span>
            <p className="font-display text-2xl font-semibold leading-tight">¿Cómo se juega?</p>
          </div>
          <ul className="flex flex-col gap-3 text-lg leading-relaxed">
            {game.howTo.map((step) => (
              <li key={step} className="flex gap-3">
                <span aria-hidden="true" className="mt-2 size-3 shrink-0 rounded-full border-2 border-foreground bg-primary" />
                {step}
              </li>
            ))}
          </ul>
          <p className="flex items-center gap-2 font-display text-lg font-semibold">
            Premio:
            <Coin className="size-8" />+{COINS_PER_GAME} monedas
          </p>
          <ChunkyButton size="lg" onClick={() => setPhase('play')} className="self-stretch sm:self-start">
            <Play className="size-6 fill-current" />
            ¡A jugar!
          </ChunkyButton>
        </div>
      )}

      {phase === 'play' && (
        <div className="animate-rise">
          <Component key={attempt} onEnd={(won) => setPhase(won ? 'won' : 'lost')} />
        </div>
      )}

      {phase === 'won' && (
        <div
          role="alert"
          className="sticker animate-pop flex flex-col items-center gap-5 rounded-3xl bg-primary p-7 text-center"
        >
          <Trophy className="size-16 animate-wiggle" strokeWidth={2.5} />
          <h3 className="text-4xl font-bold leading-tight text-balance">¡Lo lograste, Tonito!</h3>
          <p className="flex items-center gap-3 font-display text-3xl font-bold">
            <Coin className="size-14" spin />+{COINS_PER_GAME} monedas
          </p>
          <ChunkyButton variant="white" size="lg" onClick={onWin}>
            Seguir
          </ChunkyButton>
        </div>
      )}

      {phase === 'lost' && (
        <div
          role="alert"
          className="sticker animate-pop flex flex-col items-center gap-5 rounded-3xl bg-card p-7 text-center"
        >
          <h3 className="text-4xl font-bold leading-tight text-balance">¡Uy, casi!</h3>
          <p className="max-w-md text-lg leading-relaxed text-pretty">
            No pasa nada, los campeones lo intentan otra vez. También puedes probar otro juego y volver luego.
          </p>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <ChunkyButton
              size="lg"
              onClick={() => {
                setAttempt((n) => n + 1)
                setPhase('play')
              }}
            >
              <RotateCcw className="size-6" strokeWidth={3} />
              Intentar otra vez
            </ChunkyButton>
            <ChunkyButton variant="blue" size="lg" onClick={onExit}>
              <Map className="size-6" strokeWidth={2.5} />
              Probar otro juego
            </ChunkyButton>
          </div>
        </div>
      )}
    </section>
  )
}
