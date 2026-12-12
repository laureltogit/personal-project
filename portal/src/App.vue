<script setup lang="ts">
import { onMounted } from 'vue'
import { useSiteStore } from './stores/site'
import { useToast } from './composables/useToast'
import { api } from './api'
import NavBar from './components/NavBar.vue'
import FooterBar from './components/FooterBar.vue'
import IconSvg from './components/IconSvg.vue'
const store = useSiteStore()
const { toastState } = useToast()
onMounted(async () => {
  await store.loadAll()
  if (!store.preview) api.visit(location.pathname).catch(() => undefined)
})
</script>
<template>
  <a class="skip-link" href="#main-content">跳转到正文</a>
  <NavBar :handle="store.site?.profile?.handle || 'PORTFOLIO'" />
  <main id="main-content">
    <div v-if="store.loading" class="page-state" role="status"><span class="loader"></span><p>正在整理作品，请稍候…</p></div>
    <div v-else-if="store.error || !store.site" class="page-state"><span class="eyebrow">A LITTLE PAUSE</span><h1>作品集暂时无法打开</h1><p>内容加载遇到了一点问题，请稍后再试。</p><button class="btn btn-primary" @click="store.loadAll()"><IconSvg name="refresh" />重新加载</button></div>
    <template v-else><div v-if="store.preview" class="preview-notice">设计预览 · 当前为示例资料与界面示意，演示跳转已关闭。<a href="/">返回正式站点 ↗</a></div><router-view /></template>
  </main>
  <FooterBar :name="store.site?.profile?.name || 'Developer'" />
  <div class="toast" :class="{ show: toastState.visible, err: toastState.type === 'err' }" role="status" aria-live="polite"><IconSvg :name="toastState.type === 'err' ? 'alert' : 'check'" />{{ toastState.msg }}</div>
</template>
