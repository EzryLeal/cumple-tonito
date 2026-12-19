import { cn } from '@/lib/utils'
import { Coin } from './coin'

export const COINS_PER_GAME = 20
export const GOAL = 100

export function CoinBar({ coins }: { coins: number }) {
  const segments = GOAL / COINS_PER_GAME

  return (
    <div
      role="status"
      aria-label={`Llevas ${coins} de ${GOAL} monedas`}
      className="sticker flex items-center gap-3 rounded-3xl bg-card px-4 py-3"
    >
      <Coin className="size-12" spin={coins > 0} />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className="flex items-baseline gap-1 font-display leading-none">
          <span key={coins} className="animate-pop text-3xl font-bold">
            {coins}
          </span>
          <span className="text-lg font-semibold text-muted-foreground">/ {GOAL} monedas</span>
        </p>
        <div className="flex gap-1.5" aria-hidden="true">
          {Array.from({ length: segments }).map((_, i) => (
            <span
              key={i}
              className={cn(
                'h-3.5 flex-1 rounded-full border-2 border-foreground transition-colors duration-500',
                coins >= (i + 1) * COINS_PER_GAME ? 'bg-primary' : 'bg-muted',
              )}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
