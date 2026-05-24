import { defineStore } from 'pinia';
import api from '@/services/api';
import router from '@/router';

export const useAuthStore = defineStore('auth', {
    state: () => ({
        user: JSON.parse(localStorage.getItem('user') || 'null'),
        token: localStorage.getItem('token') || null,
        loading: false
    }),

    getters: {
        isAuthenticated: (state) => !!state.token,
        isAdmin: (state) => state.user?.role === 'admin',
        userName: (state) => state.user?.name || 'User',
        userEmail: (state) => state.user?.email || ''
    },

    actions: {
        async login(credentials) {
            this.loading = true;
            
            try {
                // --- 1. បិទកូដហៅទៅ Backend ពិតប្រាកដសិន ---
                // const response = await api.post('/login', credentials);
                
                // --- 2. បង្កើតទិន្នន័យសន្មត (Mock Data) សម្រាប់ធ្វើ UI ---
                const response = {
                    data: {
                        token: "mock-jwt-token-for-ui-testing",
                        user: { id: 1, name: "Admin User", email: credentials.email || "admin@example.com" }
                    }
                };
                
                // កូដផ្នែកខាងក្រោមរក្សាទុកដដែលទាំងអស់ មិនបាច់ដូរទេ ចុចទៅនឹងរត់ទៅ Dashboard ភ្លាម
                this.token = response.data.token;
                this.user = response.data.user;
                
                localStorage.setItem('token', response.data.token);
                localStorage.setItem('user', JSON.stringify(response.data.user));
                
                router.push('/dashboard');
                return { success: true };
            } catch (error) {
                const message = error.response?.data?.message || 'Login failed';
                return { success: false, message };
            } finally {
                this.loading = false;
            }
        },

        async logout() {
            try {
                if (this.token) {
                    await api.post('/logout');
                }
            } catch (error) {
                console.error('Logout error:', error);
            } finally {
                this.token = null;
                this.user = null;
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                router.push('/login');
            }
        },

        async fetchUser() {
            if (!this.token) return;
            
            try {
                const response = await api.get('/user');
                this.user = response.data.user;
                localStorage.setItem('user', JSON.stringify(response.data.user));
            } catch (error) {
                console.error('Error fetching user:', error);
                this.logout();
            }
        }
    }
});