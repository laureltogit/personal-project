<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import * as echarts from 'echarts'
import { dashboardApi } from '../api'
import { ElMessage } from 'element-plus'

const data = ref<Awaited<ReturnType<typeof dashboardApi.get>> | null>(null)
const loading = ref(true)
const trendRef = ref<HTMLElement | null>(null)
const rankRef = ref<HTMLElement | null>(null)
let trendChart: echarts.ECharts | null = null
let rankChart: echarts.ECharts | null = null

const PALETTE = ['#7b8e62', '#9b8d77', '#bb9659', '#ba8571', '#7c9c6c', '#829aab']

function renderCharts() {
  if (!data.value) return
  if (trendRef.value) {
    trendChart = echarts.init(trendRef.value)
    trendChart.setOption({
      color: PALETTE,
      tooltip: { trigger: 'axis', backgroundColor: '#f2f4ed', borderColor: 'rgba(130,145,110,.2)', textStyle: { color: '#30372b' } },
      grid: { left: 40, right: 20, top: 30, bottom: 30 },
      xAxis: {
        type: 'category',
        data: data.value.visitTrend.map((d) => d.date),
        axisLine: { lineStyle: { color: 'rgba(130,145,110,.2)' } },
        axisLabel: { color: '#818b77' },
      },
      yAxis: {
        type: 'value', minInterval: 1,
        splitLine: { lineStyle: { color: 'rgba(130,145,110,.1)' } },
        axisLabel: { color: '#818b77' },
      },
      series: [{
        name: '访问量', type: 'line', smooth: true, symbolSize: 7,
        data: data.value.visitTrend.map((d) => d.count),
        lineStyle: { width: 3, color: '#7b8e62' },
        itemStyle: { color: '#7b8e62' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(125,145,95,.15)' },
            { offset: 1, color: 'rgba(125,145,95,0)' },
          ]),
        },
      }],
    })
  }
  if (rankRef.value) {
    rankChart = echarts.init(rankRef.value)
    const rank = [...data.value.jumpRank].reverse()
    rankChart.setOption({
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, backgroundColor: '#f2f4ed', borderColor: 'rgba(130,145,110,.2)', textStyle: { color: '#30372b' } },
      grid: { left: 10, right: 40, top: 10, bottom: 10, containLabel: true },
      xAxis: { type: 'value', minInterval: 1, splitLine: { lineStyle: { color: 'rgba(130,145,110,.1)' } }, axisLabel: { color: '#818b77' } },
      yAxis: {
        type: 'category', data: rank.map((d) => d.name),
        axisLine: { lineStyle: { color: 'rgba(130,145,110,.2)' } },
        axisLabel: { color: '#5c6652', width: 130, overflow: 'truncate' },
      },
      series: [{
        name: '跳转次数', type: 'bar', barWidth: 16,
        data: rank.map((d, i) => ({ value: d.count, itemStyle: { color: PALETTE[i % PALETTE.length], borderRadius: [0, 8, 8, 0] } })),
        label: { show: true, position: 'right', color: '#30372b', fontFamily: 'monospace' },
      }],
    })
  }
}

function onResize() {
  trendChart?.resize()
  rankChart?.resize()
}

const MODE_LABEL: Record<string, string> = { direct: '直接跳转', ticket: 'Ticket 免登', token: 'JWT 透传' }

onMounted(async () => {
  try {
    data.value = await dashboardApi.get()
    renderCharts()
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '加载失败')
  } finally {
    loading.value = false
  }
  window.addEventListener('resize', onResize)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
  trendChart?.dispose()
  rankChart?.dispose()
})
</script>

<template>
  <div v-loading="loading">
    <div class="stat-cards" v-if="data">
      <div class="stat-card c-cyan">
        <div class="num">{{ data.counts.projects }}</div>
        <div class="lbl">项目作品</div>
      </div>
      <div class="stat-card c-violet">
        <div class="num">{{ data.counts.systems }}</div>
        <div class="lbl">集成系统</div>
      </div>
      <div class="stat-card c-amber">
        <div class="num">{{ data.counts.visits }}</div>
        <div class="lbl">门户访问</div>
      </div>
      <div class="stat-card c-magenta">
        <div class="num">{{ data.counts.jumps }}</div>
        <div class="lbl">单点跳转</div>
      </div>
    </div>

    <div class="chart-row">
      <div class="panel">
        <div class="panel-title">近 7 日门户访问趋势</div>
        <div class="chart-box" ref="trendRef"></div>
      </div>
      <div class="panel">
        <div class="panel-title">系统跳转排行</div>
        <div class="chart-box" ref="rankRef"></div>
      </div>
    </div>

    <div class="panel" style="margin-top: 18px" v-if="data">
      <div class="panel-title">最近跳转记录</div>
      <el-table :data="data.recentJumps" size="default">
        <el-table-column prop="systemName" label="目标系统" min-width="180" />
        <el-table-column label="跳转模式" width="130">
          <template #default="{ row }">
            <span class="mode-tag" :class="`mode-${row.jumpMode}`">{{ MODE_LABEL[row.jumpMode] || row.jumpMode }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="ip" label="来源 IP" width="150" />
        <el-table-column prop="createTime" label="时间" width="180" />
      </el-table>
      <el-empty v-if="!data.recentJumps.length" description="还没有跳转记录，去门户点一次「进入系统」试试" :image-size="80" />
    </div>
  </div>
</template>