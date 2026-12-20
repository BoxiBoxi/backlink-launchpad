// The paid edition plugs in here. src/pro/renderer/index.tsx exists only in Backlink Launchpad Pro; the
// open-source Community edition has no src/pro folder, so the glob below finds nothing and the hooks fall back.
import type { ComponentType, ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import type { Site, SiteInput } from '@shared/types'
import type { Page, PageProps } from './App'

export type NavItem = { id: Page; label: string; icon: LucideIcon }
export type NavSection = { group?: string; note?: string; items: NavItem[] }

export interface ProRenderer {
  /** The menu group shown above Launch (Articles: Auto-post, Channels). */
  nav: NavSection
  /** Pages for the ids in nav. */
  pages: Partial<Record<Page, ComponentType<PageProps>>>
  /** Sites the app posts to by itself; they leave the Launch lists. */
  isAutoSite(site: Pick<Site, 'publisher'> | undefined): boolean
  /** Extra field in the catalog's site editor. */
  siteEditorField?(site: SiteInput, change: (next: SiteInput) => void): ReactNode
  /** Vietnamese strings of the Pro screens. */
  vi: Record<string, string>
}

const found = import.meta.glob<{ default: ProRenderer }>('../../pro/renderer/index.tsx', { eager: true })

/** The Pro module, or null in the Community edition. */
export const pro: ProRenderer | null = Object.values(found)[0]?.default ?? null
export const isAutoSite = (site: Pick<Site, 'publisher'> | undefined): boolean => pro?.isAutoSite(site) ?? false
