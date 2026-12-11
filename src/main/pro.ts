/// <reference types="vite/client" />
// The paid edition plugs in here. src/pro/main/index.ts exists only in Backlink Launchpad Pro; the open-source
// Community edition has no src/pro folder, so the glob below finds nothing and every hook falls back.
import type { BrowserWindow } from 'electron'
import type { Api, Channel, Site } from '@shared/types'

export type Handler<C extends Channel> = (...args: Api[C][0]) => Promise<Api[C][1]> | Api[C][1]
export type Handle = <C extends Channel>(channel: C, fn: Handler<C>) => void
type GenerateArgs = Api['content:generate'][0][0]
type Generated = Api['content:generate'][1]

export interface ProMain {
  /** Adds the paid IPC handlers (articles, auto-post, channel accounts). */
  registerIpc(handle: Handle, getWindow: () => BrowserWindow | null): void
  /** Sites the app posts to by itself; Community treats every site as a launch site. */
  isAutoSite(site: Pick<Site, 'publisher'> | undefined): boolean
  /** Writes a post from one of the project's articles (content:generate with articleId). */
  generateFromArticle(args: GenerateArgs): Promise<Generated>
}

const found = import.meta.glob<{ default: ProMain }>('../pro/main/index.ts', { eager: true })

/** The Pro module, or null in the Community edition. A function, not a constant: src/pro imports core modules back. */
export function pro(): ProMain | null {
  return Object.values(found)[0]?.default ?? null
}

/** Shown in the title bar and tray. The data folder keeps one name, so moving to Pro keeps every project. */
export const appTitle = (): string => (pro() ? 'Backlink Launchpad Pro' : 'Backlink Launchpad')

export const edition = (): 'pro' | 'community' => (pro() ? 'pro' : 'community')
export const isAutoSite = (site: Pick<Site, 'publisher'> | undefined): boolean => pro()?.isAutoSite(site) ?? false
