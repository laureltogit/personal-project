import { defineStore } from 'pinia'
import { api, type SiteData, type Project, type IntegratedSystem, type ProjectStory } from '../api'
export const useSiteStore = defineStore('site', {
  state: () => ({ site: null as SiteData | null, projects: [] as Project[], systems: [] as IntegratedSystem[], loading: true, error: '', systemsError: '', preview: new URLSearchParams(location.search).get('preview') === '1', category: '全部', keyword: '' }),
  getters: {
    spotlightProjects(s): Project[] {
      const featured: Project[] = []
      const other: Project[] = []
      const stories = s.site?.portfolio?.projects
      for (const project of s.projects) {
        const group = stories?.[project.id]?.featured ? featured : other
        group.push(project)
      }
      return featured.concat(other)
    },
    categories: (s): string[] => ['全部', ...new Set(s.projects.map((p) => p.category).filter(Boolean))],
    filteredProjects: (s): Project[] => s.projects.filter((p) => (s.category === '全部' || p.category === s.category) && `${p.title} ${p.summary} ${p.techStack}`.toLowerCase().includes(s.keyword.trim().toLowerCase())),
  },
  actions: {
    story(id: number): ProjectStory { return this.site?.portfolio?.projects?.[String(id)] || {} },
    async loadAll() {
      this.loading = true; this.error = ''; this.systemsError = ''
      try {
        if (this.preview) {
          const { default: data } = await import('../data/preview.json')
          this.site = data.site as SiteData; this.projects = data.projects as Project[]; this.systems = data.systems as IntegratedSystem[]
          return
        }
        const [site, projects, systems] = await Promise.allSettled([api.site(), api.projects(), api.systems()])
        if (site.status === 'rejected') throw site.reason
        if (projects.status === 'rejected') throw projects.reason
        if (!site.value?.profile || !Array.isArray(projects.value)) throw new Error('站点内容暂时不可用')
        this.site = site.value; this.projects = projects.value
        this.systems = systems.status === 'fulfilled' && Array.isArray(systems.value) ? systems.value : []
        if (systems.status === 'rejected') this.systemsError = '体验入口暂时加载失败'
      } catch (e) { this.error = e instanceof Error ? e.message : '加载失败' }
      finally { this.loading = false }
    },
  },
})
