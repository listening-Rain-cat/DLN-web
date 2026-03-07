<script setup lang="ts">
import { computed } from 'vue'

interface Note {
  id: string
  title: string
  updatedAt: number
}

interface Props {
  searchQuery: string
  recentNotes: Note[]
  totalNotes: number
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'update:searchQuery': [value: string]
  'noteClick': [id: string]
}>()

const searchValue = computed({
  get: () => props.searchQuery,
  set: (value) => emit('update:searchQuery', value)
})
</script>

<template>
  <aside class="sidebar">
    <div class="sidebar-header">
      <div class="logo">
        <span class="logo-icon">📝</span>
        <span class="logo-text">智慧笔记</span>
      </div>
    </div>
    
    <div class="search-box">
      <span class="search-icon">🔍</span>
      <input 
        v-model="searchValue"
        type="text" 
        placeholder="搜索" 
        class="search-input"
      />
    </div>
    
    <nav class="nav-menu">
      <div class="nav-section">
        <router-link to="/" class="nav-item active">
          <span class="nav-icon">🏠</span>
          <span class="nav-text">主页</span>
        </router-link>
        <div class="nav-item">
          <span class="nav-icon">🔗</span>
          <span class="nav-text">知识图谱</span>
        </div>
        <div class="nav-item">
          <span class="nav-icon">📚</span>
          <span class="nav-text">知识库</span>
        </div>
      </div>
      
      <div class="nav-section">
        <div class="nav-section-title">最近文档</div>
        <div 
          v-for="note in recentNotes.slice(0, 5)" 
          :key="note.id"
          class="nav-item nav-item-small"
          @click="emit('noteClick', note.id)"
        >
          <span class="nav-icon">📄</span>
          <span class="nav-text">{{ note.title || '无标题' }}</span>
        </div>
        <div v-if="recentNotes.length === 0" class="nav-empty">
          暂无最近文档
        </div>
      </div>
      
      <div class="nav-section">
        <div class="nav-section-title">我的文档库</div>
        <div class="nav-item">
          <span class="nav-icon">🗂️</span>
          <span class="nav-text">我的文档集</span>
          <span class="nav-badge">{{ totalNotes }}</span>
        </div>
      </div>
    </nav>
  </aside>
</template>

<style scoped>
.sidebar {
  width: 240px;
  background: white;
  border-right: 1px solid #e5e6eb;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}

.sidebar-header {
  padding: 16px;
  border-bottom: 1px solid #e5e6eb;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #1f2329;
}

.logo-icon {
  font-size: 24px;
}

.search-box {
  margin: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
  background: #f7f8fa;
  border-radius: 6px;
  padding: 8px 12px;
}

.search-icon {
  font-size: 14px;
  color: #8f959e;
}

.search-input {
  flex: 1;
  border: none;
  background: transparent;
  outline: none;
  font-size: 14px;
  color: #1f2329;
}

.search-input::placeholder {
  color: #8f959e;
}

.nav-menu {
  flex: 1;
  overflow-y: auto;
  padding: 8px 0;
}

.nav-section {
  margin-bottom: 16px;
  padding: 0 8px;
}

.nav-section-title {
  padding: 8px 12px;
  font-size: 12px;
  color: #8f959e;
  font-weight: 600;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.2s;
  color: #1f2329;
  font-size: 14px;
  text-decoration: none;
}

.nav-item:hover {
  background: #f7f8fa;
}

.nav-item.active {
  background: #e8f3ff;
  color: #3370ff;
  font-weight: 500;
}

.nav-item-small {
  font-size: 13px;
  padding: 6px 12px;
}

.nav-icon {
  font-size: 16px;
  flex-shrink: 0;
}

.nav-text {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.nav-badge {
  background: #f2f3f5;
  color: #646a73;
  padding: 2px 6px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 500;
}

.nav-empty {
  padding: 8px 12px;
  font-size: 12px;
  color: #8f959e;
  text-align: center;
}

.nav-menu::-webkit-scrollbar {
  width: 6px;
}

.nav-menu::-webkit-scrollbar-track {
  background: transparent;
}

.nav-menu::-webkit-scrollbar-thumb {
  background: #c9cdd4;
  border-radius: 3px;
}

.nav-menu::-webkit-scrollbar-thumb:hover {
  background: #8f959e;
}
</style>