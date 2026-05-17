<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useGameStore } from '@/stores/gameStore'
import { useInventoryStore } from '@/stores/inventoryStore'

const router = useRouter()
const gameStore = useGameStore()
const inventoryStore = useInventoryStore()

const isLoading = ref(true)
const sceneData = ref(null)

onMounted(() => {
  // If no active game, redirect to menu
  if (!gameStore.isPlaying && !gameStore.loadFromLocalStorage()) {
    router.replace('/')
    return
  }

  // Load inventory if available
  inventoryStore.loadFromLocalStorage()

  // TODO (Phase 2): Load scene data from JSON based on gameStore.currentSceneId
  // For now, show placeholder
  setTimeout(() => {
    isLoading.value = false
  }, 800)
})

function goToMenu() {
  gameStore.updatePlayTime()
  gameStore.saveToLocalStorage()
  router.push('/')
}
</script>

<template>
  <div class="game-viewport">
    
    <!-- Loading Screen -->
    <Transition name="fade">
      <div v-if="isLoading" class="absolute inset-0 z-50 flex flex-col items-center justify-center bg-abyss-950">
        <div class="animate-pulse-glow w-16 h-16 rounded-full bg-mystic-600/20 flex items-center justify-center mb-6">
          <span class="text-3xl">🔮</span>
        </div>
        <p class="text-fog-400 text-sm tracking-widest uppercase animate-fade-in">
          Đang tải màn chơi...
        </p>
      </div>
    </Transition>

    <!-- Game Content (placeholder for Phase 2) -->
    <div v-if="!isLoading" class="relative w-full h-full flex flex-col items-center justify-center animate-fade-in">
      
      <!-- Placeholder Background -->
      <div class="absolute inset-0 bg-gradient-to-b from-abyss-950 via-abyss-800 to-phantom-900/20"></div>
      <div class="absolute inset-0 vignette pointer-events-none"></div>

      <!-- Placeholder Content -->
      <div class="relative z-10 text-center">
        <p class="text-6xl mb-6">🏚️</p>
        <h2 class="text-2xl font-display title-glow mb-3">
          Game Engine Ready
        </h2>
        <p class="text-fog-400 text-sm mb-2">
          Scene: <span class="text-mystic-400 font-mono">{{ gameStore.currentSceneId || 'room_01' }}</span>
        </p>
        <p class="text-fog-500 text-xs mb-8">
          Phase 2 sẽ render scene từ JSON tại đây.
        </p>
        <button class="btn-secondary" @click="goToMenu">
          ← Quay lại Menu
        </button>
      </div>
    </div>
  </div>
</template>
