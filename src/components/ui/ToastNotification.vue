<script setup>
import { ref, watch, onMounted } from 'vue'

const toasts = ref([])
let nextId = 0

/**
 * Show a toast notification.
 * @param {Object} config - { text, icon, type, duration }
 */
function show(config) {
  const toast = {
    id: nextId++,
    text: config.text || '',
    icon: config.icon || '📦',
    type: config.type || 'info', // 'info' | 'success' | 'warning' | 'collect'
    duration: config.duration || 2500,
  }
  toasts.value.push(toast)

  setTimeout(() => {
    const idx = toasts.value.findIndex(t => t.id === toast.id)
    if (idx !== -1) toasts.value.splice(idx, 1)
  }, toast.duration)
}

function getTypeClass(type) {
  switch (type) {
    case 'collect': return 'toast--collect'
    case 'success': return 'toast--success'
    case 'warning': return 'toast--warning'
    default: return 'toast--info'
  }
}

defineExpose({ show })
</script>

<template>
  <div class="toast-container">
    <TransitionGroup name="toast">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="toast-item"
        :class="getTypeClass(toast.type)"
      >
        <span class="toast-icon">{{ toast.icon }}</span>
        <span class="toast-text">{{ toast.text }}</span>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toast-container {
  position: fixed;
  top: 80px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 100;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  pointer-events: none;
}

.toast-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 500;
  pointer-events: auto;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
  white-space: nowrap;
}

.toast-icon { font-size: 18px; }
.toast-text { color: #e0dce8; }

.toast--info {
  background: rgba(10, 17, 40, 0.85);
  border: 1px solid rgba(103, 58, 183, 0.3);
}

.toast--collect {
  background: rgba(10, 17, 40, 0.85);
  border: 1px solid rgba(246, 152, 16, 0.4);
}
.toast--collect .toast-text { color: #ffd699; }

.toast--success {
  background: rgba(10, 40, 20, 0.85);
  border: 1px solid rgba(34, 197, 94, 0.4);
}
.toast--success .toast-text { color: #bbf7d0; }

.toast--warning {
  background: rgba(40, 20, 10, 0.85);
  border: 1px solid rgba(234, 88, 12, 0.4);
}
.toast--warning .toast-text { color: #fed7aa; }

/* Transition */
.toast-enter-active {
  transition: all 0.35s cubic-bezier(0.16, 1, 0.3, 1);
}
.toast-leave-active {
  transition: all 0.25s ease-in;
}
.toast-enter-from {
  opacity: 0;
  transform: translateY(-16px) scale(0.9);
}
.toast-leave-to {
  opacity: 0;
  transform: translateY(-10px) scale(0.95);
}
.toast-move {
  transition: transform 0.25s ease;
}
</style>
