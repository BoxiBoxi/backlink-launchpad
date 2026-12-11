// Write one post for a site from the project profile. Posts written from an article (Pro) are handed to src/pro.
import type { Api, Content } from '@shared/types'
import { generateContent } from '@core/contentGen'
import { contentRepo, projectRepo, siteRepo } from './repo'
import { aiGateways, aiTimeoutMs } from './config'
import { pro } from './pro'

type Args = Api['content:generate'][0][0]
type Result = Api['content:generate'][1]

export async function generatePost(args: Args): Promise<Result> {
  if (args.articleId) {
    const p = pro()
    if (!p) throw new Error('Writing from an article needs Backlink Launchpad Pro')
    return p.generateFromArticle(args)
  }
  const { projectId, siteId, linkUrl, anchor, extra, replaceId } = args
  const project = projectRepo.get(projectId)
  const site = siteRepo.get(siteId)
  if (!project || !site) throw new Error('Project or site not found')
  const target = project.targets[0]
  const url = linkUrl || target?.url || (project.domain ? `https://${project.domain.replace(/^https?:\/\//, '')}` : '')
  if (!url) throw new Error('Add a target URL to the project first')
  const anchors = target?.anchors ?? []
  const anchorText = anchor ?? anchors[Math.floor(Math.random() * Math.max(1, anchors.length))] ?? project.name
  const gen = await generateContent(aiGateways(), { project, site, linkUrl: url, anchor: anchorText || project.name, extra, mode: 'profile' }, aiTimeoutMs())
  return saveGenerated(
    { projectId, siteId, articleId: null, replaceId },
    { title: gen.title, body: gen.body, tags: gen.tags, linkUrl: url, anchor: anchorText || project.name, model: gen.model, mode: 'profile', overlap: gen.overlap },
    gen.credits?.remaining
  )
}

type Fields = Pick<Content, 'title' | 'body' | 'tags' | 'linkUrl' | 'anchor' | 'model' | 'mode' | 'overlap'>

/** Saves a written post: a new draft, or in place of replaceId (Regenerate in the editor). */
export function saveGenerated(
  where: { projectId: number; siteId: number; articleId: number | null; replaceId?: number },
  fields: Fields,
  creditsRemaining: number | null | undefined
): Result {
  if (where.replaceId) {
    const updated = contentRepo.update({ id: where.replaceId, ...fields })
    return { ...updated, creditsRemaining: creditsRemaining ?? undefined }
  }
  const saved = contentRepo.insert({ projectId: where.projectId, siteId: where.siteId, articleId: where.articleId, ...fields, status: 'draft' })
  return { ...saved, creditsRemaining: creditsRemaining ?? undefined }
}
