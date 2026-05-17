<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useGameStore } from '@/stores/gameStore'
import { useInventoryStore } from '@/stores/inventoryStore'

const router = useRouter()
const gameStore = useGameStore()
const inventoryStore = useInventoryStore()

const hasSave = ref(false)
const showConfirmNewGame = ref(false)
const particlesReady = ref(false)

// Save summary for Continue button preview
const saveSummary = computed(() => gameStore.saveDataSummary)

// Level name mapping
const levelNames = {
  room_01: 'Căn Phòng Tối',
  library_01: 'Thư Viện Bỏ Hoang',
  lab_01: 'Phòng Thí Nghiệm',
}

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
  showConfirmNewGame.value = false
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
  gameStore.loadFromLocalStorage()
  router.push('/levels')
}

function getSceneName(sceneId) {
  return levelNames[sceneId] || sceneId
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
      <div class="flex flex-col items-center gap-4 w-72">
        
        <!-- New Game -->
        <button
          id="btn-new-game"
          class="btn-primary w-full text-center"
          @click="startNewGame"
        >
          🎮 Trò chơi mới
        </button>

        <!-- Continue (only if save exists) -->
        <div v-if="hasSave" class="w-full">
          <button
            id="btn-continue"
            class="btn-secondary w-full text-center"
            @click="continueGame"
          >
            ▶️ Tiếp tục
          </button>

          <!-- Save summary card -->
          <div
            v-if="saveSummary"
            class="mt-2 px-4 py-3 rounded-lg border border-fog-700/30 text-left"
            style="background: rgba(10, 17, 40, 0.4);"
          >
            <div class="flex items-center justify-between mb-1">
              <span class="text-fog-300 text-xs font-medium">
                Màn {{ saveSummary.level }}: {{ getSceneName(saveSummary.sceneId) }}
              </span>
              <span
                v-if="saveSummary.isComplete"
                class="text-green-400 text-xs"
              >✅ Hoàn thành</span>
            </div>
            <div class="flex items-center gap-4 text-xs text-fog-500">
              <span>⏱ {{ saveSummary.playTime }}</span>
              <span>🏆 {{ saveSummary.completedCount }} màn đã qua</span>
            </div>
            <div v-if="saveSummary.savedAt" class="text-xs text-fog-600 mt-1">
              💾 Lưu lúc {{ saveSummary.savedAt }}
            </div>
          </div>
        </div>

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
        <div class="dialog-box text-center max-w-sm">
          <h2 class="text-xl font-semibold text-mystic-300 mb-3">⚠️ Bắt đầu lại?</h2>
          <p class="text-fog-300 text-sm mb-4">
            Tiến trình hiện tại sẽ bị xóa hoàn toàn.
          </p>

          <!-- Show what will be lost -->
          <div
            v-if="saveSummary"
            class="mb-5 px-4 py-3 rounded-lg text-left text-xs"
            style="background: rgba(220, 38, 38, 0.08); border: 1px solid rgba(220, 38, 38, 0.2);"
          >
            <p class="text-ember-400 font-medium mb-1">Sẽ bị xóa:</p>
            <ul class="text-fog-400 space-y-0.5 list-disc list-inside">
              <li>Màn {{ saveSummary.level }} — {{ getSceneName(saveSummary.sceneId) }}</li>
              <li>{{ saveSummary.completedCount }} màn đã hoàn thành</li>
              <li>{{ saveSummary.playTime }} thời gian chơi</li>
            </ul>
          </div>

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
