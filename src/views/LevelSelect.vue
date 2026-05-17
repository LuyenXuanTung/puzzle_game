<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useGameStore } from '@/stores/gameStore'
import { useInventoryStore } from '@/stores/inventoryStore'

const router = useRouter()
const gameStore = useGameStore()
const inventoryStore = useInventoryStore()

// Level definitions for the selector
const levels = ref([
  {
    id: 1,
    sceneId: 'room_01',
    title: 'Căn Phòng Tối',
    description: 'Tỉnh dậy trong bóng tối. Tìm cách mở cửa thoát ra.',
    difficulty: 'Dễ',
    steps: 3,
    icon: '🔦',
  },
  {
    id: 2,
    sceneId: 'library_01',
    title: 'Thư Viện Bỏ Hoang',
    description: 'Giải mã bí ẩn cổ xưa ẩn giấu trong những cuốn sách bụi bặm.',
    difficulty: 'Trung bình',
    steps: 4,
    icon: '📚',
  },
  {
    id: 3,
    sceneId: 'lab_01',
    title: 'Phòng Thí Nghiệm',
    description: 'Pha chế dung dịch bí ẩn để kích hoạt portal thoát hiểm.',
    difficulty: 'Khó',
    steps: 5,
    icon: '🧪',
  },
])

const completedScenes = computed(() => gameStore.completedScenes)

function isLevelUnlocked(level) {
  if (level.id === 1) return true
  // Unlock next level when previous is completed
  const prevLevel = levels.value.find(l => l.id === level.id - 1)
  return prevLevel ? completedScenes.value.includes(prevLevel.sceneId) : false
}

function isLevelCompleted(level) {
  return completedScenes.value.includes(level.sceneId)
}

function selectLevel(level) {
  if (!isLevelUnlocked(level)) return

  // If selecting a level that's different from current state,
  // reset relevant state for that level but keep completedScenes
  const keepCompleted = [...gameStore.completedScenes]

  gameStore.startNewGame()
  gameStore.completedScenes = keepCompleted
  gameStore.currentLevel = level.id
  gameStore.currentSceneId = level.sceneId

  // Clear inventory for the new level
  inventoryStore.clearInventory()

  gameStore.saveToLocalStorage()
  inventoryStore.saveToLocalStorage()

  router.push('/play')
}

function goBack() {
  router.push('/')
}

function getDifficultyColor(difficulty) {
  switch (difficulty) {
    case 'Dễ': return 'text-green-400'
    case 'Trung bình': return 'text-mystic-400'
    case 'Khó': return 'text-ember-400'
    default: return 'text-fog-400'
  }
}

function getBestTime(level) {
  try {
    const key = `escape_shadows_best_${level.sceneId}`
    const raw = localStorage.getItem(key)
    if (!raw) return null
    const data = JSON.parse(raw)
    const mins = Math.floor(data.time / 60)
    const secs = data.time % 60
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  } catch {
    return null
  }
}

onMounted(() => {
  gameStore.loadFromLocalStorage()
})
</script>

<template>
  <div class="relative w-full h-screen flex flex-col items-center overflow-hidden">
    
    <!-- Background -->
    <div class="absolute inset-0 bg-gradient-to-b from-abyss-950 via-abyss-900 to-phantom-900/20"></div>
    <div class="absolute inset-0 vignette pointer-events-none"></div>

    <!-- Content -->
    <div class="relative z-10 flex flex-col items-center w-full max-w-3xl px-6 py-10 h-full">

      <!-- Header -->
      <div class="flex items-center w-full mb-10">
        <button 
          id="btn-back-menu"
          class="btn-secondary text-sm px-4 py-2"
          @click="goBack"
        >
          ← Quay lại
        </button>
        <h1 class="flex-1 text-center text-3xl md:text-4xl font-display title-glow">
          Chọn Màn Chơi
        </h1>
        <div class="w-24"></div>
      </div>

      <!-- Level Cards -->
      <div class="flex flex-col gap-5 w-full overflow-y-auto flex-1 pr-2">
        <button
          v-for="level in levels"
          :key="level.id"
          :id="'btn-level-' + level.id"
          class="glass-card p-5 flex items-center gap-5 text-left transition-all duration-300 w-full group"
          :class="{
            'opacity-40 cursor-not-allowed': !isLevelUnlocked(level),
            'hover:border-mystic-500/40 hover:shadow-glow-sm cursor-pointer': isLevelUnlocked(level),
            'border-green-500/30': isLevelCompleted(level),
          }"
          @click="selectLevel(level)"
        >
          <!-- Level Icon -->
          <div class="text-4xl w-16 h-16 flex items-center justify-center rounded-lg bg-abyss-800/50 flex-shrink-0">
            <span v-if="isLevelUnlocked(level)">{{ level.icon }}</span>
            <span v-else class="text-2xl">🔒</span>
          </div>

          <!-- Level Info -->
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-3 mb-1">
              <h3 class="text-lg font-semibold text-fog-100 group-hover:text-mystic-300 transition-colors">
                Màn {{ level.id }}: {{ level.title }}
              </h3>
              <span v-if="isLevelCompleted(level)" class="text-green-400 text-sm">✅</span>
            </div>
            <p class="text-fog-400 text-sm mb-2">{{ level.description }}</p>
            <div class="flex items-center gap-4 text-xs">
              <span :class="getDifficultyColor(level.difficulty)">
                ● {{ level.difficulty }}
              </span>
              <span class="text-fog-500">
                {{ level.steps }} bước giải
              </span>
              <span v-if="getBestTime(level)" class="text-mystic-400">
                ⏱ Kỷ lục: {{ getBestTime(level) }}
              </span>
            </div>
          </div>

          <!-- Arrow -->
          <div v-if="isLevelUnlocked(level)" class="text-fog-500 group-hover:text-mystic-400 transition-colors text-xl flex-shrink-0">
            →
          </div>
        </button>
      </div>
    </div>
  </div>
</template>
