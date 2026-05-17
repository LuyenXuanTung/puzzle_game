<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import SceneObject from './SceneObject.vue'

const props = defineProps({
  /** Scene data object from JSON */
  sceneData: {
    type: Object,
    required: true,
  },
  /** Function to check if object is visible */
  isObjectVisible: {
    type: Function,
    required: true,
  },
})

const emit = defineEmits(['object-click'])

const showAmbientText = ref(false)
let ambientTimer = null

/**
 * Background style: either an image or a gradient fallback.
 */
const backgroundStyle = computed(() => {
  if (props.sceneData.background_image) {
    return {
      backgroundImage: `url(${props.sceneData.background_image})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
    }
  }
  // Fallback gradient
  return {
    background: 'linear-gradient(180deg, #0a1128 0%, #1a1a3e 40%, #2d1b4e 70%, #111d47 100%)',
  }
})

/**
 * Visible objects only.
 */
const visibleObjects = computed(() => {
  if (!props.sceneData?.objects) return []
  return props.sceneData.objects.filter(obj => props.isObjectVisible(obj))
})

function onObjectClick(obj) {
  emit('object-click', obj)
}

// Auto-show & auto-hide ambient text
watch(
  () => props.sceneData?.scene_id,
  () => {
    if (ambientTimer) clearTimeout(ambientTimer)
    if (props.sceneData?.ambient_text) {
      showAmbientText.value = true
      ambientTimer = setTimeout(() => {
        showAmbientText.value = false
      }, 6000)
    } else {
      showAmbientText.value = false
    }
  },
  { immediate: true }
)
</script>

<template>
  <div class="game-scene relative w-full h-full overflow-hidden select-none">
    
    <!-- Background Layer -->
    <div
      class="absolute inset-0 transition-opacity duration-700"
      :style="backgroundStyle"
    ></div>

    <!-- Dark overlay for atmosphere -->
    <div class="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/20 pointer-events-none"></div>

    <!-- Vignette Overlay -->
    <div class="absolute inset-0 vignette pointer-events-none z-[1]"></div>

    <!-- Scanline Effect (subtle) -->
    <div class="absolute inset-0 scanlines pointer-events-none z-[1] opacity-20"></div>

    <!-- Ambient Text (auto-fades after 6s) -->
    <Transition name="ambient">
      <div
        v-if="showAmbientText && sceneData.ambient_text"
        class="ambient-text-bar"
      >
        <div class="ambient-text-inner">
          {{ sceneData.ambient_text }}
        </div>
      </div>
    </Transition>

    <!-- Objects Layer -->
    <div class="absolute inset-0 z-[2]">
      <SceneObject
        v-for="obj in visibleObjects"
        :key="obj.id"
        :object-data="obj"
        @click="onObjectClick(obj)"
      />
    </div>
  </div>
</template>

<style scoped>
.ambient-text-bar {
  position: absolute;
  bottom: 90px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 5;
  max-width: 600px;
  width: calc(100% - 48px);
  pointer-events: none;
}

.ambient-text-inner {
  text-align: center;
  padding: 12px 24px;
  border-radius: 12px;
  background: rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.06);
  color: #b8b0c8;
  font-size: 14px;
  font-style: italic;
  line-height: 1.6;
  letter-spacing: 0.02em;
}

/* Ambient text transitions */
.ambient-enter-active {
  transition: all 0.8s cubic-bezier(0.16, 1, 0.3, 1);
}
.ambient-leave-active {
  transition: all 1.2s ease-out;
}
.ambient-enter-from {
  opacity: 0;
  transform: translateX(-50%) translateY(12px);
}
.ambient-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(-6px);
}
</style>
