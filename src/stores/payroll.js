import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

const generatePayroll = () => {
  const employees = [
    { id: 1, name: 'John Doe', employee_id: 'EMP001', department: 'Engineering', position: 'Software Engineer', bank: 'Bank of America', account: '****4521' },
    { id: 2, name: 'Jane Smith', employee_id: 'EMP002', department: 'Human Resources', position: 'HR Manager', bank: 'Chase', account: '****8834' },
    { id: 3, name: 'Mike Johnson', employee_id: 'EMP003', department: 'Finance', position: 'Financial Analyst', bank: 'Wells Fargo', account: '****2219' },
    { id: 4, name: 'Sarah Williams', employee_id: 'EMP004', department: 'Marketing', position: 'Marketing Specialist', bank: 'Citibank', account: '****6672' },
    { id: 5, name: 'David Brown', employee_id: 'EMP005', department: 'Operations', position: 'Operations Manager', bank: 'Bank of America', account: '****3341' },
    { id: 6, name: 'Emily Davis', employee_id: 'EMP006', department: 'Sales', position: 'Sales Executive', bank: 'Chase', account: '****9918' },
    { id: 7, name: 'Chris Martinez', employee_id: 'EMP007', department: 'Engineering', position: 'Senior Software Engineer', bank: 'Wells Fargo', account: '****5567' },
    { id: 8, name: 'Amanda Lee', employee_id: 'EMP008', department: 'Human Resources', position: 'HR Specialist', bank: 'Citibank', account: '****7723' },
  ]
  const baseSalaries = [7500, 8500, 6800, 5200, 9200, 5800, 11000, 4800]
  const records = []
  const months = ['2026-03', '2026-04', '2026-05']
  months.forEach((month) => {
    employees.forEach((emp, i) => {
      const basic = baseSalaries[i]
      const allowances = Math.round(basic * 0.15)
      const overtime = Math.round(basic * 0.05)
      const tax = Math.round((basic + allowances) * 0.12)
      const insurance = Math.round(basic * 0.03)
      const other_deductions = 0
      const net = basic + allowances + overtime - tax - insurance - other_deductions
      records.push({
        id: records.length + 1,
        employee_id: emp.id,
        employee_code: emp.employee_id,
        employee_name: emp.name,
        department: emp.department,
        position: emp.position,
        bank: emp.bank,
        account: emp.account,
        month,
        basic_salary: basic,
        allowances,
        overtime,
        gross_salary: basic + allowances + overtime,
        tax,
        insurance,
        other_deductions,
        net_salary: net,
        status: month === '2026-05' ? (i < 4 ? 'paid' : 'pending') : 'paid',
        paid_on: month !== '2026-05' ? `${month}-28` : (i < 4 ? `${month}-28` : null),
      })
    })
  })
  return records
}

export const usePayrollStore = defineStore('payroll', () => {
  const records = ref(generatePayroll())
  const loading = ref(false)

  const summary = computed(() => {
    const currentMonth = new Date().toISOString().slice(0, 7)
    const monthRecords = records.value.filter((r) => r.month === currentMonth)
    return {
      total_payroll: monthRecords.reduce((s, r) => s + r.net_salary, 0),
      avg_salary: monthRecords.length ? Math.round(monthRecords.reduce((s, r) => s + r.basic_salary, 0) / monthRecords.length) : 0,
      paid_count: monthRecords.filter((r) => r.status === 'paid').length,
      pending_count: monthRecords.filter((r) => r.status === 'pending').length,
      total_count: monthRecords.length,
    }
  })

  async function fetchPayroll(month) {
    loading.value = true
    await new Promise((r) => setTimeout(r, 400))
    loading.value = false
    return month ? records.value.filter((r) => r.month === month) : records.value
  }

  async function generatePayrollForMonth(month) {
    loading.value = true
    await new Promise((r) => setTimeout(r, 800))
    // Mark all pending as processing (mock)
    records.value.filter((r) => r.month === month && r.status === 'pending').forEach((r) => { r.status = 'paid'; r.paid_on = new Date().toISOString().split('T')[0] })
    loading.value = false
    return { success: true }
  }

  return { records, loading, summary, fetchPayroll, generatePayrollForMonth }
})
