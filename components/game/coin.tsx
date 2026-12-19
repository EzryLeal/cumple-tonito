import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'

type CoinProps = {
  className?: string
  spin?: boolean
}

export function Coin({ className, spin = false }: CoinProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex size-10 shrink-0 items-center justify-center rounded-full border-[3px] border-foreground bg-primary shadow-[0_3px_0_0_var(--foreground)]',
        spin && 'animate-coin-spin',
        className,
      )}
    >
      <span className="flex size-[68%] items-center justify-center rounded-full border-2 border-foreground/70 bg-primary">
        <Star className="size-[70%] fill-foreground text-foreground" strokeWidth={1.5} />
      </span>
    </span>
  )
}
