import { api, type IntegratedSystem, type Project, type ProjectStory } from '../api'
export function safeUrl(value?: string): string {
  const input = value?.trim()
  if (!input || /[\u0000-\u001f\u007f\\]/.test(input)) return ''
  // A bare hostname is external; explicit paths such as /resume.pdf remain local.
  const hostname = /^(?:[a-z\d](?:[a-z\d-]*[a-z\d])?\.)+[a-z]{2,63}(?::\d+)?(?:[/?#]|$)/i
  const normalized = hostname.test(input) ? `https://${input}` : input
  try { const url = new URL(normalized, window.location.origin); return ['http:', 'https:'].includes(url.protocol) ? url.href : '' } catch { return '' }
}
export function repoLink(value?: string): string {
  const url = safeUrl(value)
  return /^https?:\/\/(www\.)?github\.com\/?$/i.test(url) ? '' : url
}
export function systemLink(system: IntegratedSystem, preview = false): string {
  if (preview || !system.id || !system.targetUrl?.trim()) return ''
  try {
    const target = new URL(system.targetUrl.trim())
    if (!['http:', 'https:'].includes(target.protocol)) return ''
    // Resolve the latest configured destination on the server, retaining SSO and visit logging.
    return api.jumpUrl(system.id)
  } catch { return '' }
}
export function demoLink(project: Project, story: ProjectStory, systems: IntegratedSystem[], preview = false): string {
  if (preview) return ''
  const system = systems.find((s) => s.id === Number(story.systemId))
  return system ? systemLink(system) : safeUrl(project.demoUrl)
}
