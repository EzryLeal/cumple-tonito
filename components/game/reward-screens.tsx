'use client'

import { useState } from 'react'
import { Gift, PartyPopper, Camera, RotateCcw, Ticket } from 'lucide-react'
import { ChunkyButton } from './chunky-button'
import { ConfirmDialog } from './confirm-dialog'
import { Coin } from './coin'
import { Confetti } from './confetti'
import { GOAL } from './coin-bar'

// Prefijo de ruta cuando el sitio se publica bajo /<repo> en GitHub Pages
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

export function UnlockedScreen({ onClaim }: { onClaim: () => void }) {
  return (
    <section aria-labelledby="unlocked-title" className="flex flex-col items-center gap-7 pt-4 text-center sm:pt-8">
      <Confetti />
      <div className="relative">
        <Coin className="size-28 sm:size-36" spin />
        <PartyPopper className="absolute -right-8 -top-6 size-14 animate-wiggle" strokeWidth={2.2} />
      </div>
      <div className="sticker animate-pop flex max-w-xl flex-col gap-4 rounded-3xl bg-primary p-6 sm:p-8">
        <p className="font-display text-xl font-semibold">
          {GOAL} / {GOAL} monedas
        </p>
        <h2 id="unlocked-title" className="text-4xl font-bold leading-tight text-balance sm:text-5xl">
          ¡Felicidades! Has desbloqueado la recompensa
        </h2>
        <p className="text-lg leading-relaxed text-pretty sm:text-xl">
          Juntaste las 100 monedas, Tonito. Tu regalo te está esperando.
        </p>
      </div>
      <ChunkyButton variant="coral" size="lg" onClick={onClaim} className="animate-rise [animation-delay:0.3s]">
        <Gift className="size-7" strokeWidth={2.5} />
        Reclamar premio
      </ChunkyButton>
    </section>
  )
}

export function GiftScreen({ onSeeCode }: { onSeeCode: () => void }) {
  return (
    <section aria-labelledby="gift-title" className="flex flex-col items-center gap-6 text-center">
      <Confetti />
      <h2 id="gift-title" className="text-4xl font-bold leading-tight text-balance sm:text-5xl">
        ¡Este es tu regalo!
      </h2>
      <div className="sticker animate-pop w-full overflow-hidden rounded-3xl bg-card">
        <img src={`${basePath}/regalo.jpg`} alt="Comprobante de transferencia móvil para el regalo de Tonito" className="block h-auto w-full" />
      </div>
      <ChunkyButton size="lg" onClick={onSeeCode} className="w-full sm:w-auto">
        <Ticket className="size-7" strokeWidth={2.5} />
        Ver mi código de reclamo
      </ChunkyButton>
    </section>
  )
}

export function CodeScreen({ onRestart }: { onRestart: () => void }) {
  const [confirming, setConfirming] = useState(false)

  return (
    <section aria-labelledby="code-title" className="flex flex-col items-center gap-6 text-center">
      <h2 id="code-title" className="text-4xl font-bold leading-tight text-balance sm:text-5xl">
        Tu código de reclamo
      </h2>

      <div className="animate-pop w-full max-w-lg">
        <img src={`${basePath}/codigo-reclamo.svg`} alt="Datos para reclamar el premio: teléfono 35534761, código 874000" className="block h-auto w-full drop-shadow-md" />
      </div>

      <p className="sticker-sm flex max-w-lg items-center gap-3 rounded-2xl bg-card px-4 py-3 text-left text-lg font-semibold leading-snug">
        <Camera className="size-8 shrink-0" strokeWidth={2.5} />
        Haz una captura de pantalla de este código para guardarlo.
      </p>

      <div className="flex w-full max-w-lg flex-col gap-3 border-t-[3px] border-dashed border-foreground/40 pt-6">
        <p className="text-base font-semibold text-foreground/80">¿Quieres jugar otra vez por diversión?</p>
        <ChunkyButton variant="white" onClick={() => setConfirming(true)}>
          <RotateCcw className="size-5" strokeWidth={3} />
          Volver a jugar
        </ChunkyButton>
      </div>

      <ConfirmDialog
        open={confirming}
        title="¡Atención!"
        description="Una vez canjeado el código no habrá más premios. Asegúrate de haber guardado tu captura antes de empezar otra vez."
        cancelLabel="Quedarme con mi código"
        confirmLabel="Entendido, volver a jugar"
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false)
          onRestart()
        }}
      />
    </section>
  )
}
