import { ref, reactive, shallowRef } from 'vue'
import { useGameStore } from '@/stores/gameStore'
import { useInventoryStore } from '@/stores/inventoryStore'
import { useAudio } from './useAudio'

/**
 * Central game engine composable.
 * Manages scene loading, action dispatching, and all UI overlay state.
 */
export function useGameEngine() {
  const gameStore = useGameStore()
  const inventoryStore = useInventoryStore()

  // ── Scene State ──
  const currentScene = shallowRef(null)
  const isLoadingScene = ref(false)
  const sceneTransition = ref('fade') // 'fade' | 'slide' | 'none'

  // ── Object Visibility Overrides ──
  // Key: objectId, Value: boolean (true = force visible, false = force hidden)
  const visibilityOverrides = reactive({})

  // ── Dialog / Message Queue ──
  const dialogQueue = ref([])
  const activeDialog = ref(null) // { text, type }

  // ── Image Viewer ──
  const activeImage = ref(null) // { image, caption }

  // ── Code Lock / Input ──
  const activeInput = ref(null) // { prompt, inputType, answer, onCorrect, onWrong }

  // ── Level Complete ──
  const isLevelComplete = ref(false)

  // ── Level map: sceneId → JSON module path ──
  const levelModules = import.meta.glob('@/data/levels/*.json')

  /**
   * Load a scene by its sceneId.
   * Searches all level JSON files for a matching scene_id.
   */
  async function loadScene(sceneId) {
    isLoadingScene.value = true
    isLevelComplete.value = false

    try {
      // Find the matching JSON file
      for (const path in levelModules) {
        const mod = await levelModules[path]()
        const data = mod.default || mod
        if (data.scene_id === sceneId) {
          currentScene.value = data
          gameStore.changeScene(sceneId)

          // Restore visibility overrides based on flags
          restoreVisibility(data)

          isLoadingScene.value = false
          return data
        }
      }

      console.error(`Scene not found: ${sceneId}`)
      isLoadingScene.value = false
      return null
    } catch (err) {
      console.error('Failed to load scene:', err)
      isLoadingScene.value = false
      return null
    }
  }

  /**
   * Restore object visibility based on saved game flags + persisted overrides.
   * Objects with visible_condition are shown/hidden based on flag state.
   * Previously saved visibility overrides from gameStore are also restored.
   */
  function restoreVisibility(sceneData) {
    if (!sceneData?.objects) return

    // First restore from persisted visibility overrides
    const savedOverrides = gameStore.visibilityOverrides || {}
    for (const [key, val] of Object.entries(savedOverrides)) {
      visibilityOverrides[key] = val
    }

    // Then update based on flag conditions
    for (const obj of sceneData.objects) {
      if (obj.visible_condition) {
        const flagValue = gameStore.getFlag(obj.visible_condition)
        visibilityOverrides[obj.id] = !!flagValue
      }
    }
  }

  /**
   * Check if an object should be visible.
   */
  function isObjectVisible(obj) {
    // Check override first
    if (obj.id in visibilityOverrides) {
      return visibilityOverrides[obj.id]
    }
    // Check visible_condition flag
    if (obj.visible_condition) {
      return !!gameStore.getFlag(obj.visible_condition)
    }
    // Check if collectible was already collected
    if (obj.type === 'collectible' && gameStore.isItemCollected(obj.id)) {
      return false
    }
    return true
  }

  /**
   * Handle click on a scene object.
   * Dispatches the appropriate action based on object type and state.
   */
  function handleObjectClick(obj) {
    if (!obj) return

    switch (obj.type) {
      case 'collectible':
        handleCollectible(obj)
        break
      case 'interactable':
        handleInteractable(obj)
        break
      case 'inspectable':
        handleInspectable(obj)
        break
      default:
        console.warn(`Unknown object type: ${obj.type}`)
    }
  }

  /**
   * Handle collectible object — add to inventory and hide.
   */
  function handleCollectible(obj) {
    if (gameStore.isItemCollected(obj.id)) return

    if (obj.on_collect) {
      executeAction(obj.on_collect)
    }

    gameStore.markItemCollected(obj.id)
  }

  /**
   * Handle interactable object — check required_item or direct interact.
   */
  function handleInteractable(obj) {
    // Check if requires an item first
    if (obj.required_item) {
      if (inventoryStore.selectedItemId === obj.required_item) {
        // Success — use the item and trigger success action
        inventoryStore.useItem(obj.required_item)
        inventoryStore.deselectItem()
        if (obj.on_success) {
          executeAction(obj.on_success)
        }
        return
      } else if (obj.required_items) {
        // Check multiple required items
        const hasAll = obj.required_items.every(id => inventoryStore.hasItem(id))
        if (hasAll) {
          obj.required_items.forEach(id => inventoryStore.useItem(id))
          inventoryStore.deselectItem()
          if (obj.on_success) executeAction(obj.on_success)
          return
        }
      }

      // Required item not met — show fail message
      if (obj.on_fail) {
        executeAction(obj.on_fail)
      }
      return
    }

    // No required item — check for on_interact (e.g. door with code lock)
    if (obj.on_interact) {
      executeAction(obj.on_interact)
      return
    }

    // Fallback: just trigger on_success
    if (obj.on_success) {
      executeAction(obj.on_success)
    }
  }

  /**
   * Handle inspectable object — show info/clue.
   */
  function handleInspectable(obj) {
    if (obj.on_interact) {
      executeAction(obj.on_interact)
    }
  }

  const { playCollect, playSuccess, playWinGame } = useAudio()

  // ═══════════════════════════════════════════
  // ACTION DISPATCHER
  // ═══════════════════════════════════════════

  /**
   * Execute a single action from JSON data.
   * This is the central dispatcher for all game actions.
   */
  function executeAction(action) {
    if (!action) return

    switch (action.action) {
      case 'show_message':
        showMessage(action.text, action.type || 'info')
        break

      case 'show_image':
        showImage(action.image, action.caption || '')
        break

      case 'add_to_inventory':
        if (action.item) {
          inventoryStore.addItem(action.item)
          playCollect()
        }
        break

      case 'remove_from_inventory':
        if (action.item_id) {
          inventoryStore.removeItem(action.item_id)
        }
        break

      case 'change_scene':
        if (action.target) {
          loadScene(action.target)
        }
        break

      case 'toggle_object_visibility':
        if (action.target_id !== undefined) {
          const vis = action.visible !== false
          visibilityOverrides[action.target_id] = vis
          // Persist to gameStore for save/load
          gameStore.setVisibilityOverride(action.target_id, vis)
        }
        break

      case 'set_flag':
        if (action.key !== undefined) {
          gameStore.setFlag(action.key, action.value ?? true)
        }
        break

      case 'check_flag':
        if (action.key) {
          const flagVal = gameStore.getFlag(action.key)
          if (flagVal && action.on_true) {
            executeAction(action.on_true)
          } else if (!flagVal && action.on_false) {
            executeAction(action.on_false)
          }
        }
        break

      case 'show_input':
        showInput(action)
        break

      case 'check_input':
        // Handled by CodeLockInput component
        break

      case 'win_level':
        winLevel()
        if (currentScene.value && !currentScene.value.next_scene) {
          playWinGame()
        } else {
          playSuccess()
        }
        break

      case 'multi':
        // Execute multiple actions in sequence
        if (Array.isArray(action.actions)) {
          for (const subAction of action.actions) {
            executeAction(subAction)
          }
        }
        break

      case 'play_animation':
        // Handled by individual components via events
        break

      case 'check_inventory':
        // Check if an item is in inventory, then branch
        if (action.item_id) {
          const hasIt = inventoryStore.hasItem(action.item_id)
          if (hasIt && action.on_true) {
            executeAction(action.on_true)
          } else if (!hasIt && action.on_false) {
            executeAction(action.on_false)
          }
        }
        break

      case 'check_inventory_all':
        // Check if ALL listed items are in inventory
        if (Array.isArray(action.item_ids)) {
          const hasAll = action.item_ids.every(id => inventoryStore.hasItem(id))
          if (hasAll && action.on_true) {
            executeAction(action.on_true)
          } else if (!hasAll && action.on_false) {
            executeAction(action.on_false)
          }
        }
        break

      case 'combine_items':
        // Combine two items into a new item
        if (action.item_ids && action.result_item) {
          const hasAll = action.item_ids.every(id => inventoryStore.hasItem(id))
          if (hasAll) {
            action.item_ids.forEach(id => inventoryStore.removeItem(id))
            inventoryStore.addItem(action.result_item)
            playCollect()
            if (action.on_success) executeAction(action.on_success)
          } else {
            if (action.on_fail) executeAction(action.on_fail)
          }
        }
        break

      default:
        console.warn(`Unknown action: ${action.action}`)
    }
  }

  // ═══════════════════════════════════════════
  // UI CONTROLLERS
  // ═══════════════════════════════════════════

  /**
   * Show a message dialog with typewriter effect.
   */
  function showMessage(text, type = 'info') {
    // If a dialog is already active, queue this one
    if (activeDialog.value) {
      dialogQueue.value.push({ text, type })
    } else {
      activeDialog.value = { text, type }
    }
  }

  /**
   * Dismiss the current dialog. If queue has more, show next.
   */
  function dismissDialog() {
    if (dialogQueue.value.length > 0) {
      activeDialog.value = dialogQueue.value.shift()
    } else {
      activeDialog.value = null
    }
  }

  /**
   * Show an image viewer (clue popup).
   */
  function showImage(image, caption) {
    activeImage.value = { image, caption }
  }

  /**
   * Close the image viewer.
   */
  function dismissImage() {
    activeImage.value = null
  }

  /**
   * Show a code/text input overlay.
   */
  function showInput(config) {
    activeInput.value = {
      prompt: config.prompt || 'Nhập đáp án:',
      inputType: config.input_type || 'text',
      answer: config.answer,
      expectedItems: config.expected_items,
      slots: config.slots,
      onCorrect: config.on_correct,
      onWrong: config.on_wrong,
    }
  }

  /**
   * Handle code lock or slot puzzle submission.
   */
  function handleInputSubmit(userAnswer) {
    if (!activeInput.value) return false

    const config = activeInput.value
    let correct = false

    if (config.inputType === 'slot_puzzle') {
      const expected = config.expectedItems || config.answer
      if (Array.isArray(expected) && Array.isArray(userAnswer)) {
        if (expected.length === userAnswer.length) {
          correct = expected.every((val, i) => val === userAnswer[i])
        }
      }
    } else {
      correct = String(userAnswer).trim().toLowerCase() ===
                String(config.answer).trim().toLowerCase()
    }

    if (correct) {
      activeInput.value = null
      if (config.onCorrect) {
        executeAction(config.onCorrect)
      }
    } else {
      if (config.onWrong) {
        executeAction(config.onWrong)
      }
    }

    return correct
  }

  /**
   * Close the input overlay.
   */
  function dismissInput() {
    activeInput.value = null
  }

  /**
   * Win the current level.
   */
  function winLevel() {
    isLevelComplete.value = true
    if (currentScene.value) {
      gameStore.markSceneComplete(currentScene.value.scene_id)

      // Save best time for this scene
      const sceneId = currentScene.value.scene_id
      const currentTime = gameStore.totalPlayTime
      try {
        const key = `escape_shadows_best_${sceneId}`
        const existing = localStorage.getItem(key)
        if (existing) {
          const data = JSON.parse(existing)
          if (currentTime < data.time) {
            localStorage.setItem(key, JSON.stringify({
              time: currentTime,
              hints: gameStore.hintsUsed,
              date: Date.now(),
            }))
          }
        } else {
          localStorage.setItem(key, JSON.stringify({
            time: currentTime,
            hints: gameStore.hintsUsed,
            date: Date.now(),
          }))
        }
      } catch (e) {
        console.warn('Failed to save best time:', e)
      }
    }
    gameStore.updatePlayTime()
    gameStore.saveToLocalStorage()
  }

  /**
   * Proceed to next scene after winning.
   */
  function proceedToNextScene() {
    if (currentScene.value?.next_scene) {
      isLevelComplete.value = false
      loadScene(currentScene.value.next_scene)
    }
  }

  /**
   * Get hints for the current scene.
   */
  function getHints() {
    return currentScene.value?.hints || []
  }

  return {
    // State
    currentScene,
    isLoadingScene,
    sceneTransition,
    visibilityOverrides,
    activeDialog,
    activeImage,
    activeInput,
    isLevelComplete,

    // Scene
    loadScene,
    isObjectVisible,

    // Object interaction
    handleObjectClick,

    // UI
    showMessage,
    dismissDialog,
    showImage,
    dismissImage,
    showInput,
    handleInputSubmit,
    dismissInput,

    // Game flow
    winLevel,
    proceedToNextScene,
    getHints,

    // Action system
    executeAction,
  }
}
