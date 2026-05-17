<script setup>
import { computed } from 'vue'

const props = defineProps({
  /** Scene title */
  title: { type: String, default: '' },
  /** Next scene available? */
  hasNextScene: { type: Boolean, default: false },
  /** Play time formatted */
  playTime: { type: String, default: '00:00' },
  /** Hints used */
  hintsUsed: { type: Number, default: 0 },
})

const emit = defineEmits(['next-scene', 'back-to-menu', 'replay'])

/**
 * Star rating based on hints used.
 */
const stars = computed(() => {
  if (props.hintsUsed === 0) return 3
  if (props.hintsUsed <= 1) return 2
  return 1
})
</script>

<template>
  <Transition name="fade">
    <div class="overlay-backdrop">
      <div class="dialog-box max-w-md w-full text-center animate-scale-in">
        
        <!-- Trophy -->
        <div class="text-6xl mb-2 animate-float">🏆</div>

        <!-- Title -->
        <h2 class="text-2xl font-display title-glow mb-2">
          {{ hasNextScene ? 'Hoàn thành!' : 'CHIẾN THẮNG TRÒ CHƠI!' }}
        </h2>
        <p v-if="title" class="text-fog-400 text-sm mb-6">
          {{ hasNextScene ? title : 'Bạn đã xuất sắc vượt qua mọi thử thách!' }}
        </p>

        <!-- Stars -->
        <div class="flex justify-center gap-2 mb-6">
          <span
            v-for="i in 3"
            :key="i"
            class="text-3xl transition-all duration-500"
            :class="i <= stars ? 'opacity-100 scale-100' : 'opacity-20 scale-75'"
            :style="{ transitionDelay: (i * 200) + 'ms' }"
          >
            ⭐
          </span>
        </div>

        <!-- Stats -->
        <div class="grid grid-cols-2 gap-3 mb-6">
          <div class="glass-card-light p-3 rounded-lg">
            <div class="text-mystic-400 text-lg font-mono font-bold">{{ playTime }}</div>
            <div class="text-fog-500 text-xs uppercase">Thời gian</div>
          </div>
          <div class="glass-card-light p-3 rounded-lg">
            <div class="text-phantom-400 text-lg font-mono font-bold">{{ hintsUsed }}</div>
            <div class="text-fog-500 text-xs uppercase">Gợi ý đã dùng</div>
          </div>
        </div>

        <!-- Action buttons -->
        <div class="flex flex-col gap-3">
          <button
            v-if="hasNextScene"
            class="btn-primary w-full"
            @click="$emit('next-scene')"
          >
            ▶️ Màn tiếp theo
          </button>
          <button
            class="btn-secondary w-full"
            @click="$emit('replay')"
          >
            🔄 Chơi lại
          </button>
          <button
            class="btn-secondary w-full"
            @click="$emit('back-to-menu')"
          >
            🏠 Về menu chính
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>
