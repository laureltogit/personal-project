<script setup lang="ts">
import { computed, ref } from 'vue'
import { parseJsonArray } from '../api'
import { useSiteStore } from '../stores/site'
import { safeUrl } from '../utils/links'
import IconSvg from './IconSvg.vue'
import ProjectStack from './ProjectStack.vue'

const store = useSiteStore()
const position = ref(0)
const total = computed(() => store.spotlightProjects.length)
const index = computed(() => position.value % total.value)
const project = computed(() => store.spotlightProjects[index.value])
const story = computed(() => store.story(project.value.id))
const failedCover = ref('')
const cover = computed(() => safeUrl(story.value.coverUrl))
const tags = computed(() => parseJsonArray(project.value.techStack).slice(0, 4))
// Separate a short product name from its description when the title contains both.
const title = computed(() => {
  const text = project.value.title.trim()
  const parts = /^([A-Za-z][\w.+# -]{0,14})\s+(.+)$/.exec(text)
  return parts ? { name: parts[1], detail: parts[2] } : { name: text, detail: '' }
})

function step(delta: number) {
  position.value = (index.value + delta + total.value) % total.value
}
function pad(n: number) { return String(n).padStart(2, '0') }
</script>

<template>
  <section class="spotlight" aria-label="项目推荐" :data-color="project.coverColor">
    <div aria-live="polite" aria-atomic="true">
      <div class="feature" :key="project.id">
        <div class="heading">
          <div class="label">
            <IconSvg name="star" />{{ index === 0 || story.featured ? '精选项目' : '项目展示' }}
            <span v-if="project.category">{{ project.category }}</span>
          </div>
          <h2 :class="{ compact: !title.detail || title.name.length > 10 }">
            <span>{{ title.name }}</span>
            <small v-if="title.detail">{{ title.detail }}</small>
          </h2>
        </div>
        <div class="art">
          <img v-if="cover && failedCover !== cover" :src="cover" :alt="project.title + ' 项目截图'"
               @error="failedCover = cover" />
          <ProjectStack v-else :icon="project.icon" />
        </div>
        <div class="details">
          <p v-if="project.summary || project.metric">{{ project.summary || project.metric }}</p>
          <ul v-if="tags.length" aria-label="主要技术">
            <li v-for="(tag, i) in tags" :key="i">{{ tag }}</li>
          </ul>
        </div>
      </div>
    </div>
    <div class="controls">
      <RouterLink class="read" :to="{ path: '/projects/' + project.id, query: store.preview ? { preview: '1' } : {} }"
                  :aria-label="'查看项目案例：' + project.title">
        查看案例 <IconSvg name="arrowRight" />
      </RouterLink>
      <template v-if="total > 1">
        <span class="counter mono">{{ pad(index + 1) }} <span>/ {{ pad(total) }}</span></span>
        <button type="button" aria-label="上一个项目" @click="step(-1)"><IconSvg class="back" name="arrowRight" /></button>
        <button type="button" aria-label="下一个项目" @click="step(1)"><IconSvg name="arrowRight" /></button>
      </template>
    </div>
  </section>
</template>

<style scoped>
.spotlight {
  --tone: #287e84;
  --wash: #e3f1ec;
  --pad: clamp(20px, 2.5vw, 32px);
  container-type: inline-size;
  position: relative;
  isolation: isolate;
  min-width: 0;
  padding: 0 var(--pad);
  border: 1px solid color-mix(in srgb, var(--tone) 15%, #eeece7);
  border-radius: 18px;
  background: linear-gradient(110deg, #fffefa 0%, #fffefa80 46%, transparent 90%), var(--wash);
  box-shadow: 0 12px 36px -26px #452f1b45;
}
[data-color="amber"] { --tone: #bd522c; --wash: #fae7d4; }
[data-color="violet"] { --tone: #6953a2; --wash: #e9e6f7; }
[data-color="magenta"] { --tone: #a84367; --wash: #f7e4e9; }
[data-color="green"] { --tone: #4f764a; --wash: #e3eedc; }
[data-color="blue"] { --tone: #3667ad; --wash: #e1ecf9; }
.spotlight::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  background: radial-gradient(var(--tone) .75px, transparent 1px) 0 0 / 15px 15px;
  opacity: .18;
  mask-image: linear-gradient(110deg, transparent 35%, #000 85%);
}
.feature {
  display: grid;
  grid-template-columns: 51% 49%;
  grid-template-rows: auto 1fr;
  align-content: center;
  gap: 14px 0;
  padding: 27px 0 23px;
  min-height: 280px;
  animation: enter .32s ease-out;
}
@keyframes enter {
  from { opacity: .35; transform: translateY(4px); }
}
.label, .controls, .read, ul { display: flex; align-items: center; }
.label { gap: 7px; font-size: 12px; font-weight: 600; color: var(--tone); }
.label svg { width: 14px; height: 14px; fill: currentColor; }
.label span { color: #696960; font-weight: 400; }
.label span::before { content: "/"; margin: 0 11px 0 4px; opacity: .5; }
h2 { margin-top: 19px; font-size: clamp(32px, 7.6cqi, 45px); line-height: 1.08; letter-spacing: -.045em; }
h2.compact { font-size: clamp(22px, 5.2cqi, 32px); line-height: 1.3; letter-spacing: -.02em; }
h2 span, h2 small, p { display: -webkit-box; -webkit-box-orient: vertical; overflow: hidden; }
h2 span { -webkit-line-clamp: 2; }
h2 small { margin-top: 6px; font-size: clamp(17px, 3.6cqi, 21px); font-weight: 600; line-height: 1.4; letter-spacing: 0; -webkit-line-clamp: 2; }
.details, .heading, .art { min-width: 0; }
p { color: #60605a; font-size: 13px; line-height: 1.85; -webkit-line-clamp: 3; }
ul { list-style: none; gap: 6px; flex-wrap: wrap; margin-top: 15px; }
li { font: 11px/1.6 var(--font-mono); background: #ffffffa6; border: 1px solid #4935171c; padding: 3px 8px; border-radius: 6px; color: #504d47; }
.art { position: relative; grid-area: 1 / 2 / 3 / 3; }
.art img {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  left: 6%;
  width: 99%;
  max-height: 94%;
  object-fit: contain;
  border-radius: 8px;
  box-shadow: 0 12px 24px -10px #42321e40;
}
.controls { border-top: 1px solid #4837181c; padding: 13px 0; gap: 9px; min-height: 64px; }
.read { gap: 9px; font-size: 13px; font-weight: 600; margin-right: auto; }
.read::after { content: ""; position: absolute; inset: 0; border-radius: 18px; }
.read svg { transition: transform .2s; }
.read:hover, .read:focus-visible { color: var(--tone); }
.read:hover svg { transform: translateX(4px); }
.counter { margin-right: 6px; font-size: 12px; }
.counter span { color: #767166; }
button {
  position: relative;
  display: grid;
  place-items: center;
  width: 35px;
  height: 35px;
  background: #fff9;
  border: 1px solid #48371825;
  border-radius: 50%;
  transition: background .2s, color .2s;
}
button:hover { background: var(--ink); color: white; }
.controls svg { width: 17px; height: 17px; }
.back { transform: rotate(180deg); }
@container (max-width: 480px) {
  .feature { grid-template-columns: 55% 45%; padding: 20px 0; gap: 16px 0; min-height: 0; }
  .art { grid-row: 1; min-height: 130px; }
  .details { grid-column: 1 / -1; }
  .heading { align-self: center; }
  h2 { margin-top: 13px; }
  h2 small { font-size: 16px; }
  p { font-size: 12px; }
  ul { margin-top: 12px; }
  li { font-size: 10px; }
  .controls { min-height: 60px; padding: 10px 0; }
}
</style>
