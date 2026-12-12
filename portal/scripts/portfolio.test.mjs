import test, { after } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'

globalThis.location = { search: '', origin: 'http://localhost:5173' }
globalThis.window = { location: globalThis.location }
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
const { api, parseJsonArray } = await server.ssrLoadModule('/src/api/index.ts')
const { safeUrl, repoLink, demoLink, systemLink } = await server.ssrLoadModule('/src/utils/links.ts')
const { useSiteStore } = await server.ssrLoadModule('/src/stores/site.ts')
const { createPinia } = await server.ssrLoadModule('pinia')
const fixture = JSON.parse((await import('node:fs')).readFileSync(new URL('../src/data/preview.json', import.meta.url), 'utf8'))
after(() => server.close())
const store = () => useSiteStore(createPinia())

test('spotlight prioritizes featured projects without changing the searchable list', () => {
  const s = store()
  assert.deepEqual(s.spotlightProjects, [])
  s.projects = fixture.projects.slice(0, 4)
  assert.deepEqual(s.spotlightProjects.map(p => p.id), [1, 2, 3, 4])
  s.site = { ...fixture.site, portfolio: { projects: { 4: { featured: true }, 2: { featured: true } } } }
  s.keyword = 'redis'
  assert.deepEqual(s.spotlightProjects.map(p => p.id), [2, 4, 1, 3])
  assert.deepEqual(s.projects.map(p => p.id), [1, 2, 3, 4])
  assert.deepEqual(s.filteredProjects.map(p => p.id), [1, 3])
})

test('search combines category and case-insensitive technology keywords', () => {
  const s = store(); s.projects = fixture.projects
  s.category = '后端'; s.keyword = '  redis  '
  assert.deepEqual(s.filteredProjects.map((p) => p.id), [1, 3])
  s.keyword = 'no-match'; assert.equal(s.filteredProjects.length, 0)
  s.category = '全部'; s.keyword = 'TYPESCRIPT'
  assert.deepEqual(s.filteredProjects.map((p) => p.id), [2, 4, 6])
})
test('invalid URLs and generic placeholder links are hidden', () => {
  assert.equal(safeUrl('javascript:alert(1)'), '')
  assert.equal(safeUrl('data:text/html,hello'), '')
  assert.equal(safeUrl('/resume.pdf'), 'http://localhost:5173/resume.pdf')
  assert.equal(repoLink('https://github.com'), '')
  assert.equal(repoLink('https://github.com/author/repo'), 'https://github.com/author/repo')
})
test('demo resolves to active integrated system and falls back after it is removed', () => {
  const project = { ...fixture.projects[0], demoUrl: 'https://demo.example.com' }
  assert.equal(demoLink(project, { systemId: 2 }, fixture.systems), '/api/portal/systems/2/jump')
  assert.equal(demoLink(project, { systemId: 99 }, fixture.systems), 'https://demo.example.com/')
  assert.equal(demoLink(project, { systemId: 2 }, fixture.systems, true), '')
})
test('resume URLs without a protocol open external hosts instead of a portfolio route', () => {
  assert.equal(safeUrl('www.baidu.com'), 'https://www.baidu.com/')
  assert.equal(safeUrl(' baidu.com/resume?lang=zh#work '), 'https://baidu.com/resume?lang=zh#work')
  assert.equal(safeUrl('https://www.baidu.com'), 'https://www.baidu.com/')
  assert.equal(safeUrl('http://localhost:8080/resume.pdf'), 'http://localhost:8080/resume.pdf')
  assert.equal(safeUrl('/files/resume.pdf'), 'http://localhost:5173/files/resume.pdf')
  assert.equal(safeUrl('./files/resume.pdf'), 'http://localhost:5173/files/resume.pdf')
  assert.equal(safeUrl('   '), '')
  assert.equal(safeUrl('java\nscript:alert(1)'), '')
})
test('malformed or mixed technology JSON never creates invalid tags', () => {
  assert.deepEqual(parseJsonArray('oops'), [])
  assert.deepEqual(parseJsonArray('{"name":"Go"}'), [])
  assert.deepEqual(parseJsonArray('["Go",null,123,"Redis"]'), ['Go', 'Redis'])
})
test('project entry honors its configured destination without a system association', () => {
  const project = { ...fixture.projects[0], demoUrl: 'https://github.com' }
  assert.equal(demoLink(project, {}, []), 'https://github.com/')
  project.demoUrl = 'https://demo.example.com/#/dashboard'
  assert.equal(demoLink(project, {}, []), 'https://demo.example.com/#/dashboard')
  project.demoUrl = ''
  assert.equal(demoLink(project, {}, []), '')
})
test('configured system links use server redirects and reject unusable targets', () => {
  const system = { ...fixture.systems[0], targetUrl: 'https://demo.example.com/app?view=tasks#overview' }
  assert.equal(systemLink(system), `/api/portal/systems/${system.id}/jump`)
  assert.equal(systemLink(system, true), '')
  for (const targetUrl of ['', 'javascript:alert(1)', 'file:///tmp/test', 'not-a-url']) {
    assert.equal(systemLink({ ...system, targetUrl }), '')
  }
})
test('system API failure keeps the project portfolio usable', async () => {
  api.site = async () => fixture.site; api.projects = async () => fixture.projects
  api.systems = async () => { throw new Error('unavailable') }
  const s = store(); await s.loadAll()
  assert.equal(s.error, ''); assert.equal(s.projects.length, 6)
  assert.ok(s.systemsError); assert.equal(s.loading, false)
})
test('live API failure shows error instead of publishing example projects', async () => {
  api.site = async () => { throw new Error('unavailable') }
  const s = store(); await s.loadAll()
  assert.equal(s.error, 'unavailable'); assert.equal(s.projects.length, 0)
  assert.equal(s.preview, false); assert.equal(s.loading, false)
})
test('showcase metadata uses stable project IDs with a safe missing-config default', () => {
  const s = store(); s.site = fixture.site
  assert.equal(s.story(1).systemId, 2)
  assert.deepEqual(s.story(999), {})
})
