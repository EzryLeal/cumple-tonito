import { Cake, Play } from 'lucide-react'
import { ChunkyButton } from './chunky-button'
import { Coin } from './coin'

export function IntroScreen({ onStart }: { onStart: () => void }) {
  return (
    <section aria-labelledby="intro-title" className="flex flex-1 flex-col items-center justify-center gap-8 text-center">
      <div className="relative">
        <span className="sticker flex size-28 animate-float items-center justify-center rounded-[2rem] bg-accent sm:size-32">
          <Cake className="size-16 sm:size-20" strokeWidth={2.2} />
        </span>
        <Coin className="absolute -right-5 -top-3 size-12 animate-wiggle" />
        <Coin className="absolute -bottom-2 -left-6 size-9 animate-wiggle [animation-delay:0.4s]" />
      </div>

      <div className="sticker animate-pop flex max-w-xl flex-col gap-4 rounded-3xl bg-card p-6 sm:p-8">
        <h1 id="intro-title" className="text-4xl font-bold leading-tight text-balance sm:text-5xl">
          ¡Hola Tonito!
        </h1>
        <p className="text-lg leading-relaxed text-pretty sm:text-xl">
          Perdón por no poder estar en tu cumpleaños, pero te dedico este juego y al final lograrás ver tu regalo.
        </p>
        <p className="font-display text-2xl font-semibold text-pretty">¡Espero te guste, muñeco!</p>
      </div>

      <div className="flex flex-col items-center gap-3">
        <ChunkyButton size="lg" onClick={onStart} className="animate-rise [animation-delay:0.3s]">
          <Play className="size-7 fill-current" />
          ¡Empezar!
        </ChunkyButton>
        <p className="max-w-sm text-base font-semibold text-pretty text-foreground/80">
          Gana 100 monedas jugando 5 minijuegos de 20 monedas cada uno.
        </p>
      </div>
    </section>
  )
}
