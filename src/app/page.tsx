import { getFleetStatus, getDashboardStats } from '@/lib/fleet'
import FleetTable from './components/FleetTable'
import { Activity, AlertTriangle, CheckCircle, Car, HandCoins, Key, Wrench } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const data = await getFleetStatus()
  const stats = await getDashboardStats()

  return (
    <>
      <header className="header">
        <div>
          <h1>Dashboard Operativo</h1>
          <p>Visión general de la flota de NewRoad</p>
        </div>
      </header>

      <div className="grid-stats">
        <div className="stat-card">
          <div className="stat-icon">
            <Car size={24} />
          </div>
          <div className="stat-info">
            <h3>{stats.totalActive}</h3>
            <p>Vehículos Activos</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">
            <Key size={24} />
          </div>
          <div className="stat-info">
            <h3>{stats.disponibles}</h3>
            <p>Disponibles (En Base)</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--brand-blue-light)', color: 'var(--brand-blue)' }}>
            <HandCoins size={24} />
          </div>
          <div className="stat-info">
            <h3>{stats.alquilados}</h3>
            <p>Alquilados (En Cliente)</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red">
            <Wrench size={24} />
          </div>
          <div className="stat-info">
            <h3>{stats.enTaller}</h3>
            <p>En Taller / No Aptos</p>
          </div>
        </div>
      </div>

      <div className="grid-stats" style={{ marginTop: '-1rem' }}>
        <div className="stat-card">
          <div className="stat-icon green">
            <CheckCircle size={24} />
          </div>
          <div className="stat-info">
            <h3>{stats.ok}</h3>
            <p>Services al Día</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--status-alerta-bg)', color: 'var(--status-alerta)' }}>
            <Activity size={24} />
          </div>
          <div className="stat-info">
            <h3>{stats.alert}</h3>
            <p>Alertas de Mantenimiento</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red">
            <AlertTriangle size={24} />
          </div>
          <div className="stat-info">
            <h3>{stats.overdue}</h3>
            <p>Servicios Vencidos</p>
          </div>
        </div>
      </div>

      <section className="dashboard fade-in">
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--text-main)' }}>Próximos Servicios</h2>
        <FleetTable vehicles={data} hideUpload />
      </section>
    </>
  )
}
