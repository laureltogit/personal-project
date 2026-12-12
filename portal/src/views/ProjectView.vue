<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { parseJsonArray } from '../api'
import { useSiteStore } from '../stores/site'
import { useToast } from '../composables/useToast'
import { demoLink, repoLink } from '../utils/links'
import ProjectVisual from '../components/ProjectVisual.vue'
import IconSvg from '../components/IconSvg.vue'
const route = useRoute()
const store = useSiteStore()
const { toast } = useToast()
const project = computed(() => store.projects.find((p) => p.id === Number(route.params.id)))
const story = computed(() => project.value ? store.story(project.value.id) : {})
const demo = computed(() => project.value ? demoLink(project.value, story.value, store.systems, store.preview) : '')
const next = computed(() => { const index = store.projects.findIndex((p) => p.id === project.value?.id); return store.projects[(index + 1) % store.projects.length] })
const home = computed(() => ({ path: '/', hash: '#projects', query: store.preview ? { preview: '1' } : {} }))
async function share() { try { await navigator.clipboard.writeText(location.href); toast('案例链接已复制') } catch { toast('请复制浏览器地址栏中的链接', 'err') } }
watch(project, (p) => { document.title = p ? `${p.title} · 项目案例` : '项目未找到' }, { immediate: true })
</script>
<template>
  <article class="case-page section" v-if="project"><RouterLink :to="home" class="back-link">← 返回项目作品</RouterLink><div class="case-heading"><div><span class="eyebrow">PROJECT CASE STUDY / {{ project.category }}</span><h1>{{ project.title }}</h1><p>{{ project.summary }}</p></div><button class="btn btn-ghost btn-sm" @click="share"><IconSvg name="link" />分享案例</button></div><ProjectVisual :project="project" :story="story" /><div class="case-layout"><div class="case-body"><section><span class="eyebrow">01 / THE CONTEXT</span><h2>从什么问题开始</h2><p>{{ project.background || '项目背景正在整理中，欢迎联系作者交流。' }}</p></section><section v-if="parseJsonArray(project.highlights).length"><span class="eyebrow">02 / THE APPROACH</span><h2>如何设计与实现</h2><ol class="case-highlights"><li v-for="(point, index) in parseJsonArray(project.highlights)" :key="point"><span>{{ String(index + 1).padStart(2, '0') }}</span><p>{{ point }}</p></li></ol></section><section v-if="project.metric"><span class="eyebrow">03 / THE OUTCOME</span><h2>最终交付的结果</h2><div class="case-outcome"><IconSvg name="chart" /><strong>{{ project.metric }}</strong><span>项目关键指标 · 由作者提供</span></div></section><section id="try-project"><span class="eyebrow">04 / TRY IT YOURSELF</span><h2>亲自体验这个项目</h2><p class="preserve-lines">{{ story.guide || '建议先了解项目的主要业务场景，再体验核心功能。如需演示账号或进一步说明，欢迎与我联系。' }}</p><p v-if="store.preview" class="guide-note">设计预览模式下，示例演示和源码入口已关闭。</p><p v-if="!demo && !store.preview" class="guide-note">该项目尚未配置系统地址。</p><div class="case-actions"><a v-if="demo" :href="demo" class="btn btn-primary" target="_blank" rel="noopener noreferrer">进入系统 <IconSvg name="external" /></a><a v-if="repoLink(project.repoUrl) && !store.preview" :href="repoLink(project.repoUrl)" class="btn btn-ghost" target="_blank" rel="noopener noreferrer"><IconSvg name="github" />查看源码</a><button v-if="!demo" class="btn btn-primary" disabled>进入系统 <IconSvg name="external" /></button></div></section></div><aside class="case-aside"><span class="eyebrow">PROJECT AT A GLANCE</span><dl><template v-if="story.role"><dt>我的职责</dt><dd>{{ story.role }}</dd></template><template v-if="story.period"><dt>项目周期</dt><dd>{{ story.period }}</dd></template><dt>项目方向</dt><dd>{{ project.category }}</dd><dt>技术栈</dt><dd class="project-tags"><span v-for="tag in parseJsonArray(project.techStack)" :key="tag">{{ tag }}</span></dd></dl><a href="#try-project" class="text-link">查看体验指引 ↘</a></aside></div><RouterLink v-if="next && next.id !== project.id" class="next-project" :to="{ path: '/projects/' + next.id, query: store.preview ? { preview: '1' } : {} }"><span><small class="eyebrow">NEXT PROJECT</small><strong>{{ next.title }}</strong></span><IconSvg name="arrowRight" /></RouterLink></article>
  <div class="page-state" v-else><span class="eyebrow">404 / PROJECT NOT FOUND</span><h1>这件作品暂时不在展台上</h1><p>项目可能已下架，或链接有误。</p><RouterLink class="btn btn-primary" :to="home">浏览其他作品 <IconSvg name="arrowRight" /></RouterLink></div>
</template>
