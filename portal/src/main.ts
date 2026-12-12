import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import './styles/main.css'

// Let the router own scrolling, including page reloads.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'

const app = createApp(App)
app.use(createPinia())
app.use(router)
// Keep keyboard focus inside the experience dialog and restore it on close.
const dialogCleanup = new WeakMap<HTMLElement, () => void>()
app.directive('focus-trap', {
  mounted(el: HTMLElement) {
    const previous = document.activeElement as HTMLElement | null
    const elements = () => Array.from(el.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex="0"]'))
    const handler = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return
      const items = elements(), first = items[0], last = items[items.length - 1]
      if (!first) { event.preventDefault(); el.focus(); return }
      if (event.shiftKey && (document.activeElement === first || document.activeElement === el)) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    el.addEventListener('keydown', handler)
    el.focus()
    dialogCleanup.set(el, () => { el.removeEventListener('keydown', handler); document.body.style.overflow = overflow; previous?.focus() })
  },
  unmounted(el: HTMLElement) { dialogCleanup.get(el)?.(); dialogCleanup.delete(el) },
})

// 滚动显现指令：进入视口时添加 .in
const observers = new WeakMap<Element, IntersectionObserver>()
app.directive('reveal', {
  mounted(el: HTMLElement) {
    el.classList.add('reveal')
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            el.classList.add('in')
            io.unobserve(el)
          }
        })
      },
      { threshold: 0.12 },
    )
    io.observe(el)
    observers.set(el, io)
  },
  unmounted(el: Element) {
    observers.get(el)?.disconnect()
    observers.delete(el)
  },
})

app.mount('#app')
