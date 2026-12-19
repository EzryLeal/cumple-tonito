'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowDownToLine } from 'lucide-react'
import { ChunkyButton } from '../chunky-button'
import type { GameProps } from '../types'

const WIDTH = 360
const HEIGHT = 520
const BLOCK_H = 30
const BASE_Y = HEIGHT - 44
const START_W = 150
const GOAL_FLOORS = 10
const INK = '#1b2a4e'
const COLORS = ['#ff5c58', '#3478f6', '#ffc72c', '#2dbe6c']

type Block = { x: number; w: number }
type Debris = { x: number; y: number; w: number; vy: number; color: string }
type Pop = { text: string; x: number; y: number; life: number }

export function TowerGame({ onEnd }: GameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const dropRef = useRef<() => void>(() => {})
  const onEndRef = useRef(onEnd)
  const [floors, setFloors] = useState(0)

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

    const placed: Block[] = [{ x: (WIDTH - START_W) / 2, w: START_W }]
    const debris: Debris[] = []
    const pops: Pop[] = []
    let moving = { x: 0, w: START_W, dir: 1 }
    let camY = 0
    let finished = false
    let frame = 0
    let last = performance.now()
    let endTimer: ReturnType<typeof setTimeout> | null = null

    const levelY = (level: number) => BASE_Y - level * BLOCK_H
    const colorOf = (level: number) => COLORS[level % COLORS.length]
    const speedFor = (level: number) => Math.min(320, 120 + level * 22)

    function finish(won: boolean) {
      finished = true
      endTimer = setTimeout(() => onEndRef.current(won), 900)
    }

    function drop() {
      if (finished) return
      const level = placed.length
      const prev = placed[level - 1]
      const left = Math.max(moving.x, prev.x)
      const right = Math.min(moving.x + moving.w, prev.x + prev.w)
      const overlap = right - left
      const y = levelY(level)

      if (overlap <= 6) {
        debris.push({ x: moving.x, y, w: moving.w, vy: 0, color: colorOf(level) })
        finish(false)
        moving = { ...moving, w: 0 }
        return
      }

      const perfect = Math.abs(moving.x - prev.x) <= 5
      let landed: Block
      if (perfect) {
        landed = { x: prev.x, w: prev.w }
        pops.push({ text: '¡Perfecto!', x: WIDTH / 2, y: y - 10, life: 1 })
      } else {
        landed = { x: left, w: overlap }
        if (moving.x < prev.x) {
          debris.push({ x: moving.x, y, w: prev.x - moving.x, vy: 0, color: colorOf(level) })
        } else {
          debris.push({ x: prev.x + prev.w, y, w: moving.x + moving.w - (prev.x + prev.w), vy: 0, color: colorOf(level) })
        }
      }
      placed.push(landed)
      setFloors(level)

      if (level >= GOAL_FLOORS) {
        moving = { ...moving, w: 0 }
        pops.push({ text: '¡Torre completa!', x: WIDTH / 2, y: y - 40, life: 1.6 })
        finish(true)
        return
      }
      const fromLeft = level % 2 === 0
      moving = { x: fromLeft ? 0 : WIDTH - landed.w, w: landed.w, dir: fromLeft ? 1 : -1 }
    }

    dropRef.current = drop

    const onPointerDown = (e: PointerEvent) => {
      e.preventDefault()
      drop()
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement | null)?.tagName === 'BUTTON') return
      if (e.code === 'Space' || e.key === 'ArrowDown') {
        e.preventDefault()
        drop()
      }
    }
    canvas.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)

    function drawBlock(x: number, y: number, w: number, color: string) {
      ctx!.fillStyle = color
      ctx!.strokeStyle = INK
      ctx!.lineWidth = 3
      ctx!.beginPath()
      ctx!.roundRect(x, y - BLOCK_H, w, BLOCK_H, 6)
      ctx!.fill()
      ctx!.stroke()
      ctx!.fillStyle = 'rgba(255,255,255,0.35)'
      ctx!.fillRect(x + 6, y - BLOCK_H + 5, Math.max(0, w - 12), 4)
    }

    function loop(now: number) {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now

      const level = placed.length
      if (!finished) {
        moving.x += moving.dir * speedFor(level) * dt
        if (moving.x <= 0) {
          moving.x = 0
          moving.dir = 1
        } else if (moving.x + moving.w >= WIDTH) {
          moving.x = WIDTH - moving.w
          moving.dir = -1
        }
      }

      const camTarget = Math.max(0, (level - 6) * BLOCK_H)
      camY += (camTarget - camY) * Math.min(1, dt * 6)

      for (const d of debris) {
        d.vy += 900 * dt
        d.y += d.vy * dt
      }
      for (let i = debris.length - 1; i >= 0; i--) if (debris[i].y > HEIGHT + camY + 100) debris.splice(i, 1)
      for (const p of pops) {
        p.life -= dt
        p.y -= 30 * dt
      }
      for (let i = pops.length - 1; i >= 0; i--) if (pops[i].life <= 0) pops.splice(i, 1)

      ctx!.fillStyle = '#e8f5ff'
      ctx!.fillRect(0, 0, WIDTH, HEIGHT)

      ctx!.save()
      ctx!.translate(0, camY)

      const goalY = levelY(GOAL_FLOORS) - BLOCK_H
      ctx!.strokeStyle = INK
      ctx!.lineWidth = 3
      ctx!.setLineDash([10, 8])
      ctx!.beginPath()
      ctx!.moveTo(0, goalY)
      ctx!.lineTo(WIDTH, goalY)
      ctx!.stroke()
      ctx!.setLineDash([])
      ctx!.fillStyle = INK
      ctx!.font = '700 16px Fredoka, sans-serif'
      ctx!.textAlign = 'left'
      ctx!.fillText('META', 10, goalY - 8)

      ctx!.fillStyle = INK
      ctx!.fillRect(0, BASE_Y, WIDTH, HEIGHT)

      placed.forEach((b, i) => drawBlock(b.x, levelY(i), b.w, i === 0 ? INK : colorOf(i)))
      if (moving.w > 0) drawBlock(moving.x, levelY(level), moving.w, colorOf(level))
      for (const d of debris) drawBlock(d.x, d.y, d.w, d.color)

      ctx!.textAlign = 'center'
      ctx!.font = '700 22px Fredoka, sans-serif'
      for (const p of pops) {
        ctx!.globalAlpha = Math.min(1, p.life)
        ctx!.lineWidth = 5
        ctx!.strokeStyle = '#ffffff'
        ctx!.strokeText(p.text, p.x, p.y)
        ctx!.fillStyle = INK
        ctx!.fillText(p.text, p.x, p.y)
      }
      ctx!.globalAlpha = 1
      ctx!.restore()

      frame = requestAnimationFrame(loop)
    }

    frame = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(frame)
      if (endTimer) clearTimeout(endTimer)
      canvas.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex w-full max-w-[420px] items-center justify-between font-display text-lg font-semibold">
        <span className="sticker-sm rounded-full bg-card px-4 py-1">
          Pisos: {floors} / {GOAL_FLOORS}
        </span>
      </div>
      <canvas
        ref={canvasRef}
        aria-label="Zona de juego: toca para soltar el bloque justo encima del anterior"
        className="sticker aspect-[360/520] w-full max-w-[420px] cursor-pointer touch-none rounded-3xl bg-muted"
      />
      <ChunkyButton variant="coral" size="lg" onClick={() => dropRef.current()} className="w-full max-w-[420px]">
        <ArrowDownToLine className="size-6" strokeWidth={2.5} />
        ¡Soltar bloque!
      </ChunkyButton>
      <p className="text-center font-semibold text-muted-foreground">También puedes tocar el juego o pulsar la barra espaciadora</p>
    </div>
  )
}
