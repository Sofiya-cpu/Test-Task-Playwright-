<template>
  <div>
    <div class="page-header">
      <h1>Releases</h1>
      <button @click="showCreateModal = true">+ New Release</button>
    </div>

    <div v-if="loading">Loading...</div>

    <div v-else-if="releases.length === 0" class="card">
      No releases found. Create your first release!
    </div>

    <div v-else>
      <div v-for="release in releases" :key="release.id" class="card release-card">
        <div class="release-header">
          <div>
            <h2>{{ release.name }}</h2>
            <p class="release-date">
              Target: {{ formatDate(release.targetDate) }}
              <span v-if="release.deployedAt">
                | Deployed: {{ formatDate(release.deployedAt) }}
              </span>
            </p>
          </div>
          <span :class="`status-badge status-${release.status.toLowerCase()}`">
            {{ release.status }}
          </span>
        </div>

        <p v-if="release.description">{{ release.description }}</p>

        <div class="release-features">
          <h3>Features ({{ release.features?.length || 0 }})</h3>
          <ul v-if="release.features?.length">
            <li v-for="feature in release.features" :key="feature.id">
              {{ feature.title }}
            </li>
          </ul>
          <p v-else>No features assigned to this release</p>
        </div>

        <div class="release-actions">
          <!-- BUG: No debounce or disable while deploying - rapid clicks create duplicates -->
          <button
            @click="deployRelease(release.id)"
            :disabled="release.status === 'IN_PROGRESS'"
          >
            {{ release.status === 'IN_PROGRESS' ? 'Deploying...' : 'Deploy' }}
          </button>
          <button class="outline" @click="viewDeploymentLogs(release)">
            View Logs
          </button>
        </div>
      </div>
    </div>

    <!-- Create Modal -->
    <div v-if="showCreateModal" class="modal-overlay">
      <div class="modal-content">
        <h2>Create Release</h2>
        <form @submit.prevent="handleCreate">
          <div class="form-group">
            <label for="name">Release Name</label>
            <input id="name" v-model="form.name" type="text" required />
          </div>

          <div class="form-group">
            <label for="description">Description</label>
            <textarea id="description" v-model="form.description" rows="3"></textarea>
          </div>

          <div class="form-group">
            <label for="targetDate">Target Date</label>
            <input id="targetDate" v-model="form.targetDate" type="date" required />
          </div>

          <div class="modal-actions">
            <button type="button" class="outline" @click="showCreateModal = false">
              Cancel
            </button>
            <button type="submit" :disabled="submitting">
              {{ submitting ? 'Creating...' : 'Create' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Logs Modal -->
    <div v-if="showLogsModal" class="modal-overlay">
      <div class="modal-content">
        <h2>Deployment Logs: {{ selectedRelease?.name }}</h2>
        <div v-if="selectedRelease?.deployments?.length">
          <div
            v-for="deployment in selectedRelease.deployments"
            :key="deployment.id"
            class="deployment-log"
          >
            <div class="deployment-header">
              <span :class="`status-badge status-${deployment.status.toLowerCase()}`">
                {{ deployment.status }}
              </span>
              <small>{{ formatDateTime(deployment.startedAt) }}</small>
            </div>
            <pre v-if="deployment.logs">{{ deployment.logs }}</pre>
            <p v-else>No logs available</p>
          </div>
        </div>
        <p v-else>No deployment history</p>
        <div class="modal-actions">
          <button @click="showLogsModal = false">Close</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: 'auth',
});

const api = useApi();
const toast = useToast();

const releases = ref<any[]>([]);
const loading = ref(true);

const showCreateModal = ref(false);
const showLogsModal = ref(false);
const selectedRelease = ref<any>(null);
const submitting = ref(false);

const form = reactive({
  name: '',
  description: '',
  targetDate: '',
});

const formatDate = (dateStr: string) => {
  // BUG: Timezone issue - doesn't handle UTC+12 correctly
  const date = new Date(dateStr);
  return date.toLocaleDateString();
};

const formatDateTime = (dateStr: string) => {
  return new Date(dateStr).toLocaleString();
};

const fetchReleases = async () => {
  try {
    releases.value = await api.get('/releases');
  } catch (error) {
    console.error('Failed to fetch releases:', error);
    toast.error('Failed to load releases');
  } finally {
    loading.value = false;
  }
};

const handleCreate = async () => {
  submitting.value = true;
  try {
    await api.post('/releases', {
      ...form,
      targetDate: new Date(form.targetDate).toISOString(),
    });
    toast.success('Release created');
    showCreateModal.value = false;
    form.name = '';
    form.description = '';
    form.targetDate = '';
    fetchReleases();
  } catch (error: any) {
    toast.error(error.data?.message || 'Failed to create release');
  } finally {
    submitting.value = false;
  }
};

// BUG: No debounce - rapid clicks will create multiple deployment jobs
const deployRelease = async (id: string) => {
  try {
    await api.post(`/releases/${id}/deploy`, {});
    toast.success('Deployment started');
    // Poll for status updates
    pollDeploymentStatus(id);
  } catch (error: any) {
    toast.error(error.data?.message || 'Failed to start deployment');
  }
};

const pollDeploymentStatus = (releaseId: string) => {
  const interval = setInterval(async () => {
    await fetchReleases();
    const release = releases.value.find((r) => r.id === releaseId);
    if (release && release.status !== 'IN_PROGRESS') {
      clearInterval(interval);
      if (release.status === 'SUCCESS') {
        toast.success('Deployment completed successfully');
      } else if (release.status === 'FAILED') {
        toast.error('Deployment failed');
      }
    }
  }, 2000);
};

const viewDeploymentLogs = (release: any) => {
  selectedRelease.value = release;
  showLogsModal.value = true;
};

onMounted(() => {
  fetchReleases();
});
</script>

<style scoped>
.release-card {
  margin-bottom: 1.5rem;
}

.release-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.release-header h2 {
  margin: 0;
}

.release-date {
  color: var(--pico-muted-color);
  margin: 0.25rem 0 0;
  font-size: 0.875rem;
}

.release-features {
  margin: 1.5rem 0;
  padding: 1rem;
  background: var(--pico-background-color);
  border-radius: 4px;
}

.release-features h3 {
  margin: 0 0 0.5rem;
  font-size: 1rem;
}

.release-features ul {
  margin: 0;
  padding-left: 1.5rem;
}

.release-actions {
  display: flex;
  gap: 0.5rem;
}

.deployment-log {
  margin-bottom: 1rem;
  padding: 1rem;
  background: var(--pico-background-color);
  border-radius: 4px;
}

.deployment-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.deployment-log pre {
  margin: 0;
  white-space: pre-wrap;
  font-size: 0.75rem;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  margin-top: 1.5rem;
}
</style>
