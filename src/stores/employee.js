import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useEmployeeStore = defineStore('employee', () => {
  // State with mock data
  const employees = ref([
    {
      id: 1,
      employee_id: 'EMP001',
      first_name: 'John',
      last_name: 'Doe',
      email: 'john.doe@company.com',
      phone: '123-456-7890',
      department_id: 1,
      position_id: 1,
      employment_status: 'active',
      hire_date: '2024-01-15',
      department: { id: 1, name: 'Engineering' },
      position: { id: 1, title: 'Software Engineer' },
    },
    {
      id: 2,
      employee_id: 'EMP002',
      first_name: 'Jane',
      last_name: 'Smith',
      email: 'jane.smith@company.com',
      phone: '098-765-4321',
      department_id: 2,
      position_id: 2,
      employment_status: 'active',
      hire_date: '2024-02-01',
      department: { id: 2, name: 'Human Resources' },
      position: { id: 2, title: 'HR Manager' },
    },
  ])

  const departments = ref([
    { id: 1, name: 'Engineering' },
    { id: 2, name: 'Human Resources' },
    { id: 3, name: 'Finance' },
    { id: 4, name: 'Marketing' },
    { id: 5, name: 'Operations' },
  ])

  const positions = ref([
    { id: 1, title: 'Software Engineer', department_id: 1 },
    { id: 2, title: 'HR Manager', department_id: 2 },
    { id: 3, title: 'Accountant', department_id: 3 },
    { id: 4, title: 'Marketing Specialist', department_id: 4 },
    { id: 5, title: 'Operations Manager', department_id: 5 },
  ])

  const loading = ref(false)
  const error = ref(null)

  // Getters
  const getEmployeeById = computed(() => {
    return (id) => employees.value.find((emp) => emp.id === id)
  })

  // Actions
  async function fetchEmployees() {
    loading.value = true
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500))
    loading.value = false
    return employees.value
  }

  async function fetchEmployee(id) {
    loading.value = true
    await new Promise((resolve) => setTimeout(resolve, 300))
    const employee = employees.value.find((emp) => emp.id === id)
    loading.value = false
    return employee
  }

  async function createEmployee(employeeData) {
    loading.value = true
    error.value = null

    try {
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 800))

      // Create new employee with ID
      const newEmployee = {
        id: employees.value.length + 1,
        ...employeeData,
        // Add department and position objects if IDs are provided
        department: departments.value.find((d) => d.id === employeeData.department_id),
        position: positions.value.find((p) => p.id === employeeData.position_id),
      }

      employees.value.push(newEmployee)

      return { success: true, data: newEmployee }
    } catch (err) {
      error.value = err.message
      return { success: false, error: err.message }
    } finally {
      loading.value = false
    }
  }

  async function updateEmployee(id, employeeData) {
    loading.value = true
    error.value = null

    try {
      await new Promise((resolve) => setTimeout(resolve, 800))

      const index = employees.value.findIndex((emp) => emp.id === id)
      if (index !== -1) {
        employees.value[index] = {
          ...employees.value[index],
          ...employeeData,
          department: departments.value.find((d) => d.id === employeeData.department_id),
          position: positions.value.find((p) => p.id === employeeData.position_id),
        }
      }

      return { success: true }
    } catch (err) {
      error.value = err.message
      return { success: false, error: err.message }
    } finally {
      loading.value = false
    }
  }

  async function deleteEmployee(id) {
    loading.value = true
    error.value = null

    try {
      await new Promise((resolve) => setTimeout(resolve, 500))
      employees.value = employees.value.filter((emp) => emp.id !== id)
      return { success: true }
    } catch (err) {
      error.value = err.message
      return { success: false, error: err.message }
    } finally {
      loading.value = false
    }
  }

  async function fetchDepartments() {
    await new Promise((resolve) => setTimeout(resolve, 300))
    return departments.value
  }

  async function fetchPositions() {
    await new Promise((resolve) => setTimeout(resolve, 300))
    return positions.value
  }

  return {
    // State
    employees,
    departments,
    positions,
    loading,
    error,

    // Getters
    getEmployeeById,

    // Actions
    fetchEmployees,
    fetchEmployee,
    createEmployee,
    updateEmployee,
    deleteEmployee,
    fetchDepartments,
    fetchPositions,
  }
})
