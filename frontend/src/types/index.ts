export type TimerType = 'COUNTDOWN' | 'COUNTUP' | 'INTERVAL'

export interface TimerBlock {
  id?: number
  name: string
  timerType: TimerType
  durationSeconds: number | null
  restSeconds: number | null
  sets: number
  orderIndex: number
}

export interface WorkoutMenu {
  id: number
  name: string
  description: string
  timerBlocks: TimerBlock[]
  createdAt: string
  updatedAt: string
}

export type WorkoutMenuInput = Omit<WorkoutMenu, 'id' | 'createdAt' | 'updatedAt'>

// タイマー実行中の状態
export type TimerPhase = 'idle' | 'work' | 'rest' | 'finished'

export interface ActiveTimerState {
  blockIndex: number
  currentSet: number
  phase: TimerPhase
  secondsLeft: number
  isRunning: boolean
}
