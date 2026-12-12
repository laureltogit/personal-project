<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Odometer, FolderOpened, Connection, Setting, Document, ArrowDown, SwitchButton, Key,
} from '@element-plus/icons-vue'
import { useAuthStore } from '../stores/auth'
import { authApi } from '../api'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const menus = [
  { path: '/dashboard', title: '仪表盘', icon: Odometer },
  { path: '/projects', title: '项目管理', icon: FolderOpened },
  { path: '/systems', title: '演示系统', icon: Connection },
  { path: '/config', title: '站点配置', icon: Setting },
  { path: '/logs', title: '日志中心', icon: Document },
]

const currentTitle = computed(() => String(route.meta.title || ''))

const pwdVisible = ref(false)
const pwdLoading = ref(false)
const pwdForm = reactive({ oldPassword: '', newPassword: '', confirm: '' })

async function handleCommand(cmd: string) {
  if (cmd === 'logout') {
    await ElMessageBox.confirm('确定退出登录吗？', '提示', { type: 'warning', confirmButtonText: '退出', cancelButtonText: '取消' })
    await auth.logout()
    router.push('/login')
  } else if (cmd === 'password') {
    pwdForm.oldPassword = ''
    pwdForm.newPassword = ''
    pwdForm.confirm = ''
    pwdVisible.value = true
  } else if (cmd === 'portal') {
    window.open('http://127.0.0.1:5173', '_blank')
  }
}

async function savePassword() {
  if (pwdForm.newPassword.length < 6) {
    ElMessage.warning('新密码至少 6 位')
    return
  }
  if (pwdForm.newPassword !== pwdForm.confirm) {
    ElMessage.warning('两次输入的新密码不一致')
    return
  }
  pwdLoading.value = true
  try {
    await authApi.password(pwdForm.oldPassword, pwdForm.newPassword)
    ElMessage.success('密码已修改，请重新登录')
    pwdVisible.value = false
    await auth.logout()
    router.push('/login')
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '修改失败')
  } finally {
    pwdLoading.value = false
  }
}
</script>

<template>
  <div class="layout">
    <aside class="sidebar">
      <div class="side-brand">
        <span class="login-mark">&lt;/&gt;</span>
        <div>
          <div class="side-brand-name">作品集后台</div>
          <div class="side-brand-sub">portfolio admin</div>
        </div>
      </div>
      <el-menu class="side-menu" :default-active="route.path" router>
        <el-menu-item v-for="menu in menus" :key="menu.path" :index="menu.path">
          <el-icon><component :is="menu.icon" /></el-icon>
          <span>{{ menu.title }}</span>
        </el-menu-item>
      </el-menu>
      <div class="side-foot">
        <a href="http://127.0.0.1:5173" target="_blank" rel="noopener">↗ 打开门户站点</a>
      </div>
    </aside>

    <div class="main-area">
      <header class="topbar">
        <div class="topbar-title">{{ currentTitle }}</div>
        <el-dropdown trigger="click" @command="handleCommand">
          <div class="user-chip">
            <span class="user-avatar">{{ (auth.nickname || auth.username || 'A').slice(0, 1) }}</span>
            <span class="user-name">{{ auth.nickname || auth.username }}</span>
            <el-icon><ArrowDown /></el-icon>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="portal" :icon="Connection">查看门户</el-dropdown-item>
              <el-dropdown-item command="password" :icon="Key">修改密码</el-dropdown-item>
              <el-dropdown-item command="logout" :icon="SwitchButton" divided>退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </header>
      <div class="page-body">
        <router-view />
      </div>
    </div>

    <el-dialog v-model="pwdVisible" title="修改密码" width="420px" :close-on-click-modal="false">
      <el-form label-width="80px">
        <el-form-item label="原密码">
          <el-input v-model="pwdForm.oldPassword" type="password" show-password placeholder="当前登录密码" />
        </el-form-item>
        <el-form-item label="新密码">
          <el-input v-model="pwdForm.newPassword" type="password" show-password placeholder="至少 6 位" />
        </el-form-item>
        <el-form-item label="确认密码">
          <el-input v-model="pwdForm.confirm" type="password" show-password placeholder="再次输入新密码" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="pwdVisible = false">取消</el-button>
        <el-button type="primary" :loading="pwdLoading" @click="savePassword">确认修改</el-button>
      </template>
    </el-dialog>
  </div>
</template>
