<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { configApi, projectApi, systemApi, type ProjectForm, type SystemForm } from '../api'
interface Story { role?: string; period?: string; coverUrl?: string; systemId?: number; guide?: string; featured?: boolean }
const projects = ref<ProjectForm[]>([])
const systems = ref<SystemForm[]>([])
const stories = ref<Record<string, Story>>({})
const loading = ref(true)
const saving = ref(false)
const error = ref(false)
const selected = ref('')
async function load() {
  loading.value = true; error.value = false
  try {
    const [config, projectData, systemData] = await Promise.all([configApi.all(), projectApi.list({ page: 1, size: 1000 }), systemApi.list({ page: 1, size: 1000 })])
    projects.value = projectData.records; systems.value = systemData.records
    const saved = config.portfolio as { projects?: Record<string, Story> } | undefined
    stories.value = { ...(saved?.projects || {}) }
    for (const project of projects.value) stories.value[String(project.id)] ||= {}
    selected.value = projects.value[0] ? String(projects.value[0].id) : ''
  } catch (e) { error.value = true; ElMessage.error(e instanceof Error ? e.message : '加载失败') }
  finally { loading.value = false }
}
function isSafe(value?: string) {
  if (!value?.trim()) return true
  try { return ['http:', 'https:'].includes(new URL(value, location.origin).protocol) } catch { return false }
}
async function save() {
  if (Object.values(stories.value).some((s) => !isSafe(s.coverUrl))) { ElMessage.warning('截图地址应为 http(s) 或站内路径'); return }
  saving.value = true
  try { await configApi.save('portfolio', { projects: stories.value }); ElMessage.success('作品展示配置已保存，刷新门户即可查看') }
  catch (e) { ElMessage.error(e instanceof Error ? e.message : '保存失败') }
  finally { saving.value = false }
}
onMounted(load)
</script>
<template><div class="config-section" v-loading="loading"><p class="config-help">补充你的职责、真实截图与体验路径。项目标题、背景和技术亮点仍在「项目管理」维护。</p><el-button v-if="error" @click="load">重新加载</el-button><template v-else-if="selected && stories[selected]"><el-form label-position="top"><el-form-item label="选择项目"><el-select v-model="selected" style="width:100%"><el-option v-for="project in projects" :key="project.id" :label="project.title" :value="String(project.id)" /></el-select></el-form-item><div class="config-two-columns"><el-form-item label="我的职责"><el-input v-model="stories[selected].role" placeholder="如：独立全栈开发 / 后端核心设计" maxlength="100" /></el-form-item><el-form-item label="项目周期"><el-input v-model="stories[selected].period" placeholder="如：2026.03 — 2026.06" maxlength="100" /></el-form-item></div><el-form-item label="真实项目截图 URL"><el-input v-model="stories[selected].coverUrl" placeholder="如：/uploads/nova.webp 或 https://…" /><p class="form-tip">留空或加载失败时展示标注为「界面示意」的预览。请使用实际项目截图。</p></el-form-item><el-form-item label="关联演示系统"><el-select v-model="stories[selected].systemId" clearable placeholder="选择已接入的系统" style="width:100%"><el-option v-for="system in systems" :key="system.id" :value="system.id" :label="system.name + (system.status === 1 ? '' : '（已停用）')" /></el-select><p class="form-tip">优先使用关联的系统入口，支持现有免登模式；未关联时使用项目自身的演示地址。</p></el-form-item><el-form-item label="演示体验指引"><el-input v-model="stories[selected].guide" type="textarea" :rows="6" placeholder="写 3 步即可完成的核心体验路径，可附公开演示账号，请勿填写管理员密码。" /></el-form-item><el-form-item label="精选作品"><el-switch v-model="stories[selected].featured" /><span class="form-tip" style="margin-left:12px">首页优先展示排序最前的精选项目</span></el-form-item><el-button type="primary" :loading="saving" @click="save">保存作品展示配置</el-button></el-form></template><el-empty v-else-if="!loading && !error" description="先在项目管理中创建一个作品，再配置展示内容。" /></div></template>
