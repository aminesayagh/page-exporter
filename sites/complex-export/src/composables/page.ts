import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useSession } from '@/stores/session'
import { useProducts } from '@/stores/products'

const CATEGORIES = ['shoes', 'hats']
const typeOf = (id: unknown) => CATEGORIES.includes(String(id)) ? 'category' : 'product'
export const useEntityType = () => { const r = useRoute(); return computed(() => typeOf(r.params.id)) }
export const useLangType = () => { const r = useRoute(); return computed(() => `${r.params.lang}-${typeOf(r.params.id)}`) }
export const useRole = () => { const s = useSession(); return computed(() => s.role) }
export const useLocale = () => { const s = useSession(); return computed(() => s.locale) }
export const useExperiment = () => { const s = useSession(); return computed(() => s.ab) }
export const useDevice = () => {
  const d = ref('desktop')
  onMounted(() => { if (matchMedia('(max-width: 600px)').matches) d.value = 'mobile' })
  return d
}
export const useProductTitle = () => {
  const r = useRoute(), p = useProducts()
  return computed(() => p.items[String(r.params.id)]?.name ?? 'Loading')
}
