<template>
  <div class="login-container">
    <article>
      <header>
        <h1>Launchpad</h1>
        <p>Feature Release Tracker</p>
      </header>

      <form @submit.prevent="handleLogin">
        <div class="form-group">
          <label for="email">Email</label>
          <input
            id="email"
            v-model="email"
            type="email"
            placeholder="admin@launchpad.test"
            required
            autocomplete="email"
          />
        </div>

        <div class="form-group">
          <label for="password">Password</label>
          <input
            id="password"
            v-model="password"
            type="password"
            placeholder="admin123"
            required
            autocomplete="current-password"
          />
        </div>

        <p v-if="error" class="form-error">{{ error }}</p>

        <button type="submit" :disabled="loading">
          <span v-if="loading" class="spinner"></span>
          {{ loading ? 'Logging in...' : 'Login' }}
        </button>
      </form>

      <footer>
        <small>
          Test credentials:<br />
          admin@launchpad.test / admin123<br />
          dev@launchpad.test / dev123<br />
          viewer@launchpad.test / viewer123
        </small>
      </footer>
    </article>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: 'auth',
  layout: false,
});

const config = useRuntimeConfig();
const authStore = useAuthStore();
const router = useRouter();

const email = ref('');
const password = ref('');
const error = ref('');
const loading = ref(false);

const handleLogin = async () => {
  error.value = '';
  loading.value = true;

  try {
    const response = await $fetch<{
      user: { id: string; email: string; name: string; role: string };
      accessToken: string;
      refreshToken: string;
    }>(`${config.public.apiUrl}/auth/login`, {
      method: 'POST',
      body: { email: email.value, password: password.value },
    });

    authStore.setAuth(response);
    router.push('/');
  } catch (e: any) {
    error.value = e.data?.message || 'Login failed. Please try again.';
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}

article {
  max-width: 400px;
  width: 100%;
}

header {
  text-align: center;
  margin-bottom: 2rem;
}

header h1 {
  margin-bottom: 0.5rem;
}

header p {
  color: var(--pico-muted-color);
  margin: 0;
}

footer {
  text-align: center;
  margin-top: 2rem;
  color: var(--pico-muted-color);
}
</style>
