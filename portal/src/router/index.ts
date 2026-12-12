import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import ProjectView from '../views/ProjectView.vue'

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior(to, _from, saved) {
    // Initial navigation (including reloads) always starts at the top.
    if (!_from.matched.length) return { top: 0, behavior: 'instant' }
    if (saved) return saved
    if (to.hash) return new Promise((resolve) => requestAnimationFrame(() => resolve(document.getElementById(to.hash.slice(1)) ? { el: to.hash, top: 100, behavior: 'smooth' } : { top: 0 })))
    return { top: 0 }
  },
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/projects/:id', name: 'project', component: ProjectView },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

export default router
