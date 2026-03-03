// @ts-nocheck
import { db } from './db'

export type ServiceStatus = 'OK' | 'ALERTA' | 'VENCIDO' | 'SIN_ASIGNAR'

export interface FleetVehicleDetail {
    patente: string
    marca: string
    modelo: string
    conductor: string
    mail: string
    estadoVehiculo: string
    kmActual: number | null
    fechaUltimoSnapshot: Date | null
    proximoService: {
        id: number
        tipoService: string
        kmObjetivo: number
        kmRestantes: number
        estado: ServiceStatus
    } | null
    historialMantenimientos: {
        id: number
        tipo: string
        descripcion: string | null
        kilometraje: number
        fecha: Date
        costo: number | null
        proveedor: string | null
    }[]
    alquilerActual: {
        id: number
        cliente: string
        fechaInicio: Date
        fechaFin: Date | null
        valorMensual: number
    } | null
    historialAlquileres: {
        id: number
        cliente: string
        fechaInicio: Date
        fechaFin: Date | null
        valorMensual: number
    }[]
    precioCompra: number | null
}

export function calculateStatus(kmRestantes: number): ServiceStatus {
    if (kmRestantes < 0) return 'VENCIDO'
    if (kmRestantes <= 2500) return 'ALERTA'
    return 'OK'
}

export async function getFleetStatus(): Promise<FleetVehicleDetail[]> {
    const vehiculos = await db.vehiculo.findMany({
        where: { estado: 'activo' },
        include: {
            snapshots: {
                orderBy: { fecha_snapshot: 'desc' },
                take: 1,
            },
            planes: {
                where: { fecha_realizado: null },
                orderBy: { km_objetivo_service: 'asc' },
            },
            mantenimientos: {
                orderBy: { fecha: 'desc' }
            },
            alquileres: {
                orderBy: { fecha_inicio: 'desc' }
            }
        },
    })

    return vehiculos.map((v) => {
        const lastSnapshot = v.snapshots[0]
        const kmActual = lastSnapshot?.kilometraje ?? null

        let proximoService = null

        if (kmActual !== null && v.planes.length > 0) {
            // Find the next service where km_objetivo >= kmActual
            const pendingPlanes = v.planes
            let nextPlan = pendingPlanes.find((p) => p.km_objetivo_service >= kmActual)

            // If all are below current KM, pick the one with lowest km_objetivo (most overdue)
            if (!nextPlan) {
                nextPlan = pendingPlanes[0] // Because it's ordered by km_objetivo_service asc
            }

            if (nextPlan) {
                const kmRestantes = nextPlan.km_objetivo_service - kmActual
                proximoService = {
                    id: nextPlan.id,
                    tipoService: nextPlan.tipo_service,
                    kmObjetivo: nextPlan.km_objetivo_service,
                    kmRestantes,
                    estado: calculateStatus(kmRestantes),
                }
            }
        }

        // Find active rent (either no end date or end date in the future)
        const activeRent = v.alquileres?.find(a => !a.fecha_fin || new Date(a.fecha_fin) >= new Date()) || null;

        return {
            patente: v.patente,
            marca: v.marca,
            modelo: v.modelo,
            conductor: v.conductor,
            mail: v.mail,
            estadoVehiculo: v.estado,
            precioCompra: v.precio_compra,
            kmActual,
            fechaUltimoSnapshot: lastSnapshot?.fecha_snapshot ?? null,
            proximoService,
            historialMantenimientos: v.mantenimientos,
            historialAlquileres: v.alquileres.map(a => ({
                id: a.id,
                cliente: a.cliente,
                fechaInicio: a.fecha_inicio,
                fechaFin: a.fecha_fin,
                valorMensual: a.valor_mensual
            })),
            alquilerActual: activeRent ? {
                id: activeRent.id,
                cliente: activeRent.cliente,
                fechaInicio: activeRent.fecha_inicio,
                fechaFin: activeRent.fecha_fin,
                valorMensual: activeRent.valor_mensual
            } : null
        }
    })
}

export async function getDashboardStats() {
    const status = await getFleetStatus();

    let okCount = 0;
    let alertCount = 0;
    let overdueCount = 0;
    let sinAsignarCount = 0;

    let alquilados = 0;
    let enTaller = 0; // VENCIDO o ALERTA (Considerados en prevención / taller)
    let disponibles = 0;

    status.forEach(v => {
        const st = v.proximoService?.estado;
        if (st === 'OK') okCount++;
        else if (st === 'ALERTA') alertCount++;
        else if (st === 'VENCIDO') overdueCount++;
        else sinAsignarCount++;

        if (v.alquilerActual) {
            alquilados++;
        } else if (st === 'VENCIDO' || st === 'ALERTA') {
            enTaller++;
        } else {
            disponibles++;
        }
    });

    return {
        totalActive: status.length,
        ok: okCount,
        alert: alertCount,
        overdue: overdueCount,
        sinAsignar: sinAsignarCount,
        alquilados,
        enTaller,
        disponibles
    }
}

// Logic to process a single snapshot upload with rules
export async function addSnapshot(patente: string, kilometraje: number, fechaSnapshot: Date) {
    // Validate if vehiculo exists
    const vehiculo = await db.vehiculo.findUnique({
        where: { patente },
        include: { snapshots: { orderBy: { fecha_snapshot: 'desc' }, take: 1 } }
    })

    if (!vehiculo) {
        throw new Error(`Vehículo con patente ${patente} no encontrado.`)
    }

    // Business rule: Mileage shouldn't decrease
    if (vehiculo.snapshots.length > 0) {
        const lastKm = vehiculo.snapshots[0].kilometraje
        if (kilometraje < lastKm) {
            throw new Error(`Inconsistencia: El kilometraje de ${patente} (${kilometraje}) es menor al último registrado (${lastKm}).`)
        }
    }

    // Upsert the snapshot based on duplicate unique rule (patente, fecha)
    // If the logic just fails on unique constraint, we can let Prisma throw
    // Or handle gracefully.
    const snapshot = await db.snapshotKilometraje.create({
        data: {
            patente,
            kilometraje,
            fecha_snapshot: fechaSnapshot
        }
    })

    return snapshot
}
