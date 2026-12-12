import axios from 'axios'

const http = axios.create({ baseURL: '/', timeout: 15000 })

http.interceptors.response.use(
  (res) => {
    const body = res.data
    if (body && typeof body === 'object' && 'code' in body) {
      if (body.code === 200) return body.data
      return Promise.reject(new Error(body.msg || '请求失败'))
    }
    return body
  },
  (err) => Promise.reject(new Error(err.response?.data?.msg || err.message || '网络异常')),
)

export interface Profile {
  name: string
  handle: string
  role: string[]
  tagline: string
  bio: string
  email: string
  location: string
  github: string
  resumeNote: string
  resumeUrl?: string
  availability?: string
}
export interface Stat { value: number; suffix: string; label: string }
export interface SkillItem { name: string; level: number }
export interface SkillGroup { group: string; icon: string; items: SkillItem[] }
export interface Experience { period: string; role: string; org: string; points: string[] }
export interface Social { name: string; icon: string; url: string; note: string }
export interface SiteData {
  profile: Profile
  stats: Stat[]
  skills: SkillGroup[]
  experience: Experience[]
  socials: Social[]
  portfolio?: { projects: Record<string, ProjectStory> }
}
export interface ProjectStory {
  role?: string
  period?: string
  coverUrl?: string
  systemId?: number
  guide?: string
  featured?: boolean
}
export interface Project {
  id: number
  title: string
  category: string
  summary: string
  background: string
  highlights: string
  techStack: string
  coverColor: string
  icon: string
  repoUrl: string
  demoUrl: string
  metric: string
  stars: number
}
export interface IntegratedSystem {
  id: number
  name: string
  description: string
  icon: string
  coverColor: string
  targetUrl: string
  jumpMode: 'direct' | 'ticket' | 'token'
}

export const api = {
  site: () => http.get('/api/portal/site') as Promise<SiteData>,
  projects: (category?: string, keyword?: string) =>
    http.get('/api/portal/projects', { params: { category, keyword } }) as Promise<Project[]>,
  systems: () => http.get('/api/portal/systems') as Promise<IntegratedSystem[]>,
  visit: (path: string) => http.post('/api/portal/visit', { path }),
  jumpUrl: (id: number) => `/api/portal/systems/${id}/jump`,
}

export function parseJsonArray(json: string | null | undefined): string[] {
  if (!json) return []
  try {
    const arr = JSON.parse(json)
    return Array.isArray(arr) ? arr.filter((item): item is string => typeof item === 'string') : []
  } catch {
    return []
  }
}
