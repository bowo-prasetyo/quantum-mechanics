import { watch } from 'vue'
import { createRouter, type RouteRecordRaw } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import { addressLanguage, locale } from '@/i18n'
import { createLanguageHistory } from '@/addressHistory'
import { applyDocumentHead, documentHead } from '@/documentHead'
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
  // Each page has an address of its own in each language (src/addresses.ts).
  history: createLanguageHistory(import.meta.env.BASE_URL, addressLanguage),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    // Each built experiment adds its route here, at the path modules.ts gives it.
    { path: '/classical/photoelectric', name: 'photoelectric', component: () => import('@/experiments/photoelectric/PhotoelectricView.vue') },
    { path: '/duality/double-slit', name: 'double-slit', component: () => import('@/experiments/double-slit/DoubleSlitView.vue') },
    { path: '/wave-function/wave-packet', name: 'wave-packet', component: () => import('@/experiments/wave-packet/WavePacketView.vue') },
    { path: '/systems/particle-in-a-box', name: 'particle-in-a-box', component: () => import('@/experiments/particle-in-a-box/ParticleInABoxView.vue') },
    { path: '/systems/tunnelling', name: 'tunnelling', component: () => import('@/experiments/tunnelling/TunnellingView.vue') },
    { path: '/classical/blackbody', name: 'blackbody', component: () => import('@/experiments/blackbody/BlackbodyView.vue') },
    { path: '/systems/harmonic-oscillator', name: 'harmonic-oscillator', component: () => import('@/experiments/harmonic-oscillator/HarmonicOscillatorView.vue') },
    { path: '/measurement/uncertainty', name: 'measurement-uncertainty', component: () => import('@/experiments/measurement-uncertainty/MeasurementUncertaintyView.vue') },
    { path: '/spin/stern-gerlach', name: 'stern-gerlach', component: () => import('@/experiments/stern-gerlach/SternGerlachView.vue') },
    { path: '/entanglement/bell-test', name: 'bell-test', component: () => import('@/experiments/bell-test/BellTestView.vue') },
    ...template,
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior: (to, from) => {
    if (to.hash) return { el: to.hash, top: 24 }
    return to.path === from.path ? false : { top: 0 }
  },
})

function updateDocumentHead(): void {
  const { path } = router.currentRoute.value
  applyDocumentHead(document, documentHead(path, locale.value, addressLanguage.value))
}

router.afterEach(updateDocumentHead)
// Keep the head in the selected language when it changes without navigation.
watch([locale, addressLanguage], updateDocumentHead)
