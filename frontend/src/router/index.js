import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'dashboard',
    component: () => import('@/views/DashboardView.vue'),
    meta: { title: 'Dashboard' }
  },
  {
    path: '/tccs',
    name: 'tccs',
    component: () => import('@/views/TccsView.vue'),
    meta: { title: 'Gestão de TCCs' }
  },
  {
    path: '/alunos',
    name: 'alunos',
    component: () => import('@/views/AlunosView.vue'),
    meta: { title: 'Alunos' }
  },
  {
    path: '/professores',
    name: 'professores',
    component: () => import('@/views/ProfessoresView.vue'),
    meta: { title: 'Professores' }
  },
  {
    path: '/cursos',
    name: 'cursos',
    component: () => import('@/views/CursosView.vue'),
    meta: { title: 'Cursos' }
  },
  {
    path: '/departamentos',
    name: 'departamentos',
    component: () => import('@/views/DepartamentosView.vue'),
    meta: { title: 'Departamentos' }
  },
  {
    path: '/unidades-academicas',
    name: 'unidades',
    component: () => import('@/views/UnidadesView.vue'),
    meta: { title: 'Unidades Acadêmicas' }
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.afterEach((to) => {
  document.title = to.meta?.title
    ? `${to.meta.title} — Gestão de TCCs`
    : 'Gestão de TCCs'
})

export default router
