import { defineStore } from 'pinia';
import api from '@/services/api';

export const useDashboardStore = defineStore('dashboard', {
    state: () => ({
        stats: [
            { title: 'Total Employees', value: 0, icon: 'fas fa-users', color: '#2563eb', trend: 12 },
            { title: 'Present Today', value: 0, icon: 'fas fa-clock', color: '#10b981', trend: 8 },
            { title: 'On Leave', value: 0, icon: 'fas fa-calendar-alt', color: '#f59e0b', trend: -5 },
            { title: 'Departments', value: 0, icon: 'fas fa-building', color: '#8b5cf6', trend: 0 }
        ],
        recentActivities: [],
        loading: false
    }),

    getters: {
        getStats: (state) => state.stats,
        getRecentActivities: (state) => state.recentActivities
    },

    actions: {
        async fetchStats() {
            this.loading = true;
            try {
                const response = await api.get('/dashboard/stats');
                if (response.data && response.data.data) {
                    this.stats = response.data.data.stats || this.stats;
                }
            } catch (error) {
                console.error('Error fetching dashboard stats:', error);
                // Use mock data if API fails (for development)
                this.stats = [
                    { title: 'Total Employees', value: 156, icon: 'fas fa-users', color: '#2563eb', trend: 12 },
                    { title: 'Present Today', value: 142, icon: 'fas fa-clock', color: '#10b981', trend: 8 },
                    { title: 'On Leave', value: 8, icon: 'fas fa-calendar-alt', color: '#f59e0b', trend: -5 },
                    { title: 'Departments', value: 6, icon: 'fas fa-building', color: '#8b5cf6', trend: 0 }
                ];
            } finally {
                this.loading = false;
            }
        },

        async fetchRecentActivities() {
            try {
                const response = await api.get('/dashboard/recent-activities');
                this.recentActivities = response.data.data || [];
            } catch (error) {
                console.error('Error fetching recent activities:', error);
                // Mock data for development
                this.recentActivities = [
                    {
                        type: 'employee',
                        icon: 'fas fa-user-plus',
                        user: 'John Doe',
                        action: 'was added as Software Engineer',
                        time: '2 minutes ago'
                    },
                    {
                        type: 'leave',
                        icon: 'fas fa-calendar-check',
                        user: 'Jane Smith',
                        action: 'requested annual leave',
                        time: '15 minutes ago'
                    },
                    {
                        type: 'attendance',
                        icon: 'fas fa-clock',
                        user: 'Mike Johnson',
                        action: 'checked in late',
                        time: '1 hour ago'
                    }
                ];
            }
        }
    }
});