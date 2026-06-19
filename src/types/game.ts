export enum GameState {
  IDLE = 'idle',
  READY = 'ready',
  RUNNING = 'running',
  PLANTING = 'planting',
  BENDING = 'bending',
  LAUNCHING = 'launching',
  FLYING = 'flying',
  FALLING = 'falling',
  SUCCESS = 'success',
  FAIL = 'fail',
}

export interface PlayerState {
  x: number
  y: number
  vx: number
  vy: number
  angle: number
  height: number
  width: number
}

export interface PoleState {
  x: number
  angle: number
  bendAmount: number
  length: number
  thickness: number
  planted: boolean
}

export interface BarState {
  x: number
  y: number
  width: number
  height: number
  fallen: boolean
  fallVy: number
  fallVx: number
  fallAngle: number
}

export interface GameConfig {
  gravity: number
  runAcceleration: number
  maxRunSpeed: number
  poleLength: number
  poleStiffness: number
  launchBoost: number
  barHeightIncrement: number
  initialBarHeight: number
  groundY: number
}

export interface GameStats {
  currentHeight: number
  bestHeight: number
  attempts: number
  successCount: number
}
