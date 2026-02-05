export const useApi = () => {
  const config = useRuntimeConfig();
  const authStore = useAuthStore();

  const request = async <T>(
    endpoint: string,
    options: {
      method?: string;
      body?: any;
      headers?: Record<string, string>;
    } = {}
  ): Promise<T> => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (authStore.accessToken) {
      headers.Authorization = `Bearer ${authStore.accessToken}`;
    }

    try {
      const response = await $fetch<T>(`${config.public.apiUrl}${endpoint}`, {
        method: options.method || 'GET',
        headers,
        body: options.body,
      });

      return response;
    } catch (error: any) {
      // Handle 401 - try to refresh token
      if (error.status === 401 && authStore.refreshToken) {
        const newToken = await authStore.refreshAccessToken();
        if (newToken) {
          // Retry with new token
          headers.Authorization = `Bearer ${newToken}`;
          return await $fetch<T>(`${config.public.apiUrl}${endpoint}`, {
            method: options.method || 'GET',
            headers,
            body: options.body,
          });
        }
      }

      throw error;
    }
  };

  return {
    get: <T>(endpoint: string) => request<T>(endpoint),
    post: <T>(endpoint: string, body: any) => request<T>(endpoint, { method: 'POST', body }),
    patch: <T>(endpoint: string, body: any) => request<T>(endpoint, { method: 'PATCH', body }),
    delete: <T>(endpoint: string) => request<T>(endpoint, { method: 'DELETE' }),
  };
};
