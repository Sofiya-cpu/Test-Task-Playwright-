interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

const toasts = ref<Toast[]>([]);
let nextId = 1;

export const useToast = () => {
  const show = (message: string, type: Toast['type'] = 'info') => {
    const id = nextId++;
    toasts.value.push({ id, message, type });

    // Auto-remove after 3 seconds
    setTimeout(() => {
      toasts.value = toasts.value.filter((t) => t.id !== id);
    }, 3000);
  };

  // BUG: Typo in "Sucess" - should be "Success"
  const success = (message: string) => show(message, 'success');
  const error = (message: string) => show(message, 'error');
  const info = (message: string) => show(message, 'info');

  return {
    toasts,
    show,
    success,
    error,
    info,
  };
};
