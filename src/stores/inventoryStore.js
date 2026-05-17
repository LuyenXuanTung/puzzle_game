import { defineStore } from 'pinia'

export const useInventoryStore = defineStore('inventory', {
  state: () => ({
    // Items in the inventory
    // Each item: { id, name, description, icon, combinable }
    items: [],

    // Currently selected item (for use on objects)
    selectedItemId: null,

    // Maximum inventory slots
    maxSlots: 8,
  }),

  getters: {
    /**
     * Check if an item exists in inventory
     */
    hasItem: (state) => (itemId) => {
      return state.items.some((item) => item.id === itemId)
    },

    /**
     * Get an item by ID
     */
    getItem: (state) => (itemId) => {
      return state.items.find((item) => item.id === itemId) ?? null
    },

    /**
     * Get the currently selected item object
     */
    selectedItem: (state) => {
      if (!state.selectedItemId) return null
      return state.items.find((item) => item.id === state.selectedItemId) ?? null
    },

    /**
     * Check if inventory is full
     */
    isFull: (state) => {
      return state.items.length >= state.maxSlots
    },

    /**
     * Number of items currently held
     */
    itemCount: (state) => {
      return state.items.length
    },

    /**
     * Empty slot count
     */
    emptySlots: (state) => {
      return state.maxSlots - state.items.length
    },
  },

  actions: {
    /**
     * Add an item to inventory
     * @returns {boolean} true if added successfully
     */
    addItem(item) {
      // Don't add duplicates
      if (this.hasItem(item.id)) {
        console.warn(`Item "${item.id}" already in inventory.`)
        return false
      }
      // Check capacity
      if (this.isFull) {
        console.warn('Inventory is full!')
        return false
      }

      this.items.push({
        id: item.id,
        name: item.name || item.id,
        description: item.description || '',
        icon: item.icon || null,
        combinable: item.combinable ?? false,
      })

      this.saveToLocalStorage()
      return true
    },

    /**
     * Remove an item from inventory by ID
     * @returns {boolean} true if removed successfully
     */
    removeItem(itemId) {
      const index = this.items.findIndex((item) => item.id === itemId)
      if (index === -1) return false

      // Deselect if removing selected item
      if (this.selectedItemId === itemId) {
        this.selectedItemId = null
      }

      this.items.splice(index, 1)
      this.saveToLocalStorage()
      return true
    },

    /**
     * Select an item for use
     */
    selectItem(itemId) {
      if (!this.hasItem(itemId)) return
      // Toggle: if already selected, deselect
      if (this.selectedItemId === itemId) {
        this.selectedItemId = null
      } else {
        this.selectedItemId = itemId
      }
    },

    /**
     * Deselect any selected item
     */
    deselectItem() {
      this.selectedItemId = null
    },

    /**
     * Use an item (remove from inventory after successful use)
     * @returns {boolean} true if item was found and used
     */
    useItem(itemId) {
      if (!this.hasItem(itemId)) return false
      this.removeItem(itemId)
      return true
    },

    /**
     * Combine two items to produce a new item
     * @returns {boolean} true if combination succeeded
     */
    combineItems(itemId1, itemId2, resultItem) {
      if (!this.hasItem(itemId1) || !this.hasItem(itemId2)) return false

      this.removeItem(itemId1)
      this.removeItem(itemId2)
      this.addItem(resultItem)

      return true
    },

    /**
     * Clear entire inventory
     */
    clearInventory() {
      this.items = []
      this.selectedItemId = null
      this.saveToLocalStorage()
    },

    /**
     * Save inventory to LocalStorage
     */
    saveToLocalStorage() {
      try {
        const data = {
          items: this.items.map((item) => ({ ...item })),
          selectedItemId: this.selectedItemId,
        }
        localStorage.setItem('escape_shadows_inventory', JSON.stringify(data))
      } catch (e) {
        console.warn('Failed to save inventory:', e)
      }
    },

    /**
     * Load inventory from LocalStorage
     * @returns {boolean} true if loaded successfully
     */
    loadFromLocalStorage() {
      try {
        const raw = localStorage.getItem('escape_shadows_inventory')
        if (!raw) return false

        const data = JSON.parse(raw)
        this.items = data.items ?? []
        this.selectedItemId = data.selectedItemId ?? null

        return true
      } catch (e) {
        console.warn('Failed to load inventory:', e)
        return false
      }
    },

    /**
     * Clear saved inventory data
     */
    clearSaveData() {
      localStorage.removeItem('escape_shadows_inventory')
    },
  },
})
