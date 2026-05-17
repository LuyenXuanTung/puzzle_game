<script setup>
import { ref, computed } from 'vue'
import { useAudio } from '@/composables/useAudio'

const props = defineProps({
  /** Object data from JSON scene definition */
  objectData: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['click', 'hover'])
const { playClick, playError, playHover } = useAudio()

const isHovered = ref(false)
const showTooltip = ref(false)
const isCollectAnimating = ref(false)
const isRippling = ref(false)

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

/**
 * Color accent per type for hover ring.
 */
const ringColor = computed(() => {
  switch (props.objectData.type) {
    case 'collectible': return 'rgba(246, 152, 16, 0.5)'
    case 'inspectable': return 'rgba(103, 58, 183, 0.5)'
    case 'interactable': return 'rgba(180, 190, 210, 0.3)'
    default: return 'rgba(180, 190, 210, 0.3)'
  }
})

function onMouseEnter() {
  isHovered.value = true
  tooltipTimer = setTimeout(() => {
    showTooltip.value = true
  }, 350)
}

function onMouseLeave() {
  isHovered.value = false
  showTooltip.value = false
  clearTimeout(tooltipTimer)
}

function onClick() {
  if (props.selectedItemId && props.config.required_item) {
    if (props.selectedItemId !== props.config.required_item) {
      // Wrong item interaction -> error sound
      playError()
    } else {
      // Correct item
      playClick()
    }
  } else {
    // Normal interaction
    playClick()
  }

  // Ripple effect
  isRippling.value = true
  setTimeout(() => { isRippling.value = false }, 500)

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

// Touch support
function onTouchStart() {
  isHovered.value = true
  showTooltip.value = true
}

function onTouchEnd(e) {
  e.preventDefault()
  onClick()
  setTimeout(() => {
    isHovered.value = false
    showTooltip.value = false
  }, 600)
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
    @touchstart.passive="onTouchStart"
    @touchend="onTouchEnd"
  >
    <!-- Hover ring effect -->
    <div
      class="absolute inset-0 rounded-lg transition-all duration-300 overflow-hidden"
      :class="{
        'animate-collect': isCollectAnimating,
      }"
      @mouseenter="playHover"
    >
      <!-- Hover glow border -->
      <div
        v-if="isHovered"
        class="absolute inset-0 rounded-lg animate-fade-in"
        :style="{
          boxShadow: `inset 0 0 20px ${ringColor}, 0 0 12px ${ringColor}`,
          border: `1px solid ${ringColor}`,
        }"
      ></div>

      <!-- Click ripple -->
      <div
        v-if="isRippling"
        class="absolute inset-0 rounded-lg ripple-ring"
        :style="{ borderColor: ringColor }"
      ></div>

      <!-- Sprite image if provided -->
      <img
        v-if="objectData.sprite"
        :src="objectData.sprite"
        :alt="objectData.name || objectData.id"
        class="w-full h-full object-contain drop-shadow-lg transition-transform duration-300"
        :class="{ 'scale-110': isHovered }"
        draggable="false"
      />

      <!-- Type icon if no sprite (only on hover) -->
      <div
        v-else-if="isHovered && typeIcon"
        class="absolute inset-0 flex items-center justify-center text-2xl animate-scale-in"
        style="opacity: 0.75;"
      >
        {{ typeIcon }}
      </div>
    </div>

    <!-- Tooltip -->
    <Transition name="tooltip">
      <div
        v-if="showTooltip && objectData.tooltip"
        class="scene-tooltip"
      >
        <span class="scene-tooltip__text">{{ objectData.tooltip }}</span>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.scene-tooltip {
  position: absolute;
  bottom: calc(100% + 8px);
  left: 50%;
  transform: translateX(-50%);
  z-index: 50;
  pointer-events: none;
}

.scene-tooltip__text {
  display: inline-block;
  padding: 6px 14px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
  background: rgba(10, 17, 40, 0.92);
  border: 1px solid rgba(103, 58, 183, 0.25);
  color: #d1c4e9;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
}

/* Tooltip transition */
.tooltip-enter-active {
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}
.tooltip-leave-active {
  transition: all 0.15s ease-in;
}
.tooltip-enter-from {
  opacity: 0;
  transform: translateX(-50%) translateY(4px) scale(0.95);
}
.tooltip-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(2px);
}

/* Ripple ring animation */
.ripple-ring {
  border: 2px solid;
  animation: rippleExpand 0.5s ease-out forwards;
}

@keyframes rippleExpand {
  0% {
    transform: scale(0.8);
    opacity: 0.8;
  }
  100% {
    transform: scale(1.4);
    opacity: 0;
  }
}
</style>
