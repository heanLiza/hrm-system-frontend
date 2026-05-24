import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useDepartmentStore = defineStore('department', () => {
  const departments = ref([
    { id: 1, name: 'Engineering', code: 'ENG', head: 'James Wilson', head_id: 3, employee_count: 24, description: 'Software development and system architecture', color: '#6823ff', budget: 500000, status: 'active' },
    { id: 2, name: 'Human Resources', code: 'HR', head: 'Sarah Chen', head_id: 4, employee_count: 8, description: 'Recruitment, culture, and employee well-being', color: '#40c8da', budget: 150000, status: 'active' },
    { id: 3, name: 'Finance', code: 'FIN', head: 'Robert Kim', head_id: 5, employee_count: 12, description: 'Financial planning, accounting, and budgeting', color: '#fbbf24', budget: 200000, status: 'active' },
    { id: 4, name: 'Marketing', code: 'MKT', head: 'Lisa Park', head_id: 6, employee_count: 15, description: 'Brand management, campaigns, and growth', color: '#f87171', budget: 300000, status: 'active' },
    { id: 5, name: 'Operations', code: 'OPS', head: 'David Brown', head_id: 7, employee_count: 20, description: 'Daily operations and supply chain', color: '#34d399', budget: 250000, status: 'active' },
    { id: 6, name: 'Sales', code: 'SLS', head: 'Emily Davis', head_id: 8, employee_count: 18, description: 'Revenue generation and customer acquisition', color: '#a78bfa', budget: 400000, status: 'active' },
  ])

  const loading = ref(false)
  const error = ref(null)

  async function fetchDepartments() {
    loading.value = true
    await new Promise((r) => setTimeout(r, 400))
    loading.value = false
    return departments.value
  }

  async function createDepartment(data) {
    loading.value = true
    await new Promise((r) => setTimeout(r, 600))
    const newDept = {
      id: departments.value.length + 1,
      employee_count: 0,
      status: 'active',
      ...data,
    }
    departments.value.push(newDept)
    loading.value = false
    return { success: true, data: newDept }
  }

  async function updateDepartment(id, data) {
    loading.value = true
    await new Promise((r) => setTimeout(r, 600))
    const idx = departments.value.findIndex((d) => d.id === id)
    if (idx !== -1) departments.value[idx] = { ...departments.value[idx], ...data }
    loading.value = false
    return { success: true }
  }

  async function deleteDepartment(id) {
    loading.value = true
    await new Promise((r) => setTimeout(r, 400))
    departments.value = departments.value.filter((d) => d.id !== id)
    loading.value = false
    return { success: true }
  }

  return { departments, loading, error, fetchDepartments, createDepartment, updateDepartment, deleteDepartment }
})
