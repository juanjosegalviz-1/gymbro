import { Activity, BarChart3, BookOpen, Dumbbell, Home, ListChecks } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'

const navigation = [
  { to: '/', label: 'Inicio', icon: Home, end: true },
  { to: '/routines', label: 'Rutinas', icon: ListChecks },
  { to: '/exercises', label: 'Ejercicios', icon: BookOpen },
  { to: '/progress', label: 'Progreso', icon: BarChart3 },
]

export function AppShell() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <NavLink to="/" className="brand" aria-label="GYMBRO inicio">
          GYMBRO
        </NavLink>
        <nav className="side-nav" aria-label="Navegacion principal">
          <NavLink to="/routines" className={({ isActive }) => `nav-main ${isActive ? 'active' : ''}`}>
            <Dumbbell size={21} /> Entrenar
          </NavLink>
          {navigation.slice(1).map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Icon size={20} /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-status">
          <Activity size={18} />
          <div><strong>Modo personal</strong><span>Datos sincronizados</span></div>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>

      <nav className="bottom-nav" aria-label="Navegacion movil">
        {navigation.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => isActive ? 'active' : ''}>
            <Icon size={21} /> <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
