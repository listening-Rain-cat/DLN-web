<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { useNotes } from '../stores/notes'
import { useRoute, useRouter } from 'vue-router'
import { extractTableOfContents } from '../utils/markdown'
import Vditor from 'vditor'
import 'vditor/dist/index.css'
import NoteHeader from '../components/note/NoteHeader.vue'
import NotesSidebar from '../components/note/NotesSidebar.vue'
import TableOfContents from '../components/note/TableOfContents.vue'

const notesStore = useNotes()
const route = useRoute()
const router = useRouter()

let vditor: Vditor | null = null
const vditorContainer = ref<HTMLDivElement | null>(null)
const activeNoteId = ref(route.params.id as string)

const note = computed(() => notesStore.getNote(activeNoteId.value))
const allNotes = computed(() => notesStore.all.value)

const title = ref('')
const content = ref('')
const isSaved = ref(true)
const autoSaveTimer = ref<number | null>(null)

const tableOfContents = computed(() => extractTableOfContents(content.value))

const backlinks = computed(() =>
  notesStore.all.value.filter(n => n.links.includes(activeNoteId.value))
)

const noteLinks = computed(() =>
  (note.value?.links ?? []).map(id => ({
    id,
    title: notesStore.getNote(id)?.title ?? '（未知）'
  }))
)

const backlinkItems = computed(() =>
  backlinks.value.map(n => ({ id: n.id, title: n.title }))
)

// Initialize Vditor editor
const initVditor = async () => {
  await nextTick()
  if (!vditorContainer.value) return
  if (vditor) {
    vditor.destroy()
    vditor = null
  }
  try {
    vditor = new Vditor(vditorContainer.value, {
      height: 'auto',
      minHeight: 400,
      mode: 'ir',
      preview: {
        markdown: { toc: false },
        mode: 'both',
      },
      toolbar: [
        'heading', 'bold', 'italic', 'strike', '|',
        'link', 'list', 'ordered-list', 'check', 'quote', '|',
        'code', 'inline-code', 'table', 'line', '|',
        'undo', 'redo', '|', 'fullscreen',
      ],
      placeholder: '开始输入 Markdown 内容...',
      cache: { enable: false },
      input: () => {
        if (vditor) {
          content.value = vditor.getValue()
          isSaved.value = false
          if (autoSaveTimer.value) clearTimeout(autoSaveTimer.value)
          autoSaveTimer.value = window.setTimeout(() => save(), 2000)
        }
      },
    })
    if (note.value && vditor) {
      vditor.setValue(note.value.content)
    }
  } catch (error) {
    console.error('Vditor initialization error:', error)
  }
}

onMounted(async () => {
  await nextTick()
  await initVditor()
})

onUnmounted(() => {
  if (autoSaveTimer.value) clearTimeout(autoSaveTimer.value)
  if (vditor) {
    vditor.destroy()
    vditor = null
  }
})

watch(() => route.params.id, async (id) => {
  activeNoteId.value = id as string
  title.value = note.value?.title || ''
  content.value = note.value?.content || ''
  await nextTick()
  if (vditor) vditor.setValue(content.value)
  isSaved.value = true
}, { immediate: true })

function save() {
  if (!note.value) return
  notesStore.updateNote(activeNoteId.value, title.value, content.value)
  isSaved.value = true
  if (autoSaveTimer.value) {
    clearTimeout(autoSaveTimer.value)
    autoSaveTimer.value = null
  }
}

function createNewNote() {
  const newNote = notesStore.addNote('无标题笔记', '')
  router.push(`/note/${newNote.id}`)
}

function deleteCurrentNote() {
  if (!confirm('确定删除这个笔记吗？')) return
  const currentId = activeNoteId.value
  notesStore.deleteNote(currentId)
  router.push('/')
}

function goToNote(id: string) {
  if (id === activeNoteId.value) return
  activeNoteId.value = id
  router.push(`/note/${id}`)
}

// Handle TOC click to scroll
function handleTocClick(heading: { id: string; text: string; level: number }) {
  if (!vditorContainer.value) return

  const allScrollable = ['.vditor-content', '.vditor-ir', '.vditor-wysiwyg', '.vditor-preview', '.vditor']
    .map(sel => vditorContainer.value!.querySelector(sel))
    .filter(Boolean)

  let scrollContainer: Element | null = null
  for (const el of allScrollable) {
    if (el && el.scrollHeight > el.clientHeight + 2) {
      scrollContainer = el
      break
    }
  }

  const cleanText = (text: string) => text.replace(/^[\s#]+/, '').trim()
  const tagHeadings = Array.from(vditorContainer.value.querySelectorAll('h1, h2, h3, h4, h5, h6'))
  const dataHeadings = Array.from(vditorContainer.value.querySelectorAll('[data-type^="heading"]'))
  const allCandidates = tagHeadings.length > 0 ? tagHeadings : dataHeadings

  for (const el of allCandidates) {
    const tagLevel = parseInt(el.tagName.substring(1))
    const dataLevel = el.getAttribute('data-level')
    const elLevel = !isNaN(tagLevel) ? tagLevel : (dataLevel ? parseInt(dataLevel) : 0)
    const elText = cleanText(el.textContent || '')
    if (elLevel === heading.level && elText === heading.text) {
      scrollToElement(el, scrollContainer)
      return
    }
  }

  // Fallback: match by TOC index
  const tocItems = tableOfContents.value
  const targetIndex = tocItems.findIndex(item => item.level === heading.level && item.text === heading.text)
  if (targetIndex >= 0 && allCandidates[targetIndex]) {
    scrollToElement(allCandidates[targetIndex], scrollContainer)
    return
  }

  // Last resort: same-level index
  let sameLevel = 0
  let targetSameLevelIndex = 0
  for (let i = 0; i < tocItems.length; i++) {
    const item = tocItems[i]
    if (item && item.level === heading.level && item.text === heading.text) {
      targetSameLevelIndex = sameLevel
      break
    }
    if (item && item.level === heading.level) sameLevel++
  }
  const sameLevelEls = allCandidates.filter(el => {
    const tag = parseInt(el.tagName.substring(1))
    return !isNaN(tag) && tag === heading.level
  })
  const fallbackEl = sameLevelEls[targetSameLevelIndex]
  if (fallbackEl) scrollToElement(fallbackEl, scrollContainer)
}

function scrollToElement(el: Element, scrollContainer: Element | null) {
  if (scrollContainer) {
    const containerRect = scrollContainer.getBoundingClientRect()
    const elRect = el.getBoundingClientRect()
    const scrollTop = scrollContainer.scrollTop + elRect.top - containerRect.top - 16
    scrollContainer.scrollTo({ top: Math.max(0, scrollTop), behavior: 'smooth' })
  } else {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}
</script>

<template>
  <div class="note-page">
    <NoteHeader
      :title="title"
      :is-saved="isSaved"
      @update:title="title = $event"
      @save="save"
    />

    <div class="main-layout">
      <NotesSidebar
        :notes="allNotes"
        :active-note-id="activeNoteId"
        @note-click="goToNote"
        @create-note="createNewNote"
      />

      <div class="editor-container">
        <div v-if="!note" class="empty-editor">
          <p class="empty-icon">📄</p>
          <p class="empty-text">请选择或创建笔记</p>
          <button @click="createNewNote" class="btn btn-primary">新建笔记</button>
        </div>
        <div v-else class="vditor-wrapper" ref="vditorContainer"></div>
      </div>

      <TableOfContents
        :toc-items="tableOfContents"
        :links="noteLinks"
        :backlinks="backlinkItems"
        :active-note-id="activeNoteId"
        @toc-click="handleTocClick"
        @note-click="goToNote"
        @delete-note="deleteCurrentNote"
      />
    </div>
  </div>
</template>

<style scoped>
* {
  box-sizing: border-box;
}

.note-page {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100vh;
  background: #f5f5f5;
}

.main-layout {
  display: grid;
  grid-template-columns: 250px 1fr 280px;
  gap: 0;
  flex: 1;
  overflow: hidden;
  min-height: 0;
}

.editor-container {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: white;
  min-height: 0;
}

.empty-editor {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  color: #999;
  text-align: center;
}

.empty-editor .empty-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.empty-editor .empty-text {
  font-size: 1.2rem;
  margin-bottom: 1.5rem;
}

.vditor-wrapper {
  flex: 1;
  height: 100%;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.vditor-wrapper :deep(.vditor) {
  height: 100%;
  border: none;
  display: flex;
  flex-direction: column;
}

.vditor-wrapper :deep(.vditor-editor) {
  flex: 1;
}

.vditor-wrapper :deep(.vditor-toolbar) {
  border-bottom: 1px solid #e0e0e0;
  background: white;
  flex-shrink: 0;
}

.vditor-wrapper :deep(.vditor-content) {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  font-size: 1rem;
  line-height: 1.6;
}

.vditor-wrapper :deep(.vditor-content h1),
.vditor-wrapper :deep(.vditor-content h2),
.vditor-wrapper :deep(.vditor-content h3),
.vditor-wrapper :deep(.vditor-content h4),
.vditor-wrapper :deep(.vditor-content h5),
.vditor-wrapper :deep(.vditor-content h6) {
  margin-top: 1.2em;
  margin-bottom: 0.6em;
  font-weight: 700;
}

.vditor-wrapper :deep(.vditor-ir),
.vditor-wrapper :deep(.vditor-preview) {
  padding: 1.5rem;
  font-size: 1rem;
  line-height: 1.6;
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

.btn-primary {
  background: #4f46e5;
  color: white;
}

.btn-primary:hover {
  background: #4338ca;
}

@media (max-width: 1200px) {
  .main-layout {
    grid-template-columns: 200px 1fr 250px;
  }
}

@media (max-width: 768px) {
  .main-layout {
    grid-template-columns: 1fr;
  }
}
</style>
