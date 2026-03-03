'use client'

import { FleetVehicleDetail } from '@/lib/fleet'
import { RefreshCw, Upload, AlertCircle, CheckCircle, Clock } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'

export default function FleetTable({ vehicles, hideUpload }: { vehicles: FleetVehicleDetail[], hideUpload?: boolean }) {
    const [loading, setLoading] = useState(false)
    const [notifyLoading, setNotifyLoading] = useState<string | null>(null)

    const handleNotify = async (v: FleetVehicleDetail) => {
        if (!v.proximoService) return
        setNotifyLoading(v.patente)
        try {
            const res = await fetch('/api/notify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    patente: v.patente,
                    tipoService: v.proximoService.tipoService,
                    kmActual: v.kmActual,
                    estado: v.proximoService.estado,
                    usuarioEmisor: 'admin_operador' // simulated
                })
            })
            const data = await res.json()
            if (data.error) alert(`Error: ${data.error}`)
            else alert('Notificación registrada exitosamente.')
        } catch (e: any) {
            alert(`Fallo en red: ${e.message}`)
        } finally {
            setNotifyLoading(null)
        }
    }

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return
        setLoading(true)

        // Simplistic CSV Parser
        const reader = new FileReader()
        reader.onload = async (evt) => {
            const text = evt.target?.result as string
            // naive CSV read (patente,kilometraje,fecha)
            const lines = text.split('\n').filter(l => l.trim() !== '')
            lines.shift() // remove header assuming CSV has header

            const snapshots = lines.map(l => {
                const [patente, km, date] = l.split(',')
                return {
                    patente: patente?.trim(),
                    kilometraje: parseInt(km?.trim() || '0', 10),
                    fechaSnapshot: date?.trim() || new Date().toISOString()
                }
            })

            const res = await fetch('/api/snapshots/bulk', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ snapshots })
            })
            const data = await res.json()
            if (data.error) alert(`Error de carga: ${data.error}`)
            else {
                alert(`Carga exitosa: ${data.procesados} procesados. Errores: ${data.errores.length}`)
                window.location.reload()
            }
            setLoading(false)
        }
        reader.readAsText(file)
    }

    return (
        <div className="card table-container">
            {!hideUpload && (
                <div className="toolbar">
                    <h2>Unidades Activas ({vehicles.length})</h2>
                    <div className="actions">
                        <label className="btn btn-secondary">
                            {loading ? <RefreshCw className="spin" size={16} /> : <Upload size={16} />}
                            <span>Cargar Snapshot (CSV)</span>
                            <input type="file" accept=".csv" onChange={handleUpload} style={{ display: 'none' }} />
                        </label>
                    </div>
                </div>
            )}

            <table className="styled-table">
                <thead>
                    <tr>
                        <th>Vehículo</th>
                        <th>KM Actual</th>
                        <th>Último Snapshot</th>
                        <th>Próximo Service</th>
                        <th>KM Restante</th>
                        <th>Estado</th>
                        <th>Acción</th>
                    </tr>
                </thead>
                <tbody>
                    {vehicles.map((v) => {
                        const hasService = v.proximoService !== null
                        const st = v.proximoService?.estado

                        return (
                            <tr key={v.patente} className="fade-in">
                                <td>
                                    <Link href={`/vehiculos/${v.patente}`} style={{ color: 'var(--brand-blue)', textDecoration: 'none' }}>
                                        <strong style={{ textDecoration: 'underline' }}>{v.patente}</strong>
                                    </Link>
                                    <br />
                                    <small className="text-muted">{v.marca} {v.modelo}</small>
                                </td>
                                <td>{v.kmActual !== null ? v.kmActual.toLocaleString() : 'N/D'}</td>
                                <td>
                                    {v.fechaUltimoSnapshot ? new Date(v.fechaUltimoSnapshot).toLocaleDateString() : 'N/D'}
                                </td>
                                <td>
                                    {hasService ? (
                                        <>
                                            {v.proximoService!.tipoService} <br />
                                            <small className="text-muted">Meta: {v.proximoService!.kmObjetivo.toLocaleString()} KM</small>
                                        </>
                                    ) : <span className="text-muted">Ninguno asignado</span>}
                                </td>
                                <td>
                                    {hasService ? (
                                        <span style={{ fontWeight: '500' }}>{v.proximoService!.kmRestantes.toLocaleString()}</span>
                                    ) : '-'}
                                </td>
                                <td>
                                    {hasService ? (
                                        <span className={`badge badge-${st?.toLowerCase()}`}>
                                            {st === 'OK' && <CheckCircle size={14} />}
                                            {st === 'ALERTA' && <Clock size={14} />}
                                            {st === 'VENCIDO' && <AlertCircle size={14} />}
                                            {st}
                                        </span>
                                    ) : (
                                        <span className="badge badge-sin_asignar">Sin Asignar</span>
                                    )}
                                </td>
                                <td>
                                    <button
                                        disabled={!hasService || (st === 'OK')}
                                        className="btn btn-notify"
                                        onClick={() => handleNotify(v)}
                                    >
                                        {notifyLoading === v.patente ? '...' : 'Notificar'}
                                    </button>
                                </td>
                            </tr>
                        )
                    })}
                </tbody>
            </table>
        </div>
    )
}
