import { defineStore } from 'pinia'

export const useGameStore = defineStore('game', {
  state: () => ({
    // Current scene being displayed
    currentSceneId: null,

    // Current level number
    currentLevel: 1,

    // Game flags — key/value pairs tracking puzzle progress
    // e.g. { 'door_unlocked': true, 'light_on': false }
    flags: {},

    // IDs of items that have been collected in current playthrough
    collectedItems: [],

    // Scene IDs that have been completed
    completedScenes: [],

    // Object visibility overrides — persisted across refresh
    // Key: objectId, Value: boolean
    visibilityOverrides: {},

    // Timing
    startTime: null,
    totalPlayTime: 0, // in seconds
    lastTimeCheck: null,

    // Hints
    hintsUsed: 0,

    // Game status
    isPlaying: false,
    isPaused: false,
    isGameComplete: false,
  }),

  getters: {
    /**
     * Check if a flag is set (truthy)
     */
    hasFlag: (state) => (key) => {
      return !!state.flags[key]
    },

    /**
     * Get a flag value
     */
    getFlag: (state) => (key) => {
      return state.flags[key] ?? null
    },

    /**
     * Check if a scene has been completed
     */
    isSceneComplete: (state) => (sceneId) => {
      return state.completedScenes.includes(sceneId)
    },

    /**
     * Check if an item has been collected (globally)
     */
    isItemCollected: (state) => (itemId) => {
      return state.collectedItems.includes(itemId)
    },

    /**
     * Get formatted play time as MM:SS
     */
    formattedPlayTime: (state) => {
      const mins = Math.floor(state.totalPlayTime / 60)
      const secs = state.totalPlayTime % 60
      return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
    },

    /**
     * Get save data summary for display on MainMenu
     * Returns null if no save data exists.
     */
    saveDataSummary: () => {
      try {
        const raw = localStorage.getItem('escape_shadows_save')
        if (!raw) return null

        const data = JSON.parse(raw)
        if (!data.isPlaying && !data.isGameComplete) return null

        const level = data.currentLevel ?? 1
        const mins = Math.floor((data.totalPlayTime ?? 0) / 60)
        const secs = (data.totalPlayTime ?? 0) % 60
        const playTime = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
        const completedCount = (data.completedScenes ?? []).length
        const savedAt = data.savedAt ? new Date(data.savedAt) : null
        const savedAtText = savedAt
          ? savedAt.toLocaleDateString('vi-VN') + ' ' + savedAt.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
          : null

        return {
          level,
          playTime,
          completedCount,
          savedAt: savedAtText,
          sceneId: data.currentSceneId,
          isComplete: data.isGameComplete ?? false,
        }
      } catch {
        return null
      }
    },
  },

  actions: {
    /**
     * Start a new game — reset all state
     */
    startNewGame() {
      this.currentSceneId = null
      this.currentLevel = 1
      this.flags = {}
      this.collectedItems = []
      this.completedScenes = []
      this.visibilityOverrides = {}
      this.startTime = Date.now()
      this.lastTimeCheck = Date.now()
      this.totalPlayTime = 0
      this.hintsUsed = 0
      this.isPlaying = true
      this.isPaused = false
      this.isGameComplete = false
      this.saveToLocalStorage()
    },

    /**
     * Set a game flag
     */
    setFlag(key, value = true) {
      this.flags[key] = value
    },

    /**
     * Change the current scene
     */
    changeScene(sceneId) {
      this.currentSceneId = sceneId
    },

    /**
     * Mark a scene as completed
     */
    markSceneComplete(sceneId) {
      if (!this.completedScenes.includes(sceneId)) {
        this.completedScenes.push(sceneId)
      }
    },

    /**
     * Mark an item as collected globally
     */
    markItemCollected(itemId) {
      if (!this.collectedItems.includes(itemId)) {
        this.collectedItems.push(itemId)
      }
    },

    /**
     * Set current level
     */
    setLevel(level) {
      this.currentLevel = level
    },

    /**
     * Save a visibility override for an object
     */
    setVisibilityOverride(objectId, visible) {
      this.visibilityOverrides[objectId] = visible
    },

    /**
     * Use a hint
     */
    useHint() {
      this.hintsUsed++
    },

    /**
     * Toggle pause
     */
    togglePause() {
      this.isPaused = !this.isPaused
      if (!this.isPaused) {
        this.lastTimeCheck = Date.now()
      }
    },

    /**
     * Mark game as complete
     */
    completeGame() {
      this.isGameComplete = true
      this.isPlaying = false
      this.updatePlayTime()
      this.saveToLocalStorage()
    },

    /**
     * Update total play time from start
     */
    updatePlayTime() {
      if (this.isPlaying && !this.isPaused && this.lastTimeCheck) {
        const now = Date.now()
        const elapsedSecs = Math.floor((now - this.lastTimeCheck) / 1000)
        if (elapsedSecs > 0) {
          this.totalPlayTime += elapsedSecs
          this.lastTimeCheck += elapsedSecs * 1000
        }
      } else {
        this.lastTimeCheck = Date.now()
      }
    },

    /**
     * Save game state to LocalStorage
     */
    saveToLocalStorage() {
      const saveData = {
        currentSceneId: this.currentSceneId,
        currentLevel: this.currentLevel,
        flags: { ...this.flags },
        collectedItems: [...this.collectedItems],
        completedScenes: [...this.completedScenes],
        visibilityOverrides: { ...this.visibilityOverrides },
        startTime: this.startTime,
        totalPlayTime: this.totalPlayTime,
        hintsUsed: this.hintsUsed,
        isPlaying: this.isPlaying,
        isGameComplete: this.isGameComplete,
        savedAt: Date.now(),
      }
      try {
        localStorage.setItem('escape_shadows_save', JSON.stringify(saveData))
      } catch (e) {
        console.warn('Failed to save game state:', e)
      }
    },

    /**
     * Load game state from LocalStorage
     * @returns {boolean} true if save data was found and loaded
     */
    loadFromLocalStorage() {
      try {
        const raw = localStorage.getItem('escape_shadows_save')
        if (!raw) return false

        const data = JSON.parse(raw)
        this.currentSceneId = data.currentSceneId
        this.currentLevel = data.currentLevel ?? 1
        this.flags = data.flags ?? {}
        this.collectedItems = data.collectedItems ?? []
        this.completedScenes = data.completedScenes ?? []
        this.visibilityOverrides = data.visibilityOverrides ?? {}
        this.startTime = data.startTime
        this.totalPlayTime = data.totalPlayTime ?? 0
        this.lastTimeCheck = Date.now()
        this.hintsUsed = data.hintsUsed ?? 0
        this.isPlaying = data.isPlaying ?? false
        this.isGameComplete = data.isGameComplete ?? false
        this.isPaused = false

        return true
      } catch (e) {
        console.warn('Failed to load game state:', e)
        return false
      }
    },

    /**
     * Check if a save exists
     */
    hasSaveData() {
      return !!localStorage.getItem('escape_shadows_save')
    },

    /**
     * Delete save data
     */
    clearSaveData() {
      localStorage.removeItem('escape_shadows_save')
    },

    /**
     * Reset the entire game state
     */
    resetGame() {
      this.$reset()
      this.clearSaveData()
    },
  },
})
