import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { COINS_PER_GAME } from './coin-bar'
import { Coin } from './coin'
import { GAMES, type GameId } from './games'

type HubScreenProps = {
  completed: Set<GameId>
  onPlay: (id: GameId) => void
}

export function HubScreen({ completed, onPlay }: HubScreenProps) {
  const remaining = GAMES.length - completed.size

  return (
    <section aria-labelledby="hub-title" className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h2 id="hub-title" className="text-3xl font-bold leading-tight sm:text-4xl">
          Elige un juego
        </h2>
        <p className="text-lg font-semibold text-foreground/80">
          {completed.size === 0
            ? 'Cada juego ganado te da 20 monedas. Si pierdes, ¡prueba otro o repite!'
            : `¡Muy bien! Te faltan ${remaining} ${remaining === 1 ? 'juego' : 'juegos'} para la recompensa.`}
        </p>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2">
        {GAMES.map((game, i) => {
          const done = completed.has(game.id)
          const { Icon } = game
          return (
            <li key={game.id} className={cn(i === GAMES.length - 1 && 'sm:col-span-2')}>
              <button
                type="button"
                disabled={done}
                onClick={() => onPlay(game.id)}
                className={cn(
                  'sticker group flex w-full cursor-pointer items-center gap-4 rounded-3xl p-4 text-left transition-all',
                  'hover:-translate-y-1 hover:shadow-[0_10px_0_0_var(--foreground)] active:translate-y-1 active:shadow-[0_2px_0_0_var(--foreground)]',
                  'focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-ring',
                  'disabled:cursor-default disabled:hover:translate-y-0 disabled:hover:shadow-[0_6px_0_0_var(--foreground)]',
                  done ? 'bg-muted' : 'bg-card',
                )}
              >
                <span
                  className={cn(
                    'sticker-sm flex size-16 shrink-0 items-center justify-center rounded-2xl transition-transform group-hover:-rotate-6',
                    done ? 'bg-success text-success-foreground' : game.tint,
                  )}
                >
                  {done ? <Check className="size-9" strokeWidth={3.5} /> : <Icon className="size-9" strokeWidth={2.5} />}
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="text-sm font-bold uppercase tracking-wide text-muted-foreground">{game.skill}</span>
                  <span className="font-display text-xl font-semibold leading-tight">{game.title}</span>
                  <span className="text-base leading-snug text-pretty text-foreground/80">{game.blurb}</span>
                </span>
                <span className="flex shrink-0 flex-col items-center gap-1 font-display text-sm font-semibold">
                  <Coin className={cn('size-9', done && 'opacity-50 grayscale')} />
                  {done ? 'Listo' : `+${COINS_PER_GAME}`}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
