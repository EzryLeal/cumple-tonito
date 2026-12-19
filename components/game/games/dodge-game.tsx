'use client'

import { useEffect, useRef, useState } from 'react'
import { Heart } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { GameProps } from '../types'

const WIDTH = 360
const HEIGHT = 520
const SURVIVE_SECONDS = 25
const START_LIVES = 3
const PLAYER_Y = HEIGHT - 60
const PLAYER_RADIUS = 20
const INK = '#1b2a4e'

type Meteor = { x: number; y: number; r: number; speed: number; spin: number; angle: number }

export function DodgeGame({ onEnd }: GameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const onEndRef = useRef(onEnd)
  const [lives, setLives] = useState(START_LIVES)
  const [secondsLeft, setSecondsLeft] = useState(SURVIVE_SECONDS)

  useEffect(() => {
    onEndRef.current = onEnd
  }, [onEnd])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = WIDTH * dpr
    canvas.height = HEIGHT * dpr
    ctx.scale(dpr, dpr)

    const stars = Array.from({ length: 40 }, () => ({
      x: Math.random() * WIDTH,
      y: Math.random() * HEIGHT,
      s: Math.random() * 1.8 + 0.6,
    }))
    const meteors: Meteor[] = []
    let playerX = WIDTH / 2
    let targetX = WIDTH / 2
    let keyDir = 0
    let elapsed = 0
    let spawnTimer = 0.4
    let livesLeft = START_LIVES
    let invulnerable = 0
    let finished = false
    let lastSecondShown = SURVIVE_SECONDS
    let frame = 0
    let last = performance.now()
    let endTimer: ReturnType<typeof setTimeout> | null = null

    const toLogicalX = (clientX: number) => {
      const rect = canvas.getBoundingClientRect()
      return ((clientX - rect.left) / rect.width) * WIDTH
    }

    const onPointer = (e: PointerEvent) => {
      targetX = Math.max(PLAYER_RADIUS, Math.min(WIDTH - PLAYER_RADIUS, toLogicalX(e.clientX)))
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') keyDir = -1
      if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') keyDir = 1
      if (e.key.startsWith('Arrow')) e.preventDefault()
    }
    const onKeyUp = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'ArrowRight', 'a', 'd', 'A', 'D'].includes(e.key)) keyDir = 0
    }

    canvas.addEventListener('pointermove', onPointer)
    canvas.addEventListener('pointerdown', onPointer)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)

    function finish(won: boolean) {
      finished = true
      endTimer = setTimeout(() => onEndRef.current(won), 700)
    }

    function spawn() {
      const r = 14 + Math.random() * 14
      meteors.push({
        x: r + Math.random() * (WIDTH - r * 2),
        y: -r,
        r,
        speed: 130 + Math.random() * 90 + elapsed * 5,
        spin: (Math.random() - 0.5) * 3,
        angle: 0,
      })
    }

    function drawMeteor(m: Meteor) {
      ctx!.save()
      ctx!.translate(m.x, m.y)
      ctx!.rotate(m.angle)
      ctx!.fillStyle = '#ff5c58'
      ctx!.strokeStyle = INK
      ctx!.lineWidth = 3
      ctx!.beginPath()
      ctx!.arc(0, 0, m.r, 0, Math.PI * 2)
      ctx!.fill()
      ctx!.stroke()
      ctx!.fillStyle = 'rgba(27,42,78,0.35)'
      ctx!.beginPath()
      ctx!.arc(-m.r * 0.3, -m.r * 0.2, m.r * 0.22, 0, Math.PI * 2)
      ctx!.arc(m.r * 0.35, m.r * 0.25, m.r * 0.16, 0, Math.PI * 2)
      ctx!.arc(m.r * 0.05, m.r * 0.5, m.r * 0.12, 0, Math.PI * 2)
      ctx!.fill()
      ctx!.restore()
    }

    function drawPlayer(blink: boolean) {
      if (blink) return
      ctx!.save()
      ctx!.translate(playerX, PLAYER_Y)
      ctx!.fillStyle = '#ffc72c'
      ctx!.strokeStyle = INK
      ctx!.lineWidth = 3
      ctx!.beginPath()
      ctx!.arc(0, 0, PLAYER_RADIUS, 0, Math.PI * 2)
      ctx!.fill()
      ctx!.stroke()
      ctx!.fillStyle = '#3478f6'
      ctx!.beginPath()
      ctx!.arc(0, -4, PLAYER_RADIUS - 2, Math.PI, 0)
      ctx!.closePath()
      ctx!.fill()
      ctx!.stroke()
      ctx!.fillStyle = INK
      ctx!.beginPath()
      ctx!.arc(-7, 4, 2.6, 0, Math.PI * 2)
      ctx!.arc(7, 4, 2.6, 0, Math.PI * 2)
      ctx!.fill()
      ctx!.lineWidth = 2.5
      ctx!.beginPath()
      ctx!.arc(0, 8, 6, 0.2, Math.PI - 0.2)
      ctx!.stroke()
      ctx!.restore()
    }

    function render() {
      ctx!.fillStyle = INK
      ctx!.fillRect(0, 0, WIDTH, HEIGHT)
      ctx!.fillStyle = 'rgba(255,255,255,0.8)'
      for (const s of stars) {
        ctx!.fillRect(s.x, s.y, s.s, s.s)
      }
      for (const m of meteors) drawMeteor(m)
      drawPlayer(invulnerable > 0 && Math.floor(invulnerable * 10) % 2 === 0)
    }

    function loop(now: number) {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now

      if (!finished) {
        elapsed += dt
        invulnerable = Math.max(0, invulnerable - dt)

        if (keyDir !== 0) targetX = Math.max(PLAYER_RADIUS, Math.min(WIDTH - PLAYER_RADIUS, targetX + keyDir * 420 * dt))
        playerX += (targetX - playerX) * Math.min(1, dt * 14)

        spawnTimer -= dt
        if (spawnTimer <= 0) {
          spawn()
          spawnTimer = Math.max(0.28, 0.75 - elapsed * 0.018)
        }

        for (let i = meteors.length - 1; i >= 0; i--) {
          const m = meteors[i]
          m.y += m.speed * dt
          m.angle += m.spin * dt
          if (m.y - m.r > HEIGHT) {
            meteors.splice(i, 1)
            continue
          }
          const dx = m.x - playerX
          const dy = m.y - PLAYER_Y
          if (invulnerable <= 0 && Math.hypot(dx, dy) < m.r + PLAYER_RADIUS - 4) {
            meteors.splice(i, 1)
            livesLeft -= 1
            invulnerable = 1.2
            setLives(livesLeft)
            if (livesLeft <= 0) finish(false)
          }
        }

        const remaining = Math.max(0, Math.ceil(SURVIVE_SECONDS - elapsed))
        if (remaining !== lastSecondShown) {
          lastSecondShown = remaining
          setSecondsLeft(remaining)
        }
        if (!finished && elapsed >= SURVIVE_SECONDS) finish(true)
      }

      render()
      frame = requestAnimationFrame(loop)
    }

    frame = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(frame)
      if (endTimer) clearTimeout(endTimer)
      canvas.removeEventListener('pointermove', onPointer)
      canvas.removeEventListener('pointerdown', onPointer)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [])

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex w-full max-w-[420px] items-center justify-between font-display text-lg font-semibold">
        <span className="flex items-center gap-1" aria-label={`Vidas: ${lives}`}>
          {Array.from({ length: START_LIVES }).map((_, i) => (
            <Heart
              key={i}
              className={cn('size-7 stroke-foreground transition-colors', i < lives ? 'fill-accent' : 'fill-muted')}
              strokeWidth={2.5}
            />
          ))}
        </span>
        <span className="sticker-sm rounded-full bg-card px-4 py-1" role="timer" aria-live="off">
          {secondsLeft} s
        </span>
      </div>
      <canvas
        ref={canvasRef}
        aria-label="Zona de juego: mueve a tu personaje de izquierda a derecha para esquivar los meteoros"
        className="sticker aspect-[360/520] w-full max-w-[420px] touch-none rounded-3xl bg-foreground"
      />
      <p className="text-center font-semibold text-muted-foreground">
        Desliza el dedo o el mouse, o usa las flechas ← →
      </p>
    </div>
  )
}
