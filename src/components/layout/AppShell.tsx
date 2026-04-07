import { Sidebar } from './Sidebar'
import { MainPanel } from './MainPanel'

export function AppShell() {
  return (
    <div className="flex h-screen bg-gray-950 text-gray-50 overflow-hidden">
      <aside className="w-72 flex-shrink-0 bg-gray-900 border-r border-gray-700 overflow-y-auto p-4">
        <Sidebar />
      </aside>
      <main className="flex-1 overflow-y-auto p-6">
        <MainPanel />
      </main>
    </div>
  )
}
