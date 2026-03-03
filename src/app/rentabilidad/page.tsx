import { getFleetStatus } from '@/lib/fleet'
import { Ban, HandCoins } from 'lucide-react'
import NuevoAlquilerBtn from './NuevoAlquilerBtn'

export const dynamic = 'force-dynamic'

export default async function AlquileresPage() {
    const data = await getFleetStatus()
    const rentData = data.filter(d => d.alquilerActual !== null)
    const availableData = data.filter(d => d.alquilerActual === null)

    return (
        <>
            <header className="header">
                <div>
                    <h1>Unidades de Negocio (Rentabilidad)</h1>
                    <p>Supervisa los contratos activos y la disponibilidad comercial de la flota.</p>
                </div>
                <NuevoAlquilerBtn vehiculos={availableData} />
            </header>

            <section className="fade-in">
                <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--brand-blue)' }}>Unidades Alquiladas ({rentData.length})</h2>
                <div className="card table-container" style={{ marginBottom: '3rem' }}>
                    <table className="styled-table">
                        <thead>
                            <tr>
                                <th>Vehículo</th>
                                <th>Cliente</th>
                                <th>Fecha Inicio</th>
                                <th>Valor Mensual</th>
                            </tr>
                        </thead>
                        <tbody>
                            {rentData.length === 0 ? (
                                <tr><td colSpan={4} className="text-muted" style={{ textAlign: 'center' }}>No hay alquileres activos.</td></tr>
                            ) : rentData.map((v) => (
                                <tr key={v.patente}>
                                    <td><strong>{v.patente}</strong> <br /> <small className="text-muted">{v.marca} {v.modelo}</small></td>
                                    <td>{v.alquilerActual!.cliente}</td>
                                    <td>{new Date(v.alquilerActual!.fechaInicio).toLocaleDateString()}</td>
                                    <td style={{ color: 'var(--status-ok)', fontWeight: 600 }}>${v.alquilerActual!.valorMensual.toLocaleString()} ARS</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--brand-blue)' }}>Disponibles para Alquilar ({availableData.length})</h2>
                <div className="card table-container">
                    <table className="styled-table">
                        <thead>
                            <tr>
                                <th>Vehículo</th>
                                <th>Estado Vehículo</th>
                                <th>Estado de Services</th>
                                <th>Acción</th>
                            </tr>
                        </thead>
                        <tbody>
                            {availableData.length === 0 ? (
                                <tr><td colSpan={4} className="text-muted" style={{ textAlign: 'center' }}>Todos los vehículos están contratados.</td></tr>
                            ) : availableData.map((v) => {
                                const cantRent = v.proximoService?.estado === 'VENCIDO' || v.proximoService?.estado === 'ALERTA';
                                return (
                                    <tr key={v.patente}>
                                        <td><strong>{v.patente}</strong> <br /> <small className="text-muted">{v.marca} {v.modelo}</small></td>
                                        <td><span className="badge badge-sin_asignar">{v.estadoVehiculo}</span></td>
                                        <td>
                                            {cantRent ? (
                                                <span className="badge badge-vencido">No Apto</span>
                                            ) : (
                                                <span className="badge badge-ok">Apto para Rentar</span>
                                            )}
                                        </td>
                                        <td>
                                            <button className="btn btn-notify" disabled={cantRent}>
                                                <HandCoins size={14} style={{ marginRight: '6px' }} />
                                                Elaborar Contrato
                                            </button>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </section>
        </>
    )
}
