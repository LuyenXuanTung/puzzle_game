<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  /** Object data from JSON scene definition */
  objectData: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['click'])

const isHovered = ref(false)
const showTooltip = ref(false)
const isCollectAnimating = ref(false)

let tooltipTimer = null

/**
 * Positioned style — percentage-based for responsiveness.
 */
const positionStyle = computed(() => {
  const p = props.objectData.position
  if (!p) return {}
  return {
    left: `${p.x}%`,
    top: `${p.y}%`,
    width: `${p.width}%`,
    height: `${p.height}%`,
  }
})

/**
 * CSS class based on object type.
 */
const objectClasses = computed(() => {
  const type = props.objectData.type
  return {
    'object-hitbox': true,
    'object-hitbox--collectible': type === 'collectible',
    'object-hitbox--inspectable': type === 'inspectable',
    'object-hitbox--interactable': type === 'interactable',
  }
})

/**
 * Type-specific icon shown inside the hitbox.
 */
const typeIcon = computed(() => {
  // If object has a sprite, show that instead
  if (props.objectData.sprite) return null

  switch (props.objectData.type) {
    case 'collectible': return '✨'
    case 'inspectable': return '🔍'
    case 'interactable': return '👆'
    default: return '•'
  }
})

/**
 * Cursor style based on type.
 */
const cursorStyle = computed(() => {
  switch (props.objectData.type) {
    case 'collectible': return 'grab'
    case 'inspectable': return 'zoom-in'
    case 'interactable': return 'pointer'
    default: return 'pointer'
  }
})

function onMouseEnter() {
  isHovered.value = true
  tooltipTimer = setTimeout(() => {
    showTooltip.value = true
  }, 400)
}

function onMouseLeave() {
  isHovered.value = false
  showTooltip.value = false
  clearTimeout(tooltipTimer)
}

function onClick() {
  // Collectible collect animation
  if (props.objectData.type === 'collectible') {
    isCollectAnimating.value = true
    setTimeout(() => {
      emit('click')
    }, 300)
  } else {
    emit('click')
  }
}
</script>

<template>
  <div
    :id="'obj-' + objectData.id"
    :class="objectClasses"
    :style="{ ...positionStyle, cursor: cursorStyle }"
    @mouseenter="onMouseEnter"
    @mouseleave="onMouseLeave"
    @click.stop="onClick"
  >
    <!-- Hitbox visual indicator (debug/hover state) -->
    <div
      class="absolute inset-0 rounded-lg transition-all duration-300"
      :class="{
        'bg-mystic-400/10 border border-mystic-400/30': isHovered && objectData.type === 'collectible',
        'bg-phantom-400/10 border border-phantom-400/30': isHovered && objectData.type === 'inspectable',
        'bg-fog-400/5 border border-fog-400/20': isHovered && objectData.type === 'interactable',
        'animate-collect': isCollectAnimating,
      }"
    >
      <!-- Sprite image if provided -->
      <img
        v-if="objectData.sprite"
        :src="objectData.sprite"
        :alt="objectData.name || objectData.id"
        class="w-full h-full object-contain drop-shadow-lg transition-transform duration-300"
        :class="{ 'scale-110': isHovered }"
        draggable="false"
      />

      <!-- Type icon if no sprite -->
      <div
        v-else-if="isHovered && typeIcon"
        class="absolute inset-0 flex items-center justify-center text-2xl animate-scale-in opacity-70"
      >
        {{ typeIcon }}
      </div>
    </div>

    <!-- Tooltip -->
    <Transition name="fade">
      <div
        v-if="showTooltip && objectData.tooltip"
        class="tooltip -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap"
      >
        {{ objectData.tooltip }}
      </div>
    </Transition>
  </div>
</template>
