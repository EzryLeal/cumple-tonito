'use client'

import { useState } from 'react'
import { CoinBar, COINS_PER_GAME, GOAL } from './coin-bar'
import { GameShell } from './game-shell'
import { GAMES, type GameId } from './games'
import { HubScreen } from './hub-screen'
import { IntroScreen } from './intro-screen'
import { CodeScreen, GiftScreen, UnlockedScreen } from './reward-screens'

type Screen = 'intro' | 'hub' | 'playing' | 'unlocked' | 'gift' | 'code'

export function GameApp() {
  const [screen, setScreen] = useState<Screen>('intro')
  const [activeId, setActiveId] = useState<GameId | null>(null)
  const [completed, setCompleted] = useState<Set<GameId>>(new Set())

  const coins = completed.size * COINS_PER_GAME
  const activeGame = GAMES.find((game) => game.id === activeId)
  const showCoinBar = screen === 'hub' || screen === 'playing'

  function handleWin() {
    if (!activeId) return
    const next = new Set(completed).add(activeId)
    setCompleted(next)
    setActiveId(null)
    setScreen(next.size * COINS_PER_GAME >= GOAL ? 'unlocked' : 'hub')
  }

  function handleExit() {
    setActiveId(null)
    setScreen('hub')
  }

  function handleRestart() {
    setCompleted(new Set())
    setActiveId(null)
    setScreen('hub')
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:py-10">
      {showCoinBar && <CoinBar coins={coins} />}

      {screen === 'intro' && <IntroScreen onStart={() => setScreen('hub')} />}

      {screen === 'hub' && (
        <HubScreen
          completed={completed}
          onPlay={(id) => {
            setActiveId(id)
            setScreen('playing')
          }}
        />
      )}

      {screen === 'playing' && activeGame && (
        <GameShell key={activeGame.id} game={activeGame} onWin={handleWin} onExit={handleExit} />
      )}

      {screen === 'unlocked' && <UnlockedScreen onClaim={() => setScreen('gift')} />}
      {screen === 'gift' && <GiftScreen onSeeCode={() => setScreen('code')} />}
      {screen === 'code' && <CodeScreen onRestart={handleRestart} />}
    </main>
  )
}
