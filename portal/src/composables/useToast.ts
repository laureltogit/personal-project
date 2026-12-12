import { reactive } from 'vue'

const state = reactive({ msg: '', type: 'ok' as 'ok' | 'err', visible: false })
let timer: number | undefined

export function useToast() {
  function toast(msg: string, type: 'ok' | 'err' = 'ok') {
    state.msg = msg
    state.type = type
    state.visible = true
    window.clearTimeout(timer)
    timer = window.setTimeout(() => (state.visible = false), 2600)
  }
  return { toastState: state, toast }
}