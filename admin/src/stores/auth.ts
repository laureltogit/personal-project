import { defineStore } from 'pinia'
import { authApi } from '../api'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('admin_token') || '',
    username: localStorage.getItem('admin_username') || '',
    nickname: localStorage.getItem('admin_nickname') || '',
  }),
  actions: {
    async login(username: string, password: string) {
      const data = await authApi.login(username, password)
      this.token = data.token
      this.username = data.username
      this.nickname = data.nickname
      localStorage.setItem('admin_token', data.token)
      localStorage.setItem('admin_username', data.username)
      localStorage.setItem('admin_nickname', data.nickname)
    },
    async logout() {
      try {
        await authApi.logout()
      } finally {
        this.token = ''
        this.username = ''
        this.nickname = ''
        localStorage.removeItem('admin_token')
        localStorage.removeItem('admin_username')
        localStorage.removeItem('admin_nickname')
      }
    },
  },
})