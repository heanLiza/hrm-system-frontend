import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useLeaveStore = defineStore('leave', () => {
  const leaveTypes = ref([
    { id: 1, name: 'Annual Leave', color: '#6823ff', max_days: 15, carry_forward: true },
    { id: 2, name: 'Sick Leave', color: '#f87171', max_days: 10, carry_forward: false },
    { id: 3, name: 'Emergency Leave', color: '#fbbf24', max_days: 3, carry_forward: false },
    { id: 4, name: 'Maternity Leave', color: '#f472b6', max_days: 90, carry_forward: false },
    { id: 5, name: 'Paternity Leave', color: '#60a5fa', max_days: 5, carry_forward: false },
    { id: 6, name: 'Unpaid Leave', color: '#94a3b8', max_days: 30, carry_forward: false },
  ])

  const leaveBalances = ref([
    { employee_id: 1, type_id: 1, used: 5, remaining: 10 },
    { employee_id: 1, type_id: 2, used: 2, remaining: 8 },
    { employee_id: 2, type_id: 1, used: 8, remaining: 7 },
    { employee_id: 2, type_id: 2, used: 1, remaining: 9 },
  ])

  const requests = ref([
    { id: 1, employee_id: 1, employee_name: 'John Doe', department: 'Engineering', avatar: 'JD', type_id: 1, type: 'Annual Leave', type_color: '#6823ff', from_date: '2026-05-26', to_date: '2026-05-30', days: 5, reason: 'Family vacation trip', status: 'pending', applied_on: '2026-05-20', approved_by: null, approved_on: null, attachment: null },
    { id: 2, employee_id: 2, employee_name: 'Jane Smith', department: 'Human Resources', avatar: 'JS', type_id: 2, type: 'Sick Leave', type_color: '#f87171', from_date: '2026-05-22', to_date: '2026-05-23', days: 2, reason: 'Medical appointment and recovery', status: 'approved', applied_on: '2026-05-21', approved_by: 'Admin', approved_on: '2026-05-21', attachment: null },
    { id: 3, employee_id: 3, employee_name: 'Mike Johnson', department: 'Finance', avatar: 'MJ', type_id: 3, type: 'Emergency Leave', type_color: '#fbbf24', from_date: '2026-05-24', to_date: '2026-05-24', days: 1, reason: 'Family emergency', status: 'approved', applied_on: '2026-05-24', approved_by: 'Admin', approved_on: '2026-05-24', attachment: null },
    { id: 4, employee_id: 4, employee_name: 'Sarah Williams', department: 'Marketing', avatar: 'SW', type_id: 1, type: 'Annual Leave', type_color: '#6823ff', from_date: '2026-06-02', to_date: '2026-06-06', days: 5, reason: 'Personal holiday', status: 'pending', applied_on: '2026-05-23', approved_by: null, approved_on: null, attachment: null },
    { id: 5, employee_id: 5, employee_name: 'David Brown', department: 'Operations', avatar: 'DB', type_id: 2, type: 'Sick Leave', type_color: '#f87171', from_date: '2026-05-15', to_date: '2026-05-16', days: 2, reason: 'Flu and fever', status: 'rejected', applied_on: '2026-05-14', approved_by: 'Admin', approved_on: '2026-05-15', attachment: null },
    { id: 6, employee_id: 6, employee_name: 'Emily Davis', department: 'Sales', avatar: 'ED', type_id: 1, type: 'Annual Leave', type_color: '#6823ff', from_date: '2026-06-10', to_date: '2026-06-14', days: 5, reason: 'Summer vacation', status: 'pending', applied_on: '2026-05-23', approved_by: null, approved_on: null, attachment: null },
  ])

  const loading = ref(false)

  async function fetchRequests() {
    loading.value = true
    await new Promise((r) => setTimeout(r, 400))
    loading.value = false
    return requests.value
  }

  async function createRequest(data) {
    loading.value = true
    await new Promise((r) => setTimeout(r, 600))
    const type = leaveTypes.value.find((t) => t.id === data.type_id)
    const newReq = {
      id: requests.value.length + 1,
      status: 'pending',
      applied_on: new Date().toISOString().split('T')[0],
      approved_by: null,
      approved_on: null,
      type: type?.name || '',
      type_color: type?.color || '#6823ff',
      ...data,
    }
    requests.value.push(newReq)
    loading.value = false
    return { success: true, data: newReq }
  }

  async function approveRequest(id) {
    loading.value = true
    await new Promise((r) => setTimeout(r, 400))
    const req = requests.value.find((r) => r.id === id)
    if (req) { req.status = 'approved'; req.approved_by = 'Admin'; req.approved_on = new Date().toISOString().split('T')[0] }
    loading.value = false
    return { success: true }
  }

  async function rejectRequest(id) {
    loading.value = true
    await new Promise((r) => setTimeout(r, 400))
    const req = requests.value.find((r) => r.id === id)
    if (req) { req.status = 'rejected'; req.approved_by = 'Admin'; req.approved_on = new Date().toISOString().split('T')[0] }
    loading.value = false
    return { success: true }
  }

  return { leaveTypes, leaveBalances, requests, loading, fetchRequests, createRequest, approveRequest, rejectRequest }
})
