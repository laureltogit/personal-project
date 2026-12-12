<script setup lang="ts">
import { watchEffect } from 'vue'
import { useSiteStore } from '../stores/site'
import HeroSection from '../components/HeroSection.vue'
import ProjectsSection from '../components/ProjectsSection.vue'
import SystemsSection from '../components/SystemsSection.vue'
import SkillsSection from '../components/SkillsSection.vue'
import ExperienceSection from '../components/ExperienceSection.vue'
import ContactSection from '../components/ContactSection.vue'
const store = useSiteStore()
watchEffect(() => {
  const name = store.site?.profile.name
  document.title = name ? `${name} · 开发者作品集` : '开发者作品集'
})
</script>
<template><template v-if="store.site">
  <HeroSection :profile="store.site.profile" /><ProjectsSection /><SystemsSection :systems="store.systems" />
  <section class="section about-section" id="about"><div class="about-intro"><span class="eyebrow">03 / THE PERSON BEHIND THE CODE</span><h2>保持好奇，<br />认真构建。</h2><p>{{ store.site.profile.bio }}</p><a class="text-link" href="#contact">进一步认识我 <span>↗</span></a></div><div class="about-content"><SkillsSection :skills="store.site.skills || []" /><ExperienceSection :experience="store.site.experience || []" /></div></section>
  <ContactSection :profile="store.site.profile" :socials="store.site.socials || []" />
</template></template>
