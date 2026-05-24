import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

const generateAttendance = () => {
  const records = []
  const employees = [
    { id: 1, name: 'John Doe', department: 'Engineering', avatar: 'JD' },
    { id: 2, name: 'Jane Smith', department: 'Human Resources', avatar: 'JS' },
    { id: 3, name: 'Mike Johnson', department: 'Finance', avatar: 'MJ' },
    { id: 4, name: 'Sarah Williams', department: 'Marketing', avatar: 'SW' },
    { id: 5, name: 'David Brown', department: 'Operations', avatar: 'DB' },
    { id: 6, name: 'Emily Davis', department: 'Sales', avatar: 'ED' },
    { id: 7, name: 'Chris Martinez', department: 'Engineering', avatar: 'CM' },
    { id: 8, name: 'Amanda Lee', department: 'Human Resources', avatar: 'AL' },
  ]
  const statuses = ['present', 'present', 'present', 'present', 'late', 'absent', 'leave']
  let id = 1
  const now = new Date()
  for (let day = 1; day <= now.getDate(); day++) {
    for (const emp of employees) {
      const status = statuses[Math.floor(Math.random() * statuses.length)]
      const checkIn = status === 'absent' || status === 'leave' ? null : `0${8 + (status === 'late' ? 1 : 0)}:${String(Math.floor(Math.random() * 59)).padStart(2, '0')}`
      const checkOut = status === 'absent' || status === 'leave' ? null : `17:${String(Math.floor(Math.random() * 59)).padStart(2, '0')}`
      records.push({
        id: id++,
        employee_id: emp.id,
        employee_name: emp.name,
        department: emp.department,
        avatar: emp.avatar,
        date: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
        status,
        check_in: checkIn,
        check_out: checkOut,
        hours_worked: checkIn && checkOut ? 8 + (Math.random() * 2 - 1).toFixed(1) : 0,
        notes: '',
      })
    }
  }
  return records
}

export const useAttendanceStore = defineStore('attendance', () => {
  const records = ref(generateAttendance())
  const loading = ref(false)

  const summary = computed(() => {
    const today = new Date().toISOString().split('T')[0]
    const todayRecords = records.value.filter((r) => r.date === today)
    return {
      present: todayRecords.filter((r) => r.status === 'present').length,
      late: todayRecords.filter((r) => r.status === 'late').length,
      absent: todayRecords.filter((r) => r.status === 'absent').length,
      on_leave: todayRecords.filter((r) => r.status === 'leave').length,
      total: todayRecords.length,
    }
  })

  async function fetchAttendance() {
    loading.value = true
    await new Promise((r) => setTimeout(r, 500))
    loading.value = false
    return records.value
  }

  async function markAttendance(data) {
    loading.value = true
    await new Promise((r) => setTimeout(r, 400))
    const existing = records.value.find((r) => r.employee_id === data.employee_id && r.date === data.date)
    if (existing) {
      Object.assign(existing, data)
    } else {
      records.value.push({ id: records.value.length + 1, ...data })
    }
    loading.value = false
    return { success: true }
  }

  return { records, loading, summary, fetchAttendance, markAttendance }
})
