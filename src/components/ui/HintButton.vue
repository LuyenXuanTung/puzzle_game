<script setup>
import { ref, computed } from 'vue'
import { useGameStore } from '@/stores/gameStore'

const props = defineProps({
  /** Array of hint strings */
  hints: {
    type: Array,
    default: () => [],
  },
})

const gameStore = useGameStore()

const isOpen = ref(false)
const revealedCount = ref(0)

const hasHints = computed(() => props.hints.length > 0)
const allRevealed = computed(() => revealedCount.value >= props.hints.length)

function togglePanel() {
  isOpen.value = !isOpen.value
}

function revealNextHint() {
  if (revealedCount.value < props.hints.length) {
    revealedCount.value++
    gameStore.useHint()
  }
}
</script>

<template>
  <div class="fixed top-4 right-4 z-30">
    <!-- Hint toggle button -->
    <button
      v-if="hasHints"
      id="btn-hints"
      class="w-10 h-10 rounded-full glass-card flex items-center justify-center
             text-lg hover:shadow-glow-phantom transition-all duration-300
             hover:scale-110 active:scale-95"
      :class="isOpen ? 'border-phantom-400/50' : ''"
      @click="togglePanel"
      title="Gợi ý"
    >
      💡
    </button>

    <!-- Hints panel -->
    <Transition name="slide-down">
      <div
        v-if="isOpen && hasHints"
        class="absolute top-14 right-0 w-72 glass-card p-4 animate-scale-in"
      >
        <h4 class="text-sm font-semibold text-phantom-300 mb-3 uppercase tracking-wider">
          💡 Gợi ý
        </h4>

        <div class="space-y-2">
          <div
            v-for="(hint, index) in hints"
            :key="index"
            class="text-sm leading-relaxed p-2 rounded-lg transition-all duration-300"
            :class="index < revealedCount
              ? 'bg-phantom-900/30 text-fog-200 border border-phantom-700/30'
              : 'bg-abyss-800/30 text-fog-700 border border-fog-800/20 blur-sm select-none'"
          >
            <span class="text-phantom-400 font-mono text-xs mr-1">#{{ index + 1 }}</span>
            {{ index < revealedCount ? hint : 'Gợi ý bị ẩn...' }}
          </div>
        </div>

        <!-- Reveal button -->
        <button
          v-if="!allRevealed"
          class="btn-secondary w-full mt-3 text-xs py-2"
          @click="revealNextHint"
        >
          🔓 Mở gợi ý tiếp theo ({{ revealedCount }}/{{ hints.length }})
        </button>
        <p v-else class="text-center text-fog-600 text-xs mt-3">
          Đã xem hết gợi ý
        </p>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.slide-down-enter-active,
.slide-down-leave-active {
  transition: all 0.3s ease;
}
.slide-down-enter-from {
  opacity: 0;
  transform: translateY(-10px) scale(0.95);
}
.slide-down-leave-to {
  opacity: 0;
  transform: translateY(-10px) scale(0.95);
}
</style>
