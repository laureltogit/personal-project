<script setup lang="ts">
import { useId } from 'vue'
import IconSvg from './IconSvg.vue'

defineProps<{ icon: string }>()
const id = useId()
const paint = (key: string) => `url(#${id}-${key})`
const nodes = [[39, 91], [302, 81], [42, 192], [292, 222]]
</script>

<template>
  <svg class="stack" viewBox="0 0 340 286" fill="none" aria-hidden="true">
    <defs>
      <linearGradient :id="id + '-top'" x1="0" y1="0" x2=".7" y2="1">
        <stop stop-color="#fff" /><stop offset=".58" stop-color="#fffefa" />
        <stop offset="1" stop-color="#e4e1d9" />
      </linearGradient>
      <linearGradient :id="id + '-edge'">
        <stop stop-color="#eae7df" /><stop offset=".46" stop-color="#faf9f5" />
        <stop offset=".54" stop-color="#dad6ce" /><stop offset=".95" stop-color="#bab8b2" />
        <stop offset="1" stop-color="#e3e0d8" />
      </linearGradient>
      <linearGradient :id="id + '-color'" x1="0" y1="0" x2=".85" y2="1">
        <stop class="light" /><stop offset=".5" class="bright" /><stop offset="1" stop-color="currentColor" />
      </linearGradient>
      <linearGradient :id="id + '-rim'">
        <stop stop-color="currentColor" /><stop offset=".47" class="bright" />
        <stop offset=".55" stop-color="currentColor" /><stop offset=".92" class="dark" />
        <stop offset="1" stop-color="currentColor" />
      </linearGradient>
      <radialGradient :id="id + '-shadow'">
        <stop stop-color="#4a3422" stop-opacity=".36" /><stop offset="1" stop-color="#56331a" stop-opacity="0" />
      </radialGradient>
      <path :id="id + '-face'" d="M80 78 157 36Q170 29 183 36L260 78Q276 87 260 96L183 138Q170 145 157 138L80 96Q64 87 80 78Z" />
      <path :id="id + '-side'" d="M72 87V110Q72 115 80 119L157 161Q170 168 183 161L260 119Q268 115 268 110V87L170 125Z" />
      <g :id="id + '-unit'">
        <use :href="'#' + id + '-side'" :fill="paint('edge')" />
        <use :href="'#' + id + '-face'" :fill="paint('top')" stroke="white" stroke-width="1.5" />
        <g transform="translate(88 112) skewY(29)">
          <rect width="31" height="5" rx="2.5" fill="#78736e" />
          <rect width="22" height="3" x="1" y="1" rx="1.5" class="light" />
          <circle cx="39" cy="2.5" r="2" fill="currentColor" />
        </g>
        <g transform="translate(219 131) skewY(-29)" stroke="#74736f" stroke-width="2.6" stroke-linecap="round">
          <path v-for="i in 8" :key="i" :d="`M${i * 4} 0v8`" />
        </g>
      </g>
      <g :id="id + '-node'">
        <ellipse cy="5" rx="26" ry="12" :fill="paint('shadow')" />
        <path d="M-15 -10V1L0 9 15 1V-10" :fill="paint('rim')" />
        <path d="M-15 -10 0 -18 15 -10 0 -2Z" :fill="paint('color')" stroke="#ffffffb0" />
        <path d="M-5 -10 0 -13 5 -10 0 -7Z" fill="white" />
      </g>
    </defs>

    <g stroke="currentColor" stroke-linejoin="round" stroke-width="1.3">
      <path opacity=".32" d="M39 91 83 67 133 94M302 81 253 54 219 73M42 192 90 218 136 193M292 222 253 244 211 221" />
      <path :id="id + '-wires'" opacity=".45" d="M39 91v39l98 54M302 81v49l-98 54M42 192l79-43M292 222v-35l-76-42" />
      <path class="signal" pathLength="100" d="M39 91v39l98 54M302 81v49l-98 54M42 192l79-43M292 222v-35l-76-42" />
      <path opacity=".24" stroke-dasharray="4 5" d="M13 146 170 61 327 146 170 234Z" />
    </g>
    <ellipse cx="177" cy="212" rx="128" ry="61" :fill="paint('shadow')" />
    <use v-for="([x, y], i) in nodes" :key="i" :href="'#' + id + '-node'" :x="x" :y="y" />
    <use :href="'#' + id + '-unit'" y="82" />
    <use :href="'#' + id + '-face'" y="76" fill="#473d34" opacity=".18" />
    <use :href="'#' + id + '-unit'" y="41" />
    <use :href="'#' + id + '-face'" y="35" fill="currentColor" opacity=".2" />
    <g class="cap">
      <use :href="'#' + id + '-side'" :fill="paint('rim')" />
      <use :href="'#' + id + '-face'" :fill="paint('color')" stroke="#fff8e9" stroke-width="1.5" />
      <use :href="'#' + id + '-face'" transform="translate(14 7) scale(.92)" stroke="white" opacity=".4" />
      <g transform="translate(134 60) scale(1 .74)">
        <IconSvg :name="icon" width="72" height="72" :class="['mark', { bolt: icon === 'zap' }]" />
      </g>
      <path d="M88 114 101 121M108 125 111 127" stroke="white" stroke-linecap="round" stroke-width="3" />
    </g>
  </svg>
</template>

<style scoped>
.stack {
  position: absolute;
  width: 116%;
  height: 120%;
  left: -5%;
  top: -11%;
  color: var(--tone);
  pointer-events: none;
}
.light { stop-color: color-mix(in srgb, currentColor 48%, white); fill: var(--wash); }
.bright { stop-color: color-mix(in srgb, currentColor 86%, white); }
.dark { stop-color: color-mix(in srgb, currentColor 70%, #291713); }
.mark { width: 72px; height: 72px; color: white; stroke-width: 1.65; }
.bolt { fill: currentColor; stroke-width: 1; }
.signal { stroke-dasharray: 3 24; stroke-linecap: round; }
.cap { transition: transform .35s ease; }
@media (prefers-reduced-motion: no-preference) {
  .signal { animation: flow 3.5s linear infinite; }
  @keyframes flow { to { stroke-dashoffset: -27; } }
  .spotlight:hover .cap { transform: translateY(-6px); }
}
@container (max-width: 480px) {
  .stack { width: 118%; left: -7%; }
}
</style>
