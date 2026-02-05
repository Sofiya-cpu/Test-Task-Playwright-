export default defineNuxtRouteMiddleware((to) => {
  const authStore = useAuthStore();

  // Load from storage on first visit
  if (!authStore.isAuthenticated) {
    authStore.loadFromStorage();
  }

  // Redirect to login if not authenticated
  if (!authStore.isAuthenticated && to.path !== '/login') {
    return navigateTo('/login');
  }

  // Redirect to dashboard if already authenticated and trying to access login
  if (authStore.isAuthenticated && to.path === '/login') {
    return navigateTo('/');
  }
});
