<script setup lang="ts">
import { useSiteStore } from '../stores/site'
import { parseJsonArray } from '../api'
import { demoLink } from '../utils/links'
import IconSvg from './IconSvg.vue'
import ProjectVisual from './ProjectVisual.vue'
const store = useSiteStore()
function reset() { store.category = '全部'; store.keyword = '' }
</script>
<template><section class="section projects-section" id="projects">
  <div class="section-heading"><div><span class="eyebrow">01 / SELECTED WORK</span><h2>项目作品<span class="accent">.</span></h2></div></div>
  <div class="project-toolbar"><div class="filter-tabs" aria-label="项目分类"><button v-for="cat in store.categories" :key="cat" :class="{ active: store.category === cat }" :aria-pressed="store.category === cat" @click="store.category = cat">{{ cat }}<span v-if="cat === '全部'">{{ String(store.projects.length).padStart(2, '0') }}</span></button></div><label class="project-search"><IconSvg name="search" /><input v-model="store.keyword" type="search" placeholder="搜索项目、技术栈…" aria-label="搜索项目、技术栈" /></label></div>
  <div class="projects-grid" v-if="store.filteredProjects.length"><article class="project-card" v-for="(project, index) in store.filteredProjects" :key="project.id">
    <RouterLink class="project-cover-link" :to="{ path: '/projects/' + project.id, query: store.preview ? { preview: '1' } : {} }" :aria-label="'查看' + project.title + '的项目案例'"><ProjectVisual :project="project" :story="store.story(project.id)" /><span class="project-featured" v-if="store.story(project.id).featured">精选作品</span><span class="cover-arrow"><IconSvg name="external" /></span></RouterLink>
    <div class="project-info"><div class="project-topline"><span>{{ project.category }} · {{ store.story(project.id).role || '项目实践' }}</span><span class="mono">{{ String(index + 1).padStart(2, '0') }}</span></div><h3><RouterLink :to="{ path: '/projects/' + project.id, query: store.preview ? { preview: '1' } : {} }">{{ project.title }}</RouterLink></h3><p>{{ project.summary }}</p><div class="project-tags"><span v-for="tag in parseJsonArray(project.techStack).slice(0, 4)" :key="tag">{{ tag }}</span><span v-if="parseJsonArray(project.techStack).length > 4">+{{ parseJsonArray(project.techStack).length - 4 }}</span></div><div class="project-card-footer"><span class="project-metric" v-if="project.metric"><IconSvg name="chart" />{{ project.metric }}</span><span v-else>工程实践与技术沉淀</span><div class="project-footer-actions"><a v-if="demoLink(project, store.story(project.id), store.systems, store.preview)" :href="demoLink(project, store.story(project.id), store.systems, store.preview)" target="_blank" rel="noopener noreferrer" :aria-label="'在线体验：' + project.title">在线体验 <IconSvg name="external" /></a><RouterLink :to="{ path: '/projects/' + project.id, query: store.preview ? { preview: '1' } : {} }">阅读案例 <IconSvg name="arrowRight" /></RouterLink></div></div></div>
  </article></div>
  <div class="empty-state" v-else><IconSvg name="search" /><h3>{{ store.projects.length ? '还没有匹配的作品' : '下一件作品，正在构建中' }}</h3><p>{{ store.projects.length ? '试试其他关键词，或查看全部项目。' : '新的项目实践将在这里与你见面。' }}</p><button v-if="store.projects.length" class="btn btn-ghost" @click="reset">查看全部作品</button></div>
  <div class="section-footnote"><span class="status-dot"></span>持续构建，持续更新。<span>{{ store.filteredProjects.length }} / {{ store.projects.length }} PROJECTS</span></div>
</section></template>
