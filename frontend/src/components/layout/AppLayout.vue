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
  Moon
} from 'lucide-vue-next'
import { useTheme } from '@/composables/useTheme'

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
const currentSubtitle = computed(() => route.meta?.subtitle || '')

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
        <div class="sidebar__logo">
          <GraduationCap :size="22" />
        </div>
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
          <div>
            <h1 class="topbar__title">{{ currentTitle }}</h1>
            <p v-if="currentSubtitle" class="topbar__subtitle">{{ currentSubtitle }}</p>
          </div>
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
          <router-link to="/tccs" class="btn btn-primary btn-sm">
            <FileText :size="15" />
            <span>Gerenciar TCCs</span>
          </router-link>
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
  height: var(--topbar-height);
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.sidebar__logo {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: linear-gradient(135deg, #6366f1, #4f46e5);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  flex-shrink: 0;
}

.sidebar__brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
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
  box-shadow: 0 4px 12px rgba(79, 70, 229, 0.35);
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

.topbar__title {
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--text-primary);
  line-height: 1.2;
}

.topbar__subtitle {
  font-size: 0.78rem;
  color: var(--text-secondary);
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
