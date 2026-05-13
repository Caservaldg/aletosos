import { useState } from 'react';
import { useAuth } from './hooks/useAuth';
import { usePedidos } from './hooks/usePedidos';
import { useStock } from './hooks/useStock';
import { useTareas } from './hooks/useTareas';
import { useClientes } from './hooks/useClientes';
import { useAlertas } from './hooks/useAlertas';
import { useFinanzas } from './hooks/useFinanzas';
import { useSocios } from './hooks/useSocios';
import { useSalidas } from './hooks/useSalidas';

import Sidebar from './components/layout/Sidebar';
import TopBar from './components/layout/TopBar';
import LoginScreen from './components/Auth/LoginScreen';
import Logo from './components/ui/Logo';

import DashboardView from './components/Dashboard/DashboardView';
import PedidosView from './components/Pedidos/PedidosView';
import InventarioView from './components/Inventario/InventarioView';
import TareasView from './components/Tareas/TareasView';
import ClientesView from './components/Clientes/ClientesView';
import ProveedoresView from './components/Proveedores/ProveedoresView';
import FinanzasView from './components/Finanzas/FinanzasView';
import SalidasView from './components/Salidas/SalidasView';
import InscripcionPublica from './components/Public/InscripcionPublica';

function Splash() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--cream)] relative overflow-hidden">
      <div className="absolute inset-0 aurora-deep opacity-50 pointer-events-none" />
      <div className="relative fade-up">
        <Logo size="xl" />
        <div className="font-display italic text-center text-[#2B6A8F] mt-3 text-sm">cargando…</div>
      </div>
    </div>
  );
}

function Shell({ session, socio, signOut }) {
  const [view, setView] = useState('dashboard');
  const [open, setOpen] = useState(false);
  const [abrirNuevoPedido, setAbrirNuevoPedido] = useState(false);

  const { pedidos, crear: crearPedido, cambiarEstado } = usePedidos();
  const { productos, stockBajo, ajustar, actualizarImagen, actualizar: actualizarProducto, eliminar: eliminarProducto, crear: crearProducto } = useStock();
  const { tareas, crear: crearTarea, cambiarEstado: cambiarEstadoTarea } = useTareas();
  const { clientes, crear: crearCliente, guardarNota } = useClientes();
  const { alertas, marcarLeida } = useAlertas(socio?.id);
  const { resumen, topProductos, transacciones, semana } = useFinanzas();
  const { socios } = useSocios();
  const { salidas, crear: crearSalida, actualizar: actualizarSalida, eliminar: eliminarSalida } = useSalidas();

  const pendientes = pedidos.filter((p) => p.estado === 'Pendiente confirmación').length;
  // Combinamos alertas de la BD con alertas "calculadas" en vivo (stock bajo y pedidos pendientes)
  const alertasCombinadas = [
    ...stockBajo.map((p) => ({
      id: `stock-${p.id}`,
      tipo: 'Stock bajo',
      titulo: `${p.nombre} bajo el mínimo`,
      contenido: `Quedan ${p.cantidad} · mínimo ${p.minimo}`,
      created_at: new Date().toISOString(),
    })),
    ...(alertas || []),
  ];
  const alertasTotal = alertasCombinadas.length;

  return (
    <div className="min-h-screen bg-[var(--cream)] font-ui text-[#0A1929]">
      <div className="lg:flex">
        <Sidebar
          current={view}
          onNav={(v) => { setView(v); setOpen(false); }}
          alertasCount={pendientes}
          open={open}
          onClose={() => setOpen(false)}
          socio={socio}
          onSignOut={signOut}
        />
        <main className="flex-1 min-w-0">
          <TopBar
            onMenu={() => setOpen(true)}
            alertas={alertasCombinadas}
            onMarcarLeida={(id) => {
              // Las alertas sintéticas (stock bajo) no se persisten en BD
              if (typeof id === 'string' && id.startsWith('stock-')) return;
              marcarLeida(id);
            }}
          />
          <div className="px-5 lg:px-10 py-8 max-w-[1400px] mx-auto">
            {view === 'dashboard' && (
              <DashboardView
                pedidos={pedidos}
                productos={productos}
                tareas={tareas}
                semana={semana}
                resumen={resumen}
                socio={socio}
                onNav={setView}
                onNuevoPedido={() => { setView('pedidos'); setAbrirNuevoPedido(true); }}
              />
            )}
            {view === 'pedidos' && (
              <PedidosView
                pedidos={pedidos}
                clientes={clientes}
                productos={productos}
                socioId={socio?.id}
                onCambioEstado={cambiarEstado}
                onCrear={crearPedido}
                abrirNuevo={abrirNuevoPedido}
                setAbrirNuevo={setAbrirNuevoPedido}
              />
            )}
            {view === 'inventario'  && (
              <InventarioView
                productos={productos}
                ajustar={ajustar}
                actualizarImagen={actualizarImagen}
                actualizar={actualizarProducto}
                eliminar={eliminarProducto}
                crear={crearProducto}
                socioId={socio?.id}
              />
            )}
            {view === 'salidas' && (
              <SalidasView
                salidas={salidas}
                onCrear={crearSalida}
                onActualizar={actualizarSalida}
                onEliminar={eliminarSalida}
                socioId={socio?.id}
              />
            )}
            {view === 'tareas'      && (
              <TareasView
                tareas={tareas}
                socios={socios}
                onCrear={crearTarea}
                onCambiarEstado={cambiarEstadoTarea}
                socioId={socio?.id}
              />
            )}
            {view === 'clientes'    && (
              <ClientesView
                clientes={clientes}
                pedidos={pedidos}
                onCrearCliente={crearCliente}
                onGuardarNota={guardarNota}
              />
            )}
            {view === 'proveedores' && <ProveedoresView />}
            {view === 'finanzas'    && (
              <FinanzasView
                resumen={resumen}
                topProductos={topProductos}
                transacciones={transacciones}
                semana={semana}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  /* Detectar si la URL es pública (/inscribir/:id) — antes de auth */
  const path = typeof window !== 'undefined' ? window.location.pathname : '/';
  const matchInscribir = path.match(/^\/inscribir\/([^/?#]+)/);
  if (matchInscribir) {
    return <InscripcionPublica salidaId={matchInscribir[1]} />;
  }

  const { session, socio, loading, signIn, signUp, signOut } = useAuth();

  if (loading) return <Splash />;
  if (!session) return <LoginScreen onSignIn={signIn} onSignUp={signUp} />;
  if (!socio) return <Splash />;

  return <Shell session={session} socio={socio} signOut={signOut} />;
}
