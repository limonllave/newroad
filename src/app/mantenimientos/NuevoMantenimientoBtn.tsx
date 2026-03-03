'use client'

import React, { useState } from 'react'
import Modal from '../components/Modal'
import { Plus } from 'lucide-react'

export default function NuevoMantenimientoBtn({ vehiculos }: { vehiculos: { patente: string }[] }) {
    const [isOpen, setIsOpen] = useState(false)
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setLoading(true)
        const formData = new FormData(e.currentTarget)
        const data = Object.fromEntries(formData.entries())

        try {
            const resp = await fetch('/api/mantenimientos', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            })
            const resData = await resp.json()
            if (resData.error) {
                alert(`Error: ${resData.error}`)
            } else {
                alert('Mantenimiento registrado.')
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
            <button className="btn btn-primary" style={{ backgroundColor: 'var(--brand-blue)' }} onClick={() => setIsOpen(true)}>
                <Plus size={18} />
                Registrar Evento
            </button>

            <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Registrar Mantenimiento o Evento">
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Vehículo (Patente)</label>
                        <select name="patente" className="form-control" required>
                            <option value="">Seleccione un vehículo</option>
                            {vehiculos.map(v => <option key={v.patente} value={v.patente}>{v.patente}</option>)}
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Tipo de Evento</label>
                        <select name="tipo" className="form-control" required>
                            <option value="Service Programado">Service Programado</option>
                            <option value="Reparación Mecánica">Reparación Mecánica</option>
                            <option value="Cambio Neumáticos">Cambio de Neumáticos</option>
                            <option value="Siniestro">Siniestro/Choque</option>
                            <option value="Batería">Cambio de Batería</option>
                            <option value="Inspección VTV">Inspección VTV</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Descripción detallada</label>
                        <textarea name="descripcion" className="form-control" placeholder="Ej: Cambio de filtro de aceite y revisión general" rows={3}></textarea>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <div className="form-group" style={{ flex: 1 }}>
                            <label>Kilometraje Actual</label>
                            <input type="number" name="kilometraje" className="form-control" placeholder="Ej: 54000" min="0" required />
                        </div>
                        <div className="form-group" style={{ flex: 1 }}>
                            <label>Fecha de Ejecución</label>
                            <input type="date" name="fecha" className="form-control" defaultValue={new Date().toISOString().split('T')[0]} required />
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <div className="form-group" style={{ flex: 1 }}>
                            <label>Costo Asociado (ARS)</label>
                            <input type="number" name="costo" className="form-control" placeholder="0" min="0" />
                        </div>
                        <div className="form-group" style={{ flex: 1 }}>
                            <label>Proveedor/Taller</label>
                            <input type="text" name="proveedor" className="form-control" placeholder="Taller Oficial" />
                        </div>
                    </div>

                    <div className="modal-footer" style={{ margin: '-1.5rem', marginTop: '1rem' }}>
                        <button type="button" className="btn btn-secondary" onClick={() => setIsOpen(false)}>Cancelar</button>
                        <button type="submit" className="btn btn-primary" style={{ backgroundColor: 'var(--brand-blue)' }} disabled={loading}>
                            {loading ? 'Guardando...' : 'Guardar Evento'}
                        </button>
                    </div>
                </form>
            </Modal>
        </>
    )
}
