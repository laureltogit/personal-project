<script setup lang="ts">
import { ref } from 'vue'

const lead = '热爱技术，'
const emphasis = '无限进步'
const replay = ref(0)
</script>

<template>
  <h1 class="slogan">
    <button type="button" :aria-label="lead + emphasis" title="点击重播标语动画" @click="replay++">
      <span :key="replay" class="line" aria-hidden="true">
        <span v-for="(char, i) in lead" :key="i" class="glyph" :class="{ comma: char === '，' }"
              :style="{ '--index': i }">{{ char }}</span>
        <span class="emphasis" :style="{ '--count': emphasis.length }">
          <span v-for="(char, i) in emphasis" :key="i" class="glyph"
                :style="{ '--index': lead.length + i, '--position': i }">{{ char }}</span>
          <svg viewBox="0 0 220 12" preserveAspectRatio="none" focusable="false">
            <path d="M1 10 Q87 -5 214 6 Q224 7 216 8 C147 4 77 3 3 12 Q0 12 1 10Z" />
          </svg>
        </span>
      </span>
    </button>
  </h1>
</template>

<style scoped>
@font-face {
  font-family: "ZCOOL XiaoWei";
  src: url("/fonts/zcool-xiaowei-hero.woff2") format("woff2");
  font-display: swap;
}
.slogan {
  container-type: inline-size;
  margin: 18px 0 14px;
}
button {
  display: block;
  background: none;
  border: 0;
  font-family: "ZCOOL XiaoWei", "Songti SC", SimSun, serif;
  font-weight: 400;
  font-size: min(4.4vw, 52px);
  font-size: min(11.65cqi, 52px);
  line-height: 1.3;
}
.line, .emphasis { display: flex; }
.glyph {
  width: .99em;
  flex: none;
  white-space: nowrap;
}
.comma { width: 1em; margin-inline: -.225em; }
.emphasis {
  position: relative;
  color: var(--accent);
}
@supports (background-clip: text) or (-webkit-background-clip: text) {
  .emphasis .glyph {
    /* Align each independently animated character to one continuous gradient. */
    background: linear-gradient(105deg, #ac4427, #d96930 58%, #be4b26);
    background-size: calc(var(--count) * 100%) 100%;
    background-position: calc(var(--position) * 100% / (var(--count) - 1)) 0;
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }
}
svg {
  position: absolute;
  bottom: -.08em;
  left: 1%;
  width: 98%;
  height: .19em;
  fill: #da713b;
}
@media (prefers-reduced-motion: no-preference) {
  .glyph {
    animation: rise .52s cubic-bezier(.2,.75,.25,1) calc(var(--index) * 85ms) backwards;
  }
  svg { animation: draw .58s cubic-bezier(.4,0,.2,1) .9s backwards; }
  @keyframes rise {
    from { opacity: 0; transform: translateY(.24em); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes draw {
    from { clip-path: inset(0 100% 0 0); }
    to { clip-path: inset(0); }
  }
}
@media (forced-colors: active) {
  .emphasis .glyph { color: ButtonText; }
}
@media (max-width: 720px) {
  .slogan { margin: 14px 0 10px; }
  button { font-size: min(10.6vw, 46px); }
}
</style>
