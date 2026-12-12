<script setup lang="ts">
import { ref } from 'vue'
import { useSiteStore } from '../stores/site'
import { safeUrl } from '../utils/links'
import IconSvg from './IconSvg.vue'
defineProps<{ handle: string }>()
const store = useSiteStore()
const open = ref(false)
const links = [{ id: 'projects', label: '项目作品' }, { id: 'systems', label: '体验空间' }, { id: 'about', label: '关于我' }]
function home(hash = '') { return { path: '/', hash, query: store.preview ? { preview: '1' } : {} } }
</script>
<template><header class="nav"><div class="nav-inner">
  <RouterLink class="brand" :to="home()" @click="open = false"><img class="brand-mark" src="/brand-mark.svg" width="40" height="40" alt="无限进步" /><span class="brand-name">{{ handle }}<small>DEVELOPER PORTFOLIO</small></span></RouterLink>
  <nav class="nav-links" :class="{ open }" aria-label="主导航"><RouterLink v-for="link in links" :key="link.id" :to="home('#' + link.id)" @click="open = false">{{ link.label }}</RouterLink><a v-if="safeUrl(store.site?.profile.resumeUrl)" :href="safeUrl(store.site?.profile.resumeUrl)" target="_blank" rel="noopener noreferrer">个人简历 <IconSvg name="external" /></a><RouterLink class="nav-contact" :to="home('#contact')" @click="open = false">联系我 <IconSvg name="external" /></RouterLink></nav>
  <button class="nav-burger" @click="open = !open" :aria-expanded="open" aria-label="切换导航菜单"><IconSvg :name="open ? 'close' : 'layout'" /></button>
</div></header></template>
