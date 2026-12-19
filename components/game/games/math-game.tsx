'use client'

import { useEffect, useRef, useState } from 'react'
import { Heart } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { GameProps } from '../types'

const TOTAL_QUESTIONS = 8
const MAX_MISTAKES = 3
const SECONDS_PER_QUESTION = 12
const TICK_MS = 100

type Question = { text: string; answer: number; options: number[] }

const randomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min

function shuffle<T>(items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function buildQuestion(index: number): Question {
  const easy = index < 2
  const kind = easy ? randomInt(0, 1) : randomInt(0, 3)
  let text = ''
  let answer = 0

  if (kind === 0) {
    const a = randomInt(10, easy ? 40 : 90)
    const b = randomInt(5, easy ? 30 : 60)
    text = `${a} + ${b}`
    answer = a + b
  } else if (kind === 1) {
    const a = randomInt(30, easy ? 70 : 99)
    const b = randomInt(5, 29)
    text = `${a} − ${b}`
    answer = a - b
  } else if (kind === 2) {
    const a = randomInt(2, 9)
    const b = randomInt(2, 10)
    text = `${a} × ${b}`
    answer = a * b
  } else {
    const b = randomInt(2, 9)
    const result = randomInt(2, 10)
    text = `${b * result} ÷ ${b}`
    answer = result
  }

  const wrong = new Set<number>()
  while (wrong.size < 3) {
    const offset = randomInt(1, 10) * (Math.random() < 0.5 ? -1 : 1)
    const candidate = answer + offset
    if (candidate > 0 && candidate !== answer) wrong.add(candidate)
  }
  return { text, answer, options: shuffle([answer, ...wrong]) }
}

export function MathGame({ onEnd }: GameProps) {
  const [questions] = useState(() => Array.from({ length: TOTAL_QUESTIONS }, (_, i) => buildQuestion(i)))
  const [index, setIndex] = useState(0)
  const [correct, setCorrect] = useState(0)
  const [mistakes, setMistakes] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [answered, setAnswered] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(SECONDS_PER_QUESTION)
  const nextTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const question = questions[index]

  useEffect(() => {
    return () => {
      if (nextTimer.current) clearTimeout(nextTimer.current)
    }
  }, [])

  useEffect(() => {
    if (answered) return
    const timer = setInterval(() => setSecondsLeft((s) => s - TICK_MS / 1000), TICK_MS)
    return () => clearInterval(timer)
  }, [answered, index])

  function choose(value: number | null) {
    if (answered) return
    const isRight = value === question.answer
    const nextCorrect = correct + (isRight ? 1 : 0)
    const nextMistakes = mistakes + (isRight ? 0 : 1)

    setPicked(value)
    setAnswered(true)
    setCorrect(nextCorrect)
    setMistakes(nextMistakes)

    nextTimer.current = setTimeout(() => {
      if (nextMistakes >= MAX_MISTAKES) return onEnd(false)
      if (index + 1 >= TOTAL_QUESTIONS) return onEnd(true)
      setIndex(index + 1)
      setPicked(null)
      setAnswered(false)
      setSecondsLeft(SECONDS_PER_QUESTION)
    }, 1000)
  }

  useEffect(() => {
    if (secondsLeft <= 0 && !answered) choose(null)
  })

  const progress = Math.max(0, secondsLeft) / SECONDS_PER_QUESTION

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3 font-display text-lg font-semibold">
        <span>
          Pregunta {index + 1} de {TOTAL_QUESTIONS}
        </span>
        <span className="flex items-center gap-1" aria-label={`Vidas: ${MAX_MISTAKES - mistakes}`}>
          {Array.from({ length: MAX_MISTAKES }).map((_, i) => (
            <Heart
              key={i}
              className={cn(
                'size-7 stroke-foreground transition-colors',
                i < MAX_MISTAKES - mistakes ? 'fill-accent' : 'fill-muted',
              )}
              strokeWidth={2.5}
            />
          ))}
        </span>
      </div>

      <div
        className="h-4 overflow-hidden rounded-full border-[3px] border-foreground bg-card"
        role="progressbar"
        aria-label="Tiempo restante"
        aria-valuemin={0}
        aria-valuemax={SECONDS_PER_QUESTION}
        aria-valuenow={Math.ceil(Math.max(0, secondsLeft))}
      >
        <div
          className={cn('h-full transition-[width] duration-100 ease-linear', progress < 0.3 ? 'bg-accent' : 'bg-success')}
          style={{ width: `${progress * 100}%` }}
        />
      </div>

      <div key={index} className="sticker animate-pop flex min-h-36 items-center justify-center rounded-3xl bg-card p-6">
        <p className="font-display text-6xl font-bold tracking-tight sm:text-7xl" aria-live="polite">
          {question.text} = ?
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {question.options.map((option) => {
          const isAnswer = answered && option === question.answer
          const isWrongPick = answered && picked === option && option !== question.answer
          return (
            <button
              key={option}
              type="button"
              disabled={answered}
              onClick={() => choose(option)}
              className={cn(
                'min-h-20 cursor-pointer rounded-2xl border-[3px] border-foreground font-display text-4xl font-bold shadow-[0_5px_0_0_var(--foreground)] transition-all',
                'hover:-translate-y-0.5 active:translate-y-1 active:shadow-[0_1px_0_0_var(--foreground)]',
                'focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-ring',
                'disabled:cursor-default',
                !answered && 'bg-secondary text-secondary-foreground',
                answered && !isAnswer && !isWrongPick && 'bg-muted text-muted-foreground opacity-70',
                isAnswer && 'bg-success text-success-foreground',
                isWrongPick && 'animate-shake bg-accent text-accent-foreground',
              )}
            >
              {option}
            </button>
          )
        })}
      </div>

      <p className="text-center font-semibold text-muted-foreground">
        Aciertos: {correct} · Necesitas {TOTAL_QUESTIONS - (MAX_MISTAKES - 1)} para ganar
      </p>
    </div>
  )
}
