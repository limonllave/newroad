// @ts-nocheck
import pkg from '@prisma/client'
const { PrismaClient } = pkg

const prisma = new PrismaClient()

async function main() {
    await prisma.alquiler.deleteMany()
    await prisma.mantenimiento.deleteMany()
    await prisma.snapshotKilometraje.deleteMany()
    await prisma.planService.deleteMany()
    await prisma.registroNotificacion.deleteMany()
    await prisma.vehiculo.deleteMany()

    await prisma.vehiculo.create({
        data: {
            patente: 'AA123BB',
            marca: 'Toyota',
            modelo: 'Hilux',
            anio: 2022,
            conductor: 'Juan Pérez',
            mail: 'juanperez@ejemplo.com',
            estado: 'activo',
            precio_compra: 35000000,
            snapshots: {
                create: [
                    { kilometraje: 45000, fecha_snapshot: new Date('2025-10-01T10:00:00Z') },
                    { kilometraje: 48500, fecha_snapshot: new Date() }
                ]
            },
            planes: {
                create: [
                    { tipo_service: 'Mantenimiento 40K', km_objetivo_service: 40000, fecha_realizado: new Date('2025-05-01T10:00:00Z'), km_realizado: 40100 },
                    { tipo_service: 'Mantenimiento 50K', km_objetivo_service: 50000 },
                    { tipo_service: 'Mantenimiento 60K', km_objetivo_service: 60000 },
                ]
            },
            mantenimientos: {
                create: [
                    { tipo: 'Service Programado', descripcion: 'Service oficial 40.000km', kilometraje: 40100, fecha: new Date('2025-05-01T10:00:00Z'), costo: 150000, proveedor: 'Toyota Oficial' },
                    { tipo: 'Cambio Neumáticos', descripcion: 'Cambio de 4 cubiertas Bridgestone', kilometraje: 42000, fecha: new Date('2025-07-15T09:00:00Z'), costo: 800000, proveedor: 'Neumáticos San Martín' }
                ]
            },
            alquileres: {
                create: [
                    { cliente: 'TechCorp S.A.', fecha_inicio: new Date('2025-02-01T08:00:00Z'), valor_mensual: 1200000 },
                    { cliente: 'AeroLink', fecha_inicio: new Date('2024-01-01T08:00:00Z'), fecha_fin: new Date('2024-12-31T08:00:00Z'), valor_mensual: 900000 }
                ]
            }
        }
    })

    await prisma.vehiculo.create({
        data: {
            patente: 'AC987ZZ',
            marca: 'Ford',
            modelo: 'Ranger',
            anio: 2023,
            conductor: 'María Gómez',
            mail: 'mariag@ejemplo.com',
            estado: 'activo',
            precio_compra: 42000000,
            snapshots: {
                create: [
                    { kilometraje: 68000, fecha_snapshot: new Date() }
                ]
            },
            planes: {
                create: [
                    { tipo_service: 'Mantenimiento 60K', km_objetivo_service: 60000, fecha_realizado: new Date('2025-01-01T10:00:00Z'), km_realizado: 60500 },
                    { tipo_service: 'Mantenimiento 70K', km_objetivo_service: 70000 },
                ]
            },
            mantenimientos: {
                create: [
                    { tipo: 'Pastillas de Freno', descripcion: 'Cambio pastillas delanteras', kilometraje: 60500, fecha: new Date('2025-01-01T10:00:00Z'), costo: 95000, proveedor: 'Taller Los Amigos' }
                ]
            },
            // Note: This truck is in alert mode, and NOT rented yet. Shows as unavailable per logic.
        }
    })

    await prisma.vehiculo.create({
        data: {
            patente: 'AE555XX',
            marca: 'Volkswagen',
            modelo: 'Amarok',
            anio: 2021,
            conductor: 'Carlos Díaz',
            mail: 'carlos@ejemplo.com',
            estado: 'activo',
            precio_compra: 28000000,
            snapshots: {
                create: [
                    { kilometraje: 102000, fecha_snapshot: new Date() }
                ]
            },
            planes: {
                create: [
                    { tipo_service: 'Mantenimiento 90K', km_objetivo_service: 90000, fecha_realizado: new Date('2024-11-01T10:00:00Z'), km_realizado: 91000 },
                    { tipo_service: 'Mantenimiento 100K', km_objetivo_service: 100000 },
                ]
            },
            mantenimientos: {
                create: [
                    { tipo: 'Batería', descripcion: 'Cambio de batería Moura', kilometraje: 95000, fecha: new Date('2025-02-10T11:00:00Z'), costo: 120000, proveedor: 'Baterías Centro' }
                ]
            },
            alquileres: {
                create: [
                    { cliente: 'Minería del Sur', fecha_inicio: new Date('2024-05-01T08:00:00Z'), valor_mensual: 1550000 }
                ]
            }
        }
    })

    await prisma.vehiculo.create({
        data: {
            patente: 'AF111WW',
            marca: 'Chevrolet',
            modelo: 'S10',
            anio: 2022,
            conductor: 'Analía Rossi',
            mail: 'ana@ejemplo.com',
            estado: 'activo',
            planes: {
                create: [
                    { tipo_service: 'Mantenimiento 10K', km_objetivo_service: 10000 }
                ]
            }
        }
    })

    console.log("Database seeded successfully with histories & business rent units!")
}

main()
    .catch(e => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
