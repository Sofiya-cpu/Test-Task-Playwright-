<template>
  <div>
    <header class="container header" v-if="authStore.isAuthenticated">
      <div>
        <a href="/" class="logo">
          <strong>Launchpad</strong>
        </a>
      </div>
      <nav>
        <ul class="nav-links">
          <li><NuxtLink to="/">Dashboard</NuxtLink></li>
          <li><NuxtLink to="/features">Features</NuxtLink></li>
          <li><NuxtLink to="/releases">Releases</NuxtLink></li>
          <li>
            <button class="outline" @click="logout">Logout</button>
          </li>
        </ul>
      </nav>
    </header>

    <main class="container">
      <slot />
    </main>

    <!-- Toast notifications -->
    <div class="toasts">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="toast"
        :class="`toast-${toast.type}`"
      >
        <!-- BUG: Typo "Sucess" instead of "Success" when type is success -->
        <strong v-if="toast.type === 'success'">Sucess!</strong>
        <strong v-else-if="toast.type === 'error'">Error!</strong>
        <strong v-else>Info</strong>
        {{ toast.message }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const authStore = useAuthStore();
const { toasts } = useToast();
const router = useRouter();

const logout = () => {
  authStore.logout();
  router.push('/login');
};
</script>

<style scoped>
.logo {
  text-decoration: none;
  color: inherit;
}

.toasts {
  position: fixed;
  bottom: 1rem;
  right: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  z-index: 1000;
}
</style>
