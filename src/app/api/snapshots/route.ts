import { NextResponse } from 'next/server'
import { addSnapshot } from '@/lib/fleet'

export async function POST(req: Request) {
    try {
        const body = await req.json()
        const { patente, kilometraje, fechaSnapshot } = body

        if (!patente || kilometraje == null || !fechaSnapshot) {
            return NextResponse.json({ error: 'Faltan parámetros' }, { status: 400 })
        }

        const snapshot = await addSnapshot(patente, Number(kilometraje), new Date(fechaSnapshot))

        return NextResponse.json({ success: true, snapshot })
    } catch (error: any) {
        if (error.code === 'P2002') {
            return NextResponse.json({ error: 'Snapshot duplicado para la fecha y patente.' }, { status: 400 })
        }
        return NextResponse.json({ error: error.message }, { status: 400 })
    }
}
