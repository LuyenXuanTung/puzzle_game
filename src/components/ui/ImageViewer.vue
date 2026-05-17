<script setup>
defineProps({
  /** Image data: { image, caption } */
  imageData: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['close'])

function handleKeydown(e) {
  if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
    emit('close')
  }
}
</script>

<template>
  <Transition name="fade">
    <div
      v-if="imageData"
      class="overlay-backdrop"
      @click="$emit('close')"
      @keydown="handleKeydown"
      tabindex="0"
    >
      <div class="dialog-box max-w-lg w-full p-4" @click.stop>
        <!-- Image -->
        <div class="rounded-lg overflow-hidden mb-4 bg-abyss-800/50">
          <img
            v-if="imageData.image"
            :src="imageData.image"
            :alt="imageData.caption || 'Clue'"
            class="w-full h-auto max-h-[60vh] object-contain animate-scale-in"
          />
          <!-- Fallback: if image doesn't exist, show text clue -->
          <div
            v-else
            class="p-8 text-center"
          >
            <span class="text-4xl mb-4 block">📜</span>
          </div>
        </div>

        <!-- Caption -->
        <p v-if="imageData.caption" class="text-fog-200 text-center text-sm leading-relaxed mb-3">
          {{ imageData.caption }}
        </p>

        <!-- Close hint -->
        <p class="text-fog-600 text-xs text-center animate-pulse">
          Click bất kỳ đâu để đóng
        </p>
      </div>
    </div>
  </Transition>
</template>
