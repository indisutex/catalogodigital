import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import MenuDigital from './pages/MenuDigital';
import PagoNequi from './pages/PagoNequi';
import { ErrorBoundary } from './components/ErrorBoundary';

const Admin = lazy(() => import('./pages/Admin'));
const SuperAdmin = lazy(() => import('./pages/SuperAdmin'));
const ReporteEjecutivo = lazy(() => import('./pages/ReporteEjecutivo'));
const Bodega = lazy(() => import('./pages/Bodega'));
const Fabrica = lazy(() => import('./pages/Fabrica'));
const Vender = lazy(() => import('./pages/Vender'));
const Marketing = lazy(() => import('./pages/Marketing'));
const Accesos = lazy(() => import('./pages/Accesos'));

const LoadingFallback = () => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: '#f8fafc', fontFamily: 'Inter, sans-serif' }}>
    <div style={{ textAlign: 'center' }}>
      <div style={{ width: '48px', height: '48px', border: '4px solid #cbd5e1', borderTopColor: '#6366f1', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 1rem' }} />
      <span style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: 600 }}>Cargando panel...</span>
      <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
    </div>
  </div>
);

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <Suspense fallback={<LoadingFallback />}>
          <Routes>
            {/* La nueva interfaz estilo app será la página principal */}
            <Route path="/" element={<MenuDigital />} />
            <Route path="/menu" element={<MenuDigital />} />
            <Route path="/:tenant" element={<MenuDigital />} />
            <Route path="/:tenant/menu" element={<MenuDigital />} />
            
            {/* Panel de Administración */}
            <Route path="/admin" element={<Admin />} />
            <Route path="/:tenant/admin" element={<Admin />} />
            <Route path="/superadmin" element={<SuperAdmin />} />

            {/* Bodega general: conteo de inventario para todas las tiendas */}
            <Route path="/bodega" element={<Bodega />} />

            {/* Pedidos que cargan los asesores a mano (reemplaza el Excel) */}
            <Route path="/vender" element={<Vender />} />
            <Route path="/accesos" element={<Accesos />} />
            <Route path="/marketing" element={<Marketing />} />
            <Route path="/fabrica" element={<Fabrica />} />

            {/* Informe Ejecutivo Compartible para Propietarios y Directores */}
            <Route path="/reporte" element={<ReporteEjecutivo />} />
            <Route path="/:tenant/reporte" element={<ReporteEjecutivo />} />
            <Route path="/informe" element={<ReporteEjecutivo />} />
            <Route path="/:tenant/informe" element={<ReporteEjecutivo />} />

            {/* Pago Nequi - página pública para subir comprobante (Transferencia) */}
            <Route path="/pago/:pedidoId" element={<PagoNequi mode="pago" />} />
            {/* Guía de envío - página pública para consultar evidencia de envío (Contra entrega / Despacho) */}
            <Route path="/guia/:pedidoId" element={<PagoNequi mode="guia" />} />

            {/* Fallback para URLs antiguas como /products */}
            <Route path="*" element={<MenuDigital />} />
          </Routes>
        </Suspense>
      </Router>
    </ErrorBoundary>
  );
}

export default App;
