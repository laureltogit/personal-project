<script setup lang="ts">
import { ref } from 'vue'
import type { IntegratedSystem } from '../api'
import { systemLink } from '../utils/links'
import { useSiteStore } from '../stores/site'
import IconSvg from './IconSvg.vue'
defineProps<{ systems: IntegratedSystem[] }>()
const store = useSiteStore()
const selected = ref<IntegratedSystem | null>(null)
function guide(system: IntegratedSystem) {
  const project = store.projects.find((p) => Number(store.story(p.id).systemId) === system.id)
  return project ? store.story(project.id).guide : ''
}
</script>
<template>
  <section class="experience-space" id="systems"><div class="section"><div class="section-heading"><div><span class="eyebrow">02 / PLAYGROUND</span><h2>不妨，亲自体验一下<span class="accent">↗</span></h2></div><p>打开实际运行的系统，感受代码背后的细节。<br />选择一个入口，开始探索。</p></div>
    <p v-if="store.systemsError" class="inline-error" role="status">{{ store.systemsError }}。<button @click="store.loadAll()">重新加载</button></p>
    <div class="systems-grid" v-if="systems.length">
      <article class="system-card" v-for="system in systems" :key="system.id">
        <div class="system-card-head"><span class="system-icon" :class="'tone-' + system.coverColor"><IconSvg :name="system.icon" /></span><span class="system-mode">{{ system.jumpMode === 'direct' ? '公开访问' : '访客体验' }}</span></div>
        <h3>{{ system.name }}</h3><p>{{ system.description }}</p>
        <div class="system-card-actions">
          <a v-if="systemLink(system, store.preview)" class="system-enter" :href="systemLink(system, store.preview)" target="_blank" rel="noopener noreferrer" :aria-label="'进入系统：' + system.name">进入系统 <IconSvg name="external" /></a>
          <span v-else class="system-unavailable">{{ store.preview ? '预览模式' : '地址暂不可用' }}</span>
          <button class="system-guide" @click="selected = system" :aria-label="'查看体验指引：' + system.name">体验指引</button>
        </div>
      </article>
    </div>
    <div class="empty-state" v-else-if="!store.systemsError"><p>体验空间正在准备中，先从上方的项目案例开始了解吧。</p></div>
    <div class="playground-note"><IconSvg name="shield" /><span>演示环境供项目体验使用，请勿填写真实敏感信息。</span><span class="mono">EXPLORE. BREAK. LEARN.</span></div>
  </div></section>
  <Teleport to="body"><div class="modal-scrim" v-if="selected" @click.self="selected = null" @keydown.esc="selected = null"><section class="guide-dialog" role="dialog" aria-modal="true" aria-labelledby="guide-title" tabindex="-1" v-focus-trap><button class="dialog-close" aria-label="关闭体验指引" @click="selected = null"><IconSvg name="close" /></button><span class="eyebrow">BEFORE YOU EXPLORE</span><h2 id="guide-title">{{ selected.name }}</h2><p>{{ selected.description }}</p><div class="guide-content"><h3>建议体验路径</h3><p class="preserve-lines">{{ guide(selected) || '进入系统后，可先浏览主要功能，再探索完整的业务操作流程。如需账号或操作说明，请联系站点作者。' }}</p></div><p class="guide-note">{{ selected.jumpMode === 'direct' ? '将在新标签页打开体验入口。' : '使用访客身份进入演示环境，无需你的个人账号。' }}</p><p class="inline-error" v-if="store.preview">当前为设计预览，示例系统暂不开放跳转。</p><a v-else-if="systemLink(selected)" class="btn btn-primary" :href="systemLink(selected)" target="_blank" rel="noopener noreferrer" @click="selected = null">进入系统 <IconSvg name="external" /></a><p v-else class="inline-error">该系统尚未配置有效地址，请联系作者。</p></section></div></Teleport>
</template>
