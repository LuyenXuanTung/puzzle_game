<script setup>
import { computed } from 'vue'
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
</script>

<template>
  <div class="game-scene relative w-full h-full overflow-hidden select-none">
    
    <!-- Background Layer -->
    <div
      class="absolute inset-0 transition-opacity duration-700"
      :style="backgroundStyle"
    ></div>

    <!-- Vignette Overlay -->
    <div class="absolute inset-0 vignette pointer-events-none z-[1]"></div>

    <!-- Scanline Effect (subtle) -->
    <div class="absolute inset-0 scanlines pointer-events-none z-[1] opacity-30"></div>

    <!-- Ambient Text (scene description) -->
    <Transition name="fade">
      <div
        v-if="sceneData.ambient_text"
        class="absolute top-6 left-1/2 -translate-x-1/2 z-[5]
               max-w-xl text-center px-6 py-3 rounded-xl
               bg-black/40 backdrop-blur-sm border border-white/5
               text-fog-300 text-sm italic leading-relaxed
               animate-fade-in-slow pointer-events-none"
      >
        {{ sceneData.ambient_text }}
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
