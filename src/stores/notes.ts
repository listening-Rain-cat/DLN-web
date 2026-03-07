import { reactive, computed } from 'vue'

type Note = {
  id: string
  title: string
  content: string
  links: string[]
  createdAt: number
  updatedAt: number
}

const state = reactive<{ notes: Note[] }>({
  notes: [],
})

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

export function useNotes() {
  const all = computed(() => 
    [...state.notes].sort((a, b) => b.updatedAt - a.updatedAt)
  )

  function addNote(title = '', content = '') {
    const now = Date.now()
    const note: Note = {
      id: generateId(),
      title,
      content,
      links: [],
      createdAt: now,
      updatedAt: now,
    }
    state.notes.push(note)
    return note
  }

  function getNote(id: string) {
    return state.notes.find(n => n.id === id)
  }

  function updateNote(id: string, title: string, content: string) {
    const note = state.notes.find(n => n.id === id)
    if (note) {
      note.title = title
      note.content = content
      note.updatedAt = Date.now()
      // Parse wiki-link syntax [[Title]] for links
      const linkRegex = /\[\[([^\]]+)\]\]/g
      const links: string[] = []
      let match
      while ((match = linkRegex.exec(content))) {
        const targetTitle = match[1]
        const targetNote = state.notes.find(n => n.title === targetTitle)
        if (targetNote) links.push(targetNote.id)
      }
      note.links = links
    }
  }

  function deleteNote(id: string) {
    const index = state.notes.findIndex(n => n.id === id)
    if (index > -1) {
      state.notes.splice(index, 1)
    }
  }

  return { all, addNote, getNote, updateNote, deleteNote }
}
