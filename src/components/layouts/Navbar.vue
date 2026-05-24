<template>
  <nav class="navbar">
    <div class="navbar-container">
      <div class="navbar-left">
        <button class="menu-toggle" @click="$emit('toggle-sidebar')">
          <i class="fas fa-bars"></i>
        </button>
        <div class="page-title">{{ currentPage }}</div>
      </div>

      <div class="navbar-right">
        <div class="search-box">
          <i class="fas fa-search search-icon"></i>
          <input
            type="text" class="search-input" placeholder="Search..."
            v-model="searchQuery" @keyup.enter="handleSearch"
          />
        </div>

        <div class="nav-actions">
          <button class="action-btn" @click="showNotifications = !showNotifications">
            <i class="fas fa-bell"></i>
            <span class="notification-badge">3</span>
          </button>

          <button class="action-btn" @click="showMessages = !showMessages">
            <i class="fas fa-envelope"></i>
          </button>

          <div class="user-dropdown">
            <button class="avatar-btn" @click="toggleUserMenu">
              <div class="user-avatar-small">{{ userInitials }}</div>
              <span class="avatar-name">{{ auth.userName }}</span>
              <i class="fas fa-chevron-down av-chev"></i>
            </button>

            <div class="dropdown-menu" v-if="showUserMenu" v-click-outside="closeUserMenu">
              <div class="dropdown-header">
                <div class="dh-avatar">{{ userInitials }}</div>
                <div class="dropdown-user-info">
                  <div class="dropdown-user-name">{{ auth.userName }}</div>
                  <div class="dropdown-user-email">{{ auth.userEmail }}</div>
                </div>
              </div>
              <div class="dropdown-divider"></div>
              <router-link to="/profile" class="dropdown-item" @click="closeUserMenu">
                <i class="fas fa-user"></i><span>Profile</span>
              </router-link>
              <router-link to="/settings" class="dropdown-item" @click="closeUserMenu">
                <i class="fas fa-cog"></i><span>Settings</span>
              </router-link>
              <div class="dropdown-divider"></div>
              <a href="#" class="dropdown-item danger" @click.prevent="handleLogout">
                <i class="fas fa-sign-out-alt"></i><span>Logout</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { toast } from 'vue3-toastify'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const searchQuery = ref('')
const showUserMenu = ref(false)
const showNotifications = ref(false)
const showMessages = ref(false)

const userInitials = computed(() =>
  auth.userName.split(' ').map(w => w[0]).join('').toUpperCase().substring(0, 2)
)

const currentPage = computed(() => {
  const path = route.path
  if (path === '/dashboard') return 'Dashboard'
  if (path.includes('/employees')) return 'Employee Management'
  if (path.includes('/departments')) return 'Department Management'
  if (path.includes('/positions')) return 'Position Management'
  return 'HRM System'
})

const toggleUserMenu = () => { showUserMenu.value = !showUserMenu.value }
const closeUserMenu = () => { showUserMenu.value = false }

const handleSearch = () => {
  if (searchQuery.value.trim()) {
    router.push({ path: '/employees', query: { search: searchQuery.value } })
    searchQuery.value = ''
  }
}

const handleLogout = async () => {
  await auth.logout()
  toast.success('Logged out successfully')
}

const vClickOutside = {
  mounted: (el, binding) => {
    el.clickOutsideEvent = (event) => {
      if (!(el === event.target || el.contains(event.target))) binding.value()
    }
    document.addEventListener('click', el.clickOutsideEvent)
  },
  unmounted: (el) => {
    document.removeEventListener('click', el.clickOutsideEvent)
  },
}
</script>

<style scoped>
.navbar {
  position: sticky; top: 0; z-index: 100;
  height: 60px;
  background: rgba(10, 10, 20, 0.85);
  backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
  border-bottom: 1px solid rgba(104, 35, 255, 0.15);
}

.navbar-container {
  height: 100%; padding: 0 1.5rem;
  display: flex; align-items: center; justify-content: space-between; gap: 1rem;
}

.navbar-left { display: flex; align-items: center; gap: 1rem; }

.menu-toggle {
  width: 36px; height: 36px;
  background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08);
  border-radius: 9px; color: rgba(255,255,255,0.55); cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  font-size: 0.9rem; transition: all 0.2s;
}
.menu-toggle:hover { background: rgba(104,35,255,0.2); color: #c5a3ff; border-color: rgba(104,35,255,0.4); }

.page-title {
  font-size: 0.92rem; font-weight: 700;
  background: linear-gradient(135deg, #a47bff, #40c8da);
  -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
}

.navbar-right { display: flex; align-items: center; gap: 0.75rem; }

.search-box { position: relative; }
.search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: rgba(255,255,255,0.3); font-size: 0.8rem; }
.search-input {
  width: 220px; padding: 0.45rem 1rem 0.45rem 2.2rem;
  background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08);
  border-radius: 9px; color: white; font-size: 0.82rem; outline: none; transition: all 0.25s;
}
.search-input:focus { background: rgba(104,35,255,0.1); border-color: rgba(104,35,255,0.5); width: 260px; }
.search-input::placeholder { color: rgba(255,255,255,0.3); }

.nav-actions { display: flex; align-items: center; gap: 0.5rem; }

.action-btn {
  position: relative; width: 36px; height: 36px;
  background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08);
  border-radius: 9px; color: rgba(255,255,255,0.5); cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  font-size: 0.88rem; transition: all 0.2s;
}
.action-btn:hover { background: rgba(104,35,255,0.2); color: #c5a3ff; border-color: rgba(104,35,255,0.4); }

.notification-badge {
  position: absolute; top: -4px; right: -4px;
  background: linear-gradient(135deg, #6823ff, #4f0fdb);
  color: white; font-size: 0.58rem; font-weight: 700;
  width: 16px; height: 16px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  border: 2px solid #0a0a14;
}

.user-dropdown { position: relative; }

.avatar-btn {
  display: flex; align-items: center; gap: 8px;
  padding: 0.3rem 0.65rem 0.3rem 0.3rem;
  background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08);
  border-radius: 10px; cursor: pointer; transition: all 0.2s;
}
.avatar-btn:hover { background: rgba(104,35,255,0.15); border-color: rgba(104,35,255,0.4); }

.user-avatar-small {
  width: 28px; height: 28px;
  background: linear-gradient(135deg, #6823ff, #13707f);
  border-radius: 7px; display: flex; align-items: center; justify-content: center;
  font-weight: 700; color: white; font-size: 0.72rem;
}
.avatar-name { font-size: 0.8rem; font-weight: 500; color: rgba(255,255,255,0.7); white-space: nowrap; }
.av-chev { font-size: 0.6rem; color: rgba(255,255,255,0.3); }

.dropdown-menu {
  position: absolute; top: calc(100% + 8px); right: 0;
  width: 260px;
  background: #12121f; border: 1px solid rgba(104,35,255,0.2);
  border-radius: 14px; overflow: hidden;
  animation: dropIn 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}
@keyframes dropIn {
  from { opacity: 0; transform: translateY(-6px); }
  to   { opacity: 1; transform: translateY(0); }
}

.dropdown-header {
  padding: 1rem; display: flex; align-items: center; gap: 0.75rem;
  background: rgba(104,35,255,0.08);
}
.dh-avatar {
  width: 38px; height: 38px; flex-shrink: 0;
  background: linear-gradient(135deg, #6823ff, #13707f);
  border-radius: 10px; display: flex; align-items: center; justify-content: center;
  font-weight: 700; color: white; font-size: 0.85rem;
}
.dropdown-user-name { font-weight: 600; color: rgba(255,255,255,0.9); font-size: 0.87rem; }
.dropdown-user-email { font-size: 0.75rem; color: rgba(255,255,255,0.4); margin-top: 2px; }

.dropdown-divider { height: 1px; background: rgba(255,255,255,0.06); }

.dropdown-item {
  display: flex; align-items: center; gap: 0.75rem;
  padding: 0.65rem 1rem; color: rgba(255,255,255,0.6);
  text-decoration: none; font-size: 0.84rem; transition: all 0.2s;
  border: none; background: none; cursor: pointer; width: 100%;
}
.dropdown-item i { width: 16px; font-size: 0.88rem; }
.dropdown-item:hover { background: rgba(104,35,255,0.15); color: #c5a3ff; }
.dropdown-item.danger { color: rgba(248,113,113,0.75); }
.dropdown-item.danger:hover { background: rgba(239,68,68,0.1); color: #f87171; }

@media (max-width: 768px) {
  .menu-toggle { display: flex; }
  .search-box { display: none; }
  .page-title { display: none; }
  .avatar-name { display: none; }
}
</style>