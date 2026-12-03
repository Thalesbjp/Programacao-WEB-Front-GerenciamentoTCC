<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import {
  LayoutDashboard,
  FileText,
  GraduationCap,
  Users,
  BookOpen,
  Building2,
  Landmark,
  Menu,
  X,
  Sun,
  Moon,
  Home,
  ChevronRight
} from 'lucide-vue-next'
import { useTheme } from '@/composables/useTheme'
import uflaLogo from '@/assets/images/ufla-logo.png'

const route = useRoute()
const sidebarOpen = ref(false)
const { isDark, toggleTheme } = useTheme()

const navGroups = [
  {
    label: 'Principal',
    items: [
      { to: '/', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/tccs', label: 'Gestão de TCCs', icon: FileText }
    ]
  },
  {
    label: 'Estrutura Acadêmica',
    items: [
      { to: '/alunos', label: 'Alunos', icon: GraduationCap },
      { to: '/professores', label: 'Professores', icon: Users },
      { to: '/cursos', label: 'Cursos', icon: BookOpen },
      { to: '/departamentos', label: 'Departamentos', icon: Building2 },
      { to: '/unidades-academicas', label: 'Unidades Acadêmicas', icon: Landmark }
    ]
  }
]

const currentTitle = computed(() => route.meta?.title || 'Gestão de TCCs')

function closeSidebar() {
  sidebarOpen.value = false
}
</script>

<template>
  <div class="app-shell">
    <!-- Overlay mobile -->
    <div
      v-if="sidebarOpen"
      class="sidebar-overlay"
      @click="closeSidebar"
    />

    <!-- Sidebar -->
    <aside :class="['sidebar', { 'sidebar--open': sidebarOpen }]">
      <div class="sidebar__brand">
        <router-link to="/" class="sidebar__logo-link" @click="closeSidebar">
          <img
            :src="uflaLogo"
            alt="Universidade Federal de Lavras"
            class="sidebar__logo-img"
          />
        </router-link>
        <div class="sidebar__brand-row">
          <div class="sidebar__brand-text">
            <strong>Gestão de TCCs</strong>
            <span>Painel Acadêmico</span>
          </div>
          <button
            class="sidebar__close-btn"
            aria-label="Fechar menu"
            @click="closeSidebar"
          >
            <X :size="18" />
          </button>
        </div>
      </div>

      <nav class="sidebar__nav">
        <div
          v-for="group in navGroups"
          :key="group.label"
          class="sidebar__group"
        >
          <p class="sidebar__group-label">{{ group.label }}</p>
          <router-link
            v-for="item in group.items"
            :key="item.to"
            :to="item.to"
            class="sidebar__link"
            active-class="sidebar__link--active"
            :exact="item.to === '/'"
            @click="closeSidebar"
          >
            <component :is="item.icon" :size="18" />
            <span>{{ item.label }}</span>
          </router-link>
        </div>
      </nav>

      <div class="sidebar__footer">
        <div class="sidebar__meta">
          <span class="status-dot" />
          <span>Vue.js + Django REST</span>
        </div>
        <small>Marco Antonio &amp; Thales Maia</small>
      </div>
    </aside>

    <!-- Conteúdo principal -->
    <div class="main-area">
      <header class="topbar">
        <div class="topbar__left">
          <button
            class="topbar__menu-btn"
            aria-label="Abrir menu"
            @click="sidebarOpen = true"
          >
            <Menu :size="20" />
          </button>
          <!-- Trilha de navegação: o título da página fica só no cabeçalho de cada view -->
          <nav class="breadcrumb" aria-label="Trilha de navegação">
            <router-link to="/" class="breadcrumb__link">
              <Home :size="15" />
              <span>Início</span>
            </router-link>
            <ChevronRight :size="14" class="breadcrumb__sep" aria-hidden="true" />
            <span class="breadcrumb__current" aria-current="page">{{ currentTitle }}</span>
          </nav>
        </div>

        <div class="topbar__right">
          <button
            class="theme-toggle"
            :aria-label="isDark ? 'Ativar tema claro' : 'Ativar tema escuro'"
            :title="isDark ? 'Tema claro' : 'Tema escuro'"
            @click="toggleTheme"
          >
            <Sun v-if="isDark" :size="18" />
            <Moon v-else :size="18" />
          </button>
        </div>
      </header>

      <main class="main-content">
        <slot />
      </main>
    </div>
  </div>
</template>

<style scoped>
.app-shell {
  display: flex;
  min-height: 100vh;
}

.sidebar-overlay {
  display: none;
}

.sidebar {
  width: var(--sidebar-width);
  background: var(--bg-sidebar);
  color: var(--text-inverse);
  display: flex;
  flex-direction: column;
  position: fixed;
  inset: 0 auto 0 0;
  z-index: 40;
  border-right: 1px solid var(--sidebar-border);
  transition: transform 220ms ease;
}

.sidebar__brand {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 22px 20px 18px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

/* Versão do logo adaptada para fundo escuro (faixa marinho clareada),
   já que a sidebar é escura nos dois temas. */
.sidebar__logo-link {
  display: block;
  padding: 2px 4px;
  border-radius: var(--radius-sm);
  transition: opacity var(--transition-fast);
}

.sidebar__logo-link:hover {
  opacity: 0.85;
}

.sidebar__logo-img {
  display: block;
  width: 100%;
  height: auto;
}

.sidebar__brand-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.sidebar__brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.25;
  padding-left: 10px;
  border-left: 3px solid var(--color-accent);
}

.sidebar__brand-text strong {
  font-size: 0.95rem;
  font-weight: 700;
  color: #ffffff;
}

.sidebar__brand-text span {
  font-size: 0.72rem;
  color: #94a3b8;
}

.sidebar__close-btn {
  display: none;
  margin-left: auto;
  background: transparent;
  border: none;
  color: #cbd5e1;
  cursor: pointer;
}

.sidebar__nav {
  flex: 1;
  padding: 20px 14px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.sidebar__group-label {
  font-size: 0.68rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #64748b;
  padding: 0 12px;
  margin-bottom: 8px;
}

.sidebar__link {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 10px 12px;
  border-radius: var(--radius-md);
  color: #cbd5e1;
  font-size: 0.875rem;
  font-weight: 500;
  margin-bottom: 3px;
  transition: all var(--transition-fast);
}

.sidebar__link:hover {
  background: var(--bg-sidebar-hover);
  color: #ffffff;
}

.sidebar__link--active {
  background: var(--bg-sidebar-active);
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(0, 97, 160, 0.35);
}

.sidebar__footer {
  padding: 16px 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.sidebar__meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.78rem;
  color: #e2e8f0;
  font-weight: 500;
}

.sidebar__footer small {
  font-size: 0.72rem;
  color: #64748b;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #10b981;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.25);
}

.main-area {
  flex: 1;
  margin-left: var(--sidebar-width);
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.topbar {
  height: var(--topbar-height);
  background: var(--bg-surface);
  border-bottom: 1px solid var(--border-color);
  transition: background-color 200ms ease, border-color 200ms ease;
  padding: 0 28px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  position: sticky;
  top: 0;
  z-index: 20;
}

.topbar__right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.theme-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-color);
  background: var(--bg-surface);
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.theme-toggle:hover {
  background: var(--bg-surface-hover);
  color: var(--text-primary);
}

.theme-toggle:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.topbar__left {
  display: flex;
  align-items: center;
  gap: 14px;
}

.topbar__menu-btn {
  display: none;
  background: transparent;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  padding: 6px;
  cursor: pointer;
  color: var(--text-primary);
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.85rem;
  min-width: 0;
}

.breadcrumb__link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--text-secondary);
  padding: 4px 6px;
  margin-left: -6px;
  border-radius: var(--radius-sm);
  transition: color var(--transition-fast), background-color var(--transition-fast);
}

.breadcrumb__link:hover {
  color: var(--color-primary-text);
  background: var(--bg-surface-hover);
}

.breadcrumb__sep {
  color: var(--text-muted);
  flex-shrink: 0;
}

.breadcrumb__current {
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.main-content {
  padding: 28px;
  flex: 1;
  max-width: 1440px;
  width: 100%;
  margin: 0 auto;
}

@media (max-width: 1024px) {
  .sidebar {
    transform: translateX(-100%);
  }

  .sidebar--open {
    transform: translateX(0);
  }

  .sidebar__close-btn {
    display: inline-flex;
  }

  .sidebar-overlay {
    display: block;
    position: fixed;
    inset: 0;
    background: var(--bg-overlay);
    backdrop-filter: blur(2px);
    z-index: 35;
  }

  .main-area {
    margin-left: 0;
  }

  .topbar__menu-btn {
    display: inline-flex;
  }

  .topbar {
    padding: 0 16px;
  }

  .main-content {
    padding: 18px 16px;
  }
}
</style>
