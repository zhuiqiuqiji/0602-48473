import type { GameConfig } from '@/types/game'

export const CANVAS_WIDTH = 900
export const CANVAS_HEIGHT = 550
export const GROUND_Y = 480

export const GAME_CONFIG: GameConfig = {
  gravity: 1500,
  runAcceleration: 450,
  maxRunSpeed: 380,
  poleLength: 220,
  poleStiffness: 3.5,
  launchBoost: 1.8,
  barHeightIncrement: 15,
  initialBarHeight: 180,
  groundY: GROUND_Y,
}

export const PLAYER_CONFIG = {
  startX: 80,
  width: 24,
  height: 60,
}

export const BAR_CONFIG = {
  x: 620,
  width: 140,
  height: 8,
}

export const COLORS = {
  skyTop: '#87CEEB',
  skyBottom: '#E0F6FF',
  ground: '#7CB342',
  groundDark: '#558B2F',
  runway: '#9E9E9E',
  runwayDark: '#757575',
  player: '#FF5722',
  playerDark: '#E64A19',
  pole: '#8D6E63',
  poleDark: '#5D4037',
  bar: '#FFC107',
  barDark: '#FF8F00',
  stand: '#9E9E9E',
  standDark: '#616161',
  cloud: '#FFFFFF',
}
