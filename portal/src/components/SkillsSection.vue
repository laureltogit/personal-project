<script setup lang="ts">
import type { SkillGroup } from '../api'
import { parseJsonArray } from '../api'
import { useSiteStore } from '../stores/site'
import IconSvg from './IconSvg.vue'
defineProps<{ skills: SkillGroup[] }>()
const store = useSiteStore()
function evidence(group: SkillGroup) {
  const terms = group.items.flatMap((item) => item.name.toLowerCase().split(/\s*\/\s*/))
  return store.projects.filter((project) => parseJsonArray(project.techStack).some((tag) => terms.some((term) => term === tag.toLowerCase())))
}
</script>
<template><div id="skills" class="skills-list"><h3 class="about-subtitle">工具与能力 <span>MY TOOLKIT</span></h3><div class="skill-group" v-for="group in skills" :key="group.group"><h4><IconSvg :name="group.icon" />{{ group.group }}</h4><div class="skill-tags"><span v-for="item in group.items" :key="item.name">{{ item.name }}</span></div><div v-if="evidence(group).length" class="skill-evidence">应用于 <RouterLink v-for="project in evidence(group).slice(0, 2)" :key="project.id" :to="{ path: '/projects/' + project.id, query: store.preview ? { preview: '1' } : {} }">{{ project.title.split(' ')[0] }} ↗</RouterLink></div></div></div></template>
