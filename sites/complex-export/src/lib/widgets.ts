import { defineComponent, h } from 'vue'
export const formatPrice = (n: number) => `${n.toFixed(2)} EUR`
export const Badge = defineComponent({ setup: () => () => h('b', { class: 'badge' }, 'new') })
