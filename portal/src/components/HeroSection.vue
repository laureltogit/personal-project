<script setup lang="ts">
import { computed } from 'vue'
import type { Profile } from '../api'
import { useSiteStore } from '../stores/site'
import { safeUrl } from '../utils/links'
import IconSvg from './IconSvg.vue'
import PixelSlogan from './PixelSlogan.vue'
import ProjectSpotlight from './ProjectSpotlight.vue'

defineProps<{ profile: Profile }>()
const store = useSiteStore()
const experience = computed(() => store.site?.stats?.find((s) => s.label.includes('经验')))
</script>

<template>
  <section id="hero" class="hero">
    <div class="hero-copy">
      <div class="hero-meta">
        <span class="hero-role"><IconSvg name="code" />{{ profile.role?.[0] || '软件开发者' }}</span>
        <span v-if="profile.location"><IconSvg name="pin" />{{ profile.location }}</span>
      </div>
      <PixelSlogan />
      <p v-if="profile.tagline" class="hero-desc">{{ profile.tagline }}</p>
      <p v-if="profile.availability" class="hero-status"><span class="status-dot"></span>{{ profile.availability }}</p>

      <div class="hero-numbers">
        <span v-if="experience">
          <b>{{ experience.value }}{{ experience.suffix }}</b>{{ experience.label }}
        </span>
        <a href="#projects"><b>{{ store.projects.length }}</b>项目作品</a>
        <a v-if="store.systems.length" href="#systems"><b>{{ store.systems.length }}</b>体验入口</a>
      </div>

      <div class="hero-actions">
        <a class="btn btn-primary" href="#projects">查看项目 <IconSvg name="arrowRight" /></a>
        <a v-if="safeUrl(profile.github)" class="btn btn-ghost" :href="safeUrl(profile.github)"
           target="_blank" rel="noopener noreferrer">
          <IconSvg name="github" />GitHub <IconSvg name="external" />
        </a>
      </div>
    </div>

    <ProjectSpotlight v-if="store.projects.length" />
  </section>
</template>

<style scoped>
.hero {
  max-width: 1200px;
  margin: auto;
  padding: 32px 36px 0;
  display: grid;
  grid-template-columns: minmax(0, 41fr) minmax(0, 59fr);
  align-items: center;
  column-gap: clamp(24px, 3vw, 44px);
  overflow-wrap: anywhere;
}
.hero::after {
  content: "";
  grid-column: 1 / -1;
  margin-top: 32px;
  border-bottom: 1px solid var(--line);
}
.hero-copy:only-child { grid-column: 1 / -1; }
.hero-meta, .hero-meta span, .hero-status, .hero-actions, .hero-numbers {
  display: flex;
  align-items: center;
}
.hero-meta, .hero-status {
  flex-wrap: wrap;
  gap: 8px 16px;
  font-size: 13px;
  color: #696e64;
}
.hero-meta span { gap: 6px; }
.hero-meta svg { width: 15px; height: 15px; }
.hero-role { color: var(--ink); font-weight: 600; }
.hero-role svg { color: var(--accent); width: 19px; height: 19px; }
.hero-meta span + span { border-left: 1px solid #d7d9cf; padding-left: 16px; line-height: 1.1; }
.hero-desc { font-size: 16px; color: #61665e; }
.hero-status { margin-top: 8px; gap: 8px; font-size: 12px; }
.hero-numbers { margin: 28px 0; gap: clamp(14px, 2.6vw, 36px); flex-wrap: wrap; }
.hero-numbers > * { font-size: 12px; color: #686e63; }
.hero-numbers > * + * { border-left: 1px solid var(--line); padding-left: clamp(14px, 2.6vw, 36px); }
.hero-numbers b { display: block; font: 500 26px/1.2 var(--font-mono); color: var(--ink); margin-bottom: 5px; }
.hero-numbers a:hover, .hero-numbers a:hover b { color: var(--accent); }
.hero-actions { gap: 12px; flex-wrap: wrap; }
.hero-actions .btn { min-width: 144px; font-size: 13px; padding: 12px 19px; }
@media (max-width: 900px) {
  .hero-actions .btn { min-width: 0; padding: 11px 15px; gap: 8px; }
  .hero-numbers { margin: 22px 0; }
}
@media (max-width: 720px) {
  .hero { grid-template-columns: minmax(0, 1fr); padding: 24px 22px 0; row-gap: 24px; }
  .hero::after { margin-top: 0; }
  .hero-desc { font-size: 14px; }
  .hero-numbers { gap: 7vw; margin: 20px 0; }
  .hero-numbers > * + * { padding-left: 7vw; }
  .hero-numbers b { font-size: 22px; }
  .hero-actions .btn { flex: 1; max-width: 175px; padding-inline: 8px; }
}
</style>
