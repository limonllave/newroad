import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(req: Request) {
    try {
        const { patente, tipoService, kmActual, estado, usuarioEmisor } = await req.json()

        // Validate inputs
        if (!patente || !tipoService || kmActual == null || !estado || !usuarioEmisor) {
            return NextResponse.json({ error: 'Faltan parámetros' }, { status: 400 })
        }

        // Check last notification for this vehicle and this service type
        const lastLog = await db.registroNotificacion.findFirst({
            where: {
                patente,
                tipo_service: tipoService
            },
            orderBy: { fecha_envio: 'desc' }
        })

        if (lastLog && lastLog.estado === estado) {
            return NextResponse.json(
                { error: 'Ya se envió notificación para este estado y service.' },
                { status: 400 }
            )
        }

        // Insert log
        const newLog = await db.registroNotificacion.create({
            data: {
                patente,
                tipo_service: tipoService,
                km_actual: Number(kmActual),
                estado,
                usuario_emisor: usuarioEmisor
            }
        })

        // (In reality, send email here via SMTP/SendGrid, etc.)

        return NextResponse.json({ success: true, log: newLog })
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
