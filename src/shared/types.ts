// Types shared by main, preload and renderer. Keep free of Node/Electron imports.

export type SiteType = 'directory' | 'ugc_blog' | 'community' | 'forum' | 'qa' | 'launch'
export type Lang = 'en' | 'vi'
export type LinkType = 'dofollow' | 'nofollow' | 'ugc' | 'unknown'
export type SiteStatus = 'active' | 'paused' | 'avoid'
/** up: answers; down: gone (DNS, 404/410, 5xx); unreachable: blocked or failing from this network (refused, reset, TLS, timeout) */
export type Alive = 'unknown' | 'up' | 'down' | 'unreachable'
export type ContentFormat = 'markdown' | 'plain' | 'html'

export interface Site {
  id: number
  name: string
  url: string
  submitUrl: string
  type: SiteType
  language: Lang
  topics: string[]
  /** Ahrefs Domain Rating (fetched or entered manually) */
  dr: number | null
  drCheckedAt: string | null
  /** 0-100, higher = post here first */
  priority: number
  /** Researched score before blending in DR. */
  priorityBase?: number | null
  /** True once the user set the priority by hand: DR no longer changes it. */
  priorityManual?: boolean
  linkType: LinkType
  needsReview: boolean
  format: ContentFormat
  maxLength: number | null
  rules: string
  notes: string
  status: SiteStatus
  alive: Alive
  httpStatus: number | null
  /** Why the last alive check failed (network error or HTTP status) */
  checkError: string
  lastCheckedAt: string | null
  /** Auto-post channel (see src/shared/publishers.ts); empty when the site is posted to by hand. */
  publisher: string
}

export type SiteInput = Omit<Site, 'id' | 'alive' | 'httpStatus' | 'lastCheckedAt' | 'drCheckedAt' | 'checkError'>

export interface TargetLink {
  url: string
  anchors: string[]
}

export interface Project {
  id: number
  name: string
  domain: string
  tagline: string
  shortDescription: string
  longDescription: string
  logoPath: string
  /** Screenshots / mockups (absolute paths) uploaded to listing forms. */
  images: string[]
  language: Lang
  topics: string[]
  targets: TargetLink[]
  createdAt: string
}

export type ProjectInput = Omit<Project, 'id' | 'createdAt'>

export type ContentStatus = 'draft' | 'ready' | 'used'

/**
 * How a post is written from an article:
 * auto = pick per site, profile = from the project description (no source), original = the source as is (with canonical),
 * rewrite = a new version of the source, summary = a short summary linking to the source.
 */
/** copy = the original article as is on every site (with an "Originally published at" link), not only where a canonical link is possible. */
export type ArticleMode = 'auto' | 'profile' | 'original' | 'rewrite' | 'summary' | 'copy'
export type ResolvedModeAll = Exclude<ArticleMode, 'auto' | 'copy'>
export type ResolvedMode = ResolvedModeAll

/** One of the user's own articles, read once and posted (rewritten, summarised...) to auto-post channels. */
export interface Article {
  id: number
  projectId: number
  url: string
  title: string
  byline: string
  excerpt: string
  /** The article body as Markdown, links and images absolute. */
  markdown: string
  wordCount: number
  headings: number
  images: number
  links: number
  fetchedAt: string
  /** Default mode for tasks that do not set their own. */
  mode: ArticleMode
  createdAt: string
}

/** Per-article progress for the Articles page. */
export interface ArticleStats {
  articleId: number
  tasks: number
  posted: number
  live: number
  dofollow: number
}

export interface Content {
  id: number
  projectId: number
  siteId: number
  /** The article this post was written from (auto-post); null for launch posts written from the project profile. */
  articleId: number | null
  title: string
  body: string
  tags: string[]
  linkUrl: string
  anchor: string
  model: string
  status: ContentStatus
  /** How it was written (profile, original, rewrite, summary); empty for older posts. */
  mode: string
  /** Share of the source's 6-word phrases reused, 0-100; null when there is no source. */
  overlap: number | null
  createdAt: string
  updatedAt: string
}

export type TaskStatus = 'queued' | 'opened' | 'posted' | 'skipped'

export interface Task {
  id: number
  projectId: number
  siteId: number
  /** Auto-post task: the article posted to this channel. Null for launch (semi-auto) tasks. */
  articleId: number | null
  contentId: number | null
  status: TaskStatus
  /** Writing mode for this site; empty = the article source's default. */
  mode: ArticleMode | ''
  postUrl: string
  notes: string
  createdAt: string
  postedAt: string | null
}

export type Rel = 'dofollow' | 'nofollow' | 'ugc' | 'sponsored' | 'mixed' | 'none'

export interface PlacedLink {
  id: number
  projectId: number
  siteId: number | null
  taskId: number | null
  pageUrl: string
  targetUrl: string
  expectedAnchor: string
  pageLive: boolean | null
  linkFound: boolean | null
  rel: Rel | null
  relRaw: string
  anchorFound: string
  httpStatus: number | null
  error: string
  lastCheckedAt: string | null
  createdAt: string
}

export interface ProjectStats {
  projectId: number
  placed: number
  live: number
  dofollow: number
  pendingTasks: number
  postedTasks: number
  drafts: number
}

export type AiProvider = 'wriai' | 'custom'

export interface Settings {
  aiProvider: AiProvider
  wriaiKeySet: boolean
  bravePath: string
  /** Display name of the browser in use ('Brave', 'Chrome', 'Microsoft Edge', ...), or 'none' */
  browserName: string
  profileDir: string
  /** Closing the window hides the app to the tray instead of quitting */
  closeToTray: boolean
  linkCheckIntervalHours: number
  aiEndpoint: string
  aiModel: string
  aiApiKeySet: boolean
  ahrefsKeySet: boolean
}

export interface SetupStatus {
  /** true once the user finished or skipped the first-run guide */
  done: boolean
  hasProjects: boolean
  platform: string
  browserPath: string | null
  browserName: string
  aiReady: boolean
}

export interface SettingsInput {
  aiProvider?: AiProvider
  /** Wriai API key (wri_live_...); empty string clears it */
  wriaiApiKey?: string
  bravePath?: string
  closeToTray?: boolean
  linkCheckIntervalHours?: number
  aiEndpoint?: string
  aiModel?: string
  /** Only sent when the user types a new key; empty string clears the override. */
  aiApiKey?: string
  /** Ahrefs API key override; empty string clears it (falls back to AHREFS_API_KEY in .env). */
  ahrefsApiKey?: string
}

export interface DrScanResult {
  domains: number
  updated: number
  failed: number
  skipped: number
  error?: string
}

export interface OpenResult {
  filled: { title: boolean; body: boolean; website: boolean; files: number }
  copiedToClipboard: boolean
  message: string
}

export interface SiteCheckResult {
  siteId: number
  alive: Alive
  httpStatus: number | null
  error?: string
}

export interface SessionStatus {
  active: boolean
  projectId: number | null
  currentTaskId: number | null
  currentSiteName: string
  /** 1-based position of the current task in the session */
  position: number
  total: number
  posted: number
  message: string
  /** The session's tasks in order (their status says what happened to each). */
  taskIds: number[]
  /** Writing the current site's post with AI before opening it. */
  writing: boolean
}

/** Events pushed from the main process to the renderer. */
export interface UpdateStatus {
  /** unsupported = dev build (no update feed); available = new version, but it must be downloaded by hand (macOS) */
  state: 'unsupported' | 'idle' | 'checking' | 'none' | 'available' | 'downloading' | 'ready' | 'error'
  current: string
  version?: string
  percent?: number
  message?: string
}

/** One task in an auto-post run. */
export interface AutoPostItem {
  taskId: number
  siteName: string
  state: 'waiting' | 'writing' | 'posting' | 'posted' | 'failed' | 'skipped'
  message: string
  url: string
}

/** A token channel's account as the Channels page shows it. Secrets never leave the main process. */
export interface ChannelAccount {
  /** channelKey(): the publisher id, or publisher:host for one-account-per-server channels. */
  key: string
  publisher: string
  /** Channel name, plus the server for per-site channels. */
  name: string
  siteUrl: string
  /** Non-secret values as entered. */
  values: Record<string, string>
  /** Secret fields that have a stored value. */
  secretsSet: string[]
  /** Every required field is filled in. */
  ready: boolean
  check: { at: string; ok: boolean; message: string } | null
}

/** A social channel connected on wriai.com, as GET /api/v1/social/channels lists it. */
export interface WriaiChannel {
  id: string
  platform: string
  name: string
  handle: string | null
  status: string
  error: string | null
}

export interface AutoPostStatus {
  active: boolean
  projectId: number | null
  items: AutoPostItem[]
  /** When the next post starts (ISO), while waiting between posts. */
  nextAt: string | null
  message: string
}

export type AppEvent =
  | { type: 'session'; status: SessionStatus }
  | { type: 'update'; status: UpdateStatus }
  | { type: 'autoPosted'; taskId: number; linkId: number; siteName: string; url: string }
  | { type: 'drProgress'; done: number; total: number }
  | { type: 'autoPost'; status: AutoPostStatus }

/** Details the browser extension fills into sign-up forms. */
export interface SignupProfile {
  firstName: string
  lastName: string
  username: string
  email: string
  phone: string
}

/** A value the browser extension learned from a submit form, offered on the next sites. */
export interface FormMemoryEntry {
  /** What the field means (tagline, pricing, twitter...) or label:<field label> for fields without a known meaning. */
  key: string
  /** Readable name of the field. */
  name: string
  /** The field's label on the site where it was typed. */
  label: string
  value: string
  /** Host of the site where it was typed. */
  site: string
  updatedAt: string
}

/** The sign-up profile as the window sees it, with the default password (empty: one is generated per site). */
export interface Identity {
  profile: SignupProfile
  autofill: boolean
  canStorePasswords: boolean
  password: string
}

/** A site account whose password the app generated and keeps (encrypted with the OS keychain). */
export interface SavedAccount {
  host: string
  siteName: string
  username: string
  email: string
  password: string
  createdAt: string
}

/** Every IPC call the renderer can make: channel -> [args, result]. */
export interface Api {
  'sites:list': [[], Site[]]
  'sites:save': [[SiteInput & { id?: number }], Site]
  'sites:delete': [[number], void]
  'sites:check': [[number[] | null], SiteCheckResult[]]
  /** Fetch Ahrefs DR for these sites (null = all). Without force, sites that already have a DR are skipped. */
  'sites:fetchDr': [[{ ids: number[] | null; force?: boolean }], DrScanResult]

  'projects:list': [[], Project[]]
  'projects:save': [[ProjectInput & { id?: number }], Project]
  'projects:delete': [[number], void]
  'projects:stats': [[], ProjectStats[]]
  'projects:pickLogo': [[], string | null]
  'projects:pickImages': [[], string[]]

  'content:list': [[number | null], Content[]]
  /** articleId + mode: write from that article (auto-post); without articleId the post is written from the project profile. */
  'content:generate': [[{ projectId: number; siteId: number; linkUrl?: string; anchor?: string; extra?: string; replaceId?: number; articleId?: number | null; mode?: ArticleMode | '' }], Content & { creditsRemaining?: number | null }]

  'articles:list': [[number], Article[]]
  'articles:stats': [[number], ArticleStats[]]
  /** Read the article at this URL and add it to the project. */
  'articles:add': [[{ projectId: number; url: string }], Article]
  'articles:refetch': [[number], Article]
  'articles:setMode': [[{ id: number; mode: ArticleMode }], Article]
  /** Deletes the article with its auto-post tasks and posts; links already tracked stay in the Link monitor. */
  'articles:delete': [[number], void]
  'content:save': [[Pick<Content, 'id' | 'title' | 'body' | 'tags' | 'linkUrl' | 'anchor' | 'status'>], Content]
  'content:delete': [[number], void]
  /** bodyHtml: sanitized HTML of the body (rendered by the renderer). Returns the saved path, or null if cancelled. */
  'content:exportPdf': [[{ contentId: number; bodyHtml: string; includeImages: boolean }], string | null]

  'tasks:list': [[number | null], Task[]]
  'tasks:create': [[{ projectId: number; siteIds: number[] }], Task[]]
  /** Queue an article to these auto-post channels (channels that already have it are skipped). */
  'tasks:queueArticle': [[{ articleId: number; siteIds: number[] }], Task[]]
  'tasks:update': [[Pick<Task, 'id'> & Partial<Pick<Task, 'status' | 'postUrl' | 'notes' | 'contentId' | 'mode'>>], Task]
  'tasks:delete': [[number], void]
  /** Delete the project's tasks with these statuses. Tracked links stay in the Link monitor. Returns the count. */
  /** auto: only tasks of auto-post sites (true) or only the others (false); undefined = all. */
  'tasks:clear': [[{ projectId: number; statuses: TaskStatus[]; auto?: boolean }], number]
  'tasks:open': [[number], OpenResult]
  /** Open the submit page in a normal (not automated) window; the browser extension fills it. */
  'tasks:openManual': [[number], { message: string }]
  'tasks:readCurrentUrl': [[], string | null]
  'tasks:markPosted': [[{ taskId: number; postUrl: string }], { task: Task; link: PlacedLink }]
  'tasks:undoPosted': [[{ taskId: number; linkId: number }], Task]
  /** Post one task through its site's auto-post channel now. */
  'tasks:autoPost': [[number], { task: Task; link: PlacedLink; url: string }]

  /** Post these tasks (null = every ready auto-post task of the project) one by one, with pauses between them. */
  'channels:list': [[], ChannelAccount[]]
  /** Empty secret fields keep the stored value. */
  'channels:save': [[{ key: string; values: Record<string, string> }], ChannelAccount]
  'channels:test': [[string], ChannelAccount]
  'channels:clear': [[string], void]
  /** Channels of one platform connected on wriai.com (needs the Wriai API key). */
  'channels:wriaiList': [[string], WriaiChannel[]]
  /** Sign in to a Discourse forum in an app window and approve the app; stores the user API key. */
  'channels:discourseConnect': [[string], ChannelAccount]
  'autopost:start': [[{ projectId: number; taskIds: number[] | null }], AutoPostStatus]
  'autopost:stop': [[], AutoPostStatus]
  'autopost:status': [[], AutoPostStatus]
  /** Queue one article to these channels and run it: each post is written (AI or the original) and published in turn. */
  'autopost:publishArticle': [[{ articleId: number; siteIds: number[]; mode: ArticleMode }], AutoPostStatus]

  /** taskIds: only these tasks (default: every open launch task); write: write missing posts with AI before opening each site. */
  'session:start': [[{ projectId: number; taskIds?: number[]; write?: boolean }], SessionStatus]
  'session:next': [[], SessionStatus]
  'session:stop': [[], SessionStatus]
  'session:status': [[], SessionStatus]

  'links:list': [[number | null], PlacedLink[]]
  'links:add': [[{ projectId: number; siteId: number | null; pageUrl: string; targetUrl: string; expectedAnchor: string }], PlacedLink]
  'links:delete': [[number], void]
  'links:check': [[number[] | null], PlacedLink[]]

  'browser:openProfile': [[string | null], void]
  'browser:close': [[], void]
  'browser:status': [[], { bravePath: string | null; running: boolean }]
  /** Local bridge for the browser extension: its port, and when the extension last called it. */
  'bridge:status': [[], { port: number; extensionSeenAt: string | null; extensionDir: string | null; installedBuild: string; runningBuild: string }]
  'identity:get': [[], Identity]
  /** password: the default password; '' or null removes it; undefined keeps it. */
  'identity:save': [[{ profile?: SignupProfile; autofill?: boolean; password?: string | null }], Identity]
  'accounts:list': [[], SavedAccount[]]
  'memory:list': [[number], FormMemoryEntry[]]
  'memory:save': [[{ projectId: number; key: string; value: string }], void]
  /** key null: forget everything for the project. */
  'memory:delete': [[{ projectId: number; key: string | null }], void]
  'memory:learning': [[], boolean]
  /** Save the project's remembered values to a JSON file (dialog). Returns the path, or null if cancelled. */
  'memory:export': [[number], string | null]
  /** Merge values from a JSON file (dialog) into the project. Returns how many were added, or null if cancelled. */
  'memory:import': [[number], number | null]
  'recipes:stats': [[], { sites: number; fields: number; sharedSites: number }]
  'recipes:export': [[], string | null]
  'recipes:import': [[], { sites: number; fields: number } | null]
  'memory:setLearning': [[boolean], boolean]
  'accounts:reveal': [[string], string]
  'accounts:delete': [[string], void]

  'setup:status': [[], SetupStatus]
  'setup:complete': [[], void]
  'settings:get': [[], Settings]
  'settings:save': [[SettingsInput], Settings]
  'ai:test': [[], { ok: boolean; model?: string; message: string; creditsRemaining?: number | null }]
  'update:status': [[], UpdateStatus]
  'update:check': [[], UpdateStatus]
  /** Restart and install a downloaded update (or open the release page when it can only be installed by hand). */
  'update:install': [[], void]
  'clipboard:write': [[string], void]
  'shell:openExternal': [[string], void]
}

export type Channel = keyof Api
