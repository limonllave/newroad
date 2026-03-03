import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(req: Request) {
    try {
        const data = await req.json()
        const mantenimiento = await db.mantenimiento.create({
            data: {
                patente: data.patente.toUpperCase(),
                tipo: data.tipo,
                descripcion: data.descripcion,
                kilometraje: Number(data.kilometraje),
                fecha: new Date(data.fecha),
                costo: data.costo ? Number(data.costo) : null,
                proveedor: data.proveedor || null
            }
        })

        // Auto-update PlanService if this was a Service Programado
        // By searching the next open pending service closest to the mileage and setting it to realized
        if (data.tipo.toLowerCase().includes('mantenimiento') || data.tipo.toLowerCase().includes('service')) {
            const pendingPlan = await db.planService.findFirst({
                where: { patente: data.patente.toUpperCase(), fecha_realizado: null },
                orderBy: { km_objetivo_service: 'asc' }
            })
            if (pendingPlan) {
                await db.planService.update({
                    where: { id: pendingPlan.id },
                    data: { fecha_realizado: new Date(data.fecha), km_realizado: Number(data.kilometraje) }
                })
            }
        }

        return NextResponse.json({ success: true, mantenimiento })
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
