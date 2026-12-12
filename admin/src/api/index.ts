import axios from 'axios'
import { ElMessage } from 'element-plus'

const http = axios.create({ baseURL: '/', timeout: 20000 })

http.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token')
  if (token) config.headers.Authorization = token
  return config
})

http.interceptors.response.use(
  (res) => {
    const body = res.data
    if (body && typeof body === 'object' && 'code' in body) {
      if (body.code === 200) return body.data
      if (body.code === 401) {
        localStorage.removeItem('admin_token')
        if (!location.pathname.startsWith('/login')) {
          ElMessage.warning('登录已失效，请重新登录')
          location.href = '/login'
        }
      }
      return Promise.reject(new Error(body.msg || '请求失败'))
    }
    return body
  },
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('admin_token')
      location.href = '/login'
    }
    return Promise.reject(new Error(err.response?.data?.msg || err.message || '网络异常'))
  },
)

export interface PageResult<T> {
  records: T[]
  total: number
  current: number
  size: number
}

export interface ProjectForm {
  id?: number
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
  status: number
  sortOrder?: number
}

export interface SystemForm {
  id?: number
  name: string
  description: string
  icon: string
  coverColor: string
  targetUrl: string
  jumpMode: 'direct' | 'ticket' | 'token'
  ticketParam: string
  tokenSecret: string
  status: number
  sortOrder?: number
}

export const authApi = {
  login: (username: string, password: string) =>
    http.post('/api/admin/auth/login', { username, password }) as Promise<{ token: string; username: string; nickname: string }>,
  info: () => http.get('/api/admin/auth/info') as Promise<{ username: string; nickname: string }>,
  logout: () => http.post('/api/admin/auth/logout'),
  password: (oldPassword: string, newPassword: string) =>
    http.post('/api/admin/auth/password', { oldPassword, newPassword }),
}

export const projectApi = {
  list: (params: Record<string, unknown>) => http.get('/api/admin/projects', { params }) as Promise<PageResult<ProjectForm>>,
  create: (data: ProjectForm) => http.post('/api/admin/projects', data),
  update: (id: number, data: ProjectForm) => http.put(`/api/admin/projects/${id}`, data),
  remove: (id: number) => http.delete(`/api/admin/projects/${id}`),
  status: (id: number, status: number) => http.put(`/api/admin/projects/${id}/status`, { status }),
  sort: (ids: number[]) => http.put('/api/admin/projects/sort', { ids }),
}

export const systemApi = {
  list: (params: Record<string, unknown>) => http.get('/api/admin/systems', { params }) as Promise<PageResult<SystemForm>>,
  create: (data: SystemForm) => http.post('/api/admin/systems', data),
  update: (id: number, data: SystemForm) => http.put(`/api/admin/systems/${id}`, data),
  remove: (id: number) => http.delete(`/api/admin/systems/${id}`),
  status: (id: number, status: number) => http.put(`/api/admin/systems/${id}/status`, { status }),
  sort: (ids: number[]) => http.put('/api/admin/systems/sort', { ids }),
  test: (id: number) => http.post(`/api/admin/systems/${id}/test`) as Promise<{ reachable: boolean; httpStatus?: number; elapsedMs: number; error?: string }>,
}

export const configApi = {
  all: () => http.get('/api/admin/config') as Promise<Record<string, unknown>>,
  save: (key: string, value: unknown) => http.put('/api/admin/config', { key, value }),
}

export const dashboardApi = {
  get: () => http.get('/api/admin/dashboard') as Promise<{
    counts: { projects: number; systems: number; visits: number; jumps: number }
    visitTrend: { date: string; count: number }[]
    jumpRank: { name: string; count: number }[]
    recentJumps: { id: number; systemName: string; jumpMode: string; ip: string; createTime: string }[]
  }>,
}

export const logApi = {
  jump: (params: Record<string, unknown>) => http.get('/api/admin/logs/jump', { params }) as Promise<PageResult<Record<string, unknown>>>,
  visit: (params: Record<string, unknown>) => http.get('/api/admin/logs/visit', { params }) as Promise<PageResult<Record<string, unknown>>>,
  operation: (params: Record<string, unknown>) => http.get('/api/admin/logs/operation', { params }) as Promise<PageResult<Record<string, unknown>>>,
}

/** 门户跳转链接（开发环境经 Vite 代理，生产同域） */
export function jumpLink(id: number) {
  return `${location.origin}/api/portal/systems/${id}/jump`
}