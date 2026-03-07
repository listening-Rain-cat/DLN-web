<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{
  'close': []
  'create': [title: string]
}>()

const title = ref('')

function handleCreate() {
  if (!title.value.trim()) return
  emit('create', title.value)
  title.value = ''
}

function handleClose() {
  title.value = ''
  emit('close')
}
</script>

<template>
  <div class="modal-overlay" @click.self="handleClose">
    <div class="modal">
      <div class="modal-header">
        <h2>新建笔记</h2>
        <button class="btn-close" @click="handleClose">✕</button>
      </div>
      <form @submit.prevent="handleCreate" class="modal-form">
        <div class="form-group">
          <label class="form-label">标题</label>
          <input
            v-model="title"
            type="text"
            placeholder="输入标题..."
            class="form-input"
            autofocus
          />
        </div>
        <div class="form-actions">
          <button type="button" class="btn btn-secondary" @click="handleClose">取消</button>
          <button type="submit" class="btn btn-primary">创建</button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background: white;
  border-radius: 8px;
  width: 480px;
  max-width: 90%;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #e5e6eb;
}

.modal-header h2 {
  font-size: 16px;
  font-weight: 600;
  color: #1f2329;
  margin: 0;
}

.btn-close {
  border: none;
  background: transparent;
  font-size: 20px;
  color: #8f959e;
  cursor: pointer;
  padding: 4px;
  line-height: 1;
}

.btn-close:hover {
  color: #1f2329;
}

.modal-form {
  padding: 24px;
}

.form-group {
  margin-bottom: 20px;
}

.form-label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #1f2329;
}

.form-input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #e5e6eb;
  border-radius: 6px;
  font-size: 14px;
  transition: all 0.2s;
}

.form-input:focus {
  outline: none;
  border-color: #3370ff;
  box-shadow: 0 0 0 3px rgba(51, 112, 255, 0.1);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.btn {
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-primary {
  background: #3370ff;
  color: white;
  border: none;
}

.btn-primary:hover {
  background: #2b5fd9;
}

.btn-secondary {
  background: white;
  color: #1f2329;
  border: 1px solid #e5e6eb;
}

.btn-secondary:hover {
  background: #f7f8fa;
}
</style>