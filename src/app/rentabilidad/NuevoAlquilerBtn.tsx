'use client'

import React, { useState } from 'react'
import Modal from '../components/Modal'
import { Plus } from 'lucide-react'

export default function NuevoAlquilerBtn({ vehiculos }: { vehiculos: { patente: string }[] }) {
    const [isOpen, setIsOpen] = useState(false)
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setLoading(true)
        const formData = new FormData(e.currentTarget)
        const data = Object.fromEntries(formData.entries())

        try {
            const resp = await fetch('/api/alquileres', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            })
            const resData = await resp.json()
            if (resData.error) {
                alert(`Error: ${resData.error}`)
            } else {
                alert('Contrato generado exitosamente.')
                setIsOpen(false)
                window.location.reload()
            }
        } catch (err: any) {
            alert(err.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <>
            <button className="btn btn-primary" onClick={() => setIsOpen(true)}>
                <Plus size={18} />
                Apertura de Contrato
            </button>

            <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Nuevo Contrato de Rentabilidad">
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Vehículo a Contratar</label>
                        <select name="patente" className="form-control" required>
                            <option value="">Seleccione un vehículo libre</option>
                            {vehiculos.map(v => <option key={v.patente} value={v.patente}>{v.patente}</option>)}
                        </select>
                        <small style={{ color: 'var(--text-muted)' }}>*Solo se muestran los vehículos no asignados y libres de fallos.</small>
                    </div>
                    <div className="form-group">
                        <label>Compañía / Cliente Contratista</label>
                        <input type="text" name="cliente" className="form-control" placeholder="Ej: TechCorp S.A." required />
                    </div>

                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <div className="form-group" style={{ flex: 1 }}>
                            <label>Fecha del Inicio de Contrato</label>
                            <input type="date" name="fecha_inicio" className="form-control" defaultValue={new Date().toISOString().split('T')[0]} required />
                        </div>
                        <div className="form-group" style={{ flex: 1 }}>
                            <label>Fecha de Fin (Opcional)</label>
                            <input type="date" name="fecha_fin" className="form-control" />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Valor de renta mensual (ARS)</label>
                        <input type="number" name="valor_mensual" className="form-control" placeholder="1000000" min="0" required />
                    </div>

                    <div className="modal-footer" style={{ margin: '-1.5rem', marginTop: '1rem' }}>
                        <button type="button" className="btn btn-secondary" onClick={() => setIsOpen(false)}>Cancelar</button>
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? 'Activando...' : 'Formalizar Contrato'}
                        </button>
                    </div>
                </form>
            </Modal>
        </>
    )
}
