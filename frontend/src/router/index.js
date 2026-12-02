import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'dashboard',
    component: () => import('@/views/DashboardView.vue'),
    meta: { title: 'Dashboard', subtitle: 'Visão geral e indicadores acadêmicos' }
  },
  {
    path: '/tccs',
    name: 'tccs',
    component: () => import('@/views/TccsView.vue'),
    meta: { title: 'Gestão de TCCs', subtitle: 'Cadastro, pesquisa, status e arquivos PDF' }
  },
  {
    path: '/alunos',
    name: 'alunos',
    component: () => import('@/views/AlunosView.vue'),
    meta: { title: 'Alunos', subtitle: 'Listagem, busca e cadastro de estudantes' }
  },
  {
    path: '/professores',
    name: 'professores',
    component: () => import('@/views/ProfessoresView.vue'),
    meta: { title: 'Professores', subtitle: 'Docentes orientadores e membros de banca' }
  },
  {
    path: '/cursos',
    name: 'cursos',
    component: () => import('@/views/CursosView.vue'),
    meta: { title: 'Cursos', subtitle: 'Cursos de graduação e códigos institucionais' }
  },
  {
    path: '/departamentos',
    name: 'departamentos',
    component: () => import('@/views/DepartamentosView.vue'),
    meta: { title: 'Departamentos', subtitle: 'Departamentos vinculados às unidades acadêmicas' }
  },
  {
    path: '/unidades-academicas',
    name: 'unidades',
    component: () => import('@/views/UnidadesView.vue'),
    meta: { title: 'Unidades Acadêmicas', subtitle: 'Escolas, faculdades e institutos' }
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
