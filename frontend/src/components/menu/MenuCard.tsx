import { Play, Pencil, Trash2, Clock, Layers } from 'lucide-react'
import type { WorkoutMenu } from '../../types'

interface Props {
  menu: WorkoutMenu
  onSelect: (menu: WorkoutMenu) => void
  onEdit: (menu: WorkoutMenu) => void
  onDelete: (id: number) => void
}

function totalSeconds(menu: WorkoutMenu): number {
  return menu.timerBlocks.reduce((sum, b) => {
    const work = (b.durationSeconds ?? 0) * (b.sets ?? 1)
    const rest = b.timerType === 'INTERVAL' ? (b.restSeconds ?? 0) * (b.sets ?? 1) : 0
    return sum + work + rest
  }, 0)
}

function formatDuration(sec: number): string {
  if (sec === 0) return '—'
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return m > 0 ? `${m}分${s > 0 ? s + '秒' : ''}` : `${s}秒`
}

const TYPE_BADGE: Record<string, { label: string; cls: string }> = {
  COUNTDOWN: { label: 'カウントダウン', cls: 'bg-blue-500/10 text-blue-400' },
  COUNTUP:   { label: 'カウントアップ', cls: 'bg-purple-500/10 text-purple-400' },
  INTERVAL:  { label: 'インターバル',   cls: 'bg-amber-500/10 text-amber-400' },
}

export function MenuCard({ menu, onSelect, onEdit, onDelete }: Props) {
  return (
    <div className="bg-surface-card border border-gray-800 rounded-2xl p-4 hover:border-gray-700 transition-all group animate-fade-in">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-white text-base truncate">{menu.name}</h3>
          {menu.description && (
            <p className="text-xs text-gray-500 mt-0.5 truncate">{menu.description}</p>
          )}
        </div>
      </div>

      {/* 統計 */}
      <div className="flex gap-3 mb-3 text-xs text-gray-500">
        <span className="flex items-center gap-1">
          <Layers size={12} />
          {menu.timerBlocks.length} ブロック
        </span>
        <span className="flex items-center gap-1">
          <Clock size={12} />
          {formatDuration(totalSeconds(menu))}
        </span>
      </div>

      {/* ブロックタイプバッジ */}
      {menu.timerBlocks.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-4">
          {[...new Set(menu.timerBlocks.map(b => b.timerType))].map(t => {
            const badge = TYPE_BADGE[t]
            return (
              <span key={t} className={`px-2 py-0.5 rounded-full text-xs font-medium ${badge.cls}`}>
                {badge.label}
              </span>
            )
          })}
        </div>
      )}

      {/* アクションボタン */}
      <div className="flex gap-2">
        <button
          onClick={() => onSelect(menu)}
          className="flex-1 flex items-center justify-center gap-2 py-2 bg-accent/10 text-accent hover:bg-accent hover:text-white rounded-xl text-sm font-medium transition-all"
        >
          <Play size={14} fill="currentColor" />
          スタート
        </button>
        <button
          onClick={() => onEdit(menu)}
          className="p-2 text-gray-500 hover:text-white hover:bg-surface-elevated rounded-xl transition-colors"
          title="編集"
        >
          <Pencil size={15} />
        </button>
        <button
          onClick={() => onDelete(menu.id)}
          className="p-2 text-gray-500 hover:text-danger hover:bg-red-500/10 rounded-xl transition-colors"
          title="削除"
        >
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  )
}
