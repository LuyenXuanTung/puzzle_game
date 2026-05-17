<script setup>
import { ref, watch, computed } from 'vue'
import { useInventoryStore } from '@/stores/inventoryStore'

const props = defineProps({
  config: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['submit', 'close'])
const inventoryStore = useInventoryStore()

const slots = ref([])
const availableItems = ref([])
const selectedAvailableItem = ref(null)

const isShaking = ref(false)
const isSuccess = ref(false)
const feedbackMessage = ref('')

watch(
  () => props.config,
  (newConfig) => {
    if (newConfig && newConfig.inputType === 'slot_puzzle') {
      const numSlots = newConfig.slots || 3
      slots.value = Array(numSlots).fill(null)
      // Copy current inventory for puzzle use (avoid mutating actual inventory until solved)
      availableItems.value = [...inventoryStore.items]
      selectedAvailableItem.value = null
      isShaking.value = false
      isSuccess.value = false
      feedbackMessage.value = ''
    }
  },
  { immediate: true }
)

function selectAvailableItem(item) {
  if (selectedAvailableItem.value?.id === item.id) {
    selectedAvailableItem.value = null // deselect
  } else {
    selectedAvailableItem.value = item
  }
}

function clickSlot(index) {
  const existingItem = slots.value[index]
  
  if (existingItem) {
    // Remove from slot and put back in available
    availableItems.value.push(existingItem)
    slots.value[index] = null
  }
  
  if (selectedAvailableItem.value && !slots.value[index]) {
    // Place selected item into empty slot
    slots.value[index] = selectedAvailableItem.value
    availableItems.value = availableItems.value.filter(i => i.id !== selectedAvailableItem.value.id)
    selectedAvailableItem.value = null
  }
}

const canSubmit = computed(() => slots.value.every(s => s !== null))

function handleSubmit() {
  if (!canSubmit.value) return
  const answer = slots.value.map(s => s.id)
  emit('submit', answer)
}

function showWrongFeedback() {
  isShaking.value = true
  feedbackMessage.value = 'Chưa đúng vị trí! Hãy thử lại...'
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
      v-if="config && config.inputType === 'slot_puzzle'"
      class="overlay-backdrop"
      @click.self="$emit('close')"
    >
      <div
        class="dialog-box max-w-lg w-full text-center"
        :class="{ 'animate-shake': isShaking }"
      >
        <!-- Icon -->
        <div class="text-4xl mb-4">
          <span v-if="isSuccess">✨</span>
          <span v-else>🗿</span>
        </div>

        <!-- Prompt -->
        <h3 class="text-lg font-semibold text-fog-100 mb-6">
          {{ config.prompt }}
        </h3>

        <!-- Slots Container -->
        <div class="flex justify-center gap-4 mb-8">
          <div
            v-for="(slot, idx) in slots"
            :key="'slot-' + idx"
            class="puzzle-slot"
            :class="{
              'puzzle-slot--filled': slot,
              'puzzle-slot--success': isSuccess,
            }"
            @click="clickSlot(idx)"
          >
            <!-- Render placed item -->
            <template v-if="slot">
              <span v-if="slot.icon && !slot.icon.startsWith('/')" class="text-3xl select-none">
                {{ slot.icon }}
              </span>
              <img
                v-else-if="slot.icon"
                :src="slot.icon"
                :alt="slot.name"
                class="w-12 h-12 object-contain"
                draggable="false"
              />
            </template>
            <template v-else>
              <div class="text-fog-600/50 text-xl font-bold">{{ idx + 1 }}</div>
            </template>
          </div>
        </div>

        <!-- Available Items to Place -->
        <div v-if="!isSuccess" class="bg-abyss-900/50 p-4 rounded-xl border border-white/5 mb-6">
          <p class="text-xs text-fog-500 uppercase tracking-widest mb-3">Túi đồ (chọn để đặt)</p>
          <div class="flex flex-wrap justify-center gap-3 min-h-[64px]">
            <div
              v-for="item in availableItems"
              :key="item.id"
              class="puzzle-item"
              :class="{ 'puzzle-item--selected': selectedAvailableItem?.id === item.id }"
              @click="selectAvailableItem(item)"
              :title="item.name"
            >
              <span v-if="item.icon && !item.icon.startsWith('/')" class="text-2xl select-none">
                {{ item.icon }}
              </span>
              <img
                v-else-if="item.icon"
                :src="item.icon"
                :alt="item.name"
                class="w-8 h-8 object-contain"
                draggable="false"
              />
            </div>
            <div v-if="availableItems.length === 0" class="text-fog-600 text-sm flex items-center h-12">
              Không còn vật phẩm
            </div>
          </div>
        </div>

        <!-- Feedback -->
        <Transition name="fade">
          <p
            v-if="feedbackMessage"
            class="text-sm font-medium mb-4"
            :class="isSuccess ? 'text-green-400' : 'text-ember-400'"
          >
            {{ feedbackMessage }}
          </p>
        </Transition>

        <!-- Buttons -->
        <div class="flex gap-3 justify-center">
          <button
            v-if="!isSuccess"
            class="btn-primary text-sm"
            :class="{ 'opacity-40 cursor-not-allowed': !canSubmit }"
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
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.puzzle-slot {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  border: 2px dashed rgba(160, 150, 180, 0.3);
  background: rgba(10, 17, 40, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.puzzle-slot:hover {
  background: rgba(10, 17, 40, 0.7);
  border-color: rgba(103, 58, 183, 0.5);
  box-shadow: 0 0 12px rgba(103, 58, 183, 0.2);
}

.puzzle-slot--filled {
  border-style: solid;
  border-color: rgba(103, 58, 183, 0.6);
  background: rgba(39, 43, 53, 0.8);
}

.puzzle-slot--success {
  border-color: rgba(34, 197, 94, 0.6);
  background: rgba(10, 40, 20, 0.8);
  box-shadow: 0 0 20px rgba(34, 197, 94, 0.3);
}

.puzzle-item {
  width: 52px;
  height: 52px;
  border-radius: 12px;
  background: rgba(39, 43, 53, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.puzzle-item:hover {
  transform: translateY(-2px);
  border-color: rgba(255, 255, 255, 0.3);
}

.puzzle-item--selected {
  border-color: rgba(246, 152, 16, 0.6);
  box-shadow: 0 0 12px rgba(246, 152, 16, 0.3);
  background: rgba(40, 25, 10, 0.6);
  transform: translateY(-4px);
}
</style>
