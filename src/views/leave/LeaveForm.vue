<template>
  <MainLayout>
    <div class="leave-form-container">
      <div class="page-header">
        <div>
          <h1 class="page-title"><i class="fas fa-calendar-plus me-2 text-gradient"></i>Apply for Leave</h1>
          <p class="page-sub">Submit a leave request for approval</p>
        </div>
        <router-link to="/leave" class="btn-outline">
          <i class="fas fa-arrow-left"></i> Back to Leave
        </router-link>
      </div>

      <div class="form-layout">
        <!-- Main form -->
        <div class="dark-card form-card">
          <h3 class="card-title">Leave Request Details</h3>
          <form @submit.prevent="submitLeave" class="leave-form">
            <div class="form-field">
              <label>Leave Type *</label>
              <div class="type-picker">
                <div
                  v-for="lt in leaveStore.leaveTypes" :key="lt.id"
                  class="type-option"
                  :class="{ selected: form.type_id === lt.id }"
                  :style="form.type_id === lt.id ? { borderColor: lt.color, background: lt.color + '18' } : {}"
                  @click="form.type_id = lt.id"
                >
                  <span class="type-dot" :style="{ background: lt.color }"></span>
                  <span>{{ lt.name }}</span>
                </div>
              </div>
            </div>

            <div class="form-row">
              <div class="form-field">
                <label>From Date *</label>
                <input type="date" v-model="form.from_date" :min="today" required @change="calcDays" />
              </div>
              <div class="form-field">
                <label>To Date *</label>
                <input type="date" v-model="form.to_date" :min="form.from_date || today" required @change="calcDays" />
              </div>
            </div>

            <div class="days-display" v-if="form.days > 0">
              <i class="fas fa-calendar-day"></i>
              <strong>{{ form.days }}</strong> working day{{ form.days > 1 ? 's' : '' }} selected
            </div>

            <div class="form-field">
              <label>Reason *</label>
              <textarea v-model="form.reason" rows="4" placeholder="Please explain the reason for your leave request..." required></textarea>
            </div>

            <div class="form-field">
              <label>Supporting Document</label>
              <div class="file-upload-area" @click="triggerFileInput" @dragover.prevent @drop.prevent="handleDrop">
                <i class="fas fa-cloud-upload-alt"></i>
                <p>Drag & drop or <span class="click-link">click to upload</span></p>
                <p class="file-hint">PDF, JPG, PNG up to 5MB</p>
                <p class="file-name" v-if="fileName">{{ fileName }}</p>
              </div>
              <input type="file" ref="fileInput" style="display:none" @change="handleFile" accept=".pdf,.jpg,.jpeg,.png" />
            </div>

            <div class="form-actions">
              <router-link to="/leave" class="btn-outline">Cancel</router-link>
              <button type="submit" class="btn-primary" :disabled="leaveStore.loading || form.days <= 0">
                <span v-if="leaveStore.loading" class="spinner-sm"></span>
                <i v-else class="fas fa-paper-plane me-2"></i>
                Submit Leave Request
              </button>
            </div>
          </form>
        </div>

        <!-- Info panel -->
        <div class="info-panel">
          <!-- Policy info -->
          <div class="dark-card info-card" v-if="selectedType">
            <h4 class="info-title">Leave Policy</h4>
            <div class="policy-row">
              <span class="policy-label">Type</span>
              <span class="policy-val" :style="{ color: selectedType.color }">{{ selectedType.name }}</span>
            </div>
            <div class="policy-row">
              <span class="policy-label">Max Days/Year</span>
              <span class="policy-val">{{ selectedType.max_days }} days</span>
            </div>
            <div class="policy-row">
              <span class="policy-label">Carry Forward</span>
              <span class="policy-val" :class="selectedType.carry_forward ? 'text-green' : 'text-red'">
                {{ selectedType.carry_forward ? 'Yes' : 'No' }}
              </span>
            </div>
          </div>

          <!-- Tips -->
          <div class="dark-card info-card">
            <h4 class="info-title"><i class="fas fa-lightbulb me-2" style="color:#fbbf24"></i>Tips</h4>
            <ul class="tips-list">
              <li>Submit your request at least <strong>3 days</strong> in advance</li>
              <li>Emergency leave can be submitted on the same day</li>
              <li>Approval is usually within <strong>24 hours</strong></li>
              <li>Check your leave balance before applying</li>
            </ul>
          </div>

          <!-- Request preview -->
          <div class="dark-card info-card preview-card" v-if="form.days > 0">
            <h4 class="info-title">Request Preview</h4>
            <div class="preview-item">
              <span class="preview-label">Type</span>
              <span class="type-pill" v-if="selectedType" :style="{ background: selectedType.color + '18', color: selectedType.color }">{{ selectedType.name }}</span>
            </div>
            <div class="preview-item" v-if="form.from_date">
              <span class="preview-label">From</span>
              <span class="preview-val">{{ formatDate(form.from_date) }}</span>
            </div>
            <div class="preview-item" v-if="form.to_date">
              <span class="preview-label">To</span>
              <span class="preview-val">{{ formatDate(form.to_date) }}</span>
            </div>
            <div class="preview-item">
              <span class="preview-label">Duration</span>
              <span class="preview-val highlight">{{ form.days }} day{{ form.days !== 1 ? 's' : '' }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </MainLayout>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import MainLayout from '@/components/layouts/MainLayout.vue'
import { useLeaveStore } from '@/stores/leave'
import { useAuthStore } from '@/stores/auth'
import { toast } from 'vue3-toastify'

const leaveStore = useLeaveStore()
const auth = useAuthStore()
const router = useRouter()
const fileInput = ref(null)
const fileName = ref('')
const today = new Date().toISOString().split('T')[0]

const form = reactive({ type_id: 1, from_date: '', to_date: '', reason: '', days: 0 })
const selectedType = computed(() => leaveStore.leaveTypes.find(lt => lt.id === form.type_id))

const calcDays = () => {
  if (form.from_date && form.to_date) {
    const diff = (new Date(form.to_date) - new Date(form.from_date)) / (1000 * 60 * 60 * 24) + 1
    form.days = Math.max(0, diff)
  }
}

const formatDate = (d) => d ? new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : ''
const triggerFileInput = () => fileInput.value?.click()
const handleFile = (e) => { fileName.value = e.target.files[0]?.name || '' }
const handleDrop = (e) => { fileName.value = e.dataTransfer.files[0]?.name || '' }

async function submitLeave() {
  const data = {
    employee_id: auth.user?.id || 1,
    employee_name: auth.userName,
    department: 'Engineering',
    avatar: auth.userName.split(' ').map(w => w[0]).join('').toUpperCase(),
    ...form,
  }
  const res = await leaveStore.createRequest(data)
  if (res.success) {
    toast.success('Leave request submitted successfully!')
    router.push('/leave')
  } else toast.error('Failed to submit leave request')
}
</script>

<style scoped>
.leave-form-container { padding: 1.5rem; max-width: 1200px; margin: 0 auto; display: flex; flex-direction: column; gap: 1.25rem; }
.page-header { display: flex; justify-content: space-between; align-items: flex-start; }
.page-title { font-size: 1.6rem; font-weight: 700; color: rgba(255,255,255,0.92); margin: 0 0 0.3rem; }
.page-sub { font-size: 0.83rem; color: rgba(255,255,255,0.35); margin: 0; }
.text-gradient { background: linear-gradient(135deg, #a47bff, #40c8da); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
.btn-primary { display: inline-flex; align-items: center; gap: 7px; padding: 0.6rem 1.2rem; background: linear-gradient(135deg, #6823ff, #4f0fdb); border: none; border-radius: 10px; color: white; font-size: 0.85rem; font-weight: 600; cursor: pointer; transition: all 0.2s; box-shadow: 0 4px 20px rgba(104,35,255,0.35); }
.btn-primary:hover:not(:disabled) { opacity: 0.9; }
.btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
.btn-outline { display: inline-flex; align-items: center; gap: 7px; padding: 0.55rem 1.1rem; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12); border-radius: 9px; color: rgba(255,255,255,0.6); font-size: 0.83rem; cursor: pointer; transition: all 0.2s; text-decoration: none; }
.btn-outline:hover { background: rgba(255,255,255,0.1); }

.form-layout { display: grid; grid-template-columns: 1fr 320px; gap: 1.25rem; }
.dark-card { background: #0d0d1a; border: 1px solid rgba(104,35,255,0.13); border-radius: 18px; padding: 1.5rem; }
.card-title { font-size: 0.95rem; font-weight: 700; color: rgba(255,255,255,0.85); margin: 0 0 1.5rem; }
.leave-form { display: flex; flex-direction: column; gap: 1.25rem; }

.form-field { display: flex; flex-direction: column; gap: 7px; }
.form-field label { font-size: 0.78rem; font-weight: 600; color: rgba(255,255,255,0.5); }
.form-field input, .form-field textarea { padding: 0.65rem 0.9rem; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.09); border-radius: 9px; color: rgba(255,255,255,0.85); font-size: 0.85rem; outline: none; font-family: inherit; }
.form-field input:focus, .form-field textarea:focus { border-color: rgba(104,35,255,0.5); background: rgba(104,35,255,0.07); }
.form-field textarea { resize: vertical; }
.form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }

.type-picker { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 0.6rem; }
.type-option { display: flex; align-items: center; gap: 8px; padding: 0.6rem 0.85rem; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 9px; cursor: pointer; transition: all 0.2s; font-size: 0.82rem; color: rgba(255,255,255,0.6); }
.type-option:hover { background: rgba(255,255,255,0.08); }
.type-option.selected { color: rgba(255,255,255,0.9); font-weight: 600; }
.type-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }

.days-display { display: flex; align-items: center; gap: 8px; padding: 0.75rem 1rem; background: rgba(104,35,255,0.1); border: 1px solid rgba(104,35,255,0.25); border-radius: 10px; color: #a47bff; font-size: 0.85rem; }
.days-display strong { font-size: 1.1rem; }
.days-display i { font-size: 1rem; }

.file-upload-area { border: 2px dashed rgba(255,255,255,0.1); border-radius: 12px; padding: 2rem; text-align: center; cursor: pointer; transition: all 0.2s; color: rgba(255,255,255,0.35); }
.file-upload-area:hover { border-color: rgba(104,35,255,0.4); background: rgba(104,35,255,0.05); }
.file-upload-area i { font-size: 2rem; margin-bottom: 0.5rem; color: rgba(255,255,255,0.25); }
.file-upload-area p { margin: 0; font-size: 0.83rem; }
.click-link { color: #a47bff; font-weight: 600; }
.file-hint { font-size: 0.72rem !important; color: rgba(255,255,255,0.2) !important; margin-top: 4px !important; }
.file-name { font-size: 0.78rem !important; color: #34d399 !important; margin-top: 6px !important; }

.form-actions { display: flex; justify-content: flex-end; gap: 0.75rem; padding-top: 0.5rem; }

/* Info panel */
.info-panel { display: flex; flex-direction: column; gap: 1rem; }
.info-card { padding: 1.25rem; }
.info-title { font-size: 0.85rem; font-weight: 700; color: rgba(255,255,255,0.75); margin: 0 0 1rem; }
.policy-row { display: flex; justify-content: space-between; align-items: center; padding: 0.4rem 0; border-bottom: 1px solid rgba(255,255,255,0.05); }
.policy-row:last-child { border-bottom: none; }
.policy-label { font-size: 0.78rem; color: rgba(255,255,255,0.4); }
.policy-val { font-size: 0.82rem; font-weight: 600; color: rgba(255,255,255,0.75); }
.text-green { color: #34d399 !important; }
.text-red { color: #f87171 !important; }

.tips-list { margin: 0; padding-left: 1.1rem; display: flex; flex-direction: column; gap: 0.5rem; }
.tips-list li { font-size: 0.78rem; color: rgba(255,255,255,0.45); }
.tips-list strong { color: rgba(255,255,255,0.7); }

.preview-card {}
.preview-item { display: flex; justify-content: space-between; align-items: center; padding: 0.4rem 0; border-bottom: 1px solid rgba(255,255,255,0.05); }
.preview-item:last-child { border-bottom: none; }
.preview-label { font-size: 0.73rem; color: rgba(255,255,255,0.35); }
.preview-val { font-size: 0.82rem; color: rgba(255,255,255,0.75); font-weight: 500; }
.preview-val.highlight { color: #a47bff; font-weight: 700; }
.type-pill { display: inline-block; padding: 2px 9px; border-radius: 20px; font-size: 0.72rem; font-weight: 700; }

.spinner-sm { width: 14px; height: 14px; border: 2px solid rgba(255,255,255,0.3); border-top-color: white; border-radius: 50%; animation: spin 0.7s linear infinite; display: inline-block; margin-right: 6px; }
.me-2 { margin-right: 0.5rem; }
@keyframes spin { to { transform: rotate(360deg); } }

@media (max-width: 900px) {
  .form-layout { grid-template-columns: 1fr; }
}
</style>
