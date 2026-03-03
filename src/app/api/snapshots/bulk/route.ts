import { NextResponse } from 'next/server'
import { addSnapshot } from '@/lib/fleet'
import { db } from '@/lib/db'

export async function POST(req: Request) {
    try {
        const { snapshots } = await req.json() // Expecting an array of { patente, kilometraje, fechaSnapshot }

        if (!Array.isArray(snapshots) || snapshots.length === 0) {
            return NextResponse.json({ error: 'Lista de snapshots vacía o inválida.' }, { status: 400 })
        }

        const resultados = []
        const errores = []

        for (const snap of snapshots) {
            try {
                if (!snap.patente || snap.kilometraje == null || !snap.fechaSnapshot) {
                    throw new Error('Datos incompletos')
                }
                const created = await addSnapshot(snap.patente, Number(snap.kilometraje), new Date(snap.fechaSnapshot))
                resultados.push(created)
            } catch (e: any) {
                if (e.code === 'P2002') {
                    errores.push(`[${snap.patente}] Snapshot duplicado en esta fecha.`)
                } else {
                    errores.push(`[${snap.patente}] ${e.message}`)
                }
            }
        }

        return NextResponse.json({
            success: true,
            procesados: resultados.length,
            errores
        })
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
