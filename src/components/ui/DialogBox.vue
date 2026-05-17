<script setup>
import { ref, watch, onUnmounted } from 'vue'

const props = defineProps({
  /** Dialog data: { text, type } */
  dialog: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['dismiss'])

// Typewriter effect state
const displayedText = ref('')
const isTyping = ref(false)
const typewriterSpeed = 30 // ms per character
let typewriterTimer = null

/**
 * Watch for new dialog to start typewriter.
 */
watch(
  () => props.dialog,
  (newDialog) => {
    if (newDialog?.text) {
      startTypewriter(newDialog.text)
    } else {
      displayedText.value = ''
      isTyping.value = false
    }
  },
  { immediate: true }
)

function startTypewriter(text) {
  clearTypewriter()
  displayedText.value = ''
  isTyping.value = true

  let i = 0
  typewriterTimer = setInterval(() => {
    if (i < text.length) {
      displayedText.value += text[i]
      i++
    } else {
      clearTypewriter()
    }
  }, typewriterSpeed)
}

function clearTypewriter() {
  if (typewriterTimer) {
    clearInterval(typewriterTimer)
    typewriterTimer = null
  }
  isTyping.value = false
}

function handleClick() {
  if (isTyping.value) {
    // Skip to end
    clearTypewriter()
    displayedText.value = props.dialog?.text || ''
  } else {
    emit('dismiss')
  }
}

function handleKeydown(e) {
  if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
    handleClick()
  }
}

onUnmounted(() => {
  clearTypewriter()
})

/**
 * Icon based on dialog type.
 */
function getTypeIcon(type) {
  switch (type) {
    case 'success': return '✅'
    case 'warning': return '⚠️'
    case 'puzzle': return '🧩'
    case 'error': return '❌'
    default: return '💬'
  }
}
</script>

<template>
  <Transition name="fade">
    <div
      v-if="dialog"
      class="overlay-backdrop"
      @click="handleClick"
      @keydown="handleKeydown"
      tabindex="0"
    >
      <div class="dialog-box" @click.stop="handleClick">
        <!-- Type icon -->
        <div class="text-2xl mb-3">
          {{ getTypeIcon(dialog.type) }}
        </div>

        <!-- Message text with typewriter -->
        <p class="text-fog-200 leading-relaxed text-sm md:text-base min-h-[3rem]">
          {{ displayedText }}
          <span v-if="isTyping" class="inline-block w-0.5 h-4 bg-mystic-400 animate-pulse ml-0.5 align-middle"></span>
        </p>

        <!-- Continue hint -->
        <div class="mt-4 text-fog-600 text-xs text-center">
          <span v-if="isTyping">Click để bỏ qua...</span>
          <span v-else class="animate-pulse">Click để tiếp tục →</span>
        </div>
      </div>
    </div>
  </Transition>
</template>
