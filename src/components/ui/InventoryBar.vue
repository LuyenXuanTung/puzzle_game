<script setup>
import { computed } from 'vue'
import { useInventoryStore } from '@/stores/inventoryStore'

const inventoryStore = useInventoryStore()

const emit = defineEmits(['item-select'])

const items = computed(() => inventoryStore.items)
const selectedId = computed(() => inventoryStore.selectedItemId)
const maxSlots = computed(() => inventoryStore.maxSlots)

/**
 * Generate slot array (filled items + empty slots).
 */
const slots = computed(() => {
  const filled = items.value.map((item) => ({ ...item, empty: false }))
  const emptyCount = maxSlots.value - filled.length
  const empties = Array.from({ length: emptyCount }, (_, i) => ({
    id: `empty-${i}`,
    empty: true,
  }))
  return [...filled, ...empties]
})

function onSlotClick(slot) {
  if (slot.empty) return
  inventoryStore.selectItem(slot.id)
  emit('item-select', slot)
}
</script>

<template>
  <div class="fixed bottom-0 left-0 right-0 z-30 pointer-events-none">
    <div class="flex justify-center pb-4 px-4 pointer-events-auto">
      <div
        class="glass-card px-4 py-3 flex items-center gap-2 animate-slide-up"
      >
        <!-- Inventory label -->
        <div class="text-fog-500 text-xs uppercase tracking-widest mr-2 hidden sm:block">
          <span class="text-mystic-400">⚙</span> Túi đồ
        </div>

        <!-- Divider -->
        <div class="w-px h-10 bg-fog-700/30 hidden sm:block"></div>

        <!-- Inventory Slots -->
        <div class="flex gap-2">
          <div
            v-for="slot in slots"
            :key="slot.id"
            class="inventory-slot group relative"
            :class="{
              'inventory-slot--selected': !slot.empty && selectedId === slot.id,
              'inventory-slot--empty': slot.empty,
            }"
            @click="onSlotClick(slot)"
          >
            <!-- Item content -->
            <template v-if="!slot.empty">
              <!-- Item icon (emoji or image) -->
              <div v-if="slot.icon && !slot.icon.startsWith('/')" class="text-2xl select-none">
                {{ slot.icon }}
              </div>
              <img
                v-else-if="slot.icon"
                :src="slot.icon"
                :alt="slot.name"
                class="w-10 h-10 object-contain"
                draggable="false"
              />
              <div v-else class="text-lg text-fog-400">?</div>

              <!-- Item name tooltip -->
              <div
                class="absolute -top-12 left-1/2 -translate-x-1/2
                       opacity-0 group-hover:opacity-100
                       transition-opacity duration-200
                       tooltip whitespace-nowrap"
              >
                <span class="font-semibold text-mystic-300">{{ slot.name }}</span>
                <br v-if="slot.description" />
                <span v-if="slot.description" class="text-fog-400 text-[10px]">{{ slot.description }}</span>
              </div>

              <!-- Selected indicator -->
              <div
                v-if="selectedId === slot.id"
                class="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-mystic-400 animate-pulse"
              ></div>
            </template>

            <!-- Empty slot indicator -->
            <template v-else>
              <div class="text-fog-700 text-xs">·</div>
            </template>
          </div>
        </div>

        <!-- Selected item indicator text -->
        <Transition name="fade">
          <div
            v-if="inventoryStore.selectedItem"
            class="ml-3 text-xs text-mystic-300 hidden md:block"
          >
            Đang dùng: <span class="font-semibold">{{ inventoryStore.selectedItem.name }}</span>
          </div>
        </Transition>
      </div>
    </div>
  </div>
</template>
