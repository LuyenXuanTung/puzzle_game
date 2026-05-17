<script setup>
import { RouterView } from 'vue-router'
</script>

<template>
  <div id="game-root" class="game-viewport">
    <RouterView v-slot="{ Component, route }">
      <Transition
        :name="route.meta.transition || 'page'"
        mode="out-in"
      >
        <component :is="Component" :key="route.path" />
      </Transition>
    </RouterView>
  </div>
</template>

<style>
/* Page transition: fade through black */
.page-enter-active {
  transition: opacity 0.4s ease 0.1s;
}
.page-leave-active {
  transition: opacity 0.3s ease;
}
.page-enter-from {
  opacity: 0;
}
.page-leave-to {
  opacity: 0;
}

/* Ambient float animation for particles */
@keyframes float {
  0%, 100% {
    transform: translateY(0px) translateX(0px);
    opacity: var(--particle-opacity, 0.3);
  }
  25% {
    transform: translateY(-20px) translateX(5px);
  }
  50% {
    transform: translateY(-10px) translateX(-5px);
    opacity: calc(var(--particle-opacity, 0.3) * 0.5);
  }
  75% {
    transform: translateY(-25px) translateX(3px);
  }
}
</style>
