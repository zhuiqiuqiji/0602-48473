import { ref, reactive, computed } from 'vue'
import { GameState, type GameStats } from '@/types/game'
import { usePhysics } from '@/composables/usePhysics'
import { GAME_CONFIG } from '@/utils/constants'

export function useGameEngine() {
  const physics = usePhysics()
  const gameState = ref<GameState>(GameState.IDLE)
  const isRunning = ref(false)
  const isHoldingRun = ref(false)
  const lastTime = ref(0)
  const animationId = ref<number | null>(null)
  const runHoldTime = ref(0)

  const stats = reactive<GameStats>({
    currentHeight: GAME_CONFIG.initialBarHeight,
    bestHeight: 0,
    attempts: 0,
    successCount: 0,
  })

  const displayHeight = computed(() => {
    const height = stats.currentHeight
    return (height / 100).toFixed(2)
  })

  const displayBest = computed(() => {
    return (stats.bestHeight / 100).toFixed(2)
  })

  const stateMessage = computed(() => {
    switch (gameState.value) {
      case GameState.IDLE:
        return '点击开始游戏'
      case GameState.READY:
        return '按住空格键助跑'
      case GameState.RUNNING:
        return '松开空格起跳！'
      case GameState.BENDING:
      case GameState.LAUNCHING:
        return '腾空！'
      case GameState.FLYING:
        return '飞跃横杆'
      case GameState.SUCCESS:
        return '成功过杆！'
      case GameState.FAIL:
        return '失败了，再试一次！'
      default:
        return ''
    }
  })

  function initGame() {
    stats.currentHeight = GAME_CONFIG.initialBarHeight
    stats.bestHeight = 0
    stats.attempts = 0
    stats.successCount = 0
    resetRound()
  }

  function resetRound() {
    physics.resetPlayer()
    physics.resetPole()
    physics.resetBar(stats.currentHeight)
    gameState.value = GameState.READY
    isHoldingRun.value = false
    runHoldTime.value = 0
  }

  function startGame() {
    initGame()
    gameState.value = GameState.READY
    isRunning.value = true
    lastTime.value = performance.now()
    gameLoop()
  }

  function startRun() {
    if (gameState.value !== GameState.READY) return
    gameState.value = GameState.RUNNING
    isHoldingRun.value = true
  }

  function releaseRun() {
    if (gameState.value !== GameState.RUNNING) return
    isHoldingRun.value = false
    plantPoleAndJump()
  }

  function plantPoleAndJump() {
    gameState.value = GameState.PLANTING
    physics.plantPole()
    gameState.value = GameState.BENDING
  }

  function nextLevel() {
    stats.currentHeight += GAME_CONFIG.barHeightIncrement
    stats.successCount++
    if (stats.currentHeight > stats.bestHeight) {
      stats.bestHeight = stats.currentHeight
    }
    resetRound()
  }

  function gameOver() {
    gameState.value = GameState.FAIL
    stats.attempts++
  }

  function restartGame() {
    stats.attempts++
    resetRound()
  }

  function gameLoop() {
    if (!isRunning.value) return

    const now = performance.now()
    const dt = Math.min((now - lastTime.value) / 1000, 0.05)
    lastTime.value = now

    update(dt)

    animationId.value = requestAnimationFrame(gameLoop)
  }

  function update(dt: number) {
    switch (gameState.value) {
      case GameState.RUNNING:
        if (isHoldingRun.value) {
          runHoldTime.value += dt
        }
        physics.updateRunning(dt)
        break

      case GameState.BENDING:
        physics.updateBending(dt)
        if (physics.bendPhase.value > 2.5) {
          gameState.value = GameState.LAUNCHING
          physics.launchPlayer()
          gameState.value = GameState.FLYING
        }
        break

      case GameState.FLYING:
        physics.updateFlying(dt)

        if (physics.checkBarCollision()) {
          physics.knockBar()
          gameState.value = GameState.FAIL
          stats.attempts++
        }

        if (physics.checkLanded()) {
          physics.landPlayer()
          if (physics.isPastBar() && !physics.bar.fallen) {
            gameState.value = GameState.SUCCESS
            stats.successCount++
            stats.attempts++
            if (stats.currentHeight > stats.bestHeight) {
              stats.bestHeight = stats.currentHeight
            }
          } else if (physics.bar.fallen) {
            gameState.value = GameState.FAIL
            stats.attempts++
          } else {
            gameState.value = GameState.FAIL
            stats.attempts++
          }
        }
        break

      case GameState.SUCCESS:
      case GameState.FAIL:
        physics.updateBarFall(dt)
        break
    }
  }

  function stopGame() {
    isRunning.value = false
    if (animationId.value) {
      cancelAnimationFrame(animationId.value)
      animationId.value = null
    }
  }

  return {
    gameState,
    stats,
    physics,
    displayHeight,
    displayBest,
    stateMessage,
    isHoldingRun,
    runHoldTime,
    startGame,
    startRun,
    releaseRun,
    nextLevel,
    restartGame,
    stopGame,
    resetRound,
  }
}
