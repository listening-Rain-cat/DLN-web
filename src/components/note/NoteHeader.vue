<script setup lang="ts">
interface Props {
  title: string
  isSaved: boolean
}

defineProps<Props>()
const emit = defineEmits<{
  'update:title': [value: string]
  'save': []
}>()

function onInput(event: Event) {
  emit('update:title', (event.target as HTMLInputElement).value)
}
</script>

<template>
  <header class="header">
    <div class="header-left">
      <router-link to="/" class="logo">📝 Notes</router-link>
    </div>
    <div class="header-center">
      <input
        :value="title"
        @input="onInput"
        @change="emit('save')"
        type="text"
        placeholder="笔记标题..."
        class="title-input"
      />
    </div>
    <div class="header-right">
      <span v-if="isSaved" class="save-status saved">✓ 已保存</span>
      <span v-else class="save-status unsaved">● 编辑中</span>
      <button @click="emit('save')" class="btn btn-save" title="保存">💾</button>
    </div>
  </header>
</template>

<style scoped>
.header {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  height: 60px;
  background: white;
  border-bottom: 1px solid #e0e0e0;
  padding: 0 1.5rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.header-left {
  flex-shrink: 0;
  display: flex;
  align-items: center;
}

.logo {
  font-size: 1.2rem;
  font-weight: 700;
  color: #333;
  text-decoration: none;
  cursor: pointer;
  transition: color 0.2s ease;
}

.logo:hover {
  color: #4f46e5;
}

.header-center {
  flex: 1;
  min-width: 0;
}

.title-input {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  font-size: 1rem;
  font-weight: 600;
  transition: all 0.2s ease;
}

.title-input:focus {
  outline: none;
  border-color: #4f46e5;
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
}

.header-right {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.save-status {
  font-size: 0.85rem;
  font-weight: 600;
  padding: 4px 12px;
  border-radius: 20px;
  white-space: nowrap;
  transition: all 0.2s ease;
}

.save-status.saved {
  color: #22c55e;
  background: rgba(34, 197, 94, 0.1);
}

.save-status.unsaved {
  color: #f59e0b;
  background: rgba(245, 158, 11, 0.1);
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}

.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-save {
  background: #4f46e5;
  color: white;
}

.btn-save:hover {
  background: #4338ca;
}
</style>