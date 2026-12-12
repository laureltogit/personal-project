<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import { logApi } from '../api'

type LogType = 'jump' | 'visit' | 'operation'
const activeTab = ref<LogType>('jump')
const MODE_LABEL: Record<string, string> = { direct: '直接跳转', ticket: 'Ticket 免登', token: 'JWT 透传' }

const state = reactive<Record<LogType, {
  loading: boolean
  rows: Record<string, unknown>[]
  total: number
  page: number
  size: number
  keyword: string
}>>({
  jump: { loading: false, rows: [], total: 0, page: 1, size: 10, keyword: '' },
  visit: { loading: false, rows: [], total: 0, page: 1, size: 10, keyword: '' },
  operation: { loading: false, rows: [], total: 0, page: 1, size: 10, keyword: '' },
})

async function load(type: LogType) {
  const s = state[type]
  s.loading = true
  try {
    const data = await logApi[type]({ page: s.page, size: s.size, keyword: s.keyword.trim() || undefined })
    s.rows = data.records
    s.total = data.total
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '加载失败')
  } finally {
    s.loading = false
  }
}

function search(type: LogType) {
  state[type].page = 1
  load(type)
}

function onPage(type: LogType, page: number) {
  state[type].page = page
  load(type)
}

onMounted(() => load('jump'))
</script>

<template>
  <div>
    <div class="page-head">
      <div>
        <h3>日志中心</h3>
        <div class="sub">门户访问、单点跳转与后台操作全量留痕</div>
      </div>
    </div>

    <el-tabs v-model="activeTab" class="panel" @tab-change="load(activeTab)">
      <!-- 跳转日志 -->
      <el-tab-pane label="跳转日志" name="jump">
        <div class="toolbar">
          <el-input v-model="state.jump.keyword" placeholder="按系统名称搜索" :prefix-icon="Search" clearable @keyup.enter="search('jump')" @clear="search('jump')" />
          <el-button :icon="Search" @click="search('jump')">查询</el-button>
        </div>
        <el-table :data="state.jump.rows" v-loading="state.jump.loading">
          <el-table-column prop="id" label="ID" width="70" />
          <el-table-column prop="systemName" label="目标系统" min-width="180" />
          <el-table-column label="模式" width="120">
            <template #default="{ row }">
              <span class="mode-tag" :class="`mode-${row.jumpMode}`">{{ MODE_LABEL[row.jumpMode] || row.jumpMode }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="ip" label="来源 IP" width="140" />
          <el-table-column prop="createTime" label="时间" width="170" />
        </el-table>
        <el-pagination
          style="margin-top: 16px; justify-content: flex-end"
          layout="total, prev, pager, next" :total="state.jump.total" :page-size="state.jump.size"
          :current-page="state.jump.page" @current-change="(p: number) => onPage('jump', p)"
        />
      </el-tab-pane>

      <!-- 访问日志 -->
      <el-tab-pane label="访问日志" name="visit">
        <div class="toolbar">
          <el-input v-model="state.visit.keyword" placeholder="按路径 / IP 搜索" :prefix-icon="Search" clearable @keyup.enter="search('visit')" @clear="search('visit')" />
          <el-button :icon="Search" @click="search('visit')">查询</el-button>
        </div>
        <el-table :data="state.visit.rows" v-loading="state.visit.loading">
          <el-table-column prop="id" label="ID" width="70" />
          <el-table-column prop="path" label="访问路径" min-width="140" />
          <el-table-column prop="ip" label="来源 IP" width="140" />
          <el-table-column label="User-Agent" min-width="260">
            <template #default="{ row }">
              <span style="color: var(--faint); font-size: 12px; display: inline-block; max-width: 380px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap">{{ row.userAgent }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="createTime" label="时间" width="170" />
        </el-table>
        <el-pagination
          style="margin-top: 16px; justify-content: flex-end"
          layout="total, prev, pager, next" :total="state.visit.total" :page-size="state.visit.size"
          :current-page="state.visit.page" @current-change="(p: number) => onPage('visit', p)"
        />
      </el-tab-pane>

      <!-- 操作日志 -->
      <el-tab-pane label="操作日志" name="operation">
        <div class="toolbar">
          <el-input v-model="state.operation.keyword" placeholder="按操作 / 详情 / 账号搜索" :prefix-icon="Search" clearable @keyup.enter="search('operation')" @clear="search('operation')" />
          <el-button :icon="Search" @click="search('operation')">查询</el-button>
        </div>
        <el-table :data="state.operation.rows" v-loading="state.operation.loading">
          <el-table-column prop="id" label="ID" width="70" />
          <el-table-column prop="username" label="操作人" width="110" />
          <el-table-column prop="action" label="操作" width="130" />
          <el-table-column prop="detail" label="详情" min-width="220" />
          <el-table-column prop="ip" label="IP" width="140" />
          <el-table-column prop="createTime" label="时间" width="170" />
        </el-table>
        <el-pagination
          style="margin-top: 16px; justify-content: flex-end"
          layout="total, prev, pager, next" :total="state.operation.total" :page-size="state.operation.size"
          :current-page="state.operation.page" @current-change="(p: number) => onPage('operation', p)"
        />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>