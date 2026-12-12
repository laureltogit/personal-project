<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus, Delete } from '@element-plus/icons-vue'
import { configApi } from '../api'
import PortfolioConfig from '../components/PortfolioConfig.vue'

const loading = ref(false)
const activeTab = ref('profile')
const saving = ref('')

interface Stat { value: number; suffix: string; label: string }
interface SkillItem { name: string; level: number }
interface SkillGroup { group: string; icon: string; items: SkillItem[] }
interface Experience { period: string; role: string; org: string; points: string[] }
interface Social { name: string; icon: string; url: string; note: string }

const profile = reactive({
  name: '', handle: '', roleText: '', tagline: '', bio: '', email: '', location: '', github: '', resumeNote: '', resumeUrl: '', availability: '',
})
const stats = ref<Stat[]>([])
const skills = ref<SkillGroup[]>([])
const experience = ref<(Omit<Experience, 'points'> & { pointsText: string })[]>([])
const socials = ref<Social[]>([])

const ICON_OPTIONS = ['server', 'layout', 'cloud', 'github', 'pen', 'chat', 'play', 'book', 'terminal', 'box', 'shield', 'chart', 'link', 'zap']

async function load() {
  loading.value = true
  try {
    const data = await configApi.all()
    const p = (data.profile || {}) as Record<string, unknown>
    Object.assign(profile, {
      name: p.name || '', handle: p.handle || '',
      roleText: Array.isArray(p.role) ? (p.role as string[]).join('，') : '',
      tagline: p.tagline || '', bio: p.bio || '', email: p.email || '',
      location: p.location || '', github: p.github || '', resumeNote: p.resumeNote || '',
      resumeUrl: p.resumeUrl || '', availability: p.availability || '',
    })
    stats.value = ((data.stats || []) as Stat[]).map((s) => ({ ...s }))
    skills.value = ((data.skills || []) as SkillGroup[]).map((g) => ({ ...g, items: g.items.map((i) => ({ ...i })) }))
    experience.value = ((data.experience || []) as Experience[]).map((e) => ({
      period: e.period, role: e.role, org: e.org, pointsText: (e.points || []).join('\n'),
    }))
    socials.value = ((data.socials || []) as Social[]).map((s) => ({ ...s }))
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '加载失败')
  } finally {
    loading.value = false
  }
}

async function save(key: string, value: unknown) {
  saving.value = key
  try {
    await configApi.save(key, value)
    ElMessage.success('已保存，门户刷新后生效')
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '保存失败')
  } finally {
    saving.value = ''
  }
}

function saveProfile() {
  if (!profile.name.trim()) {
    ElMessage.warning('姓名不能为空')
    return
  }
  save('profile', {
    name: profile.name.trim(),
    handle: profile.handle.trim(),
    role: profile.roleText.split(/[,，]/).map((s) => s.trim()).filter(Boolean),
    tagline: profile.tagline, bio: profile.bio, email: profile.email,
    location: profile.location, github: profile.github, resumeNote: profile.resumeNote,
    resumeUrl: profile.resumeUrl, availability: profile.availability,
  })
}

function saveStats() {
  save('stats', stats.value.filter((s) => s.label.trim()))
}

function saveSkills() {
  save('skills', skills.value.map((g) => ({ ...g, items: g.items.filter((i) => i.name.trim()) })))
}

function saveExperience() {
  save('experience', experience.value.map((e) => ({
    period: e.period, role: e.role, org: e.org,
    points: e.pointsText.split('\n').map((s) => s.trim()).filter(Boolean),
  })))
}

function saveSocials() {
  save('socials', socials.value.filter((s) => s.name.trim() && s.url.trim()))
}

onMounted(load)
</script>

<template>
  <div v-loading="loading">
    <div class="page-head">
      <div>
        <h3>站点配置</h3>
        <div class="sub">修改门户展示内容，保存后刷新门户即可看到效果</div>
      </div>
    </div>

    <el-tabs v-model="activeTab" class="panel">
      <el-tab-pane label="作品展示与演示" name="portfolio"><PortfolioConfig /></el-tab-pane>
      <!-- 基本信息 -->
      <el-tab-pane label="基本信息" name="profile">
        <div class="config-section">
          <el-form label-position="top">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px">
              <el-form-item label="姓名" required><el-input v-model="profile.name" /></el-form-item>
              <el-form-item label="ID / Handle"><el-input v-model="profile.handle" placeholder="导航栏展示" /></el-form-item>
            </div>
            <el-form-item label="角色标签（逗号分隔，首项显示在首页）">
              <el-input v-model="profile.roleText" placeholder="全栈工程师，后端开发者，开源爱好者" />
            </el-form-item>
            <el-form-item label="一句话介绍（首页展示）"><el-input v-model="profile.tagline" /></el-form-item>
            <el-form-item label="交流 / 求职状态"><el-input v-model="profile.availability" placeholder="如：开放交流 · 关注全栈开发机会" /></el-form-item>
            <el-form-item label="个人简历地址"><el-input v-model="profile.resumeUrl" placeholder="支持 www.baidu.com、https://… 或 /resume.pdf，留空隐藏入口" /></el-form-item>
            <el-form-item label="个人简介"><el-input v-model="profile.bio" type="textarea" :rows="4" /></el-form-item>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px">
              <el-form-item label="邮箱"><el-input v-model="profile.email" /></el-form-item>
              <el-form-item label="所在地"><el-input v-model="profile.location" /></el-form-item>
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px">
              <el-form-item label="GitHub 主页"><el-input v-model="profile.github" /></el-form-item>
              <el-form-item label="面试提示语"><el-input v-model="profile.resumeNote" /></el-form-item>
            </div>
            <el-button type="primary" :loading="saving === 'profile'" @click="saveProfile">保存基本信息</el-button>
          </el-form>
        </div>
      </el-tab-pane>

      <!-- 数据面板 -->
      <el-tab-pane label="数据面板" name="stats">
        <div class="config-section">
          <div class="dynamic-row" v-for="(stat, i) in stats" :key="i">
            <el-input-number v-model="stat.value" :min="0" :max="999999" style="width: 140px" />
            <el-input v-model="stat.suffix" placeholder="后缀 +" style="width: 90px" />
            <el-input v-model="stat.label" placeholder="标签，如：年研发经验" />
            <el-button :icon="Delete" circle @click="stats.splice(i, 1)" />
          </div>
          <el-button :icon="Plus" size="small" @click="stats.push({ value: 0, suffix: '', label: '' })">添加指标</el-button>
          <div style="margin-top: 18px">
            <el-button type="primary" :loading="saving === 'stats'" @click="saveStats">保存数据面板</el-button>
          </div>
        </div>
      </el-tab-pane>

      <!-- 技能栈 -->
      <el-tab-pane label="技能栈" name="skills">
        <div class="config-section">
          <div class="group-card" v-for="(group, gi) in skills" :key="gi">
            <div class="group-card-head">
              <el-input v-model="group.group" placeholder="分组名，如：后端开发" style="max-width: 240px" />
              <el-select v-model="group.icon" style="width: 130px">
                <el-option v-for="icon in ICON_OPTIONS" :key="icon" :label="icon" :value="icon" />
              </el-select>
              <el-button :icon="Delete" circle type="danger" plain @click="skills.splice(gi, 1)" />
            </div>
            <div class="dynamic-row" v-for="(item, ii) in group.items" :key="ii">
              <el-input v-model="item.name" placeholder="技能名，如 Go / Gin" />
              <el-slider v-model="item.level" :min="0" :max="100" style="width: 180px; margin: 0 10px" />
              <span class="mono" style="width: 42px; color: var(--cyan)">{{ item.level }}%</span>
              <el-button :icon="Delete" circle @click="group.items.splice(ii, 1)" />
            </div>
            <el-button :icon="Plus" size="small" @click="group.items.push({ name: '', level: 70 })">添加技能</el-button>
          </div>
          <el-button :icon="Plus" @click="skills.push({ group: '', icon: 'server', items: [{ name: '', level: 70 }] })">添加分组</el-button>
          <div style="margin-top: 18px">
            <el-button type="primary" :loading="saving === 'skills'" @click="saveSkills">保存技能栈</el-button>
          </div>
        </div>
      </el-tab-pane>

      <!-- 经历 -->
      <el-tab-pane label="经历轨迹" name="experience">
        <div class="config-section">
          <div class="group-card" v-for="(item, i) in experience" :key="i">
            <div class="group-card-head">
              <el-input v-model="item.period" placeholder="时间段，如 2023.06 — 至今" style="max-width: 240px" />
              <el-button :icon="Delete" circle type="danger" plain @click="experience.splice(i, 1)" />
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 12px">
              <el-input v-model="item.role" placeholder="职位 / 学历" />
              <el-input v-model="item.org" placeholder="公司 / 学校" />
            </div>
            <el-input v-model="item.pointsText" type="textarea" :rows="3" placeholder="产出亮点，每行一条" />
          </div>
          <el-button :icon="Plus" @click="experience.push({ period: '', role: '', org: '', pointsText: '' })">添加经历</el-button>
          <div style="margin-top: 18px">
            <el-button type="primary" :loading="saving === 'experience'" @click="saveExperience">保存经历</el-button>
          </div>
        </div>
      </el-tab-pane>

      <!-- 社交链接 -->
      <el-tab-pane label="社交链接" name="socials">
        <div class="config-section">
          <div class="dynamic-row" v-for="(social, i) in socials" :key="i">
            <el-input v-model="social.name" placeholder="名称" style="max-width: 120px" />
            <el-select v-model="social.icon" style="width: 110px">
              <el-option v-for="icon in ICON_OPTIONS" :key="icon" :label="icon" :value="icon" />
            </el-select>
            <el-input v-model="social.url" placeholder="https://…" />
            <el-input v-model="social.note" placeholder="说明" style="max-width: 160px" />
            <el-button :icon="Delete" circle @click="socials.splice(i, 1)" />
          </div>
          <el-button :icon="Plus" size="small" @click="socials.push({ name: '', icon: 'link', url: '', note: '' })">添加链接</el-button>
          <div style="margin-top: 18px">
            <el-button type="primary" :loading="saving === 'socials'" @click="saveSocials">保存社交链接</el-button>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>
