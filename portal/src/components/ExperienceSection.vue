<script setup lang="ts">
import type { Experience } from '../api'
defineProps<{ experience: Experience[] }>()
</script>
<template><div class="experience-list" v-if="experience.length" id="experience"><h3 class="about-subtitle">一路走来 <span>EXPERIENCE</span></h3><details class="experience-item" v-for="(item, index) in experience" :key="item.period" :open="index === 0"><summary><span><small>{{ item.period }}</small><strong>{{ item.role }}</strong><span class="experience-org">{{ item.org }}</span></span><b>+</b></summary><ul><li v-for="point in item.points" :key="point">{{ point }}</li></ul></details></div></template>
