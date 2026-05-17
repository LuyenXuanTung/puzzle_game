<script setup>
import { ref, nextTick, computed, watch, onMounted } from 'vue'
import { useAudio } from '@/composables/useAudio'

const props = defineProps({
  /** Input config from action system */
  config: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['submit', 'close'])
const { playSuccess, playError } = useAudio()

const userInput = ref('')
const inputRef = ref(null)
const isShaking = ref(false)
const isSuccess = ref(false)
const feedbackMessage = ref('')

/**
 * Number of digits for code lock.
 */
const codeLength = computed(() => {
  if (props.config?.answer) {
    return String(props.config.answer).length
  }
  return 4
})

/**
 * Individual digit display.
 */
const digits = computed(() => {
  const val = userInput.value
  const result = []
  for (let i = 0; i < codeLength.value; i++) {
    result.push(val[i] || '')
  }
  return result
})

/**
 * Focus the hidden input when opened.
 */
watch(
  () => props.config,
  async (newConfig) => {
    if (newConfig) {
      userInput.value = ''
      isShaking.value = false
      isSuccess.value = false
      feedbackMessage.value = ''
      await nextTick()
      inputRef.value?.focus()
    }
  },
  { immediate: true }
)

onMounted(() => {
  inputRef.value?.focus()
})

watch(userInput, (newVal) => {
  if (newVal) {
    const sanitized = newVal.replace(/[^a-zA-Z0-9]/g, '').slice(0, codeLength.value)
    if (newVal !== sanitized) {
      userInput.value = sanitized
    }
  }
})

function onSubmit() {
  if (userInput.value.length < codeLength.value) return

  const correct = emit('submit', userInput.value)
  // The parent will handle correct/wrong via the game engine
  // We trigger visual feedback here based on a return value
}

function handleSubmit() {
  if (userInput.value.length < codeLength.value) return
  
  const isCorrect = String(userInput.value) === String(props.config.answer)
  
  if (isCorrect) {
    playSuccess()
    showSuccessFeedback()
    setTimeout(() => emit('submit', userInput.value), 800)
  } else {
    playError()
    showWrongFeedback()
  }
}

function onKeydown(e) {
  if (e.key === 'Enter') {
    handleSubmit()
  } else if (e.key === 'Escape') {
    emit('close')
  }
}

/**
 * Called by parent to show wrong answer feedback.
 */
function showWrongFeedback() {
  isShaking.value = true
  feedbackMessage.value = 'Sai mã!'
  setTimeout(() => {
    isShaking.value = false
    userInput.value = ''
    feedbackMessage.value = ''
  }, 600)
}

/**
 * Called by parent to show success feedback.
 */
function showSuccessFeedback() {
  isSuccess.value = true
  feedbackMessage.value = 'Đúng rồi!'
}

defineExpose({ showWrongFeedback, showSuccessFeedback })
</script>

<template>
  <Transition name="fade">
    <div v-if="config" class="overlay-backdrop" @click.self="$emit('close')">
      <div
        class="dialog-box max-w-sm w-full text-center"
        :class="{ 'animate-shake': isShaking }"
        @click="inputRef?.focus()"
      >
        <!-- Lock icon -->
        <div class="text-4xl mb-4">
          <span v-if="isSuccess">🔓</span>
          <span v-else>🔒</span>
        </div>

        <!-- Prompt -->
        <h3 class="text-lg font-semibold text-fog-100 mb-2">
          {{ config.prompt }}
        </h3>

        <!-- Code digits display -->
        <div class="flex justify-center gap-2 my-6">
          <div
            v-for="(digit, i) in digits"
            :key="i"
            class="w-12 h-14 rounded-lg flex items-center justify-center
                   text-2xl font-mono font-bold transition-all duration-200"
            :class="{
              'bg-abyss-800 border border-fog-600/40 text-fog-100': !isSuccess,
              'bg-green-900/40 border border-green-500/60 text-green-300': isSuccess,
              'shadow-glow-sm': digit !== '',
            }"
          >
            {{ digit || '·' }}
          </div>
        </div>

        <!-- Hidden input for keyboard capture -->
        <input
          ref="inputRef"
          v-model="userInput"
          @keydown="onKeydown"
          class="opacity-0 absolute w-px h-px overflow-hidden"
          autocomplete="off"
          autofocus
        />

        <!-- Feedback message -->
        <Transition name="fade">
          <p
            v-if="feedbackMessage"
            class="text-sm font-medium mb-3"
            :class="isSuccess ? 'text-green-400' : 'text-ember-400'"
          >
            {{ feedbackMessage }}
          </p>
        </Transition>

        <!-- Action buttons -->
        <div class="flex gap-3 justify-center">
          <button
            v-if="!isSuccess"
            class="btn-primary text-sm"
            :class="{ 'opacity-40 cursor-not-allowed': userInput.length < codeLength }"
            @click="handleSubmit"
          >
            Xác nhận
          </button>
          <button
            class="btn-secondary text-sm"
            @click="$emit('close')"
          >
            {{ isSuccess ? 'Đóng' : 'Hủy' }}
          </button>
        </div>

        <!-- Keyboard hint -->
        <p class="text-fog-700 text-xs mt-4">
          Nhập từ bàn phím · Enter để xác nhận
        </p>
      </div>
    </div>
  </Transition>
</template>
