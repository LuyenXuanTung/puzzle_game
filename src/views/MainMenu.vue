<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useGameStore } from '@/stores/gameStore'
import { useInventoryStore } from '@/stores/inventoryStore'

const router = useRouter()
const gameStore = useGameStore()
const inventoryStore = useInventoryStore()

const hasSave = ref(false)
const showConfirmNewGame = ref(false)
const particlesReady = ref(false)

// Floating particles data
const particles = ref([])

onMounted(() => {
  hasSave.value = gameStore.hasSaveData()

  // Generate ambient particles
  for (let i = 0; i < 30; i++) {
    particles.value.push({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 3 + 1,
      duration: Math.random() * 8 + 6,
      delay: Math.random() * 5,
      opacity: Math.random() * 0.4 + 0.1,
    })
  }
  setTimeout(() => { particlesReady.value = true }, 100)
})

function startNewGame() {
  if (hasSave.value) {
    showConfirmNewGame.value = true
  } else {
    confirmNewGame()
  }
}

function confirmNewGame() {
  gameStore.startNewGame()
  inventoryStore.clearInventory()
  inventoryStore.clearSaveData()
  router.push('/play')
}

function continueGame() {
  gameStore.loadFromLocalStorage()
  inventoryStore.loadFromLocalStorage()
  router.push('/play')
}

function goToLevelSelect() {
  router.push('/levels')
}
</script>

<template>
  <div class="relative w-full h-screen flex flex-col items-center justify-center overflow-hidden">
    
    <!-- Background gradient -->
    <div class="absolute inset-0 bg-gradient-to-b from-abyss-950 via-abyss-900 to-phantom-900/30"></div>

    <!-- Ambient floating particles -->
    <div v-if="particlesReady" class="absolute inset-0 pointer-events-none overflow-hidden">
      <div
        v-for="p in particles"
        :key="p.id"
        class="absolute rounded-full bg-mystic-400/30"
        :style="{
          left: p.x + '%',
          top: p.y + '%',
          width: p.size + 'px',
          height: p.size + 'px',
          opacity: p.opacity,
          animation: `float ${p.duration}s ease-in-out ${p.delay}s infinite`,
        }"
      ></div>
    </div>

    <!-- Vignette overlay -->
    <div class="absolute inset-0 vignette pointer-events-none"></div>

    <!-- Main content -->
    <div class="relative z-10 flex flex-col items-center gap-10 animate-fade-in">

      <!-- Game Title -->
      <div class="text-center">
        <h1 class="text-6xl md:text-8xl title-glow leading-tight tracking-wide mb-3">
          Escape the Shadows
        </h1>
        <p class="text-fog-400 text-sm md:text-base tracking-widest uppercase font-light animate-fade-in-slow">
          Giải đố · Tìm manh mối · Thoát khỏi bóng tối
        </p>
      </div>

      <!-- Menu Buttons -->
      <div class="flex flex-col items-center gap-4 w-64">
        
        <!-- New Game -->
        <button
          id="btn-new-game"
          class="btn-primary w-full text-center"
          @click="startNewGame"
        >
          🎮 Trò chơi mới
        </button>

        <!-- Continue (only if save exists) -->
        <button
          v-if="hasSave"
          id="btn-continue"
          class="btn-secondary w-full text-center"
          @click="continueGame"
        >
          ▶️ Tiếp tục
        </button>

        <!-- Level Select -->
        <button
          id="btn-level-select"
          class="btn-secondary w-full text-center"
          @click="goToLevelSelect"
        >
          📋 Chọn màn chơi
        </button>
      </div>

      <!-- Version / Footer -->
      <p class="text-fog-700 text-xs tracking-wide mt-8">
        v1.0 · Built with Vue 3 · Data-Driven Puzzle Engine
      </p>
    </div>

    <!-- Confirm New Game Modal -->
    <Transition name="fade">
      <div v-if="showConfirmNewGame" class="overlay-backdrop" @click.self="showConfirmNewGame = false">
        <div class="dialog-box text-center">
          <h2 class="text-xl font-semibold text-mystic-300 mb-3">⚠️ Bắt đầu lại?</h2>
          <p class="text-fog-300 text-sm mb-6">
            Tiến trình hiện tại sẽ bị xóa. Bạn có chắc chắn muốn bắt đầu trò chơi mới?
          </p>
          <div class="flex gap-3 justify-center">
            <button class="btn-danger" @click="confirmNewGame">
              Xóa & Bắt đầu mới
            </button>
            <button class="btn-secondary" @click="showConfirmNewGame = false">
              Hủy
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>
