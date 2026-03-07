<script setup lang="ts">
import { ref, computed } from 'vue'
import { useNotes } from '../stores/notes'
import { useRouter } from 'vue-router'
import HomeSidebar from '../components/home/HomeSidebar.vue'
import NotesTable from '../components/home/NotesTable.vue'
import CreateNoteModal from '../components/home/CreateNoteModal.vue'

const notesStore = useNotes()
const router = useRouter()

const showModal = ref(false)
const searchQuery = ref('')
const activeTab = ref('recent')
const sortBy = ref<'updatedAt' | 'createdAt' | 'title'>('updatedAt')
const sortOrder = ref<'asc' | 'desc'>('desc')

// Filtered and sorted notes
const filteredNotes = computed(() => {
  let notes = notesStore.all.value.filter(n => n)
  
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase()
    notes = notes.filter(n => 
      n.title.toLowerCase().includes(query) || 
      n.content.toLowerCase().includes(query)
    )
  }
  
  notes.sort((a, b) => {
    let comparison = 0
    if (sortBy.value === 'title') {
      comparison = a.title.localeCompare(b.title, 'zh-CN')
    } else if (sortBy.value === 'createdAt') {
      comparison = (a.createdAt ?? 0) - (b.createdAt ?? 0)
    } else {
      comparison = a.updatedAt - b.updatedAt
    }
    return sortOrder.value === 'asc' ? comparison : -comparison
  })
  
  return notes
})

const recentNotes = computed(() => {
  const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000
  return filteredNotes.value.filter(n => n.updatedAt > sevenDaysAgo)
})

const displayNotes = computed(() => {
  return activeTab.value === 'recent' ? recentNotes.value : filteredNotes.value
})

function createNote(title: string) {
  const note = notesStore.addNote(title, '')
  showModal.value = false
  router.push(`/note/${note.id}`)
}

function goToNote(id: string) {
  router.push(`/note/${id}`)
}

function deleteNote(id: string, event: Event) {
  event.stopPropagation()
  if (!confirm('确定删除这个笔记吗？')) return
  notesStore.deleteNote(id)
}

function toggleSort(field: 'updatedAt' | 'createdAt' | 'title') {
  if (sortBy.value === field) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortBy.value = field
    sortOrder.value = 'desc'
  }
}
</script>

<template>
  <div class="feishu-home">
    <HomeSidebar
      v-model:search-query="searchQuery"
      :recent-notes="recentNotes"
      :total-notes="notesStore.all.value.length"
      @note-click="goToNote"
    />
    
    <main class="main-content">
      <div class="top-bar">
        <div class="top-bar-left">
          <button class="action-btn action-btn-primary" @click="showModal = true">
            <span class="btn-icon">📝</span>
            <span>新建</span>
          </button>
          <button class="action-btn">
            <span class="btn-icon">📤</span>
            <span>上传</span>
          </button>
          <button class="action-btn">
            <span class="btn-icon">📋</span>
            <span>模板库</span>
          </button>
        </div>
        <div class="top-bar-right">
          <button class="icon-btn" title="视图">☰</button>
          <button class="icon-btn" title="显示设置">⚙️</button>
        </div>
      </div>
      
      <div class="tabs">
        <button 
          :class="['tab', { active: activeTab === 'recent' }]"
          @click="activeTab = 'recent'"
        >
          最近访问
        </button>
        <button 
          :class="['tab', { active: activeTab === 'all' }]"
          @click="activeTab = 'all'"
        >
          归我所有
        </button>
        <button class="tab">与我共享</button>
        <button class="tab">收藏</button>
        <button class="tab-add">+</button>
      </div>
      
      <NotesTable
        :notes="displayNotes"
        :search-query="searchQuery"
        :sort-by="sortBy"
        :sort-order="sortOrder"
        @note-click="goToNote"
        @delete-note="deleteNote"
        @toggle-sort="toggleSort"
      />
    </main>
    
    <CreateNoteModal
      v-if="showModal"
      @close="showModal = false"
      @create="createNote"
    />
  </div>
</template>

<style scoped>
.feishu-home {
  display: flex;
  height: 100vh;
  background: #f7f8fa;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  background: white;
  border-bottom: 1px solid #e5e6eb;
}

.top-bar-left {
  display: flex;
  gap: 12px;
}

.top-bar-right {
  display: flex;
  gap: 8px;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border: 1px solid #e5e6eb;
  border-radius: 6px;
  background: white;
  color: #1f2329;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.action-btn:hover {
  background: #f7f8fa;
  border-color: #c9cdd4;
}

.action-btn-primary {
  background: #3370ff;
  color: white;
  border-color: #3370ff;
}

.action-btn-primary:hover {
  background: #2b5fd9;
  border-color: #2b5fd9;
}

.btn-icon {
  font-size: 16px;
}

.icon-btn {
  width: 32px;
  height: 32px;
  border: none;
  background: transparent;
  border-radius: 6px;
  cursor: pointer;
  font-size: 16px;
  transition: background 0.2s;
}

.icon-btn:hover {
  background: #f7f8fa;
}

.tabs {
  display: flex;
  gap: 4px;
  padding: 0 24px;
  background: white;
  border-bottom: 1px solid #e5e6eb;
}

.tab {
  padding: 12px 16px;
  border: none;
  background: transparent;
  color: #646a73;
  font-size: 14px;
  cursor: pointer;
  border-bottom: 2px solid transparent;
  transition: all 0.2s;
}

.tab:hover {
  color: #1f2329;
}

.tab.active {
  color: #3370ff;
  border-bottom-color: #3370ff;
  font-weight: 500;
}

.tab-add {
  padding: 12px;
  border: none;
  background: transparent;
  color: #8f959e;
  font-size: 16px;
  cursor: pointer;
}

.tab-add:hover {
  color: #1f2329;
}
</style>