import { useState, useEffect, useCallback } from 'react'
import { Plus, ArrowLeft, Dumbbell, RefreshCw } from 'lucide-react'
import { menuApi } from './api/menuApi'
import { useTimer } from './hooks/useTimer'
import { TimerDisplay } from './components/timer/TimerDisplay'
import { MenuCard } from './components/menu/MenuCard'
import { MenuEditor } from './components/menu/MenuEditor'
import type { WorkoutMenu, WorkoutMenuInput } from './types'

type View = 'list' | 'timer' | 'create' | 'edit'

export default function App() {
  const [view, setView] = useState<View>('list')
  const [menus, setMenus] = useState<WorkoutMenu[]>([])
  const [selectedMenu, setSelectedMenu] = useState<WorkoutMenu | null>(null)
  const [editTarget, setEditTarget] = useState<WorkoutMenu | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)

  const { state, currentBlock, start, pause, resume, reset, skipBlock } = useTimer(selectedMenu)

  const fetchMenus = useCallback(async () => {
    setLoading(true)
    setLoadError(false)
    try {
      const data = await menuApi.getAll()
      setMenus(data)
    } catch {
      setLoadError(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchMenus() }, [fetchMenus])

  const handleSelectMenu = (menu: WorkoutMenu) => {
    setSelectedMenu(menu)
    reset()
    setView('timer')
  }

  const handleCreate = async (data: WorkoutMenuInput) => {
    const created = await menuApi.create(data)
    setMenus(prev => [created, ...prev])
    setView('list')
  }

  const handleEdit = async (data: WorkoutMenuInput) => {
    if (!editTarget) return
    const updated = await menuApi.update(editTarget.id, data)
    setMenus(prev => prev.map(m => m.id === updated.id ? updated : m))
    if (selectedMenu?.id === updated.id) setSelectedMenu(updated)
    setView('list')
  }

  const handleDelete = async (id: number) => {
    if (!confirm('このメニューを削除しますか？')) return
    await menuApi.delete(id)
    setMenus(prev => prev.filter(m => m.id !== id))
    if (selectedMenu?.id === id) {
      setSelectedMenu(null)
      if (view === 'timer') setView('list')
    }
  }

  return (
    <div className="min-h-screen bg-surface text-white font-sans">
      {/* ヘッダー */}
      <header className="sticky top-0 z-10 bg-surface/90 backdrop-blur border-b border-gray-800/50">
        <div className="max-w-lg mx-auto px-4 h-14 flex items-center gap-3">
          {view !== 'list' ? (
            <button
              onClick={() => { setView('list'); if (view === 'timer') reset() }}
              className="p-1.5 -ml-1 text-gray-400 hover:text-white transition-colors"
            >
              <ArrowLeft size={20} />
            </button>
          ) : (
            <Dumbbell size={20} className="text-accent" />
          )}

          <h1 className="font-semibold text-base flex-1">
            {view === 'list' && 'Training Timer'}
            {view === 'timer' && selectedMenu?.name}
            {view === 'create' && '新しいメニュー'}
            {view === 'edit' && 'メニューを編集'}
          </h1>

          {view === 'list' && (
            <button
              onClick={() => setView('create')}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-accent text-white rounded-lg text-sm font-medium hover:bg-accent-bright transition-all"
            >
              <Plus size={14} />
              作成
            </button>
          )}
        </div>
      </header>

      {/* メインコンテンツ */}
      <main className="max-w-lg mx-auto px-4 py-6">

        {/* ── メニュー一覧 ── */}
        {view === 'list' && (
          <div>
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-3 text-gray-600">
                <RefreshCw size={24} className="animate-spin" />
                <span className="text-sm">読み込み中...</span>
              </div>
            ) : loadError ? (
              <div className="text-center py-20">
                <p className="text-gray-500 text-sm mb-4">データの取得に失敗しました</p>
                <button
                  onClick={fetchMenus}
                  className="px-4 py-2 bg-surface-elevated text-gray-300 rounded-lg text-sm hover:text-white transition-colors"
                >
                  再試行
                </button>
              </div>
            ) : menus.length === 0 ? (
              <div className="text-center py-20">
                <Dumbbell size={40} className="text-gray-700 mx-auto mb-4" />
                <p className="text-gray-500 text-sm mb-2">メニューがありません</p>
                <p className="text-gray-600 text-xs mb-6">「作成」ボタンからトレーニングメニューを追加してください</p>
                <button
                  onClick={() => setView('create')}
                  className="px-5 py-2.5 bg-accent text-white rounded-xl text-sm font-medium hover:bg-accent-bright transition-all"
                >
                  最初のメニューを作成
                </button>
              </div>
            ) : (
              <div className="grid gap-3">
                {menus.map(menu => (
                  <MenuCard
                    key={menu.id}
                    menu={menu}
                    onSelect={handleSelectMenu}
                    onEdit={m => { setEditTarget(m); setView('edit') }}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── タイマー画面 ── */}
        {view === 'timer' && selectedMenu && (
          <TimerDisplay
            menu={selectedMenu}
            state={state}
            currentBlock={currentBlock}
            onStart={start}
            onPause={pause}
            onResume={resume}
            onReset={reset}
            onSkip={skipBlock}
          />
        )}

        {/* ── 作成フォーム ── */}
        {view === 'create' && (
          <MenuEditor
            onSave={handleCreate}
            onCancel={() => setView('list')}
          />
        )}

        {/* ── 編集フォーム ── */}
        {view === 'edit' && editTarget && (
          <MenuEditor
            initial={{
              name: editTarget.name,
              description: editTarget.description,
              timerBlocks: editTarget.timerBlocks,
            }}
            onSave={handleEdit}
            onCancel={() => setView('list')}
          />
        )}
      </main>
    </div>
  )
}
