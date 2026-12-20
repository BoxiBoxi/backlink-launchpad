import { useEffect, useState } from 'react'
import { BookOpen, Compass, FolderKanban, LayoutDashboard, Link2, Rocket, Settings as SettingsIcon, Zap } from 'lucide-react'
import { invoke, requestRefresh, ToastProvider, useQuery, useToast } from './lib'
import { Dropdown } from './components/ui'
import { t, useUiLanguage } from './i18n'
import SetupGuide from './components/SetupGuide'
import UpdateNotice, { useUpdateStatus } from './components/UpdateNotice'
import { APP_BY, APP_NAME, LogoMark } from './components/Logo'
import Dashboard from './pages/Dashboard'
import Projects from './pages/Projects'
import Catalog from './pages/Catalog'
import Launch from './pages/Launch'
import { pro, type NavSection } from './pro'
import Links from './pages/Links'
import SettingsPage from './pages/Settings'

export type Page = 'dashboard' | 'projects' | 'catalog' | 'queue' | 'articles' | 'autopost' | 'channels' | 'links' | 'settings'

// Two flows: launch a product on directories and launchpads (semi-auto, extension), and, in Pro, post articles for
// backlinks (auto, API). The Pro group comes from src/pro and sits above Launch.
const NAV: NavSection[] = [
  {
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      // Both flows post for a project (its links, anchors and language).
      { id: 'projects', label: 'Projects', icon: FolderKanban }
    ]
  },
  ...(pro ? [pro.nav] : []),
  {
    group: 'Launch',
    note: 'semi-auto',
    items: [
      { id: 'queue', label: 'Launch', icon: Rocket },
      { id: 'catalog', label: 'Launch sites', icon: BookOpen }
    ]
  },
  {
    items: [
      { id: 'links', label: 'Link monitor', icon: Link2 },
      { id: 'settings', label: 'Settings', icon: SettingsIcon }
    ]
  }
]

export interface PageProps {
  projectId: number | null
  setProjectId: (id: number | null) => void
  go: (p: Page) => void
  refreshProjects: () => void
  /** Open Projects with the "New project" form already open. */
  createProject: () => void
  newProjectRequested: boolean
  clearNewProjectRequest: () => void
}

function Shell() {
  useUiLanguage()
  const [page, setPage] = useState<Page>('dashboard')
  const [projectId, setProjectId] = useState<number | null>(null)
  const projects = useQuery('projects:list')
  const toast = useToast()
  const [guideOpen, setGuideOpen] = useState(false)
  const [newProjectRequested, setNewProjectRequested] = useState(false)
  const createProject = () => {
    setNewProjectRequested(true)
    setPage('projects')
  }

  // First run: show the setup guide until it is finished or skipped (existing users with projects skip it).
  useEffect(() => {
    invoke('setup:status')
      .then((s) => {
        if (!s.done && !s.hasProjects) setGuideOpen(true)
      })
      .catch(() => undefined)
  }, [])

  // Events from the posting session (auto-detected posts) are shown on every page.
  useEffect(
    () =>
      window.api.onEvent((e) => {
        if (e.type === 'autoPosted') {
          toast('ok', `Posted on ${e.siteName}. Link saved:
${e.url}`, {
            label: 'Undo',
            onClick: () => void invoke('tasks:undoPosted', { taskId: e.taskId, linkId: e.linkId }).then(requestRefresh)
          })
        }
        requestRefresh()
      }),
    [toast]
  )

  useEffect(() => {
    if (projectId === null && projects.data?.length) setProjectId(projects.data[0].id)
    if (projectId !== null && projects.data && !projects.data.some((p) => p.id === projectId)) setProjectId(projects.data[0]?.id ?? null)
  }, [projects.data, projectId])

  const props: PageProps = {
    projectId,
    setProjectId,
    go: setPage,
    refreshProjects: projects.reload,
    createProject,
    newProjectRequested,
    clearNewProjectRequest: () => setNewProjectRequested(false)
  }

  const appVersion = useUpdateStatus()?.current
  const ProPage = pro?.pages[page === 'articles' ? 'autopost' : page]

  return (
    <div className="flex h-full">
      <aside className="flex w-60 shrink-0 flex-col border-r border-gray-200 bg-white">
        <div className="flex items-center gap-2.5 px-5 py-5">
          <LogoMark className="size-9 shrink-0" />
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold tracking-tight text-gray-900">{APP_NAME}</div>
            <div className="flex items-center gap-1.5 text-xs text-gray-400">
              <button className="hover:text-emerald-600" onClick={() => invoke('shell:openExternal', 'https://wriai.com/')}>
                {APP_BY}
              </button>
              {appVersion && (
                <>
                  <span>·</span>
                  <span title="App version">v{appVersion}</span>
                </>
              )}
            </div>
          </div>
        </div>
        <div className="px-3 pb-3">
          <div className="mb-1.5 px-2 text-[11px] font-medium uppercase tracking-wide text-gray-400">{t('Active project')}</div>
          <Dropdown
            value={projectId}
            placeholder="No project yet"
            options={(projects.data ?? []).map((p) => ({ value: p.id, label: p.name }))}
            onChange={setProjectId}
          />
        </div>
        <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3">
          {NAV.map((sec, i) => (
            <div key={i} className={`flex flex-col gap-0.5 ${i ? (sec.group ? 'mt-3' : 'mt-3 border-t border-gray-100 pt-3') : ''}`}>
              {sec.group && (
                <div className="flex items-center justify-between px-3 pb-1 text-[11px] font-medium uppercase tracking-wide text-gray-400">
                  {t(sec.group)}
                  {sec.note === 'auto' ? (
                    <span className="inline-flex items-center gap-0.5 rounded-md bg-violet-100 px-1.5 py-0.5 font-semibold normal-case tracking-normal text-violet-700">
                      <Zap className="size-3" />
                      {t('auto')}
                    </span>
                  ) : (
                    <span className="rounded-md bg-gray-100 px-1.5 py-0.5 normal-case tracking-normal text-gray-500">{t(sec.note ?? '')}</span>
                  )}
                </div>
              )}
              {sec.items.map((n) => (
                <button
                  key={n.id}
                  onClick={() => setPage(n.id)}
                  className={`flex items-center gap-2.5 rounded-lg py-2 pr-3 text-sm transition ${sec.group ? 'pl-6' : 'pl-3'} ${
                    page === n.id ? 'bg-gray-900 text-white' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <n.icon className="size-4" />
                  {t(n.label)}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <UpdateNotice />
        <div className="px-3 pb-4">
          <button onClick={() => setGuideOpen(true)} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-500 hover:bg-gray-100 hover:text-gray-900">
            <Compass className="size-4" />
            {t('Setup guide')}
          </button>
        </div>
      </aside>
      {guideOpen && (
        <SetupGuide
          onClose={() => {
            setGuideOpen(false)
            requestRefresh()
          }}
          onCreateProject={createProject}
        />
      )}
      <main className="flex-1 overflow-y-auto">
        <div className="px-8 py-8">
          {page === 'dashboard' && <Dashboard {...props} />}
          {page === 'projects' && <Projects {...props} />}
          {page === 'catalog' && <Catalog key="launch" {...props} />}
          {page === 'queue' && <Launch {...props} />}
          {ProPage && <ProPage key={page} {...props} />}
          {page === 'links' && <Links {...props} />}
          {page === 'settings' && <SettingsPage {...props} />}
        </div>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <ToastProvider>
      <Shell />
    </ToastProvider>
  )
}
