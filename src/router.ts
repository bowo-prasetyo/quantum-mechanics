import { watch } from 'vue'
import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import { locale } from '@/i18n'
import { documentTitle } from '@/documentTitle'
import { TEMPLATE_EXPERIMENT } from '@/modules'

/**
 * The template experiment is for authors: it is built into the app in
 * development and in tests (Vitest runs in development mode), and into a
 * production build only when VITE_TEMPLATE=1, as CI's browser job does. The
 * deployed site never shows it.
 */
export const TEMPLATE_ENABLED = import.meta.env.DEV || import.meta.env.VITE_TEMPLATE === '1'

const template: RouteRecordRaw[] = TEMPLATE_ENABLED
  ? [{ path: TEMPLATE_EXPERIMENT.path, name: TEMPLATE_EXPERIMENT.id, component: () => import('@/experiments/template/TemplateView.vue') }]
  : []

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    // Each built experiment adds its route here, at the path modules.ts gives it.
    ...template,
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior: (to, from) => {
    if (to.hash) return { el: to.hash, top: 24 }
    return to.path === from.path ? false : { top: 0 }
  },
})

function updateDocumentTitle(): void {
  const { path } = router.currentRoute.value
  document.title = documentTitle(path, locale.value)
}

router.afterEach(updateDocumentTitle)
// Keep the title in the selected language when it changes without navigation.
watch(locale, updateDocumentTitle)
