// src/router/index.js
import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/auth/Login.vue'),
      meta: { requiresGuest: true },
    },
    {
      path: '/',
      redirect: '/dashboard',
    },
    {
      path: '/dashboard',
      name: 'dashboard',
      component: () => import('@/views/dashboard/Dashboard.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/employees',
      name: 'employees',
      component: () => import('@/views/employees/EmployeeList.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/employees/create',
      name: 'employee-create',
      component: () => import('@/views/employees/EmployeeForm.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/employees/:id/edit',
      name: 'employee-edit',
      component: () => import('@/views/employees/EmployeeForm.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/employees/:id',
      name: 'employee-detail',
      component: () => import('@/views/employees/EmployeeDetail.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/departments',
      name: 'departments',
      component: () => import('@/views/departments/DepartmentList.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/positions',
      name: 'positions',
      component: () => import('@/views/positions/PositionList.vue'),
      meta: { requiresAuth: true },
    },
    // ─── ADDED MISSING ROUTES BELOW ───
    {
      path: '/attendance',
      name: 'attendance',
      component: () => import('@/views/attendance/AttendanceList.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/leave',
      name: 'leave',
      component: () => import('@/views/leave/LeaveList.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/leave/apply',
      name: 'leave-apply',
      component: () => import('@/views/leave/LeaveForm.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/payroll',
      name: 'payroll',
      component: () => import('@/views/payroll/PayrollList.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/payroll/:id/payslip',
      name: 'payslip-view',
      component: () => import('@/views/payroll/PayslipView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/reports',
      name: 'reports',
      component: () => import('@/views/reports/ReportsDashboard.vue'),
      meta: { requiresAuth: true },
    },
  ],
})

// Navigation guard
router.beforeEach((to, from) => {
  const authStore = useAuthStore()

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return '/login'
  }

  if (to.meta.requiresGuest && authStore.isAuthenticated) {
    return '/dashboard'
  }

  return true
})

export default router