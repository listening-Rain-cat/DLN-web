<script setup lang="ts">
interface Note {
  id: string
  title: string
  updatedAt: number
}

interface Props {
  notes: Note[]
  activeNoteId: string
}

defineProps<Props>()
const emit = defineEmits<{
  'noteClick': [id: string]
  'createNote': []
}>()

function formatTime(timestamp: number) {
  const date = new Date(timestamp)
  return date.toLocaleDateString('zh-CN')
}
</script>

<template>
  <aside class="sidebar">
    <div class="sidebar-header">
      <h3 class="sidebar-title">📚 笔记</h3>
      <button @click="emit('createNote')" class="btn-icon" title="新建笔记">
        ➕
      </button>
    </div>

    <div class="notes-list">
      <div
        v-for="n in notes"
        :key="n.id"
        :class="['note-item', { 'note-item-active': n.id === activeNoteId }]"
        @click="emit('noteClick', n.id)"
      >
        <div class="note-item-title">{{ n.title || '无标题' }}</div>
        <div class="note-item-date">{{ formatTime(n.updatedAt) }}</div>
      </div>

      <div v-if="notes.length === 0" class="empty-state">
        <p class="empty-icon">📭</p>
        <p class="empty-text">没有笔记</p>
      </div>
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  width: 250px;
  background: white;
  border-right: 1px solid #e0e0e0;
  border-left: 1px solid #e0e0e0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem;
  border-bottom: 1px solid #e0e0e0;
  flex-shrink: 0;
}

.sidebar-title {
  margin: 0;
  font-size: 0.95rem;
  font-weight: 700;
  color: #333;
}

.btn-icon {
  background: none;
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.btn-icon:hover {
  background: #f0f0f0;
}

.notes-list {
  flex: 1;
  overflow-y: auto;
  padding: 0.5rem;
}

.note-item {
  padding: 0.75rem;
  margin-bottom: 0.5rem;
  background: #f9f9f9;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
  border-left: 3px solid transparent;
}

.note-item:hover {
  background: #f0f0f0;
}

.note-item-active {
  background: #e0e7ff;
  border-left-color: #4f46e5;
}

.note-item-title {
  font-weight: 600;
  color: #333;
  font-size: 0.95rem;
  margin-bottom: 0.25rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.note-item-date {
  font-size: 0.8rem;
  color: #999;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem 1rem;
  color: #999;
  text-align: center;
}

.empty-icon {
  font-size: 2rem;
  margin: 0 0 0.5rem 0;
}

.empty-text {
  margin: 0;
  font-size: 0.9rem;
  font-weight: 600;
}

.notes-list::-webkit-scrollbar {
  width: 6px;
}

.notes-list::-webkit-scrollbar-track {
  background: transparent;
}

.notes-list::-webkit-scrollbar-thumb {
  background: #ccc;
  border-radius: 3px;
}

.notes-list::-webkit-scrollbar-thumb:hover {
  background: #999;
}

@media (max-width: 768px) {
  .sidebar {
    display: none;
  }
}
</style>