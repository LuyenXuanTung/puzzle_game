<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useGameStore } from '@/stores/gameStore'
import { useInventoryStore } from '@/stores/inventoryStore'
import { useGameEngine } from '@/composables/useGameEngine'

// Engine components
import GameScene from '@/components/engine/GameScene.vue'

// UI components
import InventoryBar from '@/components/ui/InventoryBar.vue'
import DialogBox from '@/components/ui/DialogBox.vue'
import CodeLockInput from '@/components/ui/CodeLockInput.vue'
import ImageViewer from '@/components/ui/ImageViewer.vue'
import HintButton from '@/components/ui/HintButton.vue'
import LevelCompleteOverlay from '@/components/ui/LevelCompleteOverlay.vue'

const router = useRouter()
const gameStore = useGameStore()
const inventoryStore = useInventoryStore()

const {
  currentScene,
  isLoadingScene,
  activeDialog,
  activeImage,
  activeInput,
  isLevelComplete,
  loadScene,
  isObjectVisible,
  handleObjectClick,
  dismissDialog,
  dismissImage,
  handleInputSubmit,
  dismissInput,
  proceedToNextScene,
  getHints,
} = useGameEngine()

const codeLockRef = ref(null)

// ── Lifecycle ──

onMounted(async () => {
  // If no active game, redirect to menu
  if (!gameStore.isPlaying) {
    const loaded = gameStore.loadFromLocalStorage()
    if (!loaded || !gameStore.isPlaying) {
      router.replace('/')
      return
    }
  }

  // Load inventory
  inventoryStore.loadFromLocalStorage()

  // Load the current scene
  const sceneId = gameStore.currentSceneId || 'room_01'
  await loadScene(sceneId)
})

// ── Play time ticker ──
let playTimeInterval = null
onMounted(() => {
  playTimeInterval = setInterval(() => {
    if (isLevelComplete.value) {
      // Freeze the timer while on the win screen
      gameStore.lastTimeCheck = Date.now()
    } else if (gameStore.isPlaying && !gameStore.isPaused) {
      gameStore.updatePlayTime()
    }
  }, 1000)
})

onUnmounted(() => {
  if (playTimeInterval) clearInterval(playTimeInterval)
  gameStore.updatePlayTime()
  gameStore.saveToLocalStorage()
})

// ── Object Click Handler ──

function onObjectClick(obj) {
  handleObjectClick(obj)
}

// ── Code Lock Handlers ──

function onCodeSubmit(code) {
  const correct = handleInputSubmit(code)
  if (correct) {
    codeLockRef.value?.showSuccessFeedback()
    setTimeout(() => dismissInput(), 800)
  } else {
    codeLockRef.value?.showWrongFeedback()
  }
}

// ── Level Complete Actions ──

function onNextScene() {
  gameStore.lastTimeCheck = Date.now()
  proceedToNextScene()
}

function onReplay() {
  // Reset current level progress
  const sceneId = currentScene.value?.scene_id
  if (sceneId) {
    // Clear flags and inventory for replay
    gameStore.flags = {}
    gameStore.collectedItems = []
    inventoryStore.clearInventory()
    gameStore.startTime = Date.now()
    gameStore.lastTimeCheck = Date.now()
    gameStore.totalPlayTime = 0
    gameStore.hintsUsed = 0
    gameStore.isPlaying = true
    loadScene(sceneId)
  }
}

function onBackToMenu() {
  gameStore.saveToLocalStorage()
  inventoryStore.saveToLocalStorage()
  router.push('/')
}

// ── Pause menu ──

function togglePause() {
  gameStore.togglePause()
}

// Keyboard shortcut: Escape to pause
function onKeydown(e) {
  if (e.key === 'Escape' && !activeDialog.value && !activeInput.value && !activeImage.value) {
    togglePause()
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <div class="game-viewport" id="game-viewport">
    
    <!-- Loading Screen -->
    <Transition name="fade">
      <div
        v-if="isLoadingScene"
        class="absolute inset-0 z-50 flex flex-col items-center justify-center bg-abyss-950"
      >
        <div class="animate-pulse-glow w-16 h-16 rounded-full bg-mystic-600/20 flex items-center justify-center mb-6">
          <span class="text-3xl">🔮</span>
        </div>
        <p class="text-fog-400 text-sm tracking-widest uppercase animate-fade-in">
          Đang tải màn chơi...
        </p>
      </div>
    </Transition>

    <!-- Game Scene -->
    <Transition name="fade" mode="out-in">
      <GameScene
        v-if="currentScene && !isLoadingScene"
        :key="currentScene.scene_id"
        :scene-data="currentScene"
        :is-object-visible="isObjectVisible"
        @object-click="onObjectClick"
      />
    </Transition>

    <!-- ──── UI OVERLAYS ──── -->

    <!-- Top Bar: Scene info + Pause -->
    <div
      v-if="currentScene && !isLoadingScene"
      class="fixed top-0 left-0 right-0 z-20 pointer-events-none"
    >
      <div class="flex items-center justify-between px-4 py-3">
        <!-- Scene title -->
        <div class="glass-card px-4 py-2 pointer-events-auto flex items-center gap-3">
          <span class="text-mystic-400 text-sm font-mono">
            {{ gameStore.formattedPlayTime }}
          </span>
          <div class="w-px h-5 bg-fog-700/40"></div>
          <span class="text-fog-200 text-sm font-medium">
            {{ currentScene.title || currentScene.scene_id }}
          </span>
        </div>

        <!-- Pause button (left of hint) -->
        <button
          id="btn-pause"
          class="w-10 h-10 rounded-full glass-card flex items-center justify-center
                 text-lg pointer-events-auto hover:shadow-glow-sm transition-all duration-300
                 hover:scale-110 active:scale-95 mr-14"
          @click="togglePause"
          title="Tạm dừng (Esc)"
        >
          ⏸
        </button>
      </div>
    </div>

    <!-- Hint Button -->
    <HintButton
      v-if="currentScene && !isLoadingScene"
      :hints="getHints()"
    />

    <!-- Inventory Bar -->
    <InventoryBar
      v-if="currentScene && !isLoadingScene"
    />

    <!-- Dialog Box -->
    <DialogBox
      :dialog="activeDialog"
      @dismiss="dismissDialog"
    />

    <!-- Image Viewer -->
    <ImageViewer
      :image-data="activeImage"
      @close="dismissImage"
    />

    <!-- Code Lock Input -->
    <CodeLockInput
      ref="codeLockRef"
      :config="activeInput"
      @submit="onCodeSubmit"
      @close="dismissInput"
    />

    <!-- Level Complete Overlay -->
    <LevelCompleteOverlay
      v-if="isLevelComplete"
      :title="currentScene?.title"
      :has-next-scene="!!currentScene?.next_scene"
      :play-time="gameStore.formattedPlayTime"
      :hints-used="gameStore.hintsUsed"
      @next-scene="onNextScene"
      @replay="onReplay"
      @back-to-menu="onBackToMenu"
    />

    <!-- Pause Menu -->
    <Transition name="fade">
      <div v-if="gameStore.isPaused" class="overlay-backdrop" @click.self="togglePause">
        <div class="dialog-box max-w-xs w-full text-center">
          <h2 class="text-xl font-display title-glow mb-6">⏸ Tạm dừng</h2>

          <div class="space-y-3">
            <button class="btn-primary w-full" @click="togglePause">
              ▶️ Tiếp tục chơi
            </button>
            <button class="btn-secondary w-full" @click="onBackToMenu">
              🏠 Về menu chính
            </button>
          </div>

          <p class="text-fog-700 text-xs mt-4">
            Tiến trình đã được lưu tự động
          </p>
        </div>
      </div>
    </Transition>
  </div>
</template>
