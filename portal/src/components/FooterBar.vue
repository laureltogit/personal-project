<script setup lang="ts">
defineProps<{ name: string }>()
const year = new Date().getFullYear()
</script>
<template><footer class="footer"><span>© {{ year }} {{ name }} <span class="footer-slash">/</span> 用心构建，持续进化。</span><span class="mono">THOUGHTFULLY DESIGNED. CAREFULLY BUILT.</span><a href="#main-content">回到顶部 ↑</a></footer></template>
