<script setup lang="ts">
interface TocItem {
  id: string
  text: string
  level: number
}

interface Link {
  id: string
  title: string
}

interface Props {
  tocItems: TocItem[]
  links: Link[]
  backlinks: Link[]
  activeNoteId: string
}

defineProps<Props>()
const emit = defineEmits<{
  'tocClick': [item: TocItem]
  'noteClick': [id: string]
  'deleteNote': []
}>()
</script>

<template>
  <aside class="sidebar">
    <div class="sidebar-header">
      <h3 class="sidebar-title">📑 目录</h3>
    </div>

    <div class="toc-container">
      <nav v-if="tocItems.length > 0" class="toc-nav">
        <button
          v-for="item in tocItems"
          :key="item.id"
          :class="['toc-item', `toc-level-${item.level}`]"
          @click="emit('tocClick', item)"
        >
          {{ item.text }}
        </button>
      </nav>

      <div v-else class="empty-state">
        <p class="empty-icon">📄</p>
        <p class="empty-text">暂无标题</p>
      </div>
    </div>

    <!-- Links Section -->
    <div v-if="links.length > 0" class="links-section">
      <div class="section-header">
        <h4 class="section-title">🔗 链接</h4>
        <span class="badge">{{ links.length }}</span>
      </div>
      <ul class="links-list">
        <li v-for="link in links" :key="link.id">
          <button
            class="link-item"
            @click="emit('noteClick', link.id)"
            :class="{ 'link-item-active': link.id === activeNoteId }"
          >
            {{ link.title || '（未知）' }}
          </button>
        </li>
      </ul>
    </div>

    <!-- Backlinks Section -->
    <div v-if="backlinks.length > 0" class="links-section">
      <div class="section-header">
        <h4 class="section-title">↩️ 反向链接</h4>
        <span class="badge">{{ backlinks.length }}</span>
      </div>
      <ul class="links-list">
        <li v-for="n in backlinks" :key="n.id">
          <button
            class="link-item"
            @click="emit('noteClick', n.id)"
            :class="{ 'link-item-active': n.id === activeNoteId }"
          >
            {{ n.title }}
          </button>
        </li>
      </ul>
    </div>

    <!-- Actions Section -->
    <div class="actions-section">
      <button @click="emit('deleteNote')" class="btn btn-danger btn-block">
        🗑️ 删除笔记
      </button>
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  width: 280px;
  background: white;
  border-left: 1px solid #e0e0e0;
  border-right: 1px solid #e0e0e0;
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

.toc-container {
  flex: 1;
  overflow-y: auto;
  padding: 0.5rem;
}

.toc-nav {
  display: flex;
  flex-direction: column;
}

.toc-item {
  background: none;
  border: none;
  padding: 0.5rem 0.75rem;
  text-align: left;
  cursor: pointer;
  font-size: 0.9rem;
  color: #666;
  transition: all 0.2s ease;
  border-radius: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.toc-item:hover {
  background: #f0f0f0;
  color: #333;
}

.toc-level-2 { padding-left: 1.5rem; }
.toc-level-3 { padding-left: 2.5rem; }
.toc-level-4 { padding-left: 3.5rem; }
.toc-level-5 { padding-left: 4.5rem; }
.toc-level-6 { padding-left: 5.5rem; }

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

.links-section {
  padding: 1rem;
  border-top: 1px solid #e0e0e0;
  flex-shrink: 0;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}

.section-title {
  margin: 0;
  font-size: 0.85rem;
  font-weight: 700;
  color: #333;
}

.badge {
  background: #e0e7ff;
  color: #4f46e5;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 700;
}

.links-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.link-item {
  background: none;
  border: none;
  padding: 0.5rem;
  text-align: left;
  font-size: 0.85rem;
  color: #4f46e5;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.2s ease;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  width: 100%;
}

.link-item:hover {
  background: #f0f0f0;
}

.link-item-active {
  background: #e0e7ff;
  font-weight: 600;
}

.actions-section {
  padding: 1rem;
  border-top: 1px solid #e0e0e0;
  flex-shrink: 0;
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

.btn-danger {
  background: #ef4444;
  color: white;
  font-size: 0.85rem;
}

.btn-danger:hover {
  background: #dc2626;
}

.btn-block {
  width: 100%;
}

.toc-container::-webkit-scrollbar {
  width: 6px;
}

.toc-container::-webkit-scrollbar-track {
  background: transparent;
}

.toc-container::-webkit-scrollbar-thumb {
  background: #ccc;
  border-radius: 3px;
}

.toc-container::-webkit-scrollbar-thumb:hover {
  background: #999;
}

@media (max-width: 1200px) {
  .sidebar {
    width: 250px;
  }
}

@media (max-width: 768px) {
  .sidebar {
    display: none;
  }
}
</style>