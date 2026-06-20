import { ref, reactive } from 'vue'
import type { PlayerState, PoleState, BarState, GameConfig } from '@/types/game'
import { GAME_CONFIG, PLAYER_CONFIG, BAR_CONFIG, GROUND_Y } from '@/utils/constants'

export function usePhysics() {
  const config = reactive<GameConfig>({ ...GAME_CONFIG })

  const player = reactive<PlayerState>({
    x: PLAYER_CONFIG.startX,
    y: GROUND_Y - PLAYER_CONFIG.height,
    vx: 0,
    vy: 0,
    angle: 0,
    height: PLAYER_CONFIG.height,
    width: PLAYER_CONFIG.width,
  })

  const pole = reactive<PoleState>({
    x: 0,
    angle: -70,
    bendAmount: 0,
    length: config.poleLength,
    thickness: 8,
    planted: false,
  })

  const bar = reactive<BarState>({
    x: BAR_CONFIG.x,
    y: GROUND_Y - config.initialBarHeight,
    width: BAR_CONFIG.width,
    height: BAR_CONFIG.height,
    fallen: false,
    fallVy: 0,
    fallVx: 0,
    fallAngle: 0,
  })

  const bendPhase = ref(0)

  function resetPlayer() {
    player.x = PLAYER_CONFIG.startX
    player.y = GROUND_Y - PLAYER_CONFIG.height
    player.vx = 0
    player.vy = 0
    player.angle = 0
  }

  function resetPole() {
    pole.x = 0
    pole.angle = -70
    pole.bendAmount = 0
    pole.planted = false
    pole.length = config.poleLength
  }

  function resetBar(height: number) {
    bar.x = BAR_CONFIG.x
    bar.y = GROUND_Y - height
    bar.width = BAR_CONFIG.width
    bar.height = BAR_CONFIG.height
    bar.fallen = false
    bar.fallVy = 0
    bar.fallVx = 0
    bar.fallAngle = 0
  }

  function updateRunning(dt: number) {
    if (player.vx < config.maxRunSpeed) {
      player.vx += config.runAcceleration * dt
      if (player.vx > config.maxRunSpeed) {
        player.vx = config.maxRunSpeed
      }
    }
    player.x += player.vx * dt
  }

  function plantPole() {
    pole.x = player.x + player.width * 0.5
    pole.planted = true
    pole.angle = -80
    pole.bendAmount = 0
    bendPhase.value = 0
  }

  function updateBending(dt: number) {
    bendPhase.value += dt * config.poleStiffness

    const phase = bendPhase.value
    const bendFactor = Math.sin(Math.min(phase * 0.5, Math.PI))
    pole.bendAmount = bendFactor * 0.5

    const angleProgress = Math.min(phase * 0.4, 1)
    pole.angle = -80 + angleProgress * 70

    const effectiveLength = pole.length * (1 - pole.bendAmount * 0.3)
    const poleTopX = pole.x + Math.sin((pole.angle * Math.PI) / 180) * effectiveLength
    const poleTopY = GROUND_Y - Math.cos((pole.angle * Math.PI) / 180) * effectiveLength

    player.x = poleTopX - player.width * 0.5
    player.y = poleTopY - player.height * 0.3
    player.angle = pole.angle + 90
  }

  function launchPlayer() {
    const effectiveLength = pole.length * (1 - pole.bendAmount * 0.3)
    const rawLaunchAngle = pole.angle + 90
    const launchAngle = Math.max(15, Math.min(85, rawLaunchAngle))

    const baseSpeed = player.vx
    const elasticEnergy = pole.bendAmount * config.launchBoost * 500

    const angleRad = (launchAngle * Math.PI) / 180
    player.vx = Math.cos(angleRad) * baseSpeed * 0.6 + Math.cos(angleRad) * elasticEnergy * 0.002
    player.vy = -Math.sin(angleRad) * elasticEnergy * 0.003 - baseSpeed * 0.3

    if (player.vx < 50) {
      player.vx = 50
    }
    if (player.vy > -200) {
      player.vy = -400
    }

    player.x = pole.x + Math.sin((pole.angle * Math.PI) / 180) * effectiveLength - player.width * 0.5
    player.y = GROUND_Y - Math.cos((pole.angle * Math.PI) / 180) * effectiveLength - player.height * 0.3
  }

  function updateFlying(dt: number) {
    player.vy += config.gravity * dt
    player.x += player.vx * dt
    player.y += player.vy * dt

    const angleRad = Math.atan2(player.vy, player.vx)
    player.angle = (angleRad * 180) / Math.PI + 90
  }

  function checkBarCollision(): boolean {
    if (bar.fallen) return false

    const playerLeft = player.x
    const playerRight = player.x + player.width
    const playerTop = player.y
    const playerBottom = player.y + player.height

    const barLeft = bar.x - bar.width * 0.5
    const barRight = bar.x + bar.width * 0.5
    const barTop = bar.y
    const barBottom = bar.y + bar.height

    const horizontalOverlap = playerRight > barLeft && playerLeft < barRight
    const verticalOverlap = playerBottom > barTop && playerTop < barBottom

    if (horizontalOverlap && verticalOverlap) {
      return true
    }

    return false
  }

  function knockBar() {
    bar.fallen = true
    bar.fallVy = -50
    bar.fallVx = player.vx * 0.3
    bar.fallAngle = 0
  }

  function updateBarFall(dt: number) {
    if (!bar.fallen) return

    bar.fallVy += config.gravity * dt
    bar.y += bar.fallVy * dt
    bar.x += bar.fallVx * dt
    bar.fallAngle += 180 * dt

    if (bar.y > GROUND_Y - bar.height) {
      bar.y = GROUND_Y - bar.height
      bar.fallVy = 0
      bar.fallVx = 0
    }
  }

  function checkLanded(): boolean {
    return player.y >= GROUND_Y - player.height
  }

  function landPlayer() {
    player.y = GROUND_Y - player.height
    player.vy = 0
    player.vx = 0
    player.angle = 0
  }

  function isPastBar(): boolean {
    return player.x > bar.x + bar.width * 0.5 + player.width
  }

  return {
    player,
    pole,
    bar,
    config,
    bendPhase,
    resetPlayer,
    resetPole,
    resetBar,
    updateRunning,
    plantPole,
    updateBending,
    launchPlayer,
    updateFlying,
    checkBarCollision,
    knockBar,
    updateBarFall,
    checkLanded,
    landPlayer,
    isPastBar,
  }
}
