<script setup lang="ts">
import type { Profile, Social } from '../api'
import { useToast } from '../composables/useToast'
import { safeUrl } from '../utils/links'
import IconSvg from './IconSvg.vue'
const props = defineProps<{ profile: Profile; socials: Social[] }>()
const { toast } = useToast()
async function copyEmail() {
  try { await navigator.clipboard.writeText(props.profile.email); toast('邮箱已复制，期待你的来信') }
  catch { toast('暂时无法复制，请手动选择邮箱', 'err') }
}
</script>
<template><section class="contact-section" id="contact"><div class="contact-main"><span class="eyebrow">HAVE SOMETHING IN MIND?</span><h2>好的合作，<br />从一次交流开始<span>↗</span></h2><p>{{ profile.resumeNote || '欢迎聊聊项目、技术，或下一个值得构建的想法。' }}</p><div class="contact-actions" v-if="profile.email"><a :href="'mailto:' + profile.email" class="contact-email">{{ profile.email }}</a><button class="copy-button" @click="copyEmail" aria-label="复制联系邮箱"><IconSvg name="copy" /></button></div></div><div class="contact-aside"><span class="contact-star">✳</span><div class="contact-socials"><a v-for="social in socials.filter((s) => safeUrl(s.url))" :key="social.name" :href="safeUrl(social.url)" target="_blank" rel="noopener noreferrer"><span>{{ social.name }}</span><IconSvg name="external" /></a><a v-if="safeUrl(profile.resumeUrl)" :href="safeUrl(profile.resumeUrl)" target="_blank" rel="noopener noreferrer"><span>查看个人简历</span><IconSvg name="external" /></a></div></div></section></template>
