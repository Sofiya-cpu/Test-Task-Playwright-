import { defineStore } from 'pinia';

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    user: null,
    accessToken: null,
    refreshToken: null,
  }),

  getters: {
    isAuthenticated: (state) => !!state.accessToken,
    isAdmin: (state) => state.user?.role === 'ADMIN',
    isDeveloper: (state) => state.user?.role === 'DEVELOPER' || state.user?.role === 'ADMIN',
  },

  actions: {
    setAuth(data: { user: User; accessToken: string; refreshToken: string }) {
      this.user = data.user;
      this.accessToken = data.accessToken;
      this.refreshToken = data.refreshToken;

      // Persist to localStorage
      if (process.client) {
        localStorage.setItem('accessToken', data.accessToken);
        localStorage.setItem('refreshToken', data.refreshToken);
        localStorage.setItem('user', JSON.stringify(data.user));
      }
    },

    loadFromStorage() {
      if (process.client) {
        const accessToken = localStorage.getItem('accessToken');
        const refreshToken = localStorage.getItem('refreshToken');
        const userStr = localStorage.getItem('user');

        if (accessToken && refreshToken && userStr) {
          this.accessToken = accessToken;
          this.refreshToken = refreshToken;
          this.user = JSON.parse(userStr);
        }
      }
    },

    logout() {
      this.user = null;
      this.accessToken = null;
      this.refreshToken = null;

      if (process.client) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
      }
    },

    async refreshAccessToken() {
      const config = useRuntimeConfig();

      // BUG: Silent failure - if refresh fails during an API call,
      // the user isn't notified and the request just fails
      try {
        const response = await $fetch<{ accessToken: string; refreshToken: string }>(
          `${config.public.apiUrl}/auth/refresh`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${this.accessToken}`,
            },
            body: { refreshToken: this.refreshToken },
          }
        );

        this.accessToken = response.accessToken;
        this.refreshToken = response.refreshToken;

        if (process.client) {
          localStorage.setItem('accessToken', response.accessToken);
          localStorage.setItem('refreshToken', response.refreshToken);
        }

        return response.accessToken;
      } catch (error) {
        // Silent failure - just logout
        this.logout();
        return null;
      }
    },
  },
});
