<script setup lang="ts">
interface Note {
  id: string
  title: string
  createdAt: number
  updatedAt: number
}

interface Props {
  notes: Note[]
  searchQuery: string
  sortBy: 'updatedAt' | 'createdAt' | 'title'
  sortOrder: 'asc' | 'desc'
}

defineProps<Props>()
const emit = defineEmits<{
  'noteClick': [id: string]
  'deleteNote': [id: string, event: Event]
  'toggleSort': [field: 'updatedAt' | 'createdAt' | 'title']
}>()

function formatTime(timestamp: number) {
  const date = new Date(timestamp)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  
  if (days === 0) {
    const hours = Math.floor(diff / (1000 * 60 * 60))
    if (hours === 0) {
      const minutes = Math.floor(diff / (1000 * 60))
      return minutes <= 1 ? '刚刚' : `${minutes}分钟前`
    }
    return `${hours}小时前`
  } else if (days === 1) {
    return '昨天 ' + date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
  } else if (days < 7) {
    return `${days}天前`
  }
  
  return date.toLocaleDateString('zh-CN', { 
    month: 'numeric', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function formatDate(timestamp: number) {
  const date = new Date(timestamp)
  const now = new Date()
  const isThisYear = date.getFullYear() === now.getFullYear()
  
  if (isThisYear) {
    return date.toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' })
  }
  
  return date.toLocaleDateString('zh-CN', { year: 'numeric', month: 'numeric', day: 'numeric' })
}
</script>

<template>
  <div class="table-container">
    <table class="notes-table">
      <thead>
        <tr>
          <th class="col-title" @click="emit('toggleSort', 'title')">
            <span>标题</span>
            <span v-if="sortBy === 'title'" class="sort-icon">
              {{ sortOrder === 'asc' ? '↑' : '↓' }}
            </span>
          </th>
          <th class="col-location">位置</th>
          <th class="col-owner">所有者</th>
          <th class="col-date" @click="emit('toggleSort', 'createdAt')">
            <span>创建时间</span>
            <span v-if="sortBy === 'createdAt'" class="sort-icon">
              {{ sortOrder === 'asc' ? '↑' : '↓' }}
            </span>
          </th>
          <th class="col-date" @click="emit('toggleSort', 'updatedAt')">
            <span>最近访问时间</span>
            <span v-if="sortBy === 'updatedAt'" class="sort-icon">
              {{ sortOrder === 'asc' ? '↑' : '↓' }}
            </span>
          </th>
          <th class="col-actions"></th>
        </tr>
      </thead>
      <tbody>
        <tr 
          v-for="note in notes" 
          :key="note.id"
          class="table-row"
          @click="emit('noteClick', note.id)"
        >
          <td class="col-title">
            <div class="title-cell">
              <span class="file-icon">📄</span>
              <span class="file-title">{{ note.title || '无标题' }}</span>
            </div>
          </td>
          <td class="col-location">
            <span class="location-icon">📁</span>
            <span>我的文档集</span>
          </td>
          <td class="col-owner">
            <div class="owner-cell">
              <span class="avatar">👤</span>
              <span>王雨润</span>
            </div>
          </td>
          <td class="col-date">{{ formatDate(note.createdAt) }}</td>
          <td class="col-date">{{ formatTime(note.updatedAt) }}</td>
          <td class="col-actions">
            <button 
              class="action-icon"
              @click="emit('deleteNote', note.id, $event)"
              title="删除"
            >
              🗑️
            </button>
            <button class="action-icon" title="更多">⋯</button>
          </td>
        </tr>
        
        <tr v-if="notes.length === 0">
          <td colspan="6" class="empty-row">
            <div class="empty-state">
              <div class="empty-icon">📭</div>
              <div class="empty-text">
                {{ searchQuery ? '未找到匹配的文档' : '暂无文档' }}
              </div>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.table-container {
  flex: 1;
  overflow-y: auto;
  background: white;
}

.notes-table {
  width: 100%;
  border-collapse: collapse;
}

.notes-table thead {
  position: sticky;
  top: 0;
  background: white;
  z-index: 10;
}

.notes-table th {
  padding: 12px 16px;
  text-align: left;
  font-size: 12px;
  font-weight: 600;
  color: #8f959e;
  border-bottom: 1px solid #e5e6eb;
  cursor: pointer;
  user-select: none;
}

.notes-table th:hover {
  color: #646a73;
}

.sort-icon {
  margin-left: 4px;
  font-size: 10px;
}

.col-title {
  width: 35%;
  padding-left: 24px !important;
}

.col-location { width: 20%; }
.col-owner { width: 15%; }
.col-date { width: 12%; }

.col-actions {
  width: 6%;
  text-align: right;
  padding-right: 24px !important;
}

.table-row {
  cursor: pointer;
  transition: background 0.2s;
}

.table-row:hover {
  background: #f7f8fa;
}

.notes-table td {
  padding: 12px 16px;
  font-size: 14px;
  color: #1f2329;
  border-bottom: 1px solid #e5e6eb;
}

.title-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.file-icon {
  font-size: 16px;
  flex-shrink: 0;
}

.file-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.location-icon {
  font-size: 14px;
  margin-right: 4px;
}

.owner-cell {
  display: flex;
  align-items: center;
  gap: 6px;
}

.avatar {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #e8f3ff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
}

.action-icon {
  border: none;
  background: transparent;
  cursor: pointer;
  font-size: 16px;
  padding: 4px;
  border-radius: 4px;
  transition: background 0.2s;
  opacity: 0;
}

.table-row:hover .action-icon {
  opacity: 1;
}

.action-icon:hover {
  background: #e5e6eb;
}

.empty-row {
  height: 400px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #8f959e;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.empty-text {
  font-size: 14px;
}

.table-container::-webkit-scrollbar {
  width: 6px;
}

.table-container::-webkit-scrollbar-track {
  background: transparent;
}

.table-container::-webkit-scrollbar-thumb {
  background: #c9cdd4;
  border-radius: 3px;
}

.table-container::-webkit-scrollbar-thumb:hover {
  background: #8f959e;
}

@media (max-width: 768px) {
  .col-location,
  .col-owner {
    display: none;
  }
}
</style>