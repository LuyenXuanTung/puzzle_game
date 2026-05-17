<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useInventoryStore } from '@/stores/inventoryStore'

const inventoryStore = useInventoryStore()

const cursorX = ref(0)
const cursorY = ref(0)
const isVisible = ref(false)

const selectedItem = ref(null)

// Track selected item
watch(
  () => inventoryStore.selectedItemId,
  (newId) => {
    if (newId) {
      selectedItem.value = inventoryStore.getItem(newId)
      isVisible.value = true
    } else {
      selectedItem.value = null
      isVisible.value = false
    }
  },
  { immediate: true }
)

function onMouseMove(e) {
  cursorX.value = e.clientX
  cursorY.value = e.clientY
}

onMounted(() => {
  window.addEventListener('mousemove', onMouseMove, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('mousemove', onMouseMove)
})
</script>

<template>
  <Transition name="fade">
    <div
      v-if="isVisible && selectedItem"
      class="item-cursor"
      :style="{
        left: cursorX + 'px',
        top: cursorY + 'px',
      }"
    >
      <!-- Item icon -->
      <div class="item-cursor__icon">
        <span v-if="selectedItem.icon && !selectedItem.icon.startsWith('/')">
          {{ selectedItem.icon }}
        </span>
        <img
          v-else-if="selectedItem.icon"
          :src="selectedItem.icon"
          :alt="selectedItem.name"
          class="w-6 h-6 object-contain"
        />
        <span v-else>🔧</span>
      </div>
      <!-- Item name label -->
      <div class="item-cursor__label">
        {{ selectedItem.name }}
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.item-cursor {
  position: fixed;
  z-index: 9999;
  pointer-events: none;
  transform: translate(16px, 16px);
  display: flex;
  align-items: center;
  gap: 6px;
  transition: left 0.05s linear, top 0.05s linear;
}

.item-cursor__icon {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: rgba(10, 17, 40, 0.85);
  border: 1.5px solid rgba(103, 58, 183, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  box-shadow: 0 0 12px rgba(103, 58, 183, 0.3), 0 2px 8px rgba(0, 0, 0, 0.4);
  animation: cursorPulse 2s ease-in-out infinite;
}

.item-cursor__label {
  font-size: 11px;
  color: #d1c4e9;
  background: rgba(10, 17, 40, 0.85);
  padding: 2px 8px;
  border-radius: 4px;
  border: 1px solid rgba(103, 58, 183, 0.25);
  white-space: nowrap;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
}

@keyframes cursorPulse {
  0%, 100% { box-shadow: 0 0 8px rgba(103, 58, 183, 0.3), 0 2px 8px rgba(0, 0, 0, 0.4); }
  50% { box-shadow: 0 0 16px rgba(103, 58, 183, 0.5), 0 2px 8px rgba(0, 0, 0, 0.4); }
}
</style>
