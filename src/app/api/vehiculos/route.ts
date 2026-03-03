// @ts-nocheck
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(req: Request) {
    try {
        const data = await req.json()
        const vehiculo = await db.vehiculo.create({
            data: {
                patente: data.patente.toUpperCase(),
                marca: data.marca,
                modelo: data.modelo,
                anio: Number(data.anio),
                conductor: data.conductor,
                mail: data.mail,
                estado: 'activo',
                precio_compra: data.precio_compra ? Number(data.precio_compra) : null
            }
        })
        return NextResponse.json({ success: true, vehiculo })
    } catch (error: any) {
        if (error.code === 'P2002') return NextResponse.json({ error: 'La patente ya existe.' }, { status: 400 })
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
