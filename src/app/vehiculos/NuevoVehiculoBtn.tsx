'use client'

import React, { useState } from 'react'
import Modal from '../components/Modal'
import { Plus } from 'lucide-react'

export default function NuevoVehiculoBtn() {
    const [isOpen, setIsOpen] = useState(false)
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setLoading(true)
        const formData = new FormData(e.currentTarget)
        const data = Object.fromEntries(formData.entries())

        try {
            const resp = await fetch('/api/vehiculos', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            })
            const resData = await resp.json()
            if (resData.error) {
                alert(`Error: ${resData.error}`)
            } else {
                alert('Vehículo creado correctamente.')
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
                Nuevo Vehículo
            </button>

            <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Registrar Vehículo Nuevo">
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Patente (Sin espacios)</label>
                        <input type="text" name="patente" className="form-control" placeholder="AA123BB" required />
                    </div>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <div className="form-group" style={{ flex: 1 }}>
                            <label>Marca</label>
                            <input type="text" name="marca" className="form-control" placeholder="Toyota" required />
                        </div>
                        <div className="form-group" style={{ flex: 1 }}>
                            <label>Modelo</label>
                            <input type="text" name="modelo" className="form-control" placeholder="Hilux" required />
                        </div>
                    </div>
                    <div className="form-group">
                        <label>Año</label>
                        <input type="number" name="anio" className="form-control" placeholder="2023" min="1990" max="2030" required />
                    </div>
                    <div className="form-group">
                        <label>Conductor Asignado (Opcional)</label>
                        <input type="text" name="conductor" className="form-control" placeholder="Nombre completo" />
                    </div>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <div className="form-group" style={{ flex: 1 }}>
                            <label>Email Conductor</label>
                            <input type="email" name="mail" className="form-control" placeholder="correo@ejemplo.com" />
                        </div>
                        <div className="form-group" style={{ flex: 1 }}>
                            <label>Precio Compra Inicial (Opcional)</label>
                            <input type="number" name="precio_compra" className="form-control" placeholder="25000000" min="0" />
                        </div>
                    </div>

                    <div className="modal-footer" style={{ margin: '-1.5rem', marginTop: '1rem' }}>
                        <button type="button" className="btn btn-secondary" onClick={() => setIsOpen(false)}>Cancelar</button>
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? 'Guardando...' : 'Crear Vehículo'}
                        </button>
                    </div>
                </form>
            </Modal>
        </>
    )
}
