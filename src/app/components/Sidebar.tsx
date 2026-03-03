'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, CarFront, Wrench, Settings, LogOut, HandCoins } from 'lucide-react'

export default function Sidebar() {
    const pathname = usePathname()

    const links = [
        { label: 'Dashboard', href: '/', icon: LayoutDashboard },
        { label: 'Vehículos', href: '/vehiculos', icon: CarFront },
        { label: 'Historial Servicios', href: '/mantenimientos', icon: Wrench },
        { label: 'Rentabilidad (Alquileres)', href: '/rentabilidad', icon: HandCoins },
    ]

    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <div className="brand-logo">
                    New<span>road</span>
                </div>
            </div>

            <nav className="sidebar-nav">
                {links.map((link) => {
                    const Icon = link.icon
                    const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href))

                    return (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={`nav-item ${isActive ? 'active' : ''}`}
                        >
                            <Icon size={20} />
                            <span>{link.label}</span>
                        </Link>
                    )
                })}
            </nav>

            <div style={{ marginTop: 'auto', padding: '1rem', borderTop: '1px solid var(--border-color)' }}>
                <Link href="#" className="nav-item">
                    <Settings size={20} />
                    <span>Configuración</span>
                </Link>
                <Link href="#" className="nav-item" style={{ color: 'var(--brand-red)' }}>
                    <LogOut size={20} />
                    <span>Cerrar Sesión</span>
                </Link>
            </div>
        </aside>
    )
}
