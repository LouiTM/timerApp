import { Play, Pause, RotateCcw, SkipForward } from 'lucide-react'
import type { ActiveTimerState, TimerBlock, WorkoutMenu } from '../../types'

interface Props {
  menu: WorkoutMenu
  state: ActiveTimerState
  currentBlock: TimerBlock | null
  onStart: () => void
  onPause: () => void
  onResume: () => void
  onReset: () => void
  onSkip: () => void
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

function getPhaseLabel(block: TimerBlock | null, phase: string): string {
  if (!block) return ''
  if (phase === 'rest') return '休憩'
  switch (block.timerType) {
    case 'COUNTDOWN': return 'カウントダウン'
    case 'COUNTUP':   return 'カウントアップ'
    case 'INTERVAL':  return 'インターバル'
    default: return ''
  }
}

function getPhaseColor(phase: string): string {
  if (phase === 'rest') return 'text-amber-400'
  if (phase === 'finished') return 'text-accent-bright'
  return 'text-work'
}

function getRingColor(phase: string, isRunning: boolean): string {
  if (!isRunning) return 'border-surface-elevated'
  if (phase === 'rest') return 'border-amber-400'
  if (phase === 'finished') return 'border-accent'
  return 'border-work'
}

export function TimerDisplay({ menu, state, currentBlock, onStart, onPause, onResume, onReset, onSkip }: Props) {
  const { phase, isRunning, secondsLeft, blockIndex, currentSet } = state
  const isIdle = phase === 'idle'
  const isFinished = phase === 'finished'
  const totalSets = currentBlock?.sets ?? 1

  return (
    <div className="flex flex-col items-center gap-8 py-8 animate-fade-in">
      {/* ブロック名 */}
      <div className="text-center">
        <p className="text-sm font-mono text-accent-bright uppercase tracking-widest mb-1">
          {isFinished ? 'COMPLETE' : isIdle ? menu.name : getPhaseLabel(currentBlock, phase)}
        </p>
        {!isIdle && !isFinished && (
          <h2 className="text-xl font-semibold text-white">
            {currentBlock?.name}
          </h2>
        )}
        {isIdle && (
          <h2 className="text-xl font-semibold text-gray-400">
            {menu.timerBlocks.length > 0
              ? `${menu.timerBlocks.length} ブロック`
              : 'ブロックがありません'}
          </h2>
        )}
      </div>

      {/* タイマーリング */}
      <div className={`
        relative w-56 h-56 rounded-full border-4 flex items-center justify-center
        transition-colors duration-500
        ${getRingColor(phase, isRunning)}
        ${isRunning ? 'animate-pulse-ring' : ''}
      `}>
        <div className="text-center">
          {isFinished ? (
            <span className="text-5xl font-mono font-bold text-accent-bright">🎉</span>
          ) : (
            <span className={`text-5xl font-mono font-bold transition-colors duration-300 ${getPhaseColor(phase)}`}>
              {isIdle ? '00:00' : formatTime(secondsLeft)}
            </span>
          )}
          {!isIdle && !isFinished && currentBlock?.timerType !== 'COUNTUP' && (
            <p className="text-sm text-gray-400 mt-1 font-mono">
              SET {currentSet} / {totalSets}
            </p>
          )}
        </div>
      </div>

      {/* ブロック進捗 */}
      {!isIdle && (
        <div className="flex gap-2">
          {menu.timerBlocks.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 w-8 rounded-full transition-colors duration-300 ${
                i < blockIndex ? 'bg-accent' :
                i === blockIndex ? 'bg-work' :
                'bg-surface-elevated'
              }`}
            />
          ))}
        </div>
      )}

      {/* コントロールボタン */}
      <div className="flex items-center gap-4">
        {/* リセット */}
        <button
          onClick={onReset}
          className="p-3 rounded-full bg-surface-elevated text-gray-400 hover:text-white hover:bg-surface-card transition-all"
          title="リセット"
        >
          <RotateCcw size={20} />
        </button>

        {/* 再生/一時停止/スタート */}
        {isIdle || isFinished ? (
          <button
            onClick={onStart}
            disabled={menu.timerBlocks.length === 0}
            className="p-5 rounded-full bg-accent text-white hover:bg-accent-bright disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-lg shadow-accent/30"
            title="スタート"
          >
            <Play size={28} fill="currentColor" />
          </button>
        ) : isRunning ? (
          <button
            onClick={onPause}
            className="p-5 rounded-full bg-work text-white hover:opacity-80 transition-all shadow-lg shadow-green-500/30"
            title="一時停止"
          >
            <Pause size={28} fill="currentColor" />
          </button>
        ) : (
          <button
            onClick={onResume}
            className="p-5 rounded-full bg-accent text-white hover:bg-accent-bright transition-all shadow-lg shadow-accent/30"
            title="再開"
          >
            <Play size={28} fill="currentColor" />
          </button>
        )}

        {/* スキップ */}
        <button
          onClick={onSkip}
          disabled={isIdle || isFinished}
          className="p-3 rounded-full bg-surface-elevated text-gray-400 hover:text-white hover:bg-surface-card disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          title="次のブロックへ"
        >
          <SkipForward size={20} />
        </button>
      </div>

      {/* ブロックリスト（進捗表示） */}
      {!isIdle && (
        <div className="w-full max-w-sm space-y-2 mt-2">
          {menu.timerBlocks.map((block, i) => (
            <div
              key={i}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-300 ${
                i === blockIndex && !isFinished
                  ? 'bg-surface-elevated border border-accent/30'
                  : i < blockIndex
                  ? 'opacity-40'
                  : 'opacity-60'
              }`}
            >
              <div className={`w-2 h-2 rounded-full ${
                i < blockIndex ? 'bg-accent' :
                i === blockIndex && !isFinished ? 'bg-work animate-pulse' :
                'bg-gray-600'
              }`} />
              <span className="text-sm text-gray-300 flex-1">{block.name}</span>
              <span className="text-xs font-mono text-gray-500">
                {block.timerType === 'COUNTUP' ? '∞' : formatTime(block.durationSeconds ?? 0)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
