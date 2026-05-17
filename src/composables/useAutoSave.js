import { watch } from 'vue'
import { useGameStore } from '@/stores/gameStore'
import { useInventoryStore } from '@/stores/inventoryStore'

/**
 * Auto-save composable.
 * Watches game state changes and saves to LocalStorage with debounce.
 *
 * Usage: call `useAutoSave()` once in GameView.vue's setup.
 * It will automatically save whenever flags, collectedItems, inventory,
 * or scene changes.
 */
export function useAutoSave() {
  const gameStore = useGameStore()
  const inventoryStore = useInventoryStore()

  let saveTimer = null
  const DEBOUNCE_MS = 500

  /**
   * Schedule a debounced save.
   * Multiple rapid state changes within DEBOUNCE_MS will be collapsed into one save.
   */
  function scheduleSave() {
    if (saveTimer) clearTimeout(saveTimer)
    saveTimer = setTimeout(() => {
      if (gameStore.isPlaying) {
        gameStore.saveToLocalStorage()
        inventoryStore.saveToLocalStorage()
      }
    }, DEBOUNCE_MS)
  }

  /**
   * Force an immediate save (used before navigation).
   */
  function saveNow() {
    if (saveTimer) clearTimeout(saveTimer)
    gameStore.updatePlayTime()
    gameStore.saveToLocalStorage()
    inventoryStore.saveToLocalStorage()
  }

  // Watch game flags — deep watch for nested object changes
  watch(
    () => gameStore.flags,
    () => scheduleSave(),
    { deep: true }
  )

  // Watch collected items
  watch(
    () => gameStore.collectedItems,
    () => scheduleSave(),
    { deep: true }
  )

  // Watch completed scenes
  watch(
    () => gameStore.completedScenes,
    () => scheduleSave(),
    { deep: true }
  )

  // Watch current scene ID
  watch(
    () => gameStore.currentSceneId,
    () => scheduleSave()
  )

  // Watch inventory items
  watch(
    () => inventoryStore.items,
    () => scheduleSave(),
    { deep: true }
  )

  // Watch hints used
  watch(
    () => gameStore.hintsUsed,
    () => scheduleSave()
  )

  return {
    scheduleSave,
    saveNow,
  }
}
