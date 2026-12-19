import { Blocks, Brain, Calculator, Palette, Rocket, type LucideIcon } from 'lucide-react'
import { DodgeGame } from './games/dodge-game'
import { MathGame } from './games/math-game'
import { MemoryGame } from './games/memory-game'
import { SimonGame } from './games/simon-game'
import { TowerGame } from './games/tower-game'
import type { GameProps } from './types'

export type GameId = 'math' | 'dodge' | 'memory' | 'tower' | 'simon'

export type GameDefinition = {
  id: GameId
  title: string
  skill: string
  blurb: string
  howTo: string[]
  Icon: LucideIcon
  tint: string
  Component: React.ComponentType<GameProps>
}

export const GAMES: GameDefinition[] = [
  {
    id: 'math',
    title: 'Cálculo Veloz',
    skill: 'Cálculo',
    blurb: 'Resuelve las cuentas antes de que se acabe el tiempo.',
    howTo: [
      'Te saldrán 8 operaciones: sumas, restas, multiplicaciones y divisiones.',
      'Elige la respuesta correcta antes de que se vacíe la barra de tiempo.',
      'Puedes equivocarte 2 veces. ¡A la tercera se acaba!',
    ],
    Icon: Calculator,
    tint: 'bg-secondary text-secondary-foreground',
    Component: MathGame,
  },
  {
    id: 'dodge',
    title: 'Lluvia de Meteoros',
    skill: 'Agilidad',
    blurb: 'Esquiva las rocas que caen del cielo durante 25 segundos.',
    howTo: [
      'Mueve a tu personaje de izquierda a derecha con el dedo, el mouse o las flechas.',
      'Si un meteoro te toca, pierdes un corazón. Tienes 3.',
      'Sobrevive 25 segundos para ganar. Cada vez caen más rápido.',
    ],
    Icon: Rocket,
    tint: 'bg-accent text-accent-foreground',
    Component: DodgeGame,
  },
  {
    id: 'memory',
    title: 'Parejas Mágicas',
    skill: 'Memoria',
    blurb: 'Encuentra las 8 parejas de cartas con pocos intentos.',
    howTo: [
      'Voltea dos cartas por turno e intenta encontrar las que son iguales.',
      'Las parejas se quedan descubiertas.',
      'Tienes 20 intentos para encontrar las 8 parejas. ¡Fíjate bien!',
    ],
    Icon: Brain,
    tint: 'bg-primary text-primary-foreground',
    Component: MemoryGame,
  },
  {
    id: 'tower',
    title: 'Torre Gigante',
    skill: 'Construcción',
    blurb: 'Apila 10 bloques sin que se te caiga la torre.',
    howTo: [
      'Un bloque se mueve de lado a lado. Tócalo en el momento justo para soltarlo.',
      'Lo que sobresalga se cae, así que cada vez tendrás un bloque más pequeño.',
      'Llega a 10 pisos para ganar. ¡Si lo alineas perfecto no pierdes nada!',
    ],
    Icon: Blocks,
    tint: 'bg-success text-success-foreground',
    Component: TowerGame,
  },
  {
    id: 'simon',
    title: 'Luces Musicales',
    skill: 'Pensamiento',
    blurb: 'Repite la secuencia de colores y sonidos.',
    howTo: [
      'Mira con atención cómo se encienden los colores.',
      'Cuando te toque, repítelos en el mismo orden.',
      'Cada ronda se agrega un color más. Llega a la ronda 6. Tienes 2 vidas.',
    ],
    Icon: Palette,
    tint: 'bg-secondary text-secondary-foreground',
    Component: SimonGame,
  },
]
