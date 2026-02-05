<template>
  <div>
    <div class="page-header">
      <div>
        <NuxtLink to="/features">&larr; Back to Features</NuxtLink>
        <h1>{{ feature?.title || 'Loading...' }}</h1>
      </div>
    </div>

    <div v-if="loading" class="card">Loading...</div>

    <div v-else-if="feature" class="card">
      <div class="feature-meta">
        <span :class="`status-badge status-${feature.status.toLowerCase()}`">
          {{ feature.status }}
        </span>
        <span :class="`priority-${feature.priority.toLowerCase()}`">
          {{ feature.priority }} Priority
        </span>
      </div>

      <p>{{ feature.description || 'No description provided.' }}</p>

      <div class="feature-info">
        <p><strong>Created by:</strong> {{ feature.user?.name }}</p>
        <p><strong>Created:</strong> {{ formatDate(feature.createdAt) }}</p>
        <p><strong>Last updated:</strong> {{ formatDate(feature.updatedAt) }}</p>
        <p v-if="feature.release">
          <strong>Release:</strong> {{ feature.release.name }}
        </p>
      </div>
    </div>

    <div v-else class="card">Feature not found</div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: 'auth',
});

const route = useRoute();
const api = useApi();

const feature = ref<any>(null);
const loading = ref(true);

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleString();
};

onMounted(async () => {
  try {
    feature.value = await api.get(`/features/${route.params.id}`);
  } catch (error) {
    console.error('Failed to fetch feature:', error);
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.page-header {
  margin-bottom: 1.5rem;
}

.page-header a {
  color: var(--pico-muted-color);
  text-decoration: none;
  font-size: 0.875rem;
}

.page-header h1 {
  margin: 0.5rem 0 0;
}

.feature-meta {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
}

.feature-info {
  margin-top: 1.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--pico-muted-border-color);
}

.feature-info p {
  margin: 0.5rem 0;
}
</style>
