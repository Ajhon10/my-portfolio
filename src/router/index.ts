import { useUserStore } from '@/stores/user'
import { Role } from '@/types'
import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
	history: createWebHistory(import.meta.env.BASE_URL),
	scrollBehavior(to, from, savedPosition) {
		if (savedPosition) return savedPosition
		if (to.query.project && from.path === '/') return false
		if (to.name === 'admin-dynamic-settings' && from.name === to.name) return false
		const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
		if (to.hash) {
			return { el: to.hash, behavior }
		}
		return { top: 0, behavior }
	},
	routes: [
		{ path: '/forgot-password', component: () => import('@/views/ForgotPasswordView.vue') },
		{ path: '/reset-password', component: () => import('@/views/ResetPasswordView.vue') },
		{ path: '/photography', name: 'photography', component: () => import('@/views/PhotographyView.vue') },
		{
			path: '/admin/photography',
			name: 'admin-photography',
			component: () => import('@/views/admin/PhotographyCmsView.vue'),
			meta: { requiresAuth: true },
		},
		{
			path: '/',
			name: 'home',
			component: () => import('@/views/HomeView.vue'),
			meta: { requiresAuth: false },
		},
		{ path: '/shop', name: 'shop', component: () => import('@/views/ShopView.vue') },
		{ path: '/shop/:id', name: 'shop-product', component: () => import('@/views/ShopProductView.vue') },
		{
			path: '/admin/shop',
			name: 'admin-shop',
			component: () => import('@/views/admin/ShopCmsView.vue'),
			meta: { requiresAuth: true },
		},
		{
			path: '/gears',
			name: 'gears',
			component: () => import('@/views/GearsView.vue'),
			meta: { requiresAuth: false },
		},
		{
			path: '/projects',
			redirect: { path: '/', hash: '#projects' },
			meta: { requiresAuth: false },
		},
		{
			path: '/projects/:slug',
			redirect: (to) => ({ path: '/', query: { project: String(to.params.slug) }, hash: '#projects' }),
			meta: { requiresAuth: false },
		},
		{
			path: '/login',
			name: 'login',
			component: () => import('@/views/LoginView.vue'),
			meta: { requiresAuth: false },
		},
		{
			path: '/client',
			redirect: '/client/portal',
			meta: { requiresAuth: true, requiresClient: true },
		},
		{
			path: '/client/portal',
			name: 'client-portal',
			component: () => import('@/views/ClientPortalView.vue'),
			meta: { requiresAuth: true, requiresClient: true },
		},
		{
			path: '/admin',
			redirect: '/admin/dashboard',
			meta: { requiresAuth: true },
		},
		{
			path: '/admin/dashboard',
			name: 'admin-dashboard',
			component: () => import('@/views/admin/DashboardView.vue'),
			meta: { requiresAuth: true },
		},
		{
			path: '/admin/projects',
			name: 'admin-projects',
			component: () => import('@/views/admin/ProjectsCmsView.vue'),
			meta: { requiresAuth: true },
		},
		{
			path: '/admin/gears',
			name: 'admin-gears',
			component: () => import('@/views/admin/GearsCmsView.vue'),
			meta: { requiresAuth: true },
		},
		{
			path: '/admin/tech-stack',
			name: 'admin-tech-stack',
			component: () => import('@/views/admin/TechStackCmsView.vue'),
			meta: { requiresAuth: true },
		},
		{
			path: '/admin/experience',
			name: 'admin-experience',
			component: () => import('@/views/admin/ExperienceCmsView.vue'),
			meta: { requiresAuth: true },
		},
		{
			path: '/admin/certifications',
			name: 'admin-certifications',
			component: () => import('@/views/admin/CertificationsCmsView.vue'),
			meta: { requiresAuth: true },
		},
		{
			path: '/admin/client-requests',
			name: 'admin-client-requests',
			component: () => import('@/views/admin/ClientRequestsView.vue'),
			meta: { requiresAuth: true },
		},
		{
			path: '/admin/chatbot',
			name: 'admin-chatbot',
			component: () => import('@/views/admin/ChatbotKbView.vue'),
			meta: { requiresAuth: true },
		},
		{
			path: '/admin/site-content',
			redirect: { name: 'admin-dynamic-settings', query: { section: 'branding' } },
		},
		{
			path: '/admin/dynamic-settings',
			name: 'admin-dynamic-settings',
			component: () => import('@/views/admin/DynamicSettingsView.vue'),
			meta: { requiresAuth: true },
		},
		{
			path: '/admin/users',
			name: 'admin-users',
			component: () => import('@/views/admin/UsersView.vue'),
			meta: { requiresAuth: true, requiresOwner: true },
		},
		{
			path: '/admin/profile',
			name: 'admin-profile',
			component: () => import('@/views/admin/ProfileView.vue'),
			meta: { requiresAuth: true },
		},
		{
			path: '/:pathMatch(.*)*',
			redirect: '/',
		},
	],
})

router.beforeEach(async (to) => {
	if (!to.meta.requiresAuth) return true

	const userStore = useUserStore()
	const token = localStorage.getItem('portfolio_token')
	if (!token) {
		return { path: '/login', query: { redirect: to.fullPath } }
	}

	if (!userStore.isAuthenticated) {
		const ok = await userStore.whoAmI()
		if (!ok) {
			return { path: '/login', query: { redirect: to.fullPath } }
		}
	}

	if (to.meta.requiresOwner && userStore.user?.role !== Role.OWNER) {
		return { path: '/admin/dashboard' }
	}

	if (to.meta.requiresClient && userStore.user?.role !== Role.CLIENT) {
		return { path: '/admin/dashboard' }
	}

	if (to.path.startsWith('/admin') && userStore.user?.role === Role.CLIENT) {
		return { path: '/client/portal' }
	}

	return true
})

export default router
