<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search, Delete, Edit, Rank, Connection, CopyDocument, Position } from '@element-plus/icons-vue'
import Sortable from 'sortablejs'
import { systemApi, jumpLink, type SystemForm } from '../api'

const loading = ref(false)
const rows = ref<SystemForm[]>([])
const keyword = ref('')
const total = ref(0)

const MODE_LABEL: Record<string, string> = { direct: '直接跳转', ticket: 'Ticket 免登', token: 'JWT 透传' }
const COLORS = [
  { value: 'cyan', label: '电光青', hex: '#22d3ee' },
  { value: 'violet', label: '星紫', hex: '#a78bfa' },
  { value: 'amber', label: '琥珀', hex: '#fbbf24' },
  { value: 'magenta', label: '品红', hex: '#f472b6' },
  { value: 'green', label: '翠绿', hex: '#34d399' },
  { value: 'blue', label: '深蓝', hex: '#60a5fa' },
]
const ICONS = ['github', 'shield', 'pen', 'chart', 'book', 'server', 'cloud', 'terminal', 'box', 'play', 'chat', 'link']
const ICON_LABEL: Record<string, string> = {
  github: 'GitHub', shield: '盾牌', pen: '笔', chart: '图表', book: '书本', server: '服务器',
  cloud: '云', terminal: '终端', box: '盒子', play: '播放', chat: '对话', link: '链接',
}

async function load() {
  loading.value = true
  try {
    const data = await systemApi.list({ page: 1, size: 200, keyword: keyword.value.trim() || undefined })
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

let sortable: Sortable | null = null
function initSortable() {
  const tbody = document.querySelector('.sys-table .el-table__body-wrapper tbody')
  if (!tbody) return
  sortable?.destroy()
  sortable = Sortable.create(tbody as HTMLElement, {
    handle: '.drag-handle',
    animation: 180,
    ghostClass: 'sortable-ghost',
    disabled: !!keyword.value.trim(),
    onEnd: async (evt) => {
      if (evt.oldIndex === undefined || evt.newIndex === undefined || evt.oldIndex === evt.newIndex) return
      const list = [...rows.value]
      const [moved] = list.splice(evt.oldIndex, 1)
      list.splice(evt.newIndex, 0, moved)
      rows.value = list
      try {
        await systemApi.sort(list.map((r) => r.id as number))
        ElMessage.success('排序已保存')
      } catch (e) {
        ElMessage.error(e instanceof Error ? e.message : '排序保存失败')
        load()
      }
    },
  })
}

/* ---- 编辑对话框 ---- */
const dialogVisible = ref(false)
const saving = ref(false)
const isEdit = ref(false)
const form = reactive<SystemForm>({
  name: '', description: '', icon: 'link', coverColor: 'cyan', targetUrl: '',
  jumpMode: 'direct', ticketParam: 'ticket', tokenSecret: '', status: 1,
})

function openCreate() {
  isEdit.value = false
  Object.assign(form, {
    id: undefined, name: '', description: '', icon: 'link', coverColor: 'cyan', targetUrl: '',
    jumpMode: 'direct', ticketParam: 'ticket', tokenSecret: '', status: 1,
  })
  dialogVisible.value = true
}

function openEdit(row: SystemForm) {
  isEdit.value = true
  Object.assign(form, { ...row })
  dialogVisible.value = true
}

async function save() {
  if (!form.name.trim()) {
    ElMessage.warning('请填写系统名称')
    return
  }
  if (!/^https?:\/\//.test(form.targetUrl)) {
    ElMessage.warning('目标地址必须以 http:// 或 https:// 开头')
    return
  }
  if (form.jumpMode === 'token' && !form.tokenSecret.trim()) {
    ElMessage.warning('JWT 透传模式必须配置密钥')
    return
  }
  saving.value = true
  try {
    if (isEdit.value && form.id) {
      await systemApi.update(form.id, { ...form })
      ElMessage.success('系统已更新')
    } else {
      await systemApi.create({ ...form })
      ElMessage.success('系统已创建，门户立即可见')
    }
    dialogVisible.value = false
    load()
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '保存失败')
  } finally {
    saving.value = false
  }
}

async function toggleStatus(row: SystemForm) {
  const next = row.status === 1 ? 0 : 1
  try {
    await systemApi.status(row.id as number, next)
    row.status = next
    ElMessage.success(next === 1 ? '已启用' : '已停用，门户隐藏')
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '操作失败')
  }
}

async function remove(row: SystemForm) {
  await ElMessageBox.confirm(`确定删除「${row.name}」吗？`, '删除确认', {
    type: 'warning', confirmButtonText: '删除', cancelButtonText: '取消',
  })
  try {
    await systemApi.remove(row.id as number)
    ElMessage.success('已删除')
    load()
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '删除失败')
  }
}

const testingId = ref<number | null>(null)
async function test(row: SystemForm) {
  testingId.value = row.id as number
  try {
    const result = await systemApi.test(row.id as number)
    if (result.reachable) {
      ElMessage.success(`连通正常 · HTTP ${result.httpStatus} · ${result.elapsedMs}ms`)
    } else {
      ElMessage.warning(`不可达（${result.elapsedMs}ms）：${result.error || 'HTTP ' + result.httpStatus}`)
    }
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '测试失败')
  } finally {
    testingId.value = null
  }
}

async function copyLink(row: SystemForm) {
  const link = jumpLink(row.id as number)
  try {
    await navigator.clipboard.writeText(link)
    ElMessage.success('跳转链接已复制')
  } catch {
    ElMessageBox.alert(link, '跳转链接（手动复制）')
  }
}

function openJump(row: SystemForm) {
  window.open(jumpLink(row.id as number), '_blank')
}

onMounted(load)
onBeforeUnmount(() => sortable?.destroy())
</script>

<template>
  <div>
    <div class="page-head">
      <div>
        <h3>演示系统管理</h3>
        <div class="sub">共 {{ total }} 个入口 · 接入部署好的项目，再到「站点配置 → 作品展示与演示」关联项目与体验指引</div>
      </div>
      <el-button type="primary" :icon="Plus" @click="openCreate">新建系统</el-button>
    </div>

    <div class="toolbar">
      <el-input v-model="keyword" placeholder="搜索系统名称" :prefix-icon="Search" clearable @keyup.enter="load" @clear="load" />
      <el-button :icon="Search" @click="load">查询</el-button>
    </div>

    <div class="panel">
      <el-table class="sys-table" :data="rows" v-loading="loading" row-key="id">
        <el-table-column width="46">
          <template #default>
            <span class="drag-handle" title="拖动排序"><el-icon :size="16"><Rank /></el-icon></span>
          </template>
        </el-table-column>
        <el-table-column label="系统" min-width="200">
          <template #default="{ row }">
            <div style="font-weight: 600">{{ row.name }}</div>
            <div style="color: var(--faint); font-size: 12px; max-width: 300px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap">{{ row.description }}</div>
          </template>
        </el-table-column>
        <el-table-column label="跳转模式" width="120">
          <template #default="{ row }">
            <span class="mode-tag" :class="`mode-${row.jumpMode}`">{{ MODE_LABEL[row.jumpMode] }}</span>
          </template>
        </el-table-column>
        <el-table-column label="目标地址" min-width="180">
          <template #default="{ row }">
            <span class="mono" style="font-size: 12px; color: var(--muted)">{{ row.targetUrl }}</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-switch :model-value="row.status === 1" @change="toggleStatus(row)" inline-prompt active-text="启用" inactive-text="停用" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" :icon="Edit" @click="openEdit(row)">编辑</el-button>
            <el-button link type="success" :icon="Connection" :loading="testingId === row.id" @click="test(row)">测试</el-button>
            <el-button link type="warning" :icon="CopyDocument" @click="copyLink(row)">链接</el-button>
            <el-button link type="primary" :icon="Position" @click="openJump(row)">跳转</el-button>
            <el-button link type="danger" :icon="Delete" @click="remove(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-empty v-if="!loading && !rows.length" description="暂无集成系统" :image-size="80" />
    </div>

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑集成系统' : '新建集成系统'" width="580px" :close-on-click-modal="false">
      <el-form label-position="top">
        <el-form-item label="系统名称" required>
          <el-input v-model="form.name" placeholder="如：示例业务系统 · Ticket 免登" maxlength="100" />
        </el-form-item>
        <el-form-item label="系统描述">
          <el-input v-model="form.description" type="textarea" :rows="2" maxlength="500" placeholder="门户卡片上展示的说明" />
        </el-form-item>
        <el-form-item label="目标地址" required>
          <el-input v-model="form.targetUrl" placeholder="https:// 或 http:// 开头的完整地址" />
        </el-form-item>
        <el-form-item label="单点跳转模式">
          <el-radio-group v-model="form.jumpMode">
            <el-radio-button value="direct">直接跳转</el-radio-button>
            <el-radio-button value="ticket">Ticket 免登</el-radio-button>
            <el-radio-button value="token">JWT 透传</el-radio-button>
          </el-radio-group>
          <div class="form-tip" v-if="form.jumpMode === 'direct'">点击后直接打开目标地址，适合公开站点。</div>
          <div class="form-tip" v-else-if="form.jumpMode === 'ticket'">后端签发 60 秒一次性票据附加到 URL，目标系统调 /api/sso/verify 校验换取身份，用后即焚。</div>
          <div class="form-tip" v-else>后端用下方密钥签发 5 分钟 JWT 附加到 URL（token 与 sid 参数），目标系统本地验签。</div>
        </el-form-item>
        <el-form-item v-if="form.jumpMode === 'ticket'" label="票据参数名">
          <el-input v-model="form.ticketParam" placeholder="默认 ticket" style="max-width: 240px" />
        </el-form-item>
        <el-form-item v-if="form.jumpMode === 'token'" label="JWT 共享密钥" required>
          <el-input v-model="form.tokenSecret" placeholder="与目标系统约定的 HS256 密钥" show-password />
        </el-form-item>
        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 14px">
          <el-form-item label="图标">
            <el-select v-model="form.icon" style="width: 100%">
              <el-option v-for="icon in ICONS" :key="icon" :label="ICON_LABEL[icon]" :value="icon" />
            </el-select>
          </el-form-item>
          <el-form-item label="配色">
            <el-select v-model="form.coverColor" style="width: 100%">
              <el-option v-for="color in COLORS" :key="color.value" :label="color.label" :value="color.value">
                <span class="color-dot" :style="{ background: color.hex }"></span>{{ color.label }}
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="状态">
            <el-switch v-model="form.status" :active-value="1" :inactive-value="0" inline-prompt active-text="启用" inactive-text="停用" />
          </el-form-item>
        </div>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="save">{{ isEdit ? '保存修改' : '创建系统' }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>
