import { getFleetStatus } from '@/lib/fleet'
import FleetTable from '../components/FleetTable'
import NuevoVehiculoBtn from './NuevoVehiculoBtn'

export const dynamic = 'force-dynamic'

export default async function VehiculosPage() {
    const data = await getFleetStatus()

    return (
        <>
            <header className="header">
                <div>
                    <h1>Gestión de Vehículos</h1>
                    <p>Administrá los vehículos de la flota, importá snapshots y controlá estados.</p>
                </div>
                <NuevoVehiculoBtn />
            </header>

            <section className="fade-in">
                <FleetTable vehicles={data} />
            </section>
        </>
    )
}
