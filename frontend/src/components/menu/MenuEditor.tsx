import { useState } from 'react'
import { Plus, Trash2, GripVertical, X, Save } from 'lucide-react'
import type { WorkoutMenuInput, TimerBlock, TimerType } from '../../types'

interface Props {
  initial?: WorkoutMenuInput
  onSave: (data: WorkoutMenuInput) => Promise<void>
  onCancel: () => void
}

const TIMER_TYPES: { value: TimerType; label: string; desc: string }[] = [
  { value: 'COUNTDOWN', label: 'カウントダウン', desc: '指定時間から0へ' },
  { value: 'COUNTUP',   label: 'カウントアップ', desc: '0から経過時間を計測' },
  { value: 'INTERVAL',  label: 'インターバル',   desc: '作業→休憩を繰り返す' },
]

const DEFAULT_BLOCK: () => Omit<TimerBlock, 'orderIndex'> = () => ({
  name: '',
  timerType: 'COUNTDOWN',
  durationSeconds: 60,
  restSeconds: 15,
  sets: 3,
})

export function MenuEditor({ initial, onSave, onCancel }: Props) {
  const [name, setName] = useState(initial?.name ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [blocks, setBlocks] = useState<Array<Omit<TimerBlock, 'orderIndex'>>>(
    initial?.timerBlocks ?? []
  )
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const addBlock = () => {
    setBlocks(prev => [...prev, DEFAULT_BLOCK()])
  }

  const removeBlock = (i: number) => {
    setBlocks(prev => prev.filter((_, idx) => idx !== i))
  }

  const updateBlock = (i: number, patch: Partial<Omit<TimerBlock, 'orderIndex'>>) => {
    setBlocks(prev => prev.map((b, idx) => idx === i ? { ...b, ...patch } : b))
  }

  const handleSubmit = async () => {
    if (!name.trim()) { setError('メニュー名を入力してください'); return }
    setSaving(true)
    setError(null)
    try {
      await onSave({
        name: name.trim(),
        description: description.trim(),
        timerBlocks: blocks.map((b, i) => ({ ...b, orderIndex: i })),
      })
    } catch {
      setError('保存に失敗しました')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="animate-slide-up">
      {/* ヘッダー */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-white">
          {initial ? 'メニューを編集' : '新しいメニュー'}
        </h2>
        <button onClick={onCancel} className="p-2 text-gray-400 hover:text-white rounded-lg transition-colors">
          <X size={18} />
        </button>
      </div>

      {error && (
        <div className="mb-4 px-4 py-2.5 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* メニュー基本情報 */}
      <div className="space-y-3 mb-6">
        <div>
          <label className="block text-xs font-mono text-accent-bright uppercase tracking-wider mb-1.5">
            メニュー名 *
          </label>
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="例：朝のHIIT"
            className="w-full px-4 py-2.5 bg-surface-elevated border border-gray-700 rounded-lg text-white placeholder-gray-600 focus:outline-none focus:border-accent transition-colors"
          />
        </div>
        <div>
          <label className="block text-xs font-mono text-accent-bright uppercase tracking-wider mb-1.5">
            説明
          </label>
          <input
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="例：全身トレーニング 20分"
            className="w-full px-4 py-2.5 bg-surface-elevated border border-gray-700 rounded-lg text-white placeholder-gray-600 focus:outline-none focus:border-accent transition-colors"
          />
        </div>
      </div>

      {/* タイマーブロック */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-3">
          <label className="text-xs font-mono text-accent-bright uppercase tracking-wider">
            タイマーブロック
          </label>
          <span className="text-xs text-gray-500">{blocks.length} 個</span>
        </div>

        <div className="space-y-3">
          {blocks.map((block, i) => (
            <div key={i} className="bg-surface-elevated border border-gray-700/50 rounded-xl p-4 space-y-3">
              {/* ブロックヘッダー */}
              <div className="flex items-center gap-2">
                <GripVertical size={14} className="text-gray-600" />
                <span className="text-xs font-mono text-gray-500">BLOCK {i + 1}</span>
                <div className="flex-1" />
                <button onClick={() => removeBlock(i)} className="p-1 text-gray-600 hover:text-danger transition-colors">
                  <Trash2 size={14} />
                </button>
              </div>

              {/* ブロック名 */}
              <input
                value={block.name}
                onChange={e => updateBlock(i, { name: e.target.value })}
                placeholder="例：スクワット"
                className="w-full px-3 py-2 bg-surface border border-gray-700 rounded-lg text-sm text-white placeholder-gray-600 focus:outline-none focus:border-accent transition-colors"
              />

              {/* タイマー種別 */}
              <div className="grid grid-cols-3 gap-1.5">
                {TIMER_TYPES.map(t => (
                  <button
                    key={t.value}
                    onClick={() => updateBlock(i, { timerType: t.value })}
                    className={`px-2 py-2 rounded-lg text-xs font-medium transition-all text-center ${
                      block.timerType === t.value
                        ? 'bg-accent text-white'
                        : 'bg-surface text-gray-400 hover:text-white border border-gray-700'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* タイマー設定 */}
              <div className="grid grid-cols-2 gap-2">
                {block.timerType !== 'COUNTUP' && (
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">作業時間（秒）</label>
                    <input
                      type="number"
                      min={1}
                      value={block.durationSeconds ?? ''}
                      onChange={e => updateBlock(i, { durationSeconds: Number(e.target.value) })}
                      className="w-full px-3 py-2 bg-surface border border-gray-700 rounded-lg text-sm text-white focus:outline-none focus:border-accent transition-colors"
                    />
                  </div>
                )}
                {block.timerType === 'INTERVAL' && (
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">休憩時間（秒）</label>
                    <input
                      type="number"
                      min={1}
                      value={block.restSeconds ?? ''}
                      onChange={e => updateBlock(i, { restSeconds: Number(e.target.value) })}
                      className="w-full px-3 py-2 bg-surface border border-gray-700 rounded-lg text-sm text-white focus:outline-none focus:border-accent transition-colors"
                    />
                  </div>
                )}
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">セット数</label>
                  <input
                    type="number"
                    min={1}
                    value={block.sets ?? 1}
                    onChange={e => updateBlock(i, { sets: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-surface border border-gray-700 rounded-lg text-sm text-white focus:outline-none focus:border-accent transition-colors"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={addBlock}
          className="mt-3 w-full py-2.5 border border-dashed border-gray-700 rounded-xl text-gray-400 hover:text-accent hover:border-accent text-sm flex items-center justify-center gap-2 transition-colors"
        >
          <Plus size={16} />
          ブロックを追加
        </button>
      </div>

      {/* 保存ボタン */}
      <div className="flex gap-3 pt-2">
        <button
          onClick={onCancel}
          className="flex-1 py-2.5 rounded-xl border border-gray-700 text-gray-400 hover:text-white text-sm transition-colors"
        >
          キャンセル
        </button>
        <button
          onClick={handleSubmit}
          disabled={saving}
          className="flex-1 py-2.5 rounded-xl bg-accent text-white text-sm font-medium flex items-center justify-center gap-2 hover:bg-accent-bright disabled:opacity-50 transition-all"
        >
          <Save size={15} />
          {saving ? '保存中...' : '保存する'}
        </button>
      </div>
    </div>
  )
}
