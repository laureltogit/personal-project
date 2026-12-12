import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', name: 'login', component: () => import('../views/LoginView.vue'), meta: { title: '登录' } },
    {
      path: '/',
      component: () => import('../views/LayoutView.vue'),
      redirect: '/dashboard',
      children: [
        { path: 'dashboard', name: 'dashboard', component: () => import('../views/DashboardView.vue'), meta: { title: '仪表盘' } },
        { path: 'projects', name: 'projects', component: () => import('../views/ProjectsView.vue'), meta: { title: '项目管理' } },
        { path: 'systems', name: 'systems', component: () => import('../views/SystemsView.vue'), meta: { title: '集成系统' } },
        { path: 'config', name: 'config', component: () => import('../views/ConfigView.vue'), meta: { title: '站点配置' } },
        { path: 'logs', name: 'logs', component: () => import('../views/LogsView.vue'), meta: { title: '日志中心' } },
      ],
    },
    { path: '/:pathMatch(.*)*', redirect: '/dashboard' },
  ],
})

router.beforeEach((to) => {
  const token = localStorage.getItem('admin_token')
  if (!token && to.name !== 'login') return { name: 'login' }
  if (token && to.name === 'login') return { name: 'dashboard' }
  document.title = `${String(to.meta.title || '')} · 作品集管理后台`
  return true
})

export default router