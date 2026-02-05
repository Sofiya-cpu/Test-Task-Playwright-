<template>
  <div>
    <div class="page-header">
      <h1>Features</h1>
      <div class="actions">
        <!-- BUG: Export CSV button does nothing - missing click handler -->
        <button class="outline export-btn">Export CSV</button>
        <button @click="showCreateModal = true">+ New Feature</button>
      </div>
    </div>

    <!-- Filters -->
    <div class="filters">
      <select v-model="filters.status">
        <option value="">All Statuses</option>
        <option value="DRAFT">Draft</option>
        <option value="IN_PROGRESS">In Progress</option>
        <option value="READY">Ready</option>
        <option value="RELEASED">Released</option>
      </select>
      <select v-model="filters.priority">
        <option value="">All Priorities</option>
        <option value="LOW">Low</option>
        <option value="MEDIUM">Medium</option>
        <option value="HIGH">High</option>
        <option value="CRITICAL">Critical</option>
      </select>
      <input
        v-model="filters.search"
        type="search"
        placeholder="Search features..."
      />
    </div>

    <!-- Features table -->
    <table class="data-table">
      <thead>
        <tr>
          <th>Title</th>
          <th>Status</th>
          <th>Priority</th>
          <th>Created</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="loading">
          <td colspan="5">Loading...</td>
        </tr>
        <tr v-else-if="features.length === 0">
          <td colspan="5">No features found</td>
        </tr>
        <tr v-for="feature in features" :key="feature.id">
          <td>
            <NuxtLink :to="`/features/${feature.id}`">
              {{ feature.title || '(Untitled)' }}
            </NuxtLink>
          </td>
          <td>
            <span :class="`status-badge status-${feature.status.toLowerCase()}`">
              {{ feature.status }}
            </span>
          </td>
          <td :class="`priority-${feature.priority.toLowerCase()}`">
            {{ feature.priority }}
          </td>
          <td>{{ formatDate(feature.createdAt) }}</td>
          <td class="actions-cell">
            <button class="outline" @click="editFeature(feature)">Edit</button>
            <button class="outline secondary" @click="deleteFeature(feature.id)">
              Delete
            </button>
          </td>
        </tr>
      </tbody>
    </table>

    <!-- Pagination -->
    <div class="pagination" v-if="meta.totalPages > 1">
      <button
        :disabled="currentPage === 1"
        @click="currentPage--"
      >
        Previous
      </button>
      <span>Page {{ currentPage }} of {{ meta.totalPages }}</span>
      <button
        :disabled="currentPage === meta.totalPages"
        @click="currentPage++"
      >
        Next
      </button>
    </div>

    <!-- Create/Edit Modal -->
    <!-- BUG: Modal doesn't trap focus, escape key doesn't close it -->
    <div v-if="showCreateModal || showEditModal" class="modal-overlay">
      <div class="modal-content" role="dialog" aria-modal="true">
        <h2>{{ showEditModal ? 'Edit Feature' : 'Create Feature' }}</h2>
        <form @submit.prevent="handleSubmit">
          <div class="form-group">
            <label for="title">Title</label>
            <!-- Frontend validates, but API allows empty - BUG -->
            <input
              id="title"
              v-model="form.title"
              type="text"
              required
              minlength="1"
            />
          </div>

          <div class="form-group">
            <label for="description">Description</label>
            <textarea
              id="description"
              v-model="form.description"
              rows="3"
            ></textarea>
          </div>

          <div class="form-group">
            <label for="status">Status</label>
            <select id="status" v-model="form.status">
              <option value="DRAFT">Draft</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="READY">Ready</option>
              <option value="RELEASED">Released</option>
            </select>
          </div>

          <div class="form-group">
            <label for="priority">Priority</label>
            <select id="priority" v-model="form.priority">
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </select>
          </div>

          <div class="modal-actions">
            <button type="button" class="outline" @click="closeModal">
              Cancel
            </button>
            <button type="submit" :disabled="submitting">
              {{ submitting ? 'Saving...' : 'Save' }}
            </button>
          </div>
        </form>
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

const features = ref<any[]>([]);
const meta = ref({ page: 1, limit: 10, total: 0, totalPages: 1 });
const loading = ref(true);
const currentPage = ref(1);

const filters = reactive({
  status: '',
  priority: '',
  search: '',
});

const showCreateModal = ref(false);
const showEditModal = ref(false);
const editingFeature = ref<any>(null);
const submitting = ref(false);

const form = reactive({
  title: '',
  description: '',
  status: 'DRAFT',
  priority: 'MEDIUM',
});

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString();
};

const fetchFeatures = async () => {
  loading.value = true;
  try {
    const params = new URLSearchParams({
      page: currentPage.value.toString(),
      limit: '10',
    });

    if (filters.status) params.append('status', filters.status);
    if (filters.priority) params.append('priority', filters.priority);
    if (filters.search) params.append('search', filters.search);

    const response = await api.get<{ data: any[]; meta: any }>(
      `/features?${params.toString()}`
    );

    features.value = response.data;
    meta.value = response.meta;
  } catch (error) {
    console.error('Failed to fetch features:', error);
    toast.error('Failed to load features');
  } finally {
    loading.value = false;
  }
};

const editFeature = (feature: any) => {
  editingFeature.value = feature;
  form.title = feature.title;
  form.description = feature.description || '';
  form.status = feature.status;
  form.priority = feature.priority;
  showEditModal.value = true;
};

const closeModal = () => {
  showCreateModal.value = false;
  showEditModal.value = false;
  editingFeature.value = null;
  form.title = '';
  form.description = '';
  form.status = 'DRAFT';
  form.priority = 'MEDIUM';
};

const handleSubmit = async () => {
  submitting.value = true;
  try {
    if (showEditModal.value && editingFeature.value) {
      await api.patch(`/features/${editingFeature.value.id}`, form);
      toast.success('Feature updated');
    } else {
      await api.post('/features', form);
      toast.success('Feature created');
    }
    closeModal();
    fetchFeatures();
  } catch (error: any) {
    toast.error(error.data?.message || 'Failed to save feature');
  } finally {
    submitting.value = false;
  }
};

const deleteFeature = async (id: string) => {
  if (!confirm('Are you sure you want to delete this feature?')) return;

  try {
    await api.delete(`/features/${id}`);
    toast.success('Feature deleted');
    fetchFeatures();
  } catch (error) {
    toast.error('Failed to delete feature');
  }
};

// Watch for filter changes
watch([filters, currentPage], () => {
  fetchFeatures();
});

onMounted(() => {
  fetchFeatures();
});
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.page-header h1 {
  margin: 0;
}

.actions {
  display: flex;
  gap: 0.5rem;
}

.filters {
  display: flex;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.filters select,
.filters input {
  margin: 0;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
  margin-top: 1.5rem;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  margin-top: 1.5rem;
}
</style>
