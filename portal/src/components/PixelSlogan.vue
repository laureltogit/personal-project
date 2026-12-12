<script setup lang="ts">
import { ref } from 'vue'
import { letters, slogan } from '../data/pixelSlogan'

const replay = ref(0)
const accentStart = slogan.indexOf('，') + 1
</script>

<template>
  <h1 class="pixel-title">
    <button type="button" :aria-label="slogan" title="点击重播像素动画" @click="replay++">
      <span :key="replay" class="line">
        <span v-for="(letter, index) in letters" :key="index"
              class="glyph" :class="{ accent: index >= accentStart, comma: letter.char === '，' }"
              :style="{ '--delay': index * 125 + 'ms' }">
          <span class="type">{{ letter.char }}</span>
          <svg :viewBox="letter.viewBox" aria-hidden="true" shape-rendering="crispEdges">
            <path v-for="(d, phase) in letter.paths" :key="phase" :d="d"
                  :style="{ '--phase': phase * 28 + 'ms' }" />
          </svg>
        </span>
      </span>
    </button>
  </h1>
</template>

<style scoped>
.pixel-title {
  container-type: inline-size;
  margin: 18px 0 10px;
}
button {
  display: block;
  background: none;
  border: 0;
  font-family: var(--font-sans);
  font-weight: 700;
  font-size: min(4.4vw, 52px);
  font-size: min(11.8cqi, 52px);
  line-height: 1.3;
}
.line { display: flex; }
.glyph {
  position: relative;
  display: grid;
  place-items: center;
  width: .965em;
  flex: none;
}
.comma { width: .56em; }
.type { white-space: nowrap; }
svg {
  display: none;
  position: absolute;
  width: .96em;
  height: .96em;
  fill: currentColor;
  stroke: currentColor;
  stroke-width: .32;
}
.comma svg { width: .42em; }
@media (prefers-reduced-motion: no-preference) {
  /* Keep the real text in flow so the handoff never moves the layout. */
  .type { animation: resolve-type 180ms ease-out calc(var(--delay) + 400ms) backwards; }
  svg {
    display: block;
    animation: dissolve 180ms ease-in calc(var(--delay) + 400ms) forwards;
  }
  path { animation: assemble 300ms cubic-bezier(.2,.75,.3,1) calc(var(--delay) + var(--phase)) backwards; }
  path:nth-child(1) { --from: -3px 4px; }
  path:nth-child(2) { --from: 4px 2px; }
  path:nth-child(3) { --from: 2px -3px; }
  path:nth-child(4) { --from: -4px -2px; }
  path:nth-child(5) { --from: 1px 5px; }
  path:nth-child(6) { --from: 3px -4px; }
  @keyframes assemble {
    from { opacity: 0; translate: var(--from); }
    to { opacity: 1; translate: 0 0; }
  }
  @keyframes resolve-type { from { opacity: 0; } to { opacity: 1; } }
  @keyframes dissolve { to { opacity: 0; } }
}
@media (max-width: 720px) {
  .pixel-title { margin: 14px 0 6px; }
  button { font-size: min(10.5vw, 46px); }
}
</style>
