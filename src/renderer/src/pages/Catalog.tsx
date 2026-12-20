import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Activity, BarChart3, ExternalLink, MoreHorizontal, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import type { Site, SiteInput } from '@shared/types'
import type { PageProps } from '../App'
import { fmtDate, invoke, useAction, useIncremental, useQuery, useToast } from '../lib'
import { t } from '../i18n'
import { Badge, Button, Card, Dropdown, Field, Input, ListInput, Menu, Modal, PageHeader, Textarea, Toggle, type MenuItem } from '../components/ui'
import { isAutoSite, pro } from '../pro'
import { AliveBadge, DrValue, LangBadge, LinkTypeBadge, PriorityScore, SiteCell, TYPE_OPTIONS, TypeBadge } from '../components/site'

// Site visuals live in components/site.tsx; re-exported for older imports.
export { LinkTypeBadge, TYPE_OPTIONS, typeLabel } from '../components/site'

const blank: SiteInput = {
  name: '',
  url: '',
  submitUrl: '',
  type: 'directory',
  language: 'en',
  topics: [],
  dr: null,
  priority: 50,
  linkType: 'unknown',
  needsReview: false,
  publisher: '',
  format: 'plain',
  maxLength: null,
  rules: '',
  notes: '',
  status: 'active'
}

/** Another list over the same catalog (Pro's Channels page): which sites, plus an extra column, badge and actions. */
export interface CatalogView {
  title: string
  subtitle(own: Site[]): string
  filter(site: Site): boolean
  /** Starting values for Add site. */
  blank?: Partial<SiteInput>
  badge?(site: Site): ReactNode
  column?: { header: string; cell(site: Site): ReactNode }
  menuItems?(site: Site): MenuItem[]
  /** Rendered after the table (modals). */
  footer?: ReactNode
}

/** The site catalog. Default: launch sites, posted to by hand with the extension. */
export default function Catalog({ view: custom }: PageProps & { view?: CatalogView }) {
  const view: CatalogView = custom ?? {
    title: t('Launch sites'),
    subtitle: (own) => t('{n} launchpads, directories and communities, posted to with the extension (Launch). Link type stays "unknown" until a placed link is verified.', { n: own.length }),
    filter: (s) => !isAutoSite(s)
  }
  const sites = useQuery('sites:list')
  const own = useMemo(() => (sites.data ?? []).filter(view.filter), [sites.data, view.filter])
  const [q, setQ] = useState('')
  const [type, setType] = useState<string>('all')
  const [lang, setLang] = useState<string>('all')
  const [tier, setTier] = useState<string>('all')
  const [sort, setSort] = useState<'priority' | 'dr'>('priority')
  const [drProgress, setDrProgress] = useState<{ done: number; total: number } | null>(null)
  useEffect(() => window.api.onEvent((e) => e.type === 'drProgress' && setDrProgress({ done: e.done, total: e.total })), [])
  const [editing, setEditing] = useState<(SiteInput & { id?: number }) | null>(null)
  const { busy, run } = useAction()
  const toast = useToast()

  const shown = useMemo(
    () =>
      own.filter(
        (s) =>
          (type === 'all' || s.type === type) &&
          (lang === 'all' || s.language === lang) &&
          (tier === 'all' || (tier === 'high' ? s.priority >= 70 : tier === 'mid' ? s.priority >= 40 && s.priority < 70 : s.priority < 40)) &&
          (!q || `${s.name} ${s.url} ${s.topics.join(' ')}`.toLowerCase().includes(q.toLowerCase()))
      )
        .sort((a, b) => (sort === 'dr' ? (b.dr ?? -1) - (a.dr ?? -1) || b.priority - a.priority : 0)),
    [own, q, type, lang, tier, sort]
  )
  const { visible: rows, sentinel } = useIncremental(shown, `${q}|${type}|${lang}|${tier}|${sort}`)

  const fetchDr = async (force: boolean) => {
    const ids = shown.map((s) => s.id)
    setDrProgress({ done: 0, total: 0 })
    const r = await run('dr', () => invoke('sites:fetchDr', { ids, force }))
    setDrProgress(null)
    if (r) {
      sites.reload()
      toast(
        r.error ? 'error' : 'ok',
        `${t('DR: {updated} site(s) updated from {domains} domain(s)', { updated: r.updated, domains: r.domains })}${r.failed ? t(', {n} without DR', { n: r.failed }) : ''}${r.skipped ? t(', {n} skipped (already had DR)', { n: r.skipped }) : ''}.${r.error ? `
${r.error}` : ''}`
      )
    }
  }

  const checkAll = async () => {
    const res = await run('check', () => invoke('sites:check', shown.map((s) => s.id)))
    if (res) {
      const down = res.filter((r) => r.alive === 'down').length
      const unreachable = res.filter((r) => r.alive === 'unreachable').length
      sites.reload()
      toast(
        'ok',
        `${t('Checked {total} sites: {up} up, {down} down', { total: res.length, up: res.length - down - unreachable, down })}${unreachable ? t(', {n} unreachable from your network (blocked or failing here, not necessarily dead)', { n: unreachable }) : ''}`
      )
    }
  }

  const save = async () => {
    if (!editing) return
    if (!editing.name.trim() || !editing.url.trim()) return toast('error', t('Name and URL are required'))
    const ok = await run('save', () => invoke('sites:save', editing), t('Site saved'))
    if (ok) {
      setEditing(null)
      sites.reload()
    }
  }

  const remove = async (s: Site) => {
    if (!confirm(t('Remove {name} from the catalog?', { name: s.name }))) return
    await run('del', () => invoke('sites:delete', s.id))
    sites.reload()
  }

  return (
    <>
      <PageHeader
        title={view.title}
        subtitle={view.subtitle(own)}
        actions={
          <>
            {busy === 'dr' ? (
              <Button icon={<BarChart3 className="size-4" />} loading>
                {t('Fetching DR')} {drProgress?.total ? `${drProgress.done}/${drProgress.total}` : ''}
              </Button>
            ) : (
              <Menu
                label={t('Fetch DR')}
                icon={<BarChart3 className="size-4" />}
                items={[
                  { label: t('Sites without DR'), hint: String(shown.filter((s) => s.dr === null).length), disabled: !shown.filter((s) => s.dr === null).length, onClick: () => fetchDr(false) },
                  { label: t('Refresh all shown'), hint: String(shown.length), disabled: !shown.length, onClick: () => fetchDr(true) }
                ]}
              />
            )}
            <Button icon={<Activity className="size-4" />} loading={busy === 'check'} onClick={checkAll}>{t('Check {n} alive', { n: shown.length })}</Button>
            <Button variant="primary" icon={<Plus className="size-4" />} onClick={() => setEditing({ ...blank, ...view.blank })}>{t('Add site')}</Button>
          </>
        }
      />
      <div className="mb-4 flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 size-4 text-gray-400" />
          <Input className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Search name, URL, topic')} />
        </div>
        <Dropdown className="w-48" value={type} onChange={setType} options={[{ value: 'all', label: t('All types') }, ...TYPE_OPTIONS.map((o) => ({ value: o.value, label: t(o.label) }))]} />
        <Dropdown className="w-44" value={tier} onChange={setTier} options={[{ value: 'all', label: t('All priorities') }, { value: 'high', label: t('High (70+)') }, { value: 'mid', label: t('Medium (40-69)') }, { value: 'low', label: t('Low (<40)') }]} />
        <Dropdown className="w-40" value={sort} onChange={setSort} options={[{ value: 'priority', label: t('Sort: Priority') }, { value: 'dr', label: t('Sort: DR') }]} />
        <Dropdown className="w-40" value={lang} onChange={setLang} options={[{ value: 'all', label: t('All languages') }, { value: 'en', label: t('English') }, { value: 'vi', label: t('Vietnamese') }]} />
      </div>
      <Card className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-gray-100 bg-gray-50/60 text-left text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-4 py-3 font-medium" title={t('Our score 0-100: researched relevance, cost/effort and link value, blended 70/30 with Ahrefs DR once fetched. A score you edit by hand is kept.')}>
                {t('Priority')}
              </th>
              <th className="px-3 py-3 font-medium">{t('Site')}</th>
              <th className="px-3 py-3 font-medium">{t('Type')}</th>
              <th className="px-3 py-3 font-medium">{t('Lang')}</th>
              <th className="px-3 py-3 font-medium" title={t('Domain Rating by Ahrefs (Fetch DR), or entered manually')}>DR</th>
              <th className="px-3 py-3 font-medium">{t('Link')}</th>
              <th className="px-3 py-3 font-medium">{t('Alive')}</th>
              {view.column && <th className="px-3 py-3 font-medium">{view.column.header}</th>}
              <th className="px-3 py-3" />
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50">
                <td className="px-4 py-3"><PriorityScore value={s.priority} /></td>
                <td className="max-w-[18rem] px-3 py-3" title={s.rules}>
                  <SiteCell site={s} sub={s.rules || s.url}>
                    <button
                      type="button"
                      title={t('Open {url}', { url: s.url })}
                      aria-label={t('Open {name} in the browser', { name: s.name })}
                      className="-ml-1 shrink-0 rounded p-0.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-900"
                      onClick={() => invoke('shell:openExternal', s.url)}
                    >
                      <ExternalLink className="size-3.5" />
                    </button>
                    {s.needsReview && <Badge tone="amber">{t('review')}</Badge>}
                    {view.badge?.(s)}
                    {s.status !== 'active' && <Badge tone="red">{t(s.status)}</Badge>}
                  </SiteCell>
                </td>
                <td className="px-3 py-3"><TypeBadge type={s.type} /></td>
                <td className="px-3 py-3"><LangBadge lang={s.language} /></td>
                <td className="px-3 py-3"><DrValue dr={s.dr} checkedAt={s.drCheckedAt} /></td>
                <td className="px-3 py-3"><LinkTypeBadge type={s.linkType} /></td>
                <td className="whitespace-nowrap px-3 py-3">
                  <AliveBadge alive={s.alive} httpStatus={s.httpStatus} error={s.checkError} title={s.lastCheckedAt ? t('Checked {date}', { date: fmtDate(s.lastCheckedAt) }) : t('Never checked')} />
                </td>
                {view.column && <td className="whitespace-nowrap px-3 py-3">{view.column.cell(s)}</td>}
                <td className="px-3 py-3">
                  <div className="flex justify-end gap-1">
                    <Menu
                      compact
                      label={t('More actions')}
                      icon={<MoreHorizontal className="size-4" />}
                      items={[
                        { label: t('Edit'), icon: <Pencil className="size-3.5" />, onClick: () => setEditing({ ...s }) },
                        ...(view.menuItems?.(s) ?? []),
                        { label: t('Remove'), icon: <Trash2 className="size-3.5" />, danger: true, onClick: () => remove(s) }
                      ]}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {sentinel}
      </Card>


      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing?.id ? t('Edit {name}', { name: editing.name }) : t('Add site')}
        wide
        footer={
          <>
            <Button onClick={() => setEditing(null)}>{t('Cancel')}</Button>
            <Button variant="primary" loading={busy === 'save'} onClick={save}>{t('Save')}</Button>
          </>
        }
      >
        {editing && (
          <div className="grid grid-cols-3 gap-4">
            <Field label={t('Name')}><Input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></Field>
            <Field label="URL"><Input value={editing.url} onChange={(e) => setEditing({ ...editing, url: e.target.value })} placeholder="https://" /></Field>
            <Field label={t('Submit / new post URL')}><Input value={editing.submitUrl} onChange={(e) => setEditing({ ...editing, submitUrl: e.target.value })} placeholder="https://" /></Field>
            <Field label={t('Type')}><Dropdown value={editing.type} options={TYPE_OPTIONS.map((o) => ({ value: o.value, label: t(o.label) }))} onChange={(v) => setEditing({ ...editing, type: v })} /></Field>
            <Field label={t('Language')}><Dropdown value={editing.language} options={[{ value: 'en', label: t('English') }, { value: 'vi', label: t('Vietnamese') }]} onChange={(v) => setEditing({ ...editing, language: v })} /></Field>
            <Field label={t('Content format')}>
              <Dropdown value={editing.format} options={[{ value: 'plain', label: t('Plain text') }, { value: 'markdown', label: 'Markdown' }, { value: 'html', label: 'HTML' }]} onChange={(v) => setEditing({ ...editing, format: v })} />
            </Field>
            <Field label={t('Priority (0-100)')} hint={t('Higher = post here first')}>
              <Input type="number" min={0} max={100} value={editing.priority} onChange={(e) => setEditing({ ...editing, priority: Math.max(0, Math.min(100, Number(e.target.value) || 0)) })} />
            </Field>
            <Field label={t('DR (manual)')}>
              <Input type="number" value={editing.dr ?? ''} onChange={(e) => setEditing({ ...editing, dr: e.target.value === '' ? null : Number(e.target.value) })} />
            </Field>
            <Field label={t('Link type')}>
              <Dropdown
                value={editing.linkType}
                options={[{ value: 'unknown', label: t('Unknown') }, { value: 'dofollow', label: 'Dofollow' }, { value: 'nofollow', label: 'Nofollow' }, { value: 'ugc', label: 'UGC' }]}
                onChange={(v) => setEditing({ ...editing, linkType: v })}
              />
            </Field>
            <Field label={t('Max length (chars)')}>
              <Input type="number" value={editing.maxLength ?? ''} onChange={(e) => setEditing({ ...editing, maxLength: e.target.value === '' ? null : Number(e.target.value) })} />
            </Field>
            <Field label={t('Status')}>
              <Dropdown value={editing.status} options={[{ value: 'active', label: t('Active') }, { value: 'paused', label: t('Paused') }, { value: 'avoid', label: t('Avoid') }]} onChange={(v) => setEditing({ ...editing, status: v })} />
            </Field>
            {pro?.siteEditorField?.(editing, setEditing)}
            <Field label={t('Topics')} className="col-span-2"><ListInput value={editing.topics} onChange={(v) => setEditing({ ...editing, topics: v })} /></Field>
            <Field label={t('Link rules')} className="col-span-3" hint={t('Passed to the AI when writing for this site.')}>
              <Textarea rows={2} value={editing.rules} onChange={(e) => setEditing({ ...editing, rules: e.target.value })} />
            </Field>
            <Field label={t('Private notes')} className="col-span-3">
              <Textarea rows={2} value={editing.notes} onChange={(e) => setEditing({ ...editing, notes: e.target.value })} />
            </Field>
            <div className="col-span-3"><Toggle checked={editing.needsReview} onChange={(v) => setEditing({ ...editing, needsReview: v })} label={t('Submissions are moderated / reviewed')} /></div>
          </div>
        )}
      </Modal>
      {view.footer}
    </>
  )
}
