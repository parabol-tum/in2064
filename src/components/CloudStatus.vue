<template>
  <div class="cloud-status no-print" :class="cloud.status">
    <template v-if="cloud.uid">
      <span :title="cloud.errorMessage ?? undefined">
        {{ cloud.status === "error" ? "⚠ Sync failed" : cloud.status === "syncing" ? "↻ Syncing…" :
          "☁ Backed up to " + (cloud.email || cloud.displayName || "Google Account") }}
      </span>
      <button type="button" @click="syncCloudNow">
        {{ cloud.status === "error" ? "Retry" : "Sync now" }}
      </button>
    </template>
    <template v-else>
      <span>{{ cloud.status === "error" ? "⚠ Could not save in browser" : "Local browser only" }}</span>
      <button type="button" @click="triggerCloudSignIn">☁ Sign in with Google to back up</button>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import { getCloudState, syncCloudNow, triggerCloudSignIn } from "../lib/client/cloud";

const cloud = ref(getCloudState());
function refresh() {
  cloud.value = getCloudState();
}
onMounted(() => {
  refresh();
  window.addEventListener("ml-cloud-status", refresh);
});
onUnmounted(() => window.removeEventListener("ml-cloud-status", refresh));
</script>

<style scoped>
.cloud-status {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.3rem 0.65rem;
  font-size: 0.8rem;
  color: var(--ink-muted);
  overflow-wrap: anywhere;
}
.synced { color: var(--accent-emerald); }
.error { color: var(--accent-rose); }
button {
  padding: 0.3rem 0.55rem;
  border-radius: 6px;
  background: var(--tum-blue-soft);
  color: var(--tum-blue-dark);
  font-weight: 600;
}
</style>
