// @ts-nocheck
import { db } from '@/lib/db'
import NuevoMantenimientoBtn from './NuevoMantenimientoBtn'

export const dynamic = 'force-dynamic'

export default async function MantenimientosPage() {
    const mantenimientos = await db.mantenimiento.findMany({
        orderBy: { fecha: 'desc' },
        include: {
            vehiculo: true
        }
    })

    const vehiculos = await db.vehiculo.findMany({ select: { patente: true }, where: { estado: 'activo' } })

    return (
        <>
            <header className="header">
                <div>
                    <h1>Historial de Servicios</h1>
                    <p>Registro inmutable de mantenimientos, reparaciones y gastos de la flota.</p>
                </div>
                <NuevoMantenimientoBtn vehiculos={vehiculos} />
            </header>

            <section className="fade-in">
                <div className="card table-container">
                    <table className="styled-table">
                        <thead>
                            <tr>
                                <th>Fecha</th>
                                <th>Vehículo</th>
                                <th>Tipo de Servicio</th>
                                <th>Kilometraje</th>
                                <th>Proveedor</th>
                                <th>Costo</th>
                            </tr>
                        </thead>
                        <tbody>
                            {mantenimientos.length === 0 && (
                                <tr><td colSpan={6} style={{ textAlign: 'center' }} className="text-muted">No hay eventos registrados.</td></tr>
                            )}
                            {mantenimientos.map((m: any) => (
                                <tr key={m.id}>
                                    <td>{new Date(m.fecha).toLocaleDateString()}</td>
                                    <td><strong>{m.patente}</strong> <br /> <small className="text-muted">{m.vehiculo?.modelo}</small></td>
                                    <td>{m.tipo} <br /><small className="text-muted">{m.descripcion}</small></td>
                                    <td>{m.kilometraje.toLocaleString()} KM</td>
                                    <td>{m.proveedor || '-'}</td>
                                    <td>{m.costo ? `$${m.costo.toLocaleString()}` : '-'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </>
    )
}
