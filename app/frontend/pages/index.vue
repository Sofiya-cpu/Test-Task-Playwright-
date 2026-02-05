<template>
  <div>
    <h1>Dashboard</h1>

    <!-- Stats grid -->
    <div class="dashboard-grid">
      <div class="card stat-card">
        <h3>{{ stats.totalFeatures }}</h3>
        <p>Total Features</p>
      </div>
      <div class="card stat-card">
        <h3>{{ stats.inProgress }}</h3>
        <p>In Progress</p>
      </div>
      <div class="card stat-card">
        <h3>{{ stats.released }}</h3>
        <p>Released</p>
      </div>
      <div class="card stat-card">
        <h3>{{ stats.pendingReleases }}</h3>
        <p>Pending Releases</p>
      </div>
    </div>

    <!-- Recent activity -->
    <div class="card">
      <h2>Recent Activity</h2>
      <div v-if="loading">Loading...</div>
      <ul v-else>
        <li v-for="feature in recentFeatures" :key="feature.id">
          <NuxtLink :to="`/features/${feature.id}`">
            {{ feature.title }}
          </NuxtLink>
          <span :class="`status-badge status-${feature.status.toLowerCase()}`">
            {{ feature.status }}
          </span>
        </li>
      </ul>
    </div>

    <!-- Notifications -->
    <div class="card">
      <h2>
        Notifications
        <span v-if="unreadCount > 0" class="badge">{{ unreadCount }}</span>
      </h2>
      <div v-if="notifications.length === 0">No notifications</div>
      <ul v-else>
        <li v-for="notification in notifications" :key="notification.id">
          <strong>{{ notification.title }}</strong>
          <p>{{ notification.message }}</p>
          <small>{{ formatDate(notification.createdAt) }}</small>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: 'auth',
});

const api = useApi();

const stats = ref({
  totalFeatures: 0,
  inProgress: 0,
  released: 0,
  pendingReleases: 0,
});

const recentFeatures = ref<any[]>([]);
const notifications = ref<any[]>([]);
const loading = ref(true);

const unreadCount = computed(() => {
  return notifications.value.filter((n) => !n.read).length;
});

const formatDate = (dateStr: string) => {
  // BUG: Timezone display issue - dates display incorrectly for UTC+12 and beyond
  // The date parsing doesn't account for timezone offset properly
  const date = new Date(dateStr);
  return date.toLocaleDateString();
};

const fetchDashboardData = async () => {
  try {
    const [featuresRes, notificationsRes, releasesRes] = await Promise.all([
      api.get<{ data: any[]; meta: any }>('/features?limit=5'),
      api.get<any[]>('/notifications'),
      api.get<any[]>('/releases'),
    ]);

    recentFeatures.value = featuresRes.data;
    notifications.value = notificationsRes;

    // Calculate stats
    const allFeatures = featuresRes.meta.total;
    stats.value.totalFeatures = allFeatures;
    stats.value.inProgress = featuresRes.data.filter(
      (f: any) => f.status === 'IN_PROGRESS'
    ).length;
    stats.value.released = featuresRes.data.filter(
      (f: any) => f.status === 'RELEASED'
    ).length;
    stats.value.pendingReleases = releasesRes.filter(
      (r: any) => r.status === 'PENDING'
    ).length;
  } catch (error) {
    console.error('Failed to fetch dashboard data:', error);
  } finally {
    loading.value = false;
  }
};

// BUG: Memory leak - polling interval is never cleared on component unmount
// This causes the interval to keep running even after navigating away
let pollingInterval: ReturnType<typeof setInterval>;

onMounted(() => {
  fetchDashboardData();

  // Poll for updates every 30 seconds
  // BUG: This interval is never cleared - memory leak!
  pollingInterval = setInterval(() => {
    fetchDashboardData();
  }, 30000);
});

// Missing: onUnmounted(() => clearInterval(pollingInterval));
// This is the bug - the cleanup is not implemented
</script>

<style scoped>
.badge {
  background: #ef4444;
  color: white;
  padding: 0.125rem 0.5rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  margin-left: 0.5rem;
}

ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

li {
  padding: 0.75rem 0;
  border-bottom: 1px solid var(--pico-muted-border-color);
}

li:last-child {
  border-bottom: none;
}

li a {
  text-decoration: none;
}

li p {
  margin: 0.25rem 0;
  color: var(--pico-muted-color);
}

li small {
  color: var(--pico-muted-color);
}
</style>
