import { db } from '@/lib/db'
import { getFleetStatus } from '@/lib/fleet'
import { Activity, Car, CheckCircle, Clock, DollarSign, TrendingUp, Wallet } from 'lucide-react'
import Link from 'next/link'

export default async function VehiculoDetail(props: { params: Promise<{ patente: string }> }) {
    const params = await props.params;
    const decodedPatente = decodeURIComponent(params.patente).toUpperCase()

    const fleet = await getFleetStatus()
    const detail = fleet.find(v => v.patente === decodedPatente)

    if (!detail) {
        return (
            <div className="container" style={{ textAlign: 'center', marginTop: '4rem' }}>
                <h2>Vehículo No Encontrado</h2>
                <p>La patente {decodedPatente} no está registrada o está inactiva.</p>
                <Link href="/vehiculos" className="btn btn-secondary" style={{ marginTop: '1rem' }}>Volver</Link>
            </div>
        )
    }

    const totalCostos = detail.historialMantenimientos.reduce((acc, m) => acc + (m.costo || 0), 0)
    const totalIngresos = detail.historialAlquileres.reduce((acc, a) => {
        const start = new Date(a.fechaInicio)
        const end = a.fechaFin ? new Date(a.fechaFin) : new Date()
        const diffTime = Math.abs(end.getTime() - start.getTime())
        const diffMonths = Math.max(1, diffTime / (1000 * 60 * 60 * 24 * 30))
        return acc + (diffMonths * a.valorMensual)
    }, 0)

    const beneficioNeto = totalIngresos - totalCostos
    const roiPhone = detail.precioCompra ? ((beneficioNeto / detail.precioCompra) * 100).toFixed(1) : 'N/D'

    return (
        <>
            <header className="header" style={{ marginBottom: '1.5rem' }}>
                <div>
                    <Link href="/vehiculos" style={{ textDecoration: 'none', color: 'var(--brand-blue)', fontWeight: 600, fontSize: '0.85rem' }}>← Volver a Flota</Link>
                    <h1 style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        Reporte de Vehículo
                        <span className="badge badge-sin_asignar" style={{ fontSize: '1rem' }}>{detail.patente}</span>
                    </h1>
                    <p>{detail.marca} {detail.modelo} | Operado por {detail.conductor || 'N/D'}</p>
                </div>
            </header>

            <div className="grid-stats">
                <div className="stat-card">
                    <div className="stat-icon"><Car size={24} /></div>
                    <div className="stat-info">
                        <h3 style={{ fontSize: '1.5rem' }}>{detail.kmActual?.toLocaleString() || '0'} KM</h3>
                        <p>Kilometraje Actual</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className={`stat-icon ${detail.proximoService?.estado === 'OK' ? 'green' : detail.proximoService?.estado === 'VENCIDO' ? 'red' : ''}`}>
                        {detail.proximoService?.estado === 'OK' ? <CheckCircle size={24} /> : <Activity size={24} />}
                    </div>
                    <div className="stat-info">
                        <h3 style={{ fontSize: '1.2rem' }}>
                            {detail.proximoService ? detail.proximoService.tipoService : 'Sin planes'}
                        </h3>
                        <p>Próximo Service ({detail.proximoService?.kmRestantes.toLocaleString() || 0} KM rest)</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon"><Clock size={24} /></div>
                    <div className="stat-info">
                        <h3 style={{ fontSize: '1.2rem' }}>
                            {detail.alquilerActual ? 'Alquilado' : 'Disponible'}
                        </h3>
                        <p>{detail.alquilerActual ? `Contratado por ${detail.alquilerActual.cliente}` : 'Apto o en Planta'}</p>
                    </div>
                </div>
            </div>

            <h2 style={{ fontSize: '1.25rem', marginTop: '2.5rem', marginBottom: '1rem', color: 'var(--brand-blue)' }}>Rendimiento Financiero</h2>
            <div className="grid-stats">
                <div className="stat-card">
                    <div className="stat-icon green"><DollarSign size={24} /></div>
                    <div className="stat-info">
                        <h3 style={{ fontSize: '1.5rem' }}>${totalIngresos.toLocaleString(undefined, { maximumFractionDigits: 0 })}</h3>
                        <p>Ingresos Brutos (Alquileres)</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon red"><Wallet size={24} /></div>
                    <div className="stat-info">
                        <h3 style={{ fontSize: '1.5rem' }}>${totalCostos.toLocaleString(undefined, { maximumFractionDigits: 0 })}</h3>
                        <p>Total en Mantenimientos</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon"><TrendingUp size={24} /></div>
                    <div className="stat-info">
                        <h3 style={{ fontSize: '1.5rem', color: beneficioNeto >= 0 ? 'var(--status-ok)' : 'var(--status-vencido)' }}>
                            ${beneficioNeto.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                        </h3>
                        <p>Beneficio Operativo Neto</p>
                    </div>
                </div>
                {detail.precioCompra && (
                    <div className="stat-card">
                        <div className="stat-icon" style={{ background: 'var(--brand-blue-light)', color: 'var(--brand-blue)' }}><Activity size={24} /></div>
                        <div className="stat-info">
                            <h3 style={{ fontSize: '1.5rem' }}>{roiPhone}%</h3>
                            <p>ROI Acumulado</p>
                        </div>
                    </div>
                )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginTop: '2.5rem' }}>
                <div className="card">
                    <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Historial de Mantenimientos</h2>
                    {detail.historialMantenimientos.length === 0 ? (
                        <p className="text-muted">No existen eventos históricos registrados.</p>
                    ) : (
                        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                            {detail.historialMantenimientos.map(m => (
                                <li key={m.id} style={{ padding: '0.75rem 0', borderBottom: '1px solid var(--border-color)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <strong style={{ color: 'var(--brand-blue)' }}>{m.tipo}</strong>
                                        <span className="text-muted" style={{ fontSize: '0.85rem' }}>{new Date(m.fecha).toLocaleDateString()}</span>
                                    </div>
                                    <p style={{ fontSize: '0.9rem', margin: '0.25rem 0' }}>{m.descripcion}</p>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', gap: '1rem' }}>
                                        <span>KM: {m.kilometraje.toLocaleString()}</span>
                                        <span>{m.proveedor || ''}</span>
                                        {m.costo && <span>${m.costo.toLocaleString()}</span>}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div className="card">
                    <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Informática y Documentación</h2>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                        <li style={{ padding: '0.75rem 0', borderBottom: '1px solid var(--border-color)' }}>
                            <strong>Email del responsable corporativo:</strong> <br />
                            <span className="text-muted">{detail.mail || 'No asignado'}</span>
                        </li>
                        <li style={{ padding: '0.75rem 0', borderBottom: '1px solid var(--border-color)' }}>
                            <strong>Última actualización de Telemetría (Snapshot):</strong> <br />
                            <span className="text-muted">{detail.fechaUltimoSnapshot ? new Date(detail.fechaUltimoSnapshot).toLocaleString() : 'No existen cargas para este vehículo'}</span>
                        </li>
                        <li style={{ padding: '0.75rem 0', borderBottom: '1px solid var(--border-color)' }}>
                            <strong>Calificación para la renta comercial según políticas de estado NewRoad:</strong> <br />
                            {detail.proximoService?.estado === 'VENCIDO' || detail.proximoService?.estado === 'ALERTA' ? (
                                <span className="badge badge-vencido" style={{ marginTop: '0.5rem' }}>Rechazado (Riesgo Técnico)</span>
                            ) : <span className="badge badge-ok" style={{ marginTop: '0.5rem' }}>Garantizado Comercial (Apto)</span>}
                        </li>
                    </ul>
                </div>
            </div>
        </>
    )
}
