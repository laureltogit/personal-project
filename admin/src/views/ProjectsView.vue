<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search, Rank, Delete, Edit } from '@element-plus/icons-vue'
import Sortable from 'sortablejs'
import { projectApi, type ProjectForm } from '../api'

const loading = ref(false)
const rows = ref<ProjectForm[]>([])
const keyword = ref('')
const categoryFilter = ref('')
const total = ref(0)

const filtered = computed(() => {
  let list = rows.value
  if (categoryFilter.value) list = list.filter((r) => r.category === categoryFilter.value)
  if (keyword.value.trim()) {
    const kw = keyword.value.trim().toLowerCase()
    list = list.filter((r) => r.title.toLowerCase().includes(kw) || r.summary.toLowerCase().includes(kw))
  }
  return list
})
const dragEnabled = computed(() => !keyword.value.trim() && !categoryFilter.value)

const CATEGORIES = ['后端', '前端', '全栈', '工具']
const categoryOptions = computed(() => Array.from(new Set([...CATEGORIES, ...rows.value.map((r) => r.category).filter(Boolean)])))
const COLORS = [
  { value: 'cyan', label: '电光青', hex: '#22d3ee' },
  { value: 'violet', label: '星紫', hex: '#a78bfa' },
  { value: 'amber', label: '琥珀', hex: '#fbbf24' },
  { value: 'magenta', label: '品红', hex: '#f472b6' },
  { value: 'green', label: '翠绿', hex: '#34d399' },
  { value: 'blue', label: '深蓝', hex: '#60a5fa' },
]
const ICONS = ['zap', 'layers', 'cart', 'box', 'book', 'terminal', 'server', 'layout', 'cloud', 'shield', 'chart', 'code']
const ICON_LABEL: Record<string, string> = {
  zap: '闪电', layers: '图层', cart: '购物车', box: '盒子', book: '书本', terminal: '终端',
  server: '服务器', layout: '布局', cloud: '云', shield: '盾牌', chart: '图表', code: '代码',
}

async function load() {
  loading.value = true
  try {
    const data = await projectApi.list({ page: 1, size: 200 })
    rows.value = data.records
    total.value = data.total
    await nextTick()
    initSortable()
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '加载失败')
  } finally {
    loading.value = false
  }
}

/* ---- 拖拽排序 ---- */
let sortable: Sortable | null = null
function initSortable() {
  const tbody = document.querySelector('.proj-table .el-table__body-wrapper tbody')
  if (!tbody) return
  sortable?.destroy()
  sortable = Sortable.create(tbody as HTMLElement, {
    handle: '.drag-handle',
    animation: 180,
    ghostClass: 'sortable-ghost',
    disabled: !dragEnabled.value,
    onEnd: async (evt) => {
      if (evt.oldIndex === undefined || evt.newIndex === undefined || evt.oldIndex === evt.newIndex) return
      const list = [...rows.value]
      const [moved] = list.splice(evt.oldIndex, 1)
      list.splice(evt.newIndex, 0, moved)
      rows.value = list
      try {
        await projectApi.sort(list.map((r) => r.id as number))
        ElMessage.success('排序已保存，门户同步生效')
      } catch (e) {
        ElMessage.error(e instanceof Error ? e.message : '排序保存失败')
        load()
      }
    },
  })
}

/* ---- 编辑抽屉 ---- */
const drawerVisible = ref(false)
const saving = ref(false)
const isEdit = ref(false)
const form = reactive<ProjectForm & { highlightList: string[]; tagList: string[] }>({
  title: '', category: '后端', summary: '', background: '', highlights: '[]', techStack: '[]',
  coverColor: 'cyan', icon: 'box', repoUrl: '', demoUrl: '', metric: '', stars: 0, status: 1,
  highlightList: [], tagList: [],
})
const newTag = ref('')

function openCreate() {
  isEdit.value = false
  Object.assign(form, {
    id: undefined, title: '', category: '后端', summary: '', background: '', highlights: '[]', techStack: '[]',
    coverColor: 'cyan', icon: 'box', repoUrl: '', demoUrl: '', metric: '', stars: 0, status: 1,
    highlightList: [''], tagList: [],
  })
  newTag.value = ''
  drawerVisible.value = true
}

function openEdit(row: ProjectForm) {
  isEdit.value = true
  let highlights: string[] = []
  let tags: string[] = []
  try { highlights = JSON.parse(row.highlights || '[]') } catch { /* 忽略坏数据 */ }
  try { tags = JSON.parse(row.techStack || '[]') } catch { /* 忽略坏数据 */ }
  Object.assign(form, { ...row, highlightList: highlights.length ? highlights : [''], tagList: tags })
  newTag.value = ''
  drawerVisible.value = true
}

function addTag() {
  const tag = newTag.value.trim()
  if (tag && !form.tagList.includes(tag)) form.tagList.push(tag)
  newTag.value = ''
}

async function save() {
  if (!form.title.trim()) {
    ElMessage.warning('请填写项目标题')
    return
  }
  saving.value = true
  const payload: ProjectForm = {
    ...form,
    title: form.title.trim(),
    highlights: JSON.stringify(form.highlightList.map((h) => h.trim()).filter(Boolean)),
    techStack: JSON.stringify(form.tagList),
  }
  delete (payload as Record<string, unknown>).highlightList
  delete (payload as Record<string, unknown>).tagList
  try {
    if (isEdit.value && form.id) {
      await projectApi.update(form.id, payload)
      ElMessage.success('项目已更新')
    } else {
      await projectApi.create(payload)
      ElMessage.success('项目已创建，门户立即可见')
    }
    drawerVisible.value = false
    load()
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '保存失败')
  } finally {
    saving.value = false
  }
}

async function toggleStatus(row: ProjectForm) {
  const next = row.status === 1 ? 0 : 1
  try {
    await projectApi.status(row.id as number, next)
    row.status = next
    ElMessage.success(next === 1 ? '已上架，门户可见' : '已下架，门户隐藏')
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '操作失败')
  }
}

async function remove(row: ProjectForm) {
  await ElMessageBox.confirm(`确定删除「${row.title}」吗？删除后不可恢复。`, '删除确认', {
    type: 'warning', confirmButtonText: '删除', cancelButtonText: '取消', confirmButtonClass: 'el-button--danger',
  })
  try {
    await projectApi.remove(row.id as number)
    ElMessage.success('已删除')
    load()
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '删除失败')
  }
}

onMounted(load)
watch(dragEnabled, (enabled) => sortable?.option('disabled', !enabled))
onBeforeUnmount(() => sortable?.destroy())
</script>

<template>
  <div>
    <div class="page-head">
      <div>
        <h3>项目作品管理</h3>
        <div class="sub">共 {{ total }} 个项目 · 拖动行首手柄调整门户展示顺序（筛选时不可拖动）</div>
      </div>
      <el-button type="primary" :icon="Plus" @click="openCreate">新建项目</el-button>
    </div>

    <div class="toolbar">
      <el-input v-model="keyword" placeholder="搜索标题 / 简介" :prefix-icon="Search" clearable />
      <el-select v-model="categoryFilter" placeholder="全部分类" clearable style="width: 140px">
        <el-option v-for="cat in categoryOptions" :key="cat" :label="cat" :value="cat" />
      </el-select>
    </div>

    <div class="panel">
      <el-table class="proj-table" :data="filtered" v-loading="loading" row-key="id">
        <el-table-column width="46">
          <template #default>
            <span class="drag-handle" :title="dragEnabled ? '拖动排序' : '清除筛选后可拖动'">
              <el-icon :size="16"><Rank /></el-icon>
            </span>
          </template>
        </el-table-column>
        <el-table-column label="项目" min-width="230">
          <template #default="{ row }">
            <div style="display: flex; align-items: center; gap: 10px">
              <span class="color-dot" :style="{ background: COLORS.find((c) => c.value === row.coverColor)?.hex }"></span>
              <div>
                <div style="font-weight: 600">{{ row.title }}</div>
                <div style="color: var(--faint); font-size: 12px; max-width: 320px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap">{{ row.summary }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="category" label="分类" width="90" />
        <el-table-column prop="metric" label="关键指标" width="150" />
        <el-table-column prop="stars" label="Stars" width="80" />
        <el-table-column label="门户状态" width="100">
          <template #default="{ row }">
            <el-switch :model-value="row.status === 1" @change="toggleStatus(row)" inline-prompt active-text="上架" inactive-text="下架" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" :icon="Edit" @click="openEdit(row)">编辑</el-button>
            <el-button link type="danger" :icon="Delete" @click="remove(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-empty v-if="!loading && !filtered.length" description="没有匹配的项目" :image-size="80" />
    </div>

    <el-drawer v-model="drawerVisible" :title="isEdit ? '编辑项目' : '新建项目'" size="560px" :close-on-click-modal="false">
      <el-form label-position="top">
        <el-form-item label="项目标题" required>
          <el-input v-model="form.title" placeholder="如：Nova 分布式任务调度平台" maxlength="100" show-word-limit />
        </el-form-item>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px">
          <el-form-item label="分类">
            <el-select v-model="form.category" style="width: 100%" filterable allow-create default-first-option placeholder="选择或输入新分类">
              <el-option v-for="cat in categoryOptions" :key="cat" :label="cat" :value="cat" />
            </el-select>
          </el-form-item>
          <el-form-item label="Stars 数">
            <el-input-number v-model="form.stars" :min="0" :max="999999" style="width: 100%" />
          </el-form-item>
        </div>
        <el-form-item label="一句话简介">
          <el-input v-model="form.summary" type="textarea" :rows="2" maxlength="500" show-word-limit placeholder="卡片上展示的简介" />
        </el-form-item>
        <el-form-item label="项目背景">
          <el-input v-model="form.background" type="textarea" :rows="3" placeholder="详情页展示：为什么做这个项目" />
        </el-form-item>
        <el-form-item label="技术亮点（逐条）">
          <div style="width: 100%">
            <div class="dynamic-row" v-for="(_, i) in form.highlightList" :key="i">
              <el-input v-model="form.highlightList[i]" :placeholder="`亮点 ${i + 1}`" />
              <el-button :icon="Delete" circle @click="form.highlightList.splice(i, 1)" />
            </div>
            <el-button :icon="Plus" size="small" @click="form.highlightList.push('')">添加亮点</el-button>
          </div>
        </el-form-item>
        <el-form-item label="技术栈标签">
          <div style="width: 100%">
            <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 8px">
              <el-tag v-for="(tag, i) in form.tagList" :key="tag" closable @close="form.tagList.splice(i, 1)">{{ tag }}</el-tag>
            </div>
            <el-input v-model="newTag" placeholder="输入后回车添加，如 Redis" @keyup.enter="addTag">
              <template #append><el-button @click="addTag">添加</el-button></template>
            </el-input>
          </div>
        </el-form-item>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px">
          <el-form-item label="封面配色">
            <el-select v-model="form.coverColor" style="width: 100%">
              <el-option v-for="color in COLORS" :key="color.value" :label="color.label" :value="color.value">
                <span class="color-dot" :style="{ background: color.hex }"></span>{{ color.label }}
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="封面图标">
            <el-select v-model="form.icon" style="width: 100%">
              <el-option v-for="icon in ICONS" :key="icon" :label="ICON_LABEL[icon]" :value="icon" />
            </el-select>
          </el-form-item>
        </div>
        <div class="cover-preview" :class="`cover-${form.coverColor}`">{{ ICON_LABEL[form.icon] }}</div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px">
          <el-form-item label="源码地址">
            <el-input v-model="form.repoUrl" placeholder="https://github.com/…" />
          </el-form-item>
          <el-form-item label="演示地址">
            <el-input v-model="form.demoUrl" placeholder="https://…" />
          </el-form-item>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px">
          <el-form-item label="关键指标">
            <el-input v-model="form.metric" placeholder="如：12,000 QPS 单机" />
          </el-form-item>
          <el-form-item label="上架状态">
            <el-switch v-model="form.status" :active-value="1" :inactive-value="0" inline-prompt active-text="上架" inactive-text="下架" />
          </el-form-item>
        </div>
      </el-form>
      <template #footer>
        <el-button @click="drawerVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="save">{{ isEdit ? '保存修改' : '创建项目' }}</el-button>
      </template>
    </el-drawer>
  </div>
</template>