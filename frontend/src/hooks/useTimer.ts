import { useState, useEffect, useCallback, useRef } from 'react'
import type { WorkoutMenu, ActiveTimerState, TimerPhase } from '../types'

const DEFAULT_STATE: ActiveTimerState = {
  blockIndex: 0,
  currentSet: 1,
  phase: 'idle',
  secondsLeft: 0,
  isRunning: false,
}

export function useTimer(menu: WorkoutMenu | null) {
  const [state, setState] = useState<ActiveTimerState>(DEFAULT_STATE)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const countupRef = useRef<number>(0) // カウントアップ用の経過秒数

  const currentBlock = menu?.timerBlocks[state.blockIndex] ?? null

  const stop = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  const reset = useCallback(() => {
    stop()
    countupRef.current = 0
    setState(DEFAULT_STATE)
  }, [stop])

  // 次のステップへ進む
  const advance = useCallback(() => {
    if (!menu) return

    setState(prev => {
      const block = menu.timerBlocks[prev.blockIndex]
      if (!block) return { ...prev, phase: 'finished' as TimerPhase, isRunning: false }

      const totalSets = block.sets ?? 1

      // インターバルの場合：work → rest → 次のセット
      if (block.timerType === 'INTERVAL' && prev.phase === 'work') {
        return {
          ...prev,
          phase: 'rest' as TimerPhase,
          secondsLeft: block.restSeconds ?? 10,
        }
      }

      // セットが残っている
      if (prev.currentSet < totalSets) {
        const nextPhase: TimerPhase = block.timerType === 'INTERVAL' ? 'work' : prev.phase
        return {
          ...prev,
          currentSet: prev.currentSet + 1,
          phase: nextPhase,
          secondsLeft: block.durationSeconds ?? 0,
        }
      }

      // 次のブロックへ
      const nextBlockIndex = prev.blockIndex + 1
      if (nextBlockIndex >= menu.timerBlocks.length) {
        return { ...prev, phase: 'finished' as TimerPhase, isRunning: false }
      }

      const nextBlock = menu.timerBlocks[nextBlockIndex]
      return {
        blockIndex: nextBlockIndex,
        currentSet: 1,
        phase: nextBlock.timerType === 'COUNTUP' ? 'work' : 'work',
        secondsLeft: nextBlock.durationSeconds ?? 0,
        isRunning: true,
      }
    })
  }, [menu])

  // タイマーのティック処理
  useEffect(() => {
    if (!state.isRunning || !currentBlock) return

    stop()

    if (currentBlock.timerType === 'COUNTUP') {
      intervalRef.current = setInterval(() => {
        countupRef.current += 1
        setState(prev => ({ ...prev, secondsLeft: countupRef.current }))
      }, 1000)
    } else {
      intervalRef.current = setInterval(() => {
        setState(prev => {
          if (prev.secondsLeft <= 1) {
            clearInterval(intervalRef.current!)
            intervalRef.current = null
            return prev
          }
          return { ...prev, secondsLeft: prev.secondsLeft - 1 }
        })
      }, 1000)
    }

    return stop
  }, [state.isRunning, state.blockIndex, state.phase, currentBlock, stop])

  // カウントダウンが 0 になったら次へ
  useEffect(() => {
    if (
      state.isRunning &&
      currentBlock?.timerType !== 'COUNTUP' &&
      state.secondsLeft === 0 &&
      state.phase !== 'idle' &&
      state.phase !== 'finished'
    ) {
      advance()
    }
  }, [state.secondsLeft, state.isRunning, state.phase, currentBlock, advance])

  const start = useCallback(() => {
    if (!menu || menu.timerBlocks.length === 0) return
    const first = menu.timerBlocks[0]
    countupRef.current = 0
    setState({
      blockIndex: 0,
      currentSet: 1,
      phase: 'work',
      secondsLeft: first.timerType === 'COUNTUP' ? 0 : (first.durationSeconds ?? 0),
      isRunning: true,
    })
  }, [menu])

  const pause = useCallback(() => {
    stop()
    setState(prev => ({ ...prev, isRunning: false }))
  }, [stop])

  const resume = useCallback(() => {
    setState(prev => ({ ...prev, isRunning: true }))
  }, [])

  const skipBlock = useCallback(() => {
    if (!menu) return
    const nextIndex = state.blockIndex + 1
    if (nextIndex >= menu.timerBlocks.length) {
      setState(prev => ({ ...prev, phase: 'finished', isRunning: false }))
      return
    }
    const nextBlock = menu.timerBlocks[nextIndex]
    countupRef.current = 0
    setState({
      blockIndex: nextIndex,
      currentSet: 1,
      phase: 'work',
      secondsLeft: nextBlock.durationSeconds ?? 0,
      isRunning: true,
    })
  }, [menu, state.blockIndex])

  return { state, currentBlock, start, pause, resume, reset, skipBlock }
}
