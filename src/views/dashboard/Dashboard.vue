<template>
  <MainLayout>
    <div class="dashboard-container">

      <!-- Welcome Section -->
      <div class="welcome-card fade-in">
        <div class="welcome-content">
          <div>
            <h1 class="welcome-title">
              Welcome back, <span class="text-gradient">{{ auth.userName }}</span>
            </h1>
            <p class="welcome-subtitle">{{ currentDate }} &nbsp;•&nbsp; {{ getGreeting }}</p>
          </div>
          <div class="welcome-actions">
            <button class="btn-primary" @click="quickAction">
              <i class="fas fa-plus-circle"></i> Quick Action
            </button>
          </div>
        </div>
      </div>

      <!-- Stats Grid -->
      <div class="stats-grid">
        <div
          v-for="(stat, index) in dashboard.stats"
          :key="stat.title"
          class="stat-card fade-in"
          :style="{ animationDelay: `${index * 0.08}s` }"
        >
          <div class="stat-header">
            <div class="stat-icon-wrapper" :style="{ background: stat.color + '18' }">
              <i :class="stat.icon" :style="{ color: stat.color }"></i>
            </div>
            <span class="stat-trend" :class="stat.trend > 0 ? 'trend-up' : 'trend-down'">
              <i :class="stat.trend > 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
              {{ Math.abs(stat.trend) }}%
            </span>
          </div>
          <div class="stat-content">
            <h3 class="stat-value">{{ formatNumber(stat.value) }}</h3>
            <p class="stat-label">{{ stat.title }}</p>
          </div>
          <div class="stat-footer">
            <span class="stat-compare">vs last month</span>
          </div>
        </div>
      </div>

      <!-- Charts Row -->
      <div class="charts-row">
        <div class="dark-card slide-in">
          <div class="chart-header">
            <h5 class="chart-title">Attendance Overview</h5>
            <div class="chart-actions">
              <select class="chart-select" v-model="attendancePeriod">
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="year">This Year</option>
              </select>
            </div>
          </div>
          <div class="chart-body">
            <canvas id="attendanceChart"></canvas>
          </div>
        </div>

        <div class="dark-card slide-in">
          <div class="chart-header">
            <h5 class="chart-title">Department Distribution</h5>
          </div>
          <div class="chart-body">
            <canvas id="departmentChart"></canvas>
          </div>
        </div>
      </div>

      <!-- Recent Activities -->
      <div class="dark-card fade-in">
        <div class="section-header">
          <h5 class="section-title">Recent Activities</h5>
          <router-link to="/employees" class="view-all-link">
            View All <i class="fas fa-arrow-right"></i>
          </router-link>
        </div>
        <div class="activities-list">
          <div
            v-for="(activity, index) in recentActivities"
            :key="index"
            class="activity-item"
          >
            <div class="activity-icon" :class="activity.type">
              <i :class="activity.icon"></i>
            </div>
            <div class="activity-content">
              <p class="activity-text">
                <span class="activity-user">{{ activity.user }}</span>
                {{ activity.action }}
              </p>
              <p class="activity-time">{{ activity.time }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Employees Table -->
      <div class="dark-card fade-in">
        <div class="section-header">
          <h5 class="section-title">Recent Employees</h5>
          <router-link to="/employees" class="btn-outline-purple btn-sm">
            View All Employees
          </router-link>
        </div>
        <div class="table-responsive">
          <table class="dark-table">
            <thead>
              <tr>
                <th>Employee ID</th>
                <th>Name</th>
                <th>Department</th>
                <th>Position</th>
                <th>Status</th>
                <th>Hire Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="emp in recentEmployees" :key="emp.id" @click="viewEmployee(emp.id)">
                <td><span class="emp-id">{{ emp.employee_id }}</span></td>
                <td>
                  <div class="employee-info">
                    <div class="employee-avatar">
                      {{ getInitials(emp.first_name, emp.last_name) }}
                    </div>
                    <div>
                      <div class="emp-name">{{ emp.first_name }} {{ emp.last_name }}</div>
                      <div class="emp-email">{{ emp.email }}</div>
                    </div>
                  </div>
                </td>
                <td>{{ emp.department?.name || '—' }}</td>
                <td>{{ emp.position?.title || '—' }}</td>
                <td>
                  <span class="badge-status" :class="getStatusClass(emp.employment_status)">
                    {{ emp.employment_status }}
                  </span>
                </td>
                <td>{{ formatDate(emp.hire_date) }}</td>
                <td>
                  <div class="action-buttons">
                    <button class="btn-icon" @click.stop="viewEmployee(emp.id)" title="View">
                      <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-icon" @click.stop="editEmployee(emp.id)" title="Edit">
                      <i class="fas fa-edit"></i>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

    </div>
  </MainLayout>
</template>

<script setup>
import { ref, onMounted, nextTick, computed } from 'vue';
import { useRouter } from 'vue-router';
import MainLayout from '@/components/layouts/MainLayout.vue';
import { useAuthStore } from '@/stores/auth';
import { useDashboardStore } from '@/stores/dashboard';
import { useEmployeeStore } from '@/stores/employee';
import Chart from 'chart.js/auto';

const router = useRouter();
const auth = useAuthStore();
const dashboard = useDashboardStore();
const employeeStore = useEmployeeStore();

const attendancePeriod = ref('week');
const recentEmployees = ref([]);
const recentActivities = ref([
  { type: 'employee', icon: 'fas fa-user-plus', user: 'John Doe', action: 'was added as Software Engineer', time: '2 minutes ago' },
  { type: 'leave', icon: 'fas fa-calendar-check', user: 'Jane Smith', action: 'requested annual leave', time: '15 minutes ago' },
  { type: 'attendance', icon: 'fas fa-clock', user: 'Mike Johnson', action: 'checked in late', time: '1 hour ago' },
  { type: 'department', icon: 'fas fa-building', user: 'Sarah Williams', action: 'was assigned as HR Manager', time: '2 hours ago' }
]);

const currentDate = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

const getGreeting = computed(() => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
});

const formatNumber = (num) => new Intl.NumberFormat().format(num);
const formatDate = (date) => new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
const getInitials = (first, last) => (first?.charAt(0) || '') + (last?.charAt(0) || '').toUpperCase();
const getStatusClass = (status) => ({ active: 'badge-active', inactive: 'badge-inactive', terminated: 'badge-terminated' })[status] || 'badge-inactive';
const viewEmployee = (id) => router.push(`/employees/${id}`);
const editEmployee = (id) => router.push(`/employees/${id}/edit`);
const quickAction = () => router.push('/employees/create');

const initCharts = () => {
  const ctx1 = document.getElementById('attendanceChart')?.getContext('2d');
  if (ctx1) {
    new Chart(ctx1, {
      type: 'line',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [
          { label: 'Present', data: [45,48,52,51,49,30,25], borderColor: '#a47bff', backgroundColor: 'rgba(164,123,255,0.08)', tension: 0.4, fill: true, borderWidth: 2, pointBackgroundColor: '#a47bff', pointRadius: 4 },
          { label: 'Absent', data: [5,2,3,4,6,20,15], borderColor: '#f87171', backgroundColor: 'rgba(248,113,113,0.06)', tension: 0.4, fill: true, borderWidth: 2, pointBackgroundColor: '#f87171', pointRadius: 4 }
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: 'rgba(255,255,255,0.3)', font: { size: 11 } } },
          x: { grid: { display: false }, ticks: { color: 'rgba(255,255,255,0.3)', font: { size: 11 } } }
        }
      }
    });
  }

  const ctx2 = document.getElementById('departmentChart')?.getContext('2d');
  if (ctx2) {
    new Chart(ctx2, {
      type: 'doughnut',
      data: {
        labels: ['IT', 'HR', 'Finance', 'Marketing', 'Operations'],
        datasets: [{ data: [8,5,4,6,7], backgroundColor: ['#a47bff','#40c8da','#fbbf24','#f87171','#34d399'], borderWidth: 0, hoverOffset: 4 }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom', labels: { color: 'rgba(255,255,255,0.45)', usePointStyle: true, padding: 16, font: { size: 11 } } }
        },
        cutout: '72%'
      }
    });
  }
};

onMounted(async () => {
  await dashboard.fetchStats();
  await employeeStore.fetchEmployees();
  recentEmployees.value = employeeStore.employees.slice(0, 5);
  await nextTick();
  initCharts();
});
</script>

<style scoped>
/* ── Base ── */
.dashboard-container {
  padding: 1.5rem;
  max-width: 1600px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

/* ── Shared dark card ── */
.dark-card,
.welcome-card {
  background: #0d0d1a;
  border: 1px solid rgba(104, 35, 255, 0.13);
  border-radius: 18px;
  padding: 1.5rem;
  transition: border-color 0.25s;
}
.dark-card:hover { border-color: rgba(104, 35, 255, 0.28); }

/* ── Welcome ── */
.welcome-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}
.welcome-title {
  font-size: 1.6rem;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.92);
  margin-bottom: 0.35rem;
}
.text-gradient {
  background: linear-gradient(135deg, #a47bff, #40c8da);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
.welcome-subtitle { font-size: 0.85rem; color: rgba(255, 255, 255, 0.35); }
.btn-primary {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 0.6rem 1.2rem;
  background: linear-gradient(135deg, #6823ff, #4f0fdb);
  border: none;
  border-radius: 10px;
  color: white;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.2s, transform 0.1s;
  box-shadow: 0 4px 20px rgba(104, 35, 255, 0.35);
}
.btn-primary:hover { opacity: 0.9; }
.btn-primary:active { transform: scale(0.97); }

/* ── Stats Grid ── */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1rem;
}
.stat-card {
  background: #0d0d1a;
  border: 1px solid rgba(104, 35, 255, 0.13);
  border-radius: 16px;
  padding: 1.25rem;
  transition: border-color 0.25s, transform 0.2s;
  animation: fadeIn 0.5s ease both;
}
.stat-card:hover { border-color: rgba(104, 35, 255, 0.35); transform: translateY(-3px); }
.stat-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.9rem; }
.stat-icon-wrapper {
  width: 44px; height: 44px;
  border-radius: 13px;
  display: flex; align-items: center; justify-content: center;
  font-size: 1.2rem;
}
.stat-trend {
  font-size: 0.72rem; font-weight: 700;
  padding: 3px 9px; border-radius: 20px;
  display: flex; align-items: center; gap: 3px;
}
.trend-up { color: #34d399; background: rgba(16, 185, 129, 0.12); }
.trend-down { color: #f87171; background: rgba(239, 68, 68, 0.12); }
.stat-value { font-size: 1.9rem; font-weight: 800; color: rgba(255,255,255,0.92); line-height: 1; }
.stat-label { font-size: 0.78rem; color: rgba(255,255,255,0.38); margin-top: 5px; }
.stat-footer { margin-top: 0.65rem; }
.stat-compare { font-size: 0.68rem; color: rgba(255,255,255,0.2); }

/* ── Charts Row ── */
.charts-row {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 1.25rem;
}
.chart-header {
  display: flex; justify-content: space-between; align-items: center;
  margin-bottom: 1.25rem;
}
.chart-title { font-size: 0.9rem; font-weight: 700; color: rgba(255,255,255,0.8); margin: 0; }
.chart-select {
  padding: 0.4rem 0.9rem;
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 8px;
  color: rgba(255,255,255,0.6);
  font-size: 0.78rem;
  outline: none;
  cursor: pointer;
  transition: border-color 0.2s;
}
.chart-select:focus { border-color: rgba(104,35,255,0.5); }
.chart-body { height: 280px; position: relative; }

/* ── Section header ── */
.section-header {
  display: flex; justify-content: space-between; align-items: center;
  margin-bottom: 1.1rem;
}
.section-title { font-size: 0.9rem; font-weight: 700; color: rgba(255,255,255,0.8); margin: 0; }
.view-all-link {
  color: #a47bff; text-decoration: none; font-size: 0.78rem;
  font-weight: 600; display: flex; align-items: center; gap: 5px;
  transition: gap 0.2s;
}
.view-all-link:hover { gap: 8px; }

/* ── Activities ── */
.activities-list { display: flex; flex-direction: column; gap: 4px; }
.activity-item {
  display: flex; align-items: center; gap: 0.9rem;
  padding: 0.65rem 0.75rem;
  border-radius: 11px;
  transition: background 0.2s;
}
.activity-item:hover { background: rgba(104,35,255,0.07); }
.activity-icon {
  width: 36px; height: 36px;
  border-radius: 10px;
  display: flex; align-items: center; justify-content: center;
  font-size: 0.9rem; flex-shrink: 0;
}
.activity-icon.employee { background: rgba(104,35,255,0.15); color: #a47bff; }
.activity-icon.leave { background: rgba(245,158,11,0.12); color: #fbbf24; }
.activity-icon.attendance { background: rgba(16,185,129,0.12); color: #34d399; }
.activity-icon.department { background: rgba(64,200,218,0.12); color: #40c8da; }
.activity-content { flex: 1; }
.activity-text { margin: 0; color: rgba(255,255,255,0.6); font-size: 0.83rem; }
.activity-user { font-weight: 700; color: rgba(255,255,255,0.88); }
.activity-time { margin: 3px 0 0; font-size: 0.7rem; color: rgba(255,255,255,0.25); }

/* ── Table ── */
.table-responsive { overflow-x: auto; }
.dark-table { width: 100%; border-collapse: collapse; font-size: 0.8rem; }
.dark-table th {
  padding: 0.6rem 0.85rem;
  text-align: left;
  font-size: 0.68rem; font-weight: 700; letter-spacing: 0.5px;
  text-transform: uppercase;
  color: rgba(255,255,255,0.25);
  border-bottom: 1px solid rgba(255,255,255,0.06);
}
.dark-table td {
  padding: 0.75rem 0.85rem;
  border-bottom: 1px solid rgba(255,255,255,0.04);
  color: rgba(255,255,255,0.6);
  vertical-align: middle;
}
.dark-table tbody tr:last-child td { border-bottom: none; }
.dark-table tbody tr { cursor: pointer; transition: background 0.15s; }
.dark-table tbody tr:hover td { background: rgba(104,35,255,0.06); }
.employee-info { display: flex; align-items: center; gap: 10px; }
.employee-avatar {
  width: 32px; height: 32px;
  background: linear-gradient(135deg, #6823ff, #13707f);
  border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
  color: white; font-weight: 700; font-size: 0.72rem; flex-shrink: 0;
}
.emp-id { font-family: 'Courier New', monospace; font-weight: 700; font-size: 0.73rem; color: rgba(255,255,255,0.45); }
.emp-name { font-size: 0.83rem; font-weight: 600; color: rgba(255,255,255,0.88); }
.emp-email { font-size: 0.7rem; color: rgba(255,255,255,0.3); margin-top: 1px; }

.badge-status {
  padding: 3px 10px;
  border-radius: 20px;
  font-size: 0.7rem; font-weight: 700;
}
.badge-active { background: rgba(16,185,129,0.15); color: #34d399; }
.badge-inactive { background: rgba(255,255,255,0.06); color: rgba(255,255,255,0.4); }
.badge-terminated { background: rgba(239,68,68,0.12); color: #f87171; }

.action-buttons { display: flex; gap: 5px; }
.btn-icon {
  width: 30px; height: 30px;
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.07);
  border-radius: 8px;
  color: rgba(255,255,255,0.4);
  cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  font-size: 0.8rem; transition: all 0.2s;
}
.btn-icon:hover { background: rgba(104,35,255,0.2); color: #c5a3ff; border-color: rgba(104,35,255,0.4); }

.btn-outline-purple {
  padding: 0.42rem 0.9rem;
  background: rgba(104,35,255,0.1);
  border: 1px solid rgba(104,35,255,0.3);
  border-radius: 9px;
  color: #a47bff;
  font-size: 0.78rem; font-weight: 600;
  text-decoration: none; cursor: pointer;
  transition: all 0.2s;
}
.btn-outline-purple:hover { background: rgba(104,35,255,0.2); border-color: rgba(104,35,255,0.5); }

/* ── Animations ── */
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
}
.fade-in { animation: fadeIn 0.45s ease both; }
.slide-in { animation: fadeIn 0.5s ease both; }

/* ── Responsive ── */
@media (max-width: 1024px) {
  .charts-row { grid-template-columns: 1fr; }
}
@media (max-width: 768px) {
  .dashboard-container { padding: 1rem; }
  .welcome-content { flex-direction: column; text-align: center; }
  .stats-grid { grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); }
}
@media (max-width: 576px) {
  .stats-grid { grid-template-columns: 1fr 1fr; }
  .section-header { flex-direction: column; align-items: flex-start; gap: 0.5rem; }
}
</style>