import { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ExternalLink,
  Globe,
  History,
  Link2,
  ListChecks,
  Loader2,
  LogIn,
  MoreHorizontal,
  Pencil,
  Play,
  Radar,
  RotateCcw,
  ScanLine,
  SkipForward,
  Sparkles,
  Square,
  X
} from 'lucide-react'
import type { Content, Project, SessionStatus, Site, Task } from '@shared/types'
import type { PageProps } from '../App'
import { fmtDate, invoke, requestRefresh, useAction, useQuery, useRefresh, useToast } from '../lib'
import { Badge, Button, Card, Dropdown, Empty, Field, Input, Menu, Modal, PageHeader, Tabs, Toggle } from '../components/ui'
import { DrValue, LinkTypeBadge, SiteCell, typeLabel } from '../components/site'
import { ContentEditor } from '../components/ContentEditor'
import { isAutoSite } from '../pro'
import { t, tn } from '../i18n'

type Tab = 'post' | 'history'
type Lang = 'project' | 'all' | 'en' | 'vi'

/**
 * Launch (semi-auto): pick launch sites, then a session opens them one by one. The extension fills each form;
 * the user reviews and submits, and the session saves the live URL. Written from the project profile.
 */
export default function Launch({ projectId, go }: PageProps) {
  const projects = useQuery('projects:list')
  const tasks = useQuery('tasks:list', projectId)
  const contents = useQuery('content:list', projectId)
  const sites = useQuery('sites:list')
  const settings = useQuery('settings:get')
  const [tab, setTab] = useState<Tab>('post')
  const [session, setSession] = useState<SessionStatus | null>(null)
  const [showRun, setShowRun] = useState(false)
  const [editing, setEditing] = useState<Content | null>(null)
  const [posting, setPosting] = useState<Task | null>(null)
  const project = projects.data?.find((p) => p.id === projectId)
  const browser = settings.data?.browserName && settings.data.browserName !== 'none' ? settings.data.browserName : t('the browser')
  const { run } = useAction()

  useRefresh(() => {
    tasks.reload()
    contents.reload()
  })
  useEffect(() => {
    invoke('session:status')
      .then((s) => {
        setSession(s)
        if (s.active) setShowRun(true)
      })
      .catch(() => undefined)
    return window.api.onEvent((e) => {
      if (e.type === 'session') {
        setSession(e.status)
        tasks.reload()
        contents.reload()
      }
      if (e.type === 'autoPosted') tasks.reload()
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const siteMap = useMemo(() => new Map((sites.data ?? []).map((s) => [s.id, s])), [sites.data])
  const contentMap = useMemo(() => new Map((contents.data ?? []).map((c) => [c.id, c])), [contents.data])
  // Launch tasks only: no article, a site without an auto-post channel.
  const launchTasks = (tasks.data ?? []).filter((t) => t.articleId === null && !isAutoSite(siteMap.get(t.siteId)))
  const postOf = (t: Task) =>
    (t.contentId ? contentMap.get(t.contentId) : undefined) ?? (contents.data ?? []).find((c) => c.siteId === t.siteId && c.articleId === null)

  if (!projectId || !project) {
    return (
      <>
        <PageHeader title={t('Launch')} />
        <Card>
          <Empty icon={<ListChecks className="size-6" />} title={t('Select or create a project first')} action={<Button variant="primary" onClick={() => go('projects')}>{t('Projects')}</Button>} />
        </Card>
      </>
    )
  }

  const ownSession = !!session && session.projectId === projectId && session.taskIds.length > 0
  const editPost = (c: Content) => setEditing(c)
  const markPosted = (t: Task) => setPosting(t)
  const browserButtons = (
    <>
      <Button
        icon={<LogIn className="size-4" />}
        onClick={() =>
          run('login', () => invoke('browser:openProfile', null), t('{browser} opened on the BacklinkBuilder profile. Sign in to sites; your logins are kept for the session.', { browser }))
        }
      >
        {t('Login window')}
      </Button>
      <Button icon={<X className="size-4" />} onClick={() => run('close', () => invoke('browser:close'), t('Browser closed'))}>
        {t('Close browser')}
      </Button>
    </>
  )

  const modals = (
    <>
      <MarkPostedModal
        task={posting}
        siteName={posting ? (siteMap.get(posting.siteId)?.name ?? '') : ''}
        onClose={() => setPosting(null)}
        onSaved={() => {
          setPosting(null)
          tasks.reload()
        }}
      />
      <ContentEditor
        content={editing}
        format={(editing && siteMap.get(editing.siteId)?.format) || 'plain'}
        siteName={editing ? siteMap.get(editing.siteId)?.name : undefined}
        onClose={() => setEditing(null)}
        onSaved={() => {
          setEditing(null)
          contents.reload()
        }}
      />
    </>
  )

  if (showRun && ownSession) {
    return (
      <>
        <SessionScreen
          session={session}
          tasks={tasks.data ?? []}
          siteMap={siteMap}
          postOf={postOf}
          actions={browserButtons}
          onBack={() => setShowRun(false)}
          onHistory={() => {
            setShowRun(false)
            setTab('history')
          }}
          onEdit={editPost}
          onPosted={markPosted}
          reload={tasks.reload}
        />
        {modals}
      </>
    )
  }

  const historyCount = launchTasks.filter((t) => t.status === 'posted' || t.status === 'skipped').length

  return (
    <>
      <PageHeader
        title={t('Launch')}
        subtitle={t('Pick the launch sites, then start: {browser} opens them one by one and the extension fills each form. You review, sign in, solve CAPTCHAs and submit yourself.', { browser })}
        actions={browserButtons}
      />
      {ownSession && session.active && (
        <button
          className="mb-4 flex w-full items-center gap-3 rounded-xl border border-gray-900 bg-white px-4 py-3 text-left text-sm hover:bg-gray-50"
          onClick={() => setShowRun(true)}
        >
          <Loader2 className="size-4 animate-spin text-gray-500" />
          <span className="flex-1 font-medium text-gray-900">
            {t('Launching: {name} · site {position} of {total} · {posted} posted', { name: session.currentSiteName || '...', position: session.position, total: session.total, posted: session.posted })}
          </span>
          <span className="text-xs font-medium text-gray-600 underline">{t('View session')}</span>
        </button>
      )}
      <div className="mb-4">
        <Tabs
          value={tab}
          onChange={setTab}
          items={[
            { value: 'post', label: t('Post') },
            { value: 'history', label: t('History'), count: historyCount }
          ]}
        />
      </div>
      {tab === 'post' ? (
        <PostTab
          project={project}
          sites={sites.data ?? []}
          tasks={launchTasks}
          postOf={postOf}
          running={!!session?.active}
          onEdit={editPost}
          onPosted={markPosted}
          reload={() => {
            tasks.reload()
            contents.reload()
          }}
          onStarted={(s) => {
            setSession(s)
            setShowRun(true)
          }}
        />
      ) : (
        <HistoryTab tasks={launchTasks} siteMap={siteMap} reload={tasks.reload} />
      )}
      {modals}
    </>
  )
}

/** The latest launch task of the project on each site. */
function latestBySite(tasks: Task[]): Map<number, Task> {
  const m = new Map<number, Task>()
  for (const t of [...tasks].sort((a, b) => a.id - b.id)) {
    const prev = m.get(t.siteId)
    // A posted task wins over a later one that was skipped or re-queued.
    if (!prev || prev.status !== 'posted') m.set(t.siteId, t)
  }
  return m
}

function PostTab({
  project,
  sites,
  tasks,
  postOf,
  running,
  onEdit,
  onPosted,
  reload,
  onStarted
}: {
  project: Project
  sites: Site[]
  tasks: Task[]
  postOf: (t: Task) => Content | undefined
  running: boolean
  onEdit: (c: Content) => void
  onPosted: (t: Task) => void
  reload: () => void
  onStarted: (s: SessionStatus) => void
}) {
  const { busy, run } = useAction()
  const toast = useToast()
  const [lang, setLang] = useState<Lang>('project')
  const [show, setShow] = useState<'todo' | 'all'>('todo')
  const [picked, setPicked] = useState<Set<number>>(new Set())
  const [write, setWrite] = useState(true)
  const [writingIds, setWritingIds] = useState<Set<number>>(new Set())

  const taskOf = useMemo(() => latestBySite(tasks), [tasks])
  const done = (s: Site) => {
    const st = taskOf.get(s.id)?.status
    return st === 'posted' || st === 'skipped'
  }
  const list = sites
    .filter((s) => !isAutoSite(s) && s.status === 'active')
    .filter((s) => lang === 'all' || s.language === (lang === 'project' ? project.language : lang))
    .filter((s) => show === 'all' || !done(s))
    .sort((a, b) => b.priority - a.priority)
  const selectable = list.filter((s) => !done(s))
  const allChecked = selectable.length > 0 && selectable.every((s) => picked.has(s.id))
  const pickedIds = selectable.filter((s) => picked.has(s.id)).map((s) => s.id)

  const toggle = (id: number) =>
    setPicked((p) => {
      const n = new Set(p)
      if (n.has(id)) n.delete(id)
      else n.add(id)
      return n
    })

  /** Tasks for these sites, reusing open ones. */
  const ensureTasks = async (siteIds: number[]): Promise<Task[]> => {
    const missing = siteIds.filter((id) => {
      const t = taskOf.get(id)
      return !t || t.status === 'skipped'
    })
    if (missing.length) await invoke('tasks:create', { projectId: project.id, siteIds: missing })
    const all = await invoke('tasks:list', project.id)
    const latest = latestBySite(all.filter((t) => t.articleId === null))
    return siteIds.map((id) => latest.get(id)).filter((t): t is Task => !!t && (t.status === 'queued' || t.status === 'opened'))
  }

  const start = async () => {
    if (!pickedIds.length) return
    const s = await run('start', async () => {
      const ts = await ensureTasks(pickedIds)
      return invoke('session:start', { projectId: project.id, taskIds: ts.map((t) => t.id), write })
    })
    if (s) {
      setPicked(new Set())
      reload()
      onStarted(s)
    }
  }

  const writePost = async (site: Site) => {
    setWritingIds((w) => new Set(w).add(site.id))
    try {
      const [task] = await ensureTasks([site.id])
      const c = await invoke('content:generate', { projectId: project.id, siteId: site.id })
      if (task) await invoke('tasks:update', { id: task.id, contentId: c.id })
      toast('ok', t('Post ready for {site}', { site: site.name }))
      requestRefresh()
    } catch (e) {
      toast('error', `${site.name}: ${e instanceof Error ? e.message : String(e)}`)
    } finally {
      setWritingIds((w) => {
        const n = new Set(w)
        n.delete(site.id)
        return n
      })
    }
  }

  const openOne = async (site: Site) => {
    const r = await run(`open${site.id}`, async () => {
      const [task] = await ensureTasks([site.id])
      if (!task) throw new Error(t('Nothing to open'))
      return invoke('tasks:openManual', task.id)
    })
    if (r?.message) toast('info', r.message)
    reload()
  }

  const skip = async (site: Site) => {
    const [t] = await ensureTasks([site.id])
    if (t) await run('skip', () => invoke('tasks:update', { id: t.id, status: 'skipped' }))
    reload()
  }

  const posted = async (site: Site) => {
    const [t] = await ensureTasks([site.id])
    if (t) onPosted(t)
  }

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center gap-3 border-b border-gray-100 px-4 py-3">
        <Dropdown
          className="w-56"
          value={lang}
          onChange={setLang}
          options={[
            { value: 'project', label: t('Project language ({lang})', { lang: project.language.toUpperCase() }) },
            { value: 'all', label: t('All languages') },
            { value: 'en', label: t('English') },
            { value: 'vi', label: t('Vietnamese') }
          ]}
        />
        <Dropdown
          className="w-44"
          value={show}
          onChange={setShow}
          options={[
            { value: 'todo', label: t('Not done yet') },
            { value: 'all', label: t('All sites') }
          ]}
        />
        <div className="flex-1" />
        <div title={t('Write a post for each site with AI (from the project profile) just before it opens. Off: the extension fills the form from the profile as is.')}>
          <Toggle checked={write} onChange={setWrite} label={t('Write posts with AI')} />
        </div>
        <Button
          variant="primary"
          icon={<Play className="size-4" />}
          loading={busy === 'start'}
          disabled={running || !pickedIds.length}
          title={running ? t('A session is going on: finish or stop it first') : undefined}
          onClick={start}
        >
          {pickedIds.length ? tn(pickedIds.length, 'Start with {n} site', 'Start with {n} sites') : t('Start')}
        </Button>
      </div>
      <table className="w-full text-sm">
        <thead className="border-b border-gray-100 bg-gray-50/60 text-left text-xs uppercase tracking-wide text-gray-500">
          <tr>
            <th className="w-10 px-4 py-2.5">
              <input
                type="checkbox"
                className="size-4 accent-gray-900"
                aria-label={t('Select all sites')}
                checked={allChecked}
                disabled={!selectable.length}
                onChange={() => setPicked(allChecked ? new Set() : new Set(selectable.map((s) => s.id)))}
              />
            </th>
            <th className="px-3 py-2.5 font-medium">{t('Site')}</th>
            <th className="px-3 py-2.5 font-medium">DR</th>
            <th className="px-3 py-2.5 font-medium">{t('Link')}</th>
            <th className="px-3 py-2.5 font-medium">{t('Written post')}</th>
            <th className="px-3 py-2.5 font-medium">{t('Status')}</th>
            <th className="px-3 py-2.5" />
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {list.map((s) => {
            const task = taskOf.get(s.id)
            const isDone = done(s)
            const c = task ? postOf(task) : undefined
            return (
              <tr key={s.id} className={isDone ? 'bg-gray-50/50' : 'cursor-pointer hover:bg-gray-50/60'} onClick={() => !isDone && toggle(s.id)}>
                <td className="px-4 py-2.5" onClick={(e) => e.stopPropagation()}>
                  <input
                    type="checkbox"
                    className="size-4 accent-gray-900"
                    aria-label={t('Launch on {site}', { site: s.name })}
                    checked={picked.has(s.id)}
                    disabled={isDone}
                    onChange={() => toggle(s.id)}
                  />
                </td>
                <td className="max-w-[22rem] px-3 py-2.5">
                  <SiteCell site={s} sub={`P${s.priority} · ${s.language.toUpperCase()} · ${typeLabel(s.type)}`} />
                </td>
                <td className="px-3 py-2.5">
                  <DrValue dr={s.dr} checkedAt={s.drCheckedAt} />
                </td>
                <td className="px-3 py-2.5">
                  <LinkTypeBadge type={s.linkType} />
                </td>
                <td className="px-3 py-2.5" onClick={(e) => e.stopPropagation()}>
                  {c ? (
                    <button className="inline-flex items-center gap-1 text-xs font-medium text-gray-700 hover:underline" title={c.title} onClick={() => onEdit(c)}>
                      <Pencil className="size-3" /> {t('Edit post')}
                    </button>
                  ) : writingIds.has(s.id) ? (
                    <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                      <Loader2 className="size-3 animate-spin" /> {t('Writing...')}
                    </span>
                  ) : (
                    <span className="text-xs text-gray-300">-</span>
                  )}
                </td>
                <td className="px-3 py-2.5" onClick={(e) => e.stopPropagation()}>
                  <TaskState task={task} />
                </td>
                <td className="w-px px-3 py-2.5" onClick={(e) => e.stopPropagation()}>
                  {!isDone && (
                    <Menu
                      compact
                      label={t('More actions')}
                      icon={<MoreHorizontal className="size-4" />}
                      items={[
                        { label: t('Open now'), icon: <Globe className="size-3.5" />, onClick: () => void openOne(s) },
                        { label: c ? t('Write again with AI') : t('Write post with AI'), icon: <Sparkles className="size-3.5" />, disabled: writingIds.has(s.id), onClick: () => void writePost(s) },
                        { label: t('Mark as posted'), icon: <CheckCircle2 className="size-3.5" />, onClick: () => void posted(s) },
                        { label: t('Skip this site'), icon: <SkipForward className="size-3.5" />, onClick: () => void skip(s) }
                      ]}
                    />
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      {!list.length && <p className="px-4 py-8 text-center text-sm text-gray-500">{t('No site left here. Switch to "All sites" or another language.')}</p>}
    </Card>
  )
}

function TaskState({ task }: { task: Task | undefined }) {
  if (!task) return <span className="text-xs text-gray-300">-</span>
  if (task.status === 'posted')
    return (
      <button className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline" title={task.postUrl} onClick={() => invoke('shell:openExternal', task.postUrl)}>
        <Check className="size-3.5" /> {t('Posted')} <ExternalLink className="size-3" />
      </button>
    )
  if (task.status === 'skipped') return <Badge tone="amber">{t('Skipped')}</Badge>
  if (task.status === 'opened') return <Badge tone="blue">{t('Opened')}</Badge>
  return <span className="text-xs text-gray-400">{t('Not started')}</span>
}

/** A running (or just finished) session on its own screen: the site being worked on, then every site of the session. */
function SessionScreen({
  session,
  tasks,
  siteMap,
  postOf,
  actions,
  onBack,
  onHistory,
  onEdit,
  onPosted,
  reload
}: {
  session: SessionStatus
  tasks: Task[]
  siteMap: Map<number, Site>
  postOf: (t: Task) => Content | undefined
  actions: React.ReactNode
  onBack: () => void
  onHistory: () => void
  onEdit: (c: Content) => void
  onPosted: (t: Task) => void
  reload: () => void
}) {
  const { busy, run } = useAction()
  const taskMap = new Map(tasks.map((t) => [t.id, t]))
  const items = session.taskIds.map((id) => taskMap.get(id)).filter((t): t is Task => !!t)
  const current = session.currentTaskId ? taskMap.get(session.currentTaskId) : undefined
  const currentSite = current ? siteMap.get(current.siteId) : undefined
  const currentPost = current ? postOf(current) : undefined
  const finished = items.filter((t) => t.status === 'posted' || t.status === 'skipped').length
  const pct = items.length ? Math.round((finished / items.length) * 100) : 0

  const skip = async () => {
    if (!current) return
    await run('skip', async () => {
      await invoke('tasks:update', { id: current.id, status: 'skipped' })
      return invoke('session:next')
    })
    reload()
  }

  return (
    <>
      <button className="mb-3 inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900" onClick={onBack}>
        <ArrowLeft className="size-4" /> {session.active ? t('Back to Launch (session keeps running)') : t('Back to Launch')}
      </button>
      <PageHeader
        title={session.active ? tn(session.total, 'Launching {n} site', 'Launching {n} sites') : t('Launch session ended')}
        subtitle={
          session.active
            ? t('One site at a time: the submit page opens and the extension fills it. Review it, sign in if asked, submit, and the live URL is saved by itself.')
            : `${t('{n} posted.', { n: session.posted })} ${session.message}`
        }
        actions={
          session.active ? (
            actions
          ) : (
            <>
              <Button icon={<History className="size-4" />} onClick={onHistory}>
                {t('View history')}
              </Button>
              <Button variant="primary" onClick={onBack}>
                {t('Done')}
              </Button>
            </>
          )
        }
      />

      {session.active && (
        <Card className="mb-4 border-gray-900 p-5">
          <div className="flex items-start gap-4">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gray-900 text-white">
              {session.writing ? <Sparkles className="size-5" /> : <Radar className="size-5" />}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-medium uppercase tracking-wide text-gray-500">
                {t('Site {position} of {total} · {posted} posted', { position: session.position, total: session.total, posted: session.posted })}
              </div>
              <div className="mt-0.5 flex items-center gap-2 text-lg font-semibold text-gray-900">
                {session.currentSiteName || '...'}
                <Loader2 className="size-4 animate-spin text-gray-400" />
              </div>
              <p className="mt-1 text-sm text-gray-600">{session.message}</p>
              {currentPost && (
                <button className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-gray-700 underline" onClick={() => onEdit(currentPost)}>
                  <Pencil className="size-3" /> {t('View or edit the post for this site')}
                </button>
              )}
              {currentSite && (
                <button className="ml-3 mt-2 inline-flex items-center gap-1 text-xs text-gray-500 underline" onClick={() => invoke('shell:openExternal', currentSite.submitUrl || currentSite.url)}>
                  <ExternalLink className="size-3" /> {t('Submit page')}
                </button>
              )}
            </div>
          </div>
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            <Button icon={<CheckCircle2 className="size-4" />} disabled={!current || session.writing} onClick={() => current && onPosted(current)}>
              {t('I posted it')}
            </Button>
            <Button icon={<SkipForward className="size-4" />} loading={busy === 'skip'} disabled={!current} onClick={skip}>
              {t('Skip this site')}
            </Button>
            <Button icon={<RotateCcw className="size-4" />} loading={busy === 'next'} disabled={!current} title={t('Leave this site for later and open the next one')} onClick={() => run('next', () => invoke('session:next'))}>
              {t('Later')}
            </Button>
            <Button variant="danger" icon={<Square className="size-4" />} onClick={() => run('stop', () => invoke('session:stop'))}>
              {t('Stop')}
            </Button>
          </div>
        </Card>
      )}

      <Card className="p-4">
        <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-gray-100">
          <div className="h-full rounded-full bg-gray-900 transition-all" style={{ width: `${pct}%` }} />
        </div>
        <ul className="flex flex-col divide-y divide-gray-50">
          {items.map((task) => {
            const site = siteMap.get(task.siteId)
            const isCurrent = session.active && task.id === session.currentTaskId
            return (
              <li key={task.id} className={`flex items-center gap-3 rounded-lg px-2 py-2 text-sm ${isCurrent ? 'bg-gray-50' : ''}`}>
                <span className="w-64 truncate font-medium text-gray-900">{site?.name ?? t('Deleted site')}</span>
                {isCurrent ? (
                  <Badge tone="dark">
                    <Loader2 className="size-3 animate-spin" /> {session.writing ? t('writing') : t('open now')}
                  </Badge>
                ) : (
                  <TaskState task={task} />
                )}
                {task.status === 'posted' && task.postUrl && (
                  <button className="min-w-0 flex-1 truncate text-left text-xs text-gray-600 underline" title={task.postUrl} onClick={() => invoke('shell:openExternal', task.postUrl)}>
                    {task.postUrl}
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      </Card>
    </>
  )
}

function HistoryTab({ tasks, siteMap, reload }: { tasks: Task[]; siteMap: Map<number, Site>; reload: () => void }) {
  const { run } = useAction()
  const [show, setShow] = useState<'all' | 'posted' | 'skipped'>('all')
  const rows = tasks
    .filter((t) => (show === 'all' ? t.status === 'posted' || t.status === 'skipped' : t.status === show))
    .sort((a, b) => (b.postedAt ?? b.createdAt).localeCompare(a.postedAt ?? a.createdAt))

  if (!tasks.some((t) => t.status === 'posted' || t.status === 'skipped')) {
    return (
      <Card>
        <Empty icon={<History className="size-5" />} title={t('Nothing launched yet')} text={t('Sites you post on or skip during a session show up here.')} />
      </Card>
    )
  }

  return (
    <Card className="overflow-hidden">
      <div className="border-b border-gray-100 px-4 py-3">
        <Dropdown
          className="w-48"
          value={show}
          onChange={setShow}
          options={[
            { value: 'all', label: t('Posted and skipped') },
            { value: 'posted', label: t('Posted') },
            { value: 'skipped', label: t('Skipped') }
          ]}
        />
      </div>
      <table className="w-full text-sm">
        <thead className="border-b border-gray-100 bg-gray-50/60 text-left text-xs uppercase tracking-wide text-gray-500">
          <tr>
            <th className="px-4 py-2.5 font-medium">{t('Date')}</th>
            <th className="px-3 py-2.5 font-medium">{t('Site')}</th>
            <th className="px-3 py-2.5 font-medium">{t('Result')}</th>
            <th className="px-3 py-2.5" />
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {rows.map((task) => {
            const site = siteMap.get(task.siteId)
            return (
              <tr key={task.id}>
                <td className="whitespace-nowrap px-4 py-2.5 text-xs text-gray-500">{fmtDate(task.postedAt ?? task.createdAt)}</td>
                <td className="px-3 py-2.5">{site ? <SiteCell site={site} /> : <span className="text-gray-400">{t('Deleted site')}</span>}</td>
                <td className="px-3 py-2.5">
                  {task.status === 'posted' ? (
                    <button className="inline-flex max-w-96 items-center gap-1.5 text-left text-xs text-gray-700 hover:underline" title={task.postUrl} onClick={() => invoke('shell:openExternal', task.postUrl)}>
                      <Link2 className="size-3.5 shrink-0 text-emerald-600" />
                      <span className="truncate">{task.postUrl}</span>
                    </button>
                  ) : (
                    <Badge tone="amber">{t('Skipped')}</Badge>
                  )}
                </td>
                <td className="w-px whitespace-nowrap px-3 py-2.5 text-right">
                  {task.status === 'skipped' && (
                    <Button
                      size="sm"
                      variant="ghost"
                      icon={<RotateCcw className="size-3.5" />}
                      onClick={async () => {
                        await run('back', () => invoke('tasks:update', { id: task.id, status: 'queued' }))
                        reload()
                      }}
                    >
                      {t('Back to the list')}
                    </Button>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </Card>
  )
}

function MarkPostedModal({ task, siteName, onClose, onSaved }: { task: Task | null; siteName: string; onClose: () => void; onSaved: () => void }) {
  const { busy, run } = useAction()
  const toast = useToast()
  const [url, setUrl] = useState('')
  useEffect(() => setUrl(''), [task])
  return (
    <Modal
      open={!!task}
      onClose={onClose}
      title={t('Mark as posted: {site}', { site: siteName })}
      footer={
        <>
          <Button onClick={onClose}>{t('Cancel')}</Button>
          <Button
            variant="primary"
            loading={busy === 'posted'}
            onClick={async () => {
              if (!task) return
              const r = await run('posted', () => invoke('tasks:markPosted', { taskId: task.id, postUrl: url.trim() }), t('Saved. The link is now tracked in Link monitor.'))
              if (r) onSaved()
            }}
          >
            {t('Save and track link')}
          </Button>
        </>
      }
    >
      <Field label={t('Live post URL')} hint={t('Paste the URL of the published post or listing, or read it from the active browser tab.')}>
        <div className="flex gap-2">
          <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" />
          <Button
            icon={<ScanLine className="size-4" />}
            onClick={async () => {
              const u = await run('read', () => invoke('tasks:readCurrentUrl'))
              if (u) setUrl(u)
              else if (u === null) toast('error', t('No automated browser tab is open'))
            }}
          >
            {t('Read from browser')}
          </Button>
        </div>
      </Field>
    </Modal>
  )
}
