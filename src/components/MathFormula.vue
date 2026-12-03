<script setup lang="ts">
import { computed } from 'vue'
import katex from 'katex'

const props = withDefaults(defineProps<{ tex: string; display?: boolean }>(), { display: false })

// trust: false (the default) keeps KaTeX from emitting links or raw HTML.
const html = computed(() =>
  katex.renderToString(props.tex, { displayMode: props.display, throwOnError: false, trust: false }),
)
</script>

<!-- A display formula can be wider than a phone: it scrolls sideways, so it takes keyboard focus to let keyboard users scroll it too. -->
<template>
  <component :is="display ? 'div' : 'span'" class="math" :class="{ 'math-display': display }" :tabindex="display ? 0 : undefined" v-html="html" />
</template>

<style scoped>
.math-display {
  overflow-x: auto;
  overflow-y: hidden;
  padding: 4px 0;
}
</style>
