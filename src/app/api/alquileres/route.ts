// @ts-nocheck
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(req: Request) {
    try {
        const data = await req.json()
        const alquiler = await db.alquiler.create({
            data: {
                patente: data.patente.toUpperCase(),
                cliente: data.cliente,
                fecha_inicio: new Date(data.fecha_inicio),
                fecha_fin: data.fecha_fin ? new Date(data.fecha_fin) : null,
                valor_mensual: Number(data.valor_mensual)
            }
        })
        return NextResponse.json({ success: true, alquiler })
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
