<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useGameEngine } from '@/composables/useGameEngine'
import { GameState } from '@/types/game'
import { CANVAS_WIDTH, CANVAS_HEIGHT, COLORS, GROUND_Y, BAR_CONFIG } from '@/utils/constants'

const canvasRef = ref<HTMLCanvasElement | null>(null)
const game = useGameEngine()
const showStartScreen = ref(true)

let renderAnimationId: number | null = null

function drawBackground(ctx: CanvasRenderingContext2D) {
  const gradient = ctx.createLinearGradient(0, 0, 0, GROUND_Y)
  gradient.addColorStop(0, COLORS.skyTop)
  gradient.addColorStop(1, COLORS.skyBottom)
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, CANVAS_WIDTH, GROUND_Y)

  ctx.fillStyle = COLORS.cloud
  drawCloud(ctx, 100, 80, 1)
  drawCloud(ctx, 350, 50, 0.8)
  drawCloud(ctx, 600, 100, 1.2)
  drawCloud(ctx, 780, 60, 0.7)

  ctx.fillStyle = COLORS.ground
  ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_Y)

  ctx.fillStyle = COLORS.groundDark
  ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, 6)
}

function drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  ctx.beginPath()
  ctx.arc(0, 0, 25, 0, Math.PI * 2)
  ctx.arc(30, -10, 30, 0, Math.PI * 2)
  ctx.arc(60, 0, 25, 0, Math.PI * 2)
  ctx.arc(30, 10, 20, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function drawRunway(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = COLORS.runway
  ctx.fillRect(0, GROUND_Y - 4, BAR_CONFIG.x + BAR_CONFIG.width * 0.5 + 100, 4)

  ctx.strokeStyle = COLORS.runwayDark
  ctx.lineWidth = 2
  ctx.setLineDash([15, 10])
  ctx.beginPath()
  ctx.moveTo(0, GROUND_Y - 2)
  ctx.lineTo(BAR_CONFIG.x + BAR_CONFIG.width * 0.5 + 100, GROUND_Y - 2)
  ctx.stroke()
  ctx.setLineDash([])
}

function drawStandards(ctx: CanvasRenderingContext2D) {
  const barY = game.physics.bar.y
  const leftX = BAR_CONFIG.x - BAR_CONFIG.width * 0.5 - 20
  const rightX = BAR_CONFIG.x + BAR_CONFIG.width * 0.5 + 20

  ctx.fillStyle = COLORS.standDark
  ctx.fillRect(leftX - 8, GROUND_Y - 250, 16, 250)
  ctx.fillRect(rightX - 8, GROUND_Y - 250, 16, 250)

  ctx.fillStyle = COLORS.stand
  ctx.fillRect(leftX - 5, GROUND_Y - 250, 10, 250)
  ctx.fillRect(rightX - 5, GROUND_Y - 250, 10, 250)

  ctx.fillStyle = COLORS.standDark
  ctx.fillRect(leftX - 15, GROUND_Y - 8, 30, 8)
  ctx.fillRect(rightX - 15, GROUND_Y - 8, 30, 8)

  if (!game.physics.bar.fallen) {
    drawBar(ctx, BAR_CONFIG.x, barY + game.physics.bar.height * 0.5, 0)
  } else {
    drawBar(ctx, game.physics.bar.x, game.physics.bar.y + game.physics.bar.height * 0.5, game.physics.bar.fallAngle)
  }
}

function drawBar(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate((angle * Math.PI) / 180)

  const barWidth = BAR_CONFIG.width
  const barHeight = BAR_CONFIG.height

  ctx.fillStyle = COLORS.barDark
  ctx.fillRect(-barWidth * 0.5, -barHeight * 0.5, barWidth, barHeight)

  ctx.fillStyle = COLORS.bar
  ctx.fillRect(-barWidth * 0.5, -barHeight * 0.5 + 1, barWidth, barHeight - 3)

  ctx.fillStyle = COLORS.barDark
  ctx.beginPath()
  ctx.arc(-barWidth * 0.5, 0, barHeight * 0.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(barWidth * 0.5, 0, barHeight * 0.5, 0, Math.PI * 2)
  ctx.fill()

  ctx.restore()
}

function drawPole(ctx: CanvasRenderingContext2D) {
  const { pole, player } = game.physics

  if (!pole.planted) {
    const startX = player.x + player.width * 0.5
    const startY = player.y + player.height * 0.3
    const angle = (pole.angle * Math.PI) / 180

    ctx.save()
    ctx.translate(startX, startY)
    ctx.rotate(angle + Math.PI * 0.5)

    ctx.fillStyle = COLORS.poleDark
    ctx.fillRect(-pole.thickness * 0.5, 0, pole.thickness, pole.length)

    ctx.fillStyle = COLORS.pole
    ctx.fillRect(-pole.thickness * 0.5 + 1, 0, pole.thickness - 3, pole.length)

    ctx.restore()
    return
  }

  const effectiveLength = pole.length * (1 - pole.bendAmount * 0.3)
  const angleRad = (pole.angle * Math.PI) / 180

  ctx.save()
  ctx.translate(pole.x, GROUND_Y)
  ctx.rotate(angleRad)

  if (pole.bendAmount > 0.01) {
    const bend = pole.bendAmount * pole.length * 0.15
    ctx.fillStyle = COLORS.poleDark
    ctx.beginPath()
    ctx.moveTo(-pole.thickness * 0.5, 0)
    ctx.quadraticCurveTo(bend, -effectiveLength * 0.5, -pole.thickness * 0.5, -effectiveLength)
    ctx.lineTo(pole.thickness * 0.5, -effectiveLength)
    ctx.quadraticCurveTo(bend + pole.thickness, -effectiveLength * 0.5, pole.thickness * 0.5, 0)
    ctx.closePath()
    ctx.fill()

    ctx.fillStyle = COLORS.pole
    ctx.beginPath()
    ctx.moveTo(-pole.thickness * 0.5 + 2, 0)
    ctx.quadraticCurveTo(bend + 2, -effectiveLength * 0.5, -pole.thickness * 0.5 + 2, -effectiveLength)
    ctx.lineTo(pole.thickness * 0.5 - 2, -effectiveLength)
    ctx.quadraticCurveTo(bend + pole.thickness - 2, -effectiveLength * 0.5, pole.thickness * 0.5 - 2, 0)
    ctx.closePath()
    ctx.fill()
  } else {
    ctx.fillStyle = COLORS.poleDark
    ctx.fillRect(-pole.thickness * 0.5, -effectiveLength, pole.thickness, effectiveLength)

    ctx.fillStyle = COLORS.pole
    ctx.fillRect(-pole.thickness * 0.5 + 1, -effectiveLength, pole.thickness - 3, effectiveLength)
  }

  ctx.fillStyle = COLORS.poleDark
  ctx.beginPath()
  ctx.arc(0, -effectiveLength, pole.thickness * 0.5, 0, Math.PI * 2)
  ctx.fill()

  ctx.restore()
}

function drawPlayer(ctx: CanvasRenderingContext2D, time: number) {
  const { player, gameState } = { ...game.physics, gameState: game.gameState.value }

  ctx.save()
  ctx.translate(player.x + player.width * 0.5, player.y + player.height * 0.5)
  ctx.rotate((player.angle * Math.PI) / 180)

  const w = player.width
  const h = player.height

  let bobOffset = 0
  if (gameState === GameState.RUNNING) {
    bobOffset = Math.sin(time * 0.015) * 3
  }

  ctx.fillStyle = COLORS.playerDark
  ctx.beginPath()
  ctx.ellipse(0, bobOffset, w * 0.5, h * 0.45, 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = COLORS.player
  ctx.beginPath()
  ctx.ellipse(-1, bobOffset, w * 0.5 - 2, h * 0.45 - 2, 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#FFE0B2'
  ctx.beginPath()
  ctx.arc(0, -h * 0.35 + bobOffset, w * 0.45, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#FFCCBC'
  ctx.beginPath()
  ctx.arc(-1, -h * 0.35 + bobOffset, w * 0.4 - 1, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#333'
  ctx.beginPath()
  ctx.arc(4, -h * 0.38 + bobOffset, 2, 0, Math.PI * 2)
  ctx.fill()

  if (gameState === GameState.RUNNING) {
    const legSwing = Math.sin(time * 0.02) * 15
    const armSwing = Math.sin(time * 0.02 + Math.PI) * 12

    ctx.strokeStyle = COLORS.playerDark
    ctx.lineWidth = 6
    ctx.lineCap = 'round'

    ctx.beginPath()
    ctx.moveTo(-5, h * 0.2 + bobOffset)
    ctx.lineTo(-8 + legSwing * 0.3, h * 0.45 + bobOffset + Math.abs(legSwing) * 0.1)
    ctx.stroke()

    ctx.beginPath()
    ctx.moveTo(5, h * 0.2 + bobOffset)
    ctx.lineTo(8 - legSwing * 0.3, h * 0.45 + bobOffset + Math.abs(legSwing) * 0.1)
    ctx.stroke()

    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.moveTo(-w * 0.4, -h * 0.1 + bobOffset)
    ctx.lineTo(-w * 0.55 + armSwing * 0.2, h * 0.05 + bobOffset)
    ctx.stroke()

    ctx.beginPath()
    ctx.moveTo(w * 0.4, -h * 0.1 + bobOffset)
    ctx.lineTo(w * 0.55 - armSwing * 0.2, h * 0.05 + bobOffset)
    ctx.stroke()
  } else {
    ctx.strokeStyle = COLORS.playerDark
    ctx.lineWidth = 6
    ctx.lineCap = 'round'

    ctx.beginPath()
    ctx.moveTo(-4, h * 0.2 + bobOffset)
    ctx.lineTo(-6, h * 0.45 + bobOffset)
    ctx.stroke()

    ctx.beginPath()
    ctx.moveTo(4, h * 0.2 + bobOffset)
    ctx.lineTo(6, h * 0.45 + bobOffset)
    ctx.stroke()

    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.moveTo(-w * 0.4, -h * 0.15 + bobOffset)
    ctx.lineTo(-w * 0.5, -h * 0.05 + bobOffset)
    ctx.stroke()

    ctx.beginPath()
    ctx.moveTo(w * 0.4, -h * 0.15 + bobOffset)
    ctx.lineTo(w * 0.55, -h * 0.25 + bobOffset)
    ctx.stroke()
  }

  ctx.restore()
}

function drawHeightMarker(ctx: CanvasRenderingContext2D) {
  const barY = game.physics.bar.y
  const height = GROUND_Y - barY
  const heightText = (height / 100).toFixed(2) + 'm'

  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)'
  ctx.font = 'bold 14px sans-serif'
  ctx.textAlign = 'left'
  ctx.fillText(heightText, BAR_CONFIG.x + BAR_CONFIG.width * 0.5 + 30, barY + 5)
}

function drawUI(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)'
  ctx.font = 'bold 20px sans-serif'
  ctx.textAlign = 'left'
  ctx.fillText(`高度: ${game.displayHeight.value}m`, 20, 35)
  ctx.fillText(`纪录: ${game.displayBest.value}m`, 20, 65)

  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)'
  ctx.font = 'bold 18px sans-serif'
  ctx.textAlign = 'right'
  ctx.fillText(`成功: ${game.stats.successCount}`, CANVAS_WIDTH - 20, 35)
  ctx.fillText(`尝试: ${game.stats.attempts}`, CANVAS_WIDTH - 20, 65)

  ctx.fillStyle = game.gameState.value === GameState.SUCCESS ? '#4CAF50' :
    game.gameState.value === GameState.FAIL ? '#f44336' :
    'rgba(0, 0, 0, 0.7)'
  ctx.font = 'bold 24px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(game.stateMessage.value, CANVAS_WIDTH * 0.5, 45)
}

function drawSuccessParticles(ctx: CanvasRenderingContext2D, time: number) {
  if (game.gameState.value !== GameState.SUCCESS) return

  const particleCount = 20
  const colors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#95E1D3', '#F38181']

  for (let i = 0; i < particleCount; i++) {
    const angle = (i / particleCount) * Math.PI * 2 + time * 0.001
    const radius = 50 + Math.sin(time * 0.003 + i) * 20
    const x = BAR_CONFIG.x + Math.cos(angle) * radius
    const y = game.physics.bar.y - 30 + Math.sin(angle * 1.5) * 30
    const size = 4 + Math.sin(time * 0.005 + i * 2) * 2

    ctx.fillStyle = colors[i % colors.length]
    ctx.beginPath()
    ctx.arc(x, y, size, 0, Math.PI * 2)
    ctx.fill()
  }
}

function render() {
  const canvas = canvasRef.value
  if (!canvas) return

  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const time = performance.now()

  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

  drawBackground(ctx)
  drawRunway(ctx)
  drawStandards(ctx)
  drawPole(ctx)
  drawPlayer(ctx, time)
  drawHeightMarker(ctx)
  drawSuccessParticles(ctx, time)

  if (game.gameState.value === GameState.RUNNING) {
    const speedRatio = game.physics.player.vx / game.physics.config.maxRunSpeed
    const barWidth = 150
    const barHeight = 12
    const barX = CANVAS_WIDTH * 0.5 - barWidth * 0.5
    const barY = 80

    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)'
    ctx.fillRect(barX, barY, barWidth, barHeight)

    const gradient = ctx.createLinearGradient(barX, barY, barX + barWidth, barY)
    gradient.addColorStop(0, '#4CAF50')
    gradient.addColorStop(1, '#8BC34A')
    ctx.fillStyle = gradient
    ctx.fillRect(barX, barY, barWidth * speedRatio, barHeight)

    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 2
    ctx.strokeRect(barX, barY, barWidth, barHeight)

    ctx.fillStyle = '#fff'
    ctx.font = 'bold 12px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('速度', CANVAS_WIDTH * 0.5, barY - 5)
  }

  renderAnimationId = requestAnimationFrame(render)
}

function handleKeyDown(e: KeyboardEvent) {
  if (e.code === 'Space' && !e.repeat) {
    e.preventDefault()
    if (showStartScreen.value) {
      showStartScreen.value = false
      game.startGame()
    } else if (game.gameState.value === GameState.READY) {
      game.startRun()
    }
  }
}

function handleKeyUp(e: KeyboardEvent) {
  if (e.code === 'Space') {
    e.preventDefault()
    if (game.gameState.value === GameState.RUNNING) {
      game.releaseRun()
    }
  }
}

function handleNextLevel() {
  game.nextLevel()
}

function handleRetry() {
  game.restartGame()
}

function handleStart() {
  showStartScreen.value = false
  game.startGame()
}

function handleRestart() {
  game.stats.currentHeight = game.physics.config.initialBarHeight
  game.stats.successCount = 0
  game.stats.attempts = 0
  game.resetRound()
}

onMounted(() => {
  window.addEventListener('keydown', handleKeyDown)
  window.addEventListener('keyup', handleKeyUp)
  render()
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown)
  window.removeEventListener('keyup', handleKeyUp)
  if (renderAnimationId) {
    cancelAnimationFrame(renderAnimationId)
  }
  game.stopGame()
})
</script>

<template>
  <div class="game-container">
    <div class="game-wrapper">
      <canvas
        ref="canvasRef"
        :width="CANVAS_WIDTH"
        :height="CANVAS_HEIGHT"
        class="game-canvas"
      />

      <div v-if="showStartScreen" class="overlay start-overlay">
        <div class="overlay-content">
          <h1 class="game-title">🏃‍♂️ 撑杆跳高 🏃‍♂️</h1>
          <p class="game-subtitle">挑战你的极限高度！</p>

          <div class="instructions">
            <h3>游戏说明</h3>
            <ul>
              <li>按住 <kbd>空格键</kbd> 开始助跑</li>
              <li>松开 <kbd>空格键</kbd> 插杆起跳</li>
              <li>掌握时机，越过横杆</li>
              <li>高度会逐步升高，挑战极限！</li>
            </ul>
          </div>

          <button class="start-btn" @click="handleStart">
            开始游戏
          </button>
        </div>
      </div>

      <div v-if="game.gameState.value === GameState.SUCCESS" class="overlay success-overlay">
        <div class="overlay-content">
          <h2 class="success-title">🎉 成功过杆！</h2>
          <p class="success-height">当前高度: {{ game.displayHeight }}m</p>
          <p class="success-best">最高纪录: {{ game.displayBest }}m</p>
          <button class="next-btn" @click="handleNextLevel">
            下一个高度
          </button>
        </div>
      </div>

      <div v-if="game.gameState.value === GameState.FAIL" class="overlay fail-overlay">
        <div class="overlay-content">
          <h2 class="fail-title">😅 失败了</h2>
          <p class="fail-message">别灰心，再试一次！</p>
          <p class="fail-best">最高纪录: {{ game.displayBest }}m</p>
          <div class="fail-buttons">
            <button class="retry-btn" @click="handleRetry">
              重试当前高度
            </button>
            <button class="restart-btn" @click="handleRestart">
              重新开始
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="game-tips">
      <p>💡 提示：助跑越快，弹得越高！在合适的时机松开空格，角度也很重要哦~</p>
    </div>
  </div>
</template>

<style scoped>
.game-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 20px;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.game-wrapper {
  position: relative;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.game-canvas {
  display: block;
  background: #87CEEB;
}

.overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
}

.overlay-content {
  text-align: center;
  padding: 40px 50px;
  background: white;
  border-radius: 20px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
  max-width: 400px;
}

.game-title {
  font-size: 36px;
  font-weight: 800;
  color: #333;
  margin-bottom: 8px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.1);
}

.game-subtitle {
  font-size: 18px;
  color: #666;
  margin-bottom: 24px;
}

.instructions {
  text-align: left;
  background: #f5f5f5;
  padding: 20px;
  border-radius: 12px;
  margin-bottom: 24px;
}

.instructions h3 {
  font-size: 16px;
  color: #333;
  margin-bottom: 12px;
}

.instructions ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.instructions li {
  font-size: 14px;
  color: #555;
  padding: 6px 0;
}

.instructions kbd {
  background: #fff;
  padding: 2px 8px;
  border-radius: 4px;
  border: 1px solid #ccc;
  font-family: monospace;
  font-size: 13px;
  box-shadow: 0 2px 0 #ccc;
}

.start-btn {
  padding: 14px 48px;
  font-size: 20px;
  font-weight: 600;
  color: white;
  background: linear-gradient(135deg, #FF5722 0%, #E64A19 100%);
  border: none;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 4px 15px rgba(255, 87, 34, 0.4);
}

.start-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(255, 87, 34, 0.5);
}

.start-btn:active {
  transform: translateY(0);
}

.success-title {
  font-size: 32px;
  font-weight: 800;
  color: #4CAF50;
  margin-bottom: 16px;
}

.success-height {
  font-size: 24px;
  color: #333;
  margin-bottom: 8px;
}

.success-best {
  font-size: 16px;
  color: #888;
  margin-bottom: 24px;
}

.next-btn {
  padding: 12px 36px;
  font-size: 18px;
  font-weight: 600;
  color: white;
  background: linear-gradient(135deg, #4CAF50 0%, #388E3C 100%);
  border: none;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 4px 15px rgba(76, 175, 80, 0.4);
}

.next-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(76, 175, 80, 0.5);
}

.fail-title {
  font-size: 28px;
  font-weight: 700;
  color: #f44336;
  margin-bottom: 8px;
}

.fail-message {
  font-size: 16px;
  color: #666;
  margin-bottom: 8px;
}

.fail-best {
  font-size: 16px;
  color: #888;
  margin-bottom: 24px;
}

.fail-buttons {
  display: flex;
  gap: 12px;
  justify-content: center;
}

.retry-btn,
.restart-btn {
  padding: 12px 24px;
  font-size: 16px;
  font-weight: 600;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.retry-btn {
  color: white;
  background: linear-gradient(135deg, #2196F3 0%, #1976D2 100%);
  box-shadow: 0 4px 15px rgba(33, 150, 243, 0.4);
}

.retry-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(33, 150, 243, 0.5);
}

.restart-btn {
  color: white;
  background: linear-gradient(135deg, #9E9E9E 0%, #757575 100%);
  box-shadow: 0 4px 15px rgba(158, 158, 158, 0.4);
}

.restart-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(158, 158, 158, 0.5);
}

.game-tips {
  background: rgba(255, 255, 255, 0.9);
  padding: 12px 24px;
  border-radius: 10px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.game-tips p {
  margin: 0;
  font-size: 14px;
  color: #555;
}

@media (max-width: 950px) {
  .game-wrapper {
    transform: scale(0.8);
    transform-origin: top center;
  }

  .game-container {
    padding: 10px;
  }

  .game-tips {
    margin-top: 20px;
  }
}
</style>
