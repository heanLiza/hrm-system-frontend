import { defineStore } from 'pinia'
import { ref } from 'vue'

export const usePositionStore = defineStore('position', () => {
  const positions = ref([
    { id: 1, title: 'Software Engineer', department_id: 1, department: 'Engineering', level: 'Mid', salary_min: 60000, salary_max: 90000, headcount: 8, open_slots: 2, status: 'active', description: 'Design, develop and maintain software solutions' },
    { id: 2, title: 'Senior Software Engineer', department_id: 1, department: 'Engineering', level: 'Senior', salary_min: 90000, salary_max: 130000, headcount: 5, open_slots: 1, status: 'active', description: 'Lead technical projects and mentor junior engineers' },
    { id: 3, title: 'HR Manager', department_id: 2, department: 'Human Resources', level: 'Manager', salary_min: 70000, salary_max: 100000, headcount: 2, open_slots: 0, status: 'active', description: 'Oversee HR operations and people strategy' },
    { id: 4, title: 'HR Specialist', department_id: 2, department: 'Human Resources', level: 'Mid', salary_min: 45000, salary_max: 65000, headcount: 5, open_slots: 1, status: 'active', description: 'Handle recruitment, onboarding and HR administration' },
    { id: 5, title: 'Financial Analyst', department_id: 3, department: 'Finance', level: 'Mid', salary_min: 55000, salary_max: 80000, headcount: 6, open_slots: 0, status: 'active', description: 'Analyze financial data and create reports' },
    { id: 6, title: 'Accountant', department_id: 3, department: 'Finance', level: 'Junior', salary_min: 40000, salary_max: 60000, headcount: 5, open_slots: 1, status: 'active', description: 'Manage accounts, bookkeeping and financial records' },
    { id: 7, title: 'Marketing Manager', department_id: 4, department: 'Marketing', level: 'Manager', salary_min: 75000, salary_max: 110000, headcount: 2, open_slots: 0, status: 'active', description: 'Drive marketing strategy and brand positioning' },
    { id: 8, title: 'Marketing Specialist', department_id: 4, department: 'Marketing', level: 'Mid', salary_min: 48000, salary_max: 70000, headcount: 8, open_slots: 2, status: 'active', description: 'Execute marketing campaigns and analyze performance' },
    { id: 9, title: 'Operations Manager', department_id: 5, department: 'Operations', level: 'Manager', salary_min: 80000, salary_max: 115000, headcount: 3, open_slots: 0, status: 'active', description: 'Oversee daily operations and optimize workflows' },
    { id: 10, title: 'Sales Executive', department_id: 6, department: 'Sales', level: 'Mid', salary_min: 50000, salary_max: 85000, headcount: 12, open_slots: 3, status: 'active', description: 'Drive sales and manage client relationships' },
  ])

  const loading = ref(false)

  async function fetchPositions() {
    loading.value = true
    await new Promise((r) => setTimeout(r, 400))
    loading.value = false
    return positions.value
  }

  async function createPosition(data) {
    loading.value = true
    await new Promise((r) => setTimeout(r, 600))
    const newPos = { id: positions.value.length + 1, headcount: 0, open_slots: 0, status: 'active', ...data }
    positions.value.push(newPos)
    loading.value = false
    return { success: true, data: newPos }
  }

  async function updatePosition(id, data) {
    loading.value = true
    await new Promise((r) => setTimeout(r, 600))
    const idx = positions.value.findIndex((p) => p.id === id)
    if (idx !== -1) positions.value[idx] = { ...positions.value[idx], ...data }
    loading.value = false
    return { success: true }
  }

  async function deletePosition(id) {
    loading.value = true
    await new Promise((r) => setTimeout(r, 400))
    positions.value = positions.value.filter((p) => p.id !== id)
    loading.value = false
    return { success: true }
  }

  return { positions, loading, fetchPositions, createPosition, updatePosition, deletePosition }
})
