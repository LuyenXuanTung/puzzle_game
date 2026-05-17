<script setup>
import { ref, watch, nextTick } from 'vue'

const props = defineProps({
  /** Input config: { prompt, answer, inputType:'text' } */
  config: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['submit', 'close'])

const userInput = ref('')
const inputRef = ref(null)
const isShaking = ref(false)
const isSuccess = ref(false)
const feedbackMessage = ref('')

watch(
  () => props.config,
  async (newConfig) => {
    if (newConfig && newConfig.inputType === 'text') {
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

function handleSubmit() {
  if (!userInput.value.trim()) return
  emit('submit', userInput.value.trim())
}

function onKeydown(e) {
  if (e.key === 'Enter') {
    handleSubmit()
  } else if (e.key === 'Escape') {
    emit('close')
  }
}

function showWrongFeedback() {
  isShaking.value = true
  feedbackMessage.value = 'Sai rồi! Thử lại...'
  setTimeout(() => {
    isShaking.value = false
    feedbackMessage.value = ''
  }, 800)
}

function showSuccessFeedback() {
  isSuccess.value = true
  feedbackMessage.value = 'Chính xác!'
}

defineExpose({ showWrongFeedback, showSuccessFeedback })
</script>

<template>
  <Transition name="fade">
    <div
      v-if="config && config.inputType === 'text'"
      class="overlay-backdrop"
      @click.self="$emit('close')"
    >
      <div
        class="dialog-box max-w-md w-full text-center"
        :class="{ 'animate-shake': isShaking }"
      >
        <!-- Icon -->
        <div class="text-4xl mb-4">
          <span v-if="isSuccess">✅</span>
          <span v-else>🧩</span>
        </div>

        <!-- Prompt -->
        <h3 class="text-lg font-semibold text-fog-100 mb-4">
          {{ config.prompt }}
        </h3>

        <!-- Text input -->
        <input
          ref="inputRef"
          v-model="userInput"
          @keydown="onKeydown"
          class="riddle-input"
          :class="{
            'riddle-input--success': isSuccess,
          }"
          placeholder="Nhập đáp án..."
          autocomplete="off"
          autofocus
        />

        <!-- Feedback -->
        <Transition name="fade">
          <p
            v-if="feedbackMessage"
            class="text-sm font-medium mt-3"
            :class="isSuccess ? 'text-green-400' : 'text-ember-400'"
          >
            {{ feedbackMessage }}
          </p>
        </Transition>

        <!-- Buttons -->
        <div class="flex gap-3 justify-center mt-5">
          <button
            v-if="!isSuccess"
            class="btn-primary text-sm"
            :class="{ 'opacity-40 cursor-not-allowed': !userInput.trim() }"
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

        <p class="text-fog-700 text-xs mt-4">
          Enter để xác nhận · Esc để hủy
        </p>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.riddle-input {
  width: 100%;
  padding: 12px 16px;
  border-radius: 10px;
  border: 1.5px solid rgba(103, 58, 183, 0.3);
  background: rgba(10, 17, 40, 0.6);
  color: #e0dce8;
  font-size: 15px;
  text-align: center;
  outline: none;
  transition: all 0.3s ease;
}

.riddle-input:focus {
  border-color: rgba(103, 58, 183, 0.6);
  box-shadow: 0 0 16px rgba(103, 58, 183, 0.2);
}

.riddle-input--success {
  border-color: rgba(34, 197, 94, 0.5);
  box-shadow: 0 0 16px rgba(34, 197, 94, 0.2);
  color: #bbf7d0;
}

.riddle-input::placeholder {
  color: rgba(160, 150, 180, 0.4);
}
</style>
