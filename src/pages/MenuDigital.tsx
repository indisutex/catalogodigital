import InvitarRedes from '../components/InvitarRedes';
import { obtenerOrigen, registrarVisita } from '../lib/origen';
import { useEffect, useState, useRef, useMemo } from 'react';
import { supabase, getTenantId, normalizeTenantId, findClosestTenant } from '../lib/supabase';
import { updatePWAManifestAndIcons } from '../lib/pwa';
import type { Producto, Categoria, Subcategoria, Configuracion } from '../types';
import { Loader2, Search, Plus, ShoppingBag, X, ShoppingCart, Volume2, VolumeX, Package, HelpCircle, RefreshCw, Menu, Check, Filter, LayoutGrid, Users, Sparkles, Shirt, Baby, Moon, Layers, Tag, Heart, Gift, ChevronDown, ChevronLeft, Download, Trash2, CreditCard, MessageCircle, ArrowLeft, ChevronRight, Coins } from 'lucide-react';
import { useCart, getEffectivePrice, getFamilyOptionPrices } from '../context/CartContext';
import { useCurrency, COUNTRIES_DATABASE } from '../context/CurrencyContext';
import PqrsModal from '../components/PqrsModal';
import { getOptimizedImageUrl } from '../lib/imageOptimizer';
import { PromoWelcomeBanner as TemuWelcomeBanner } from '../components/NochePerfectaGameModal';
import { JuegosHubModal } from '../components/JuegosHubModal';
import { PWAInstallPrompt } from '../components/PWAInstallPrompt';
import { DEPARTAMENTOS_COLOMBIA, TODAS_LAS_CIUDADES_COLOMBIA } from '../data/colombiaData';
import { validateWhatsAppPhone } from '../components/WhatsAppPhoneVerifier';
import AddressVerifier, { validateAddressFormat } from '../components/AddressVerifier';
import { ChristmasHeroLights } from '../components/ChristmasHeroLights';
import { ChristmasLogoWreath } from '../components/ChristmasLogoWreath';
import './MenuDigital.css';

const DEFAULT_LOGOS: Record<string, string> = {
  'sublimados_majestic': 'https://dowbsbxvxjzjjhyqmyfr.supabase.co/storage/v1/object/public/archivos/logo_1788193731295.webp',
  'lucerito': 'https://dowbsbxvxjzjjhyqmyfr.supabase.co/storage/v1/object/public/archivos/logo_1788197445120.webp',
  'saramantha': 'https://dowbsbxvxjzjjhyqmyfr.supabase.co/storage/v1/object/public/archivos/logo_1788197423178.webp',
  'lovely': 'https://dowbsbxvxjzjjhyqmyfr.supabase.co/storage/v1/object/public/archivos/logo_1788197761050.webp'
};

// Ejecutar sincrónicamente para evitar parpadeo de color
try {
  const tId = getTenantId();
  const cachedColor = localStorage.getItem(`admin_primary_color_${tId}`);
  if (cachedColor) {
    document.documentElement.style.setProperty('--primary', cachedColor);
    document.documentElement.style.setProperty('--primary-color', cachedColor);
    const hex = cachedColor.replace('#', '');
    if (hex.length === 6) {
      const r = parseInt(hex.substring(0, 2), 16);
      const g = parseInt(hex.substring(2, 4), 16);
      const b = parseInt(hex.substring(4, 6), 16);
      if (!isNaN(r) && !isNaN(g) && !isNaN(b)) {
        document.documentElement.style.setProperty('--primary-rgb', `${r}, ${g}, ${b}`);
      }
    }
  }
} catch (e) {
  console.error('Error setting initial CSS theme:', e);
}

import { decodeExtraImage, isMediaVideo, getVariantImageUrl } from '../lib/mediaUtils';
import { cargarStock, repartir, modoDe } from '../lib/stock';
import type { MapaStock } from '../lib/stock';

const normalizeSlug = (str?: string) => (str || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");

const SYSTEM_ROUTES = [
  'admin', 'superadmin', 'bodega', 'vender', 'accesos', 'marketing', 'fabrica', 'pago', 'guia', 'menu', 'dist', 
  'assets', 'api', 'sw.js', 'manifest.json', 'products', 
  'orders', 'favicon.ico', 'robots.txt', 'indisutex', 
  'sublimadosmajestic', 'sublimados_majestic', 'default'
];

const toTitleCase = (str?: string): string => {
  if (!str) return '';
  return str
    .toLowerCase()
    .split(' ')
    .map(word => word ? word.charAt(0).toUpperCase() + word.slice(1) : '')
    .join(' ');
};

const SnowfallEffect = () => {
  const snowflakes = useMemo(() => {
    return Array.from({ length: 30 }).map((_, i) => ({
      id: i,
      left: `${((i * 3.4) % 100).toFixed(1)}%`,
      size: `${Math.floor(4 + (i % 5) * 2)}px`,
      duration: `${(6 + (i % 6) * 1.6).toFixed(1)}s`,
      delay: `${((i % 7) * 0.8).toFixed(1)}s`,
      opacity: (0.45 + (i % 4) * 0.15).toFixed(2),
      blur: i % 4 === 0 ? '1px' : '0px'
    }));
  }, []);

  return (
    <div 
      className="snowfall-container" 
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 9999,
        overflow: 'hidden'
      }}
    >
      <style>{`
        @keyframes snowfallAnim {
          0% {
            transform: translateY(-20px) translateX(0);
            opacity: 0;
          }
          10% {
            opacity: 0.9;
          }
          90% {
            opacity: 0.9;
          }
          100% {
            transform: translateY(105vh) translateX(30px);
            opacity: 0.2;
          }
        }
        .snow-particle {
          position: absolute;
          top: -20px;
          background: #ffffff;
          border-radius: 50%;
          box-shadow: 0 0 5px rgba(255, 255, 255, 0.85);
          animation-name: snowfallAnim;
          animation-iteration-count: infinite;
          animation-timing-function: linear;
        }
      `}</style>
      {snowflakes.map(flake => (
        <span
          key={flake.id}
          className="snow-particle"
          style={{
            left: flake.left,
            width: flake.size,
            height: flake.size,
            opacity: flake.opacity,
            filter: flake.blur !== '0px' ? `blur(${flake.blur})` : 'none',
            animationDuration: flake.duration,
            animationDelay: flake.delay
          }}
        />
      ))}
    </div>
  );
};

export default function MenuDigital() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [subcategorias, setSubcategorias] = useState<Subcategoria[]>([]);
  const [configuracion, setConfiguracion] = useState<Configuracion | null>(null);
  const [mayoristaBranding, setMayoristaBranding] = useState<{slug?: string, nombre: string, logo: string, video: string, color?: string, dominio_personalizado?: string, ajustes_productos?: any} | null>(null);
  const [effectiveTenant, setEffectiveTenant] = useState<string>(() => normalizeTenantId(getTenantId()));
  const [cargando, setCargando] = useState(true);
  
  const [filtroCategoria, setFiltroCategoria] = useState<string>('todos');
  const [filtroSubcategoria, setFiltroSubcategoria] = useState<string>('todas');
  const [isBurgerCatOpen, setIsBurgerCatOpen] = useState(false);

  const selectCategoria = (catSlug: string) => {
    setFiltroCategoria(catSlug);
    setFiltroSubcategoria('todas');
    const params = new URLSearchParams(window.location.search);
    if (catSlug === 'todos') {
      params.delete('categoria');
    } else {
      params.set('categoria', catSlug);
    }
    params.delete('subcategoria');
    const newUrl = `${window.location.pathname}${params.toString() ? '?' + params.toString() : ''}`;
    window.history.replaceState(null, '', newUrl);
  };

  const selectSubcategoria = (subcatSlug: string) => {
    setFiltroSubcategoria(subcatSlug);
    const params = new URLSearchParams(window.location.search);
    if (subcatSlug === 'todas') {
      params.delete('subcategoria');
    } else {
      params.set('subcategoria', subcatSlug);
    }
    const newUrl = `${window.location.pathname}${params.toString() ? '?' + params.toString() : ''}`;
    window.history.replaceState(null, '', newUrl);
  };

  const [busqueda, setBusqueda] = useState('');
  const [searchVisible, setSearchVisible] = useState(false);
  const [addedProductId, setAddedProductId] = useState<string | null>(null);

  const getCategoryCount = (catSlug: string, catNombre: string) => {
    return productos.filter(p => {
      if (p.oculto) return false;
      if (ajustesProductos) {
        const productSetting = ajustesProductos[p.id];
        const isHiddenObject = productSetting && typeof productSetting === 'object' && productSetting.oculto;
        const isHiddenArray = ajustesProductos.hidden_products?.includes(p.id);
        if (isHiddenObject || isHiddenArray) return false;
      }
      if (catSlug === 'todos' || catNombre === 'todos') return true;
      const pCat = (p.categoria || '').toLowerCase().trim();
      return pCat === catSlug.toLowerCase().trim() || pCat === catNombre.toLowerCase().trim();
    }).length;
  };
  
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isPqrsOpen, setIsPqrsOpen] = useState(false);
  const [isCheckoutMode, setIsCheckoutMode] = useState(false);
  const [addedProductDecision, setAddedProductDecision] = useState<{
    nombre: string;
    precio: number;
    imagen?: string;
    talla?: string;
    estampado?: string;
    cantidad: number;
  } | null>(null);
  const [showContinueShoppingToast, setShowContinueShoppingToast] = useState(false);
  const [metodoRecepcion, setMetodoRecepcion] = useState<'domicilio' | 'tienda'>('domicilio');
  const [selectedDepartamento, setSelectedDepartamento] = useState<string>('');
  const [isCityFocused, setIsCityFocused] = useState<boolean>(false);
  const [orderSummaryData, setOrderSummaryData] = useState<{
    orderCode: string;
    subtotal: number;
    total: number;
    metodoPagoLabel: string;
    modalidadPago: 'transferencia' | 'contra_entrega' | 'whatsapp';
    whatsappUrl: string;
  } | null>(null);
  const [overrideWhatsApp, setOverrideWhatsApp] = useState<string | null>(null);
  const [heroMuted, setHeroMuted] = useState(true);
  const [showTipoModal, setShowTipoModal] = useState(false);
  const [isGameModalOpen, setIsGameModalOpen] = useState(false);
  const [showTemuBanner, setShowTemuBanner] = useState(false);
  const [isBurgerMenuOpen, setIsBurgerMenuOpen] = useState(false);
  const [recommendedIdx, setRecommendedIdx] = useState(0);
  const [isRecommendedAnimating, setIsRecommendedAnimating] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [activeAsesor, setActiveAsesor] = useState<{ id?: string; nombre: string; foto_url?: string; telefono?: string; isMayorista?: boolean } | null>(null);
  const [tiendaAsesores, setTiendaAsesores] = useState<any[]>([]);
  const [typoModal, setTypoModal] = useState<{ rawSlug: string; targetName: string; canonicalSlug: string } | null>(null);
  const [countdown, setCountdown] = useState(5);
  const heroVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => { if (effectiveTenant) registrarVisita(effectiveTenant); }, [effectiveTenant]);

  useEffect(() => {
    async function checkTypo() {
      const rawPath = window.location.pathname.replace(/^\/+/g, '').trim().split('/')[0].toLowerCase();
      if (!rawPath) return;

      const match = findClosestTenant(rawPath);
      if (match && match.isTypo) {
        try {
          const { data: mayoristas } = await supabase.from('mayoristas').select('id, nombre, nombre_negocio');
          const rawNorm = rawPath.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
          const isWholesaler = mayoristas?.some(m => {
            const biz = (m.nombre_negocio || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
            const nom = (m.nombre || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
            return (biz && biz === rawNorm) || (nom && nom === rawNorm) || m.id === rawPath;
          });
          if (isWholesaler) return;
        } catch {
          // ignore
        }

        setTypoModal({
          rawSlug: rawPath,
          targetName: match.name,
          canonicalSlug: match.canonicalSlug
        });
      }
    }
    checkTypo();
  }, []);

  useEffect(() => {
    if (!typoModal) return;
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          const params = window.location.search;
          window.location.href = `/${typoModal.canonicalSlug}${params}`;
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [typoModal]);

  useEffect(() => {
    async function inicializarCatalogoYMayorista() {
      try {
        setCargando(true);
        const params = new URLSearchParams(window.location.search);
        const rawPath = window.location.pathname.replace(/^\/+/g, '').trim().split('/')[0].toLowerCase();
        const normalizeSlug = (str?: string) => (str || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
        const rawPathSlug = normalizeSlug(rawPath);
        const currentHost = window.location.hostname.toLowerCase();

        const wsParam = params.get('ws') || params.get('asesor') || params.get('wa') || params.get('linea') || params.get('telefono') || params.get('ref');
        let phoneToQuery = '';
        if (wsParam) {
          if (wsParam === 'clear') {
            sessionStorage.removeItem(`ws_override_${getTenantId()}`);
            sessionStorage.removeItem(`ws_explicit_${getTenantId()}`);
            setOverrideWhatsApp(null);
            setMarkupPorcentaje(0);
          } else {
            const cleanNum = wsParam.replace(/\D/g, '');
            if (cleanNum) {
              setOverrideWhatsApp(cleanNum);
              sessionStorage.setItem(`ws_override_${getTenantId()}`, cleanNum);
              sessionStorage.setItem(`ws_explicit_${getTenantId()}`, 'true');
              phoneToQuery = cleanNum;
            }
          }
        } else {
          const isExplicit = sessionStorage.getItem(`ws_explicit_${getTenantId()}`) === 'true';
          const savedOverride = sessionStorage.getItem(`ws_override_${getTenantId()}`);
          if (isExplicit && savedOverride) {
            setOverrideWhatsApp(savedOverride);
            phoneToQuery = savedOverride;
          } else {
            sessionStorage.removeItem(`ws_override_${getTenantId()}`);
            phoneToQuery = '';
          }
        }

        const catParam = params.get('categoria');
        if (catParam) setFiltroCategoria(catParam);
        const subcatParam = params.get('subcategoria');
        if (subcatParam) setFiltroSubcategoria(subcatParam);
        const tipoParam = params.get('tipo');
        if (tipoParam === 'mayorista' || tipoParam === 'detal' || tipoParam === '50_unidades') {
          setBuyerType(tipoParam);
        }

        // 1. PRIMERO: Buscar en Mayoristas (por slug, ID, teléfono o dominio)
        let matchMayorista: any = null;
        const cleanQuery = phoneToQuery ? phoneToQuery.replace(/\D/g, '') : '';
        const normQuery = cleanQuery.length === 12 && cleanQuery.startsWith('57') ? cleanQuery.substring(2) : cleanQuery;

        const { data: mayoristasGlobal } = await supabase
          .from('mayoristas')
          .select('*');

        const systemRoutes = ['admin', 'superadmin', 'bodega', 'vender', 'accesos', 'marketing', 'fabrica', 'pago', 'guia', 'menu', 'dist', 'assets', 'api', 'sw.js', 'manifest.json', 'products', 'orders', 'favicon.ico', 'robots.txt', 'indisutex', 'sublimadosmajestic', 'sublimados_majestic', 'default'];
        
        // A. Match por slug de negocio o nombre en la URL (ej: /magentapijamas)
        if (rawPathSlug && !systemRoutes.includes(rawPathSlug)) {
          matchMayorista = mayoristasGlobal?.find(m => {
            const bizSlug = normalizeSlug(m.nombre_negocio);
            const nameSlug = normalizeSlug(m.nombre);
            return (bizSlug && bizSlug === rawPathSlug) || 
                   (nameSlug && nameSlug === rawPathSlug) ||
                   (m.id && normalizeSlug(m.id) === rawPathSlug);
          });
        }

        // B. Match por teléfono si no hubo match por slug
        if (!matchMayorista && normQuery) {
          const matchingPhones = mayoristasGlobal?.filter(m => {
            const phones = (m.telefono || '').split(',').map((p: string) => {
              const clean = p.replace(/\D/g, '');
              return clean.length === 12 && clean.startsWith('57') ? clean.substring(2) : clean;
            }).filter(Boolean);
            return phones.includes(normQuery) || (m.telefono && m.telefono.includes(normQuery));
          }) || [];

          if (matchingPhones.length > 0) {
            const storeTenant = normalizeTenantId(rawPathSlug || params.get('tienda') || localStorage.getItem('tenant_id') || 'sublimados_majestic');
            matchMayorista = matchingPhones.find(m => m.tenant_id === storeTenant || normalizeTenantId(m.tenant_id) === storeTenant) || null;
          }
        }

        // C. Match por dominio personalizado
        if (!matchMayorista && currentHost && !currentHost.includes('localhost') && !currentHost.includes('vercel.app')) {
          matchMayorista = mayoristasGlobal?.find(m => {
            const dom = (m.dominio_personalizado || m.ajustes_productos?.dominio_personalizado || '').toLowerCase().trim();
            return dom && (dom === currentHost || currentHost.endsWith(dom));
          });
        }

        let targetTenant = 'sublimados_majestic';

        if (matchMayorista) {
          targetTenant = matchMayorista.tenant_id || import.meta.env.VITE_TENANT_ID || 'sublimados_majestic';
          setEffectiveTenant(targetTenant);

          const primerTel = (matchMayorista.telefono || '').split(',')[0].trim();
          const cleanMayoristaPhone = (phoneToQuery || primerTel).replace(/\D/g, '');
          const mayoristaNombre = matchMayorista.nombre_negocio || matchMayorista.nombre || 'Mayorista';
          const mayoristaFoto = matchMayorista.logo_url || matchMayorista.foto_url || '';
          const mayoristaVideo = matchMayorista.video_hero_url || '';
          const mayoristaColor = matchMayorista.color_primario || matchMayorista.ajustes_productos?.color_primario || '';
          const mayoristaDominio = matchMayorista.dominio_personalizado || matchMayorista.ajustes_productos?.dominio_personalizado || '';

          setActiveAsesor({
            id: matchMayorista.id,
            nombre: mayoristaNombre,
            foto_url: mayoristaFoto,
            telefono: primerTel || phoneToQuery,
            isMayorista: true
          });

          setMarkupPorcentaje(Number(matchMayorista.porcentaje_ganancia) || 0);
          setAjustesProductos(matchMayorista.ajustes_productos || {});
          const mayoristaSlug = rawPathSlug || normalizeSlug(matchMayorista.nombre_negocio) || normalizeSlug(matchMayorista.nombre) || matchMayorista.id;
          setMayoristaBranding({ 
            slug: mayoristaSlug,
            nombre: mayoristaNombre, 
            logo: mayoristaFoto, 
            video: mayoristaVideo,
            color: mayoristaColor,
            dominio_personalizado: mayoristaDominio,
            ajustes_productos: matchMayorista.ajustes_productos || {}
          });
          setBuyerType('detal');

          if (cleanMayoristaPhone) {
            setOverrideWhatsApp(cleanMayoristaPhone);
            sessionStorage.setItem(`ws_override_${targetTenant}`, cleanMayoristaPhone);
          }
        } else {
          // Asesor / Tienda estándar oficial
          const storeTenant = normalizeTenantId(rawPathSlug || params.get('tienda') || localStorage.getItem('tenant_id') || 'sublimados_majestic');
          targetTenant = storeTenant;
          setEffectiveTenant(storeTenant);

          let matchAsesor: any = null;
          const normStoreTenant = normalizeTenantId(storeTenant);
          const tenantFilter = `tenant_id.eq.${storeTenant},tenant_id.eq.${normStoreTenant},tenant_id.eq.${storeTenant.replace(/_/g, '-')},tenant_id.eq.${storeTenant.replace(/-/g, '_')}`;

          // Cargar ÚNICAMENTE los asesores que pertenecen a ESTA tienda
          const { data: tenantAsesores } = await supabase
            .from('asesores')
            .select('id, nombre, telefono, foto_url, tenant_id')
            .or(tenantFilter);

          const storeAsesoresList = tenantAsesores || [];
          setTiendaAsesores(storeAsesoresList);

          // Consultar asesores que tienen turno ACTIVO actualmente en control_asistencia
          let activeShiftAsesorIds: string[] = [];
          try {
            const { data: activeShifts } = await supabase
              .from('control_asistencia')
              .select('asesor_id')
              .eq('tenant_id', storeTenant)
              .eq('estado', 'activo')
              .is('hora_salida', null);
            if (activeShifts && activeShifts.length > 0) {
              activeShiftAsesorIds = activeShifts.map((s: any) => s.asesor_id).filter(Boolean);
            }
          } catch (shiftErr) {
            console.warn('Error verificando turnos activos de asesores:', shiftErr);
          }

          // Priorizar asesores que tienen turno activo hoy. Si nadie ha iniciado turno, usar la lista completa
          const activeOnShiftAsesores = storeAsesoresList.filter(a => activeShiftAsesorIds.includes(a.id));
          const rotationPool = activeOnShiftAsesores.length > 0 ? activeOnShiftAsesores : storeAsesoresList;

          if (phoneToQuery) {
            // Verificar si el teléfono solicitado pertenece a un asesor de ESTA tienda
            matchAsesor = storeAsesoresList.find(a => {
              if (!a.telefono) return false;
              const phoneList = a.telefono.split(',').map((p: string) => {
                const clean = p.replace(/\D/g, '');
                return clean.length === 12 && clean.startsWith('57') ? clean.substring(2) : clean;
              }).filter(Boolean);
              return phoneList.some((p: string) => p === normQuery || p.includes(normQuery) || normQuery.includes(p));
            }) || null;

            // Si el teléfono NO pertenece a esta tienda, se descarta (evita cruce con asesores de otras marcas)
            if (!matchAsesor) {
              phoneToQuery = '';
              sessionStorage.removeItem(`ws_override_${storeTenant}`);
              sessionStorage.removeItem(`ws_explicit_${storeTenant}`);
              setOverrideWhatsApp(null);
            }
          }

          // Si el cliente no trae un teléfono explícito en la URL, verificar si este dispositivo ya tenía un asesor asignado previamente
          if (!matchAsesor && !phoneToQuery) {
            const deviceAssignedPhone = localStorage.getItem(`assigned_asesor_${storeTenant}`);
            if (deviceAssignedPhone) {
              const foundInStore = storeAsesoresList.find(a => {
                const phones = (a.telefono || '').split(',').map((p: string) => p.replace(/\D/g, '')).filter(Boolean);
                return phones.includes(deviceAssignedPhone) || phones.some((p: string) => p.endsWith(deviceAssignedPhone) || deviceAssignedPhone.endsWith(p));
              });
              // Mantener al mismo asesor si está en turno activo (o si no hay nadie en turno activo)
              if (foundInStore && (activeShiftAsesorIds.length === 0 || activeShiftAsesorIds.includes(foundInStore.id))) {
                matchAsesor = foundInStore;
                phoneToQuery = deviceAssignedPhone;
              }
            }
          }

          if (!matchAsesor && rotationPool.length > 0) {
            // Rotar equitativamente y de manera estricta entre asesores activos de ESTA MISMA tienda
            rotationPool.sort((a, b) => (a.id || '').localeCompare(b.id || ''));
            const storageKey = `last_asesor_idx_${storeTenant}`;
            let lastIdx = parseInt(localStorage.getItem(storageKey) || '-1', 10);
            if (isNaN(lastIdx) || lastIdx < 0 || lastIdx >= rotationPool.length) lastIdx = -1;
            const nextIdx = (lastIdx + 1) % rotationPool.length;
            localStorage.setItem(storageKey, nextIdx.toString());
            matchAsesor = rotationPool[nextIdx];
          }

          if (matchAsesor) {
            const primerTel = (matchAsesor.telefono || '').split(',')[0].trim();
            const cleanAssignedPhone = (phoneToQuery || primerTel).replace(/\D/g, '');

            setActiveAsesor({
              id: matchAsesor.id,
              nombre: matchAsesor.nombre || 'Asesor Comercial',
              foto_url: matchAsesor.foto_url || '',
              telefono: phoneToQuery || primerTel,
              isMayorista: false
            });

            if (cleanAssignedPhone) {
              setOverrideWhatsApp(cleanAssignedPhone);
              sessionStorage.setItem(`ws_override_${storeTenant}`, cleanAssignedPhone);
              localStorage.setItem(`assigned_asesor_${storeTenant}`, cleanAssignedPhone);
            }
          } else {
            // Si la tienda no tiene asesores registrados, NUNCA tomar asesores de otras tiendas.
            // Se usa la línea de WhatsApp oficial configurada para la tienda.
            setActiveAsesor(null);
            setOverrideWhatsApp(null);
            sessionStorage.removeItem(`ws_override_${storeTenant}`);
          }
        }

        // 2. CARGAR PRODUCTOS, CATEGORIAS Y CONFIGURACION DEL TENANT EFECTIVO
        const normT = normalizeTenantId(targetTenant);
        const tenantFilter = `tenant_id.eq.${targetTenant},tenant_id.eq.${normT}`;

        const [catRes, subcatRes, confRes] = await Promise.all([
          supabase.from('categorias').select('*').or(tenantFilter).order('orden', { ascending: true }),
          supabase.from('subcategorias').select('*').or(tenantFilter).order('orden', { ascending: true }),
          supabase.from('configuracion').select('*').or(tenantFilter)
        ]);

        if (catRes.data && catRes.data.length > 0) {
          setCategorias(catRes.data);
        } else {
          const { data: defaultCats } = await supabase.from('categorias').select('*').eq('tenant_id', 'sublimados_majestic').order('orden', { ascending: true });
          if (defaultCats) setCategorias(defaultCats);
        }

        if (subcatRes.data && subcatRes.data.length > 0) {
          setSubcategorias(subcatRes.data);
        } else {
          const { data: defaultSubcats } = await supabase.from('subcategorias').select('*').eq('tenant_id', 'sublimados_majestic').order('orden', { ascending: true });
          if (defaultSubcats) setSubcategorias(defaultSubcats);
        }

        if (confRes.data && confRes.data.length > 0) {
          const matchingTenantConfigs = confRes.data.filter(c => c.tenant_id === targetTenant || c.tenant_id === normT);
          const bestConfig = matchingTenantConfigs.find(c => c.logo_url || c.video_hero_url) || matchingTenantConfigs[0] || confRes.data[0];
          let extraConfig: any = {};
          let cleanMetodos = bestConfig.metodos_pago || '';

          if (cleanMetodos && typeof cleanMetodos === 'string' && cleanMetodos.includes('__EXTRA_CONFIG__')) {
            const parts = cleanMetodos.split('__EXTRA_CONFIG__');
            cleanMetodos = parts[0];
            try {
              if (parts[1]) {
                const parsedExtra = JSON.parse(parts[1]);
                extraConfig = { ...extraConfig, ...parsedExtra };
              }
            } catch (e) {}
          }

          try {
            const globalMinijuegos = localStorage.getItem('config_extra_global_activar_minijuegos');
            if (globalMinijuegos !== null) extraConfig.activar_minijuegos = globalMinijuegos === 'true';
            const globalNavidad = localStorage.getItem('config_extra_global_tematica_navidad');
            if (globalNavidad !== null) extraConfig.tematica_navidad = globalNavidad === 'true';

            const tenantExtra = localStorage.getItem(`config_extra_tenant_${targetTenant}`);
            if (tenantExtra) {
              const parsed = JSON.parse(tenantExtra);
              if (parsed.activar_minijuegos !== undefined) extraConfig.activar_minijuegos = parsed.activar_minijuegos;
              if (parsed.tematica_navidad !== undefined) extraConfig.tematica_navidad = parsed.tematica_navidad;
            }
          } catch (e) {}
          setConfiguracion({ ...bestConfig, ...extraConfig, metodos_pago: cleanMetodos });
        } else {
          const { data: defaultConfs } = await supabase.from('configuracion').select('*').eq('tenant_id', 'sublimados_majestic');
          if (defaultConfs && defaultConfs.length > 0) {
            setConfiguracion(defaultConfs[0]);
          }
        }

        // Fetch products in chunks of 1000
        let allProducts: any[] = [];
        let from = 0;
        let to = 999;
        let hasMore = true;

        while (hasMore) {
          const { data: chunk, error: prodError } = await supabase
            .from('productos')
            .select('*')
            .eq('tenant_id', targetTenant)
            .order('created_at', { ascending: false })
            .range(from, to);

          if (prodError || !chunk || chunk.length === 0) {
            hasMore = false;
          } else {
            allProducts = [...allProducts, ...chunk];
            if (chunk.length < 1000) hasMore = false;
            else { from += 1000; to += 1000; }
          }
        }

        // Fallback to default store products if targetTenant had 0 products
        if (allProducts.length === 0 && targetTenant !== 'sublimados_majestic') {
          from = 0;
          to = 999;
          hasMore = true;
          while (hasMore) {
            const { data: chunk, error: prodError } = await supabase
              .from('productos')
              .select('*')
              .eq('tenant_id', 'sublimados_majestic')
              .order('created_at', { ascending: false })
              .range(from, to);

            if (prodError || !chunk || chunk.length === 0) {
              hasMore = false;
            } else {
              allProducts = [...allProducts, ...chunk];
              if (chunk.length < 1000) hasMore = false;
              else { from += 1000; to += 1000; }
            }
          }
        }

        setProductos(allProducts);
      } catch (err) {
        console.error('Error inicializando catálogo:', err);
      } finally {
        setCargando(false);
      }
    }

    inicializarCatalogoYMayorista();
  }, [window.location.pathname, window.location.search]);
  
  useEffect(() => {
    const tenant = getTenantId();
    const rawPath = window.location.pathname.replace(/^\/+/g, '').trim().split('/')[0].toLowerCase();
    const pathSlug = normalizeSlug(rawPath);
    const effectiveSlug = mayoristaBranding?.slug || (pathSlug && !SYSTEM_ROUTES.includes(pathSlug) ? pathSlug : (tenant && tenant !== 'default' ? tenant : ''));

    const storeName = mayoristaBranding?.nombre || configuracion?.nombre_negocio || (tenant ? tenant.charAt(0).toUpperCase() + tenant.slice(1) : 'Catálogo Digital');
    const storeLogo = mayoristaBranding?.logo || configuracion?.logo_url || DEFAULT_LOGOS[tenant] || '';
    const effectiveColor = mayoristaBranding?.color || configuracion?.color_primario;

    document.title = storeName;

    // Actualizar URL en la barra de navegación para incluir el slug permanente del tenant
    if (window.location.pathname === '/' || window.location.pathname === '/menu') {
      window.history.replaceState(null, '', `/${tenant}${window.location.search}${window.location.hash}`);
    }

    updatePWAManifestAndIcons(storeLogo, storeName, effectiveColor, effectiveSlug);

    if (effectiveColor) {
      document.documentElement.style.setProperty('--primary', effectiveColor);
      document.documentElement.style.setProperty('--primary-color', effectiveColor);
      // Solo guardar en la configuración global si no es un color específico de mayorista
      if (!mayoristaBranding?.color) {
        localStorage.setItem(`admin_primary_color_${tenant}`, effectiveColor);
      }
      const hex = effectiveColor.replace('#', '');
      if (hex.length === 6) {
        const r = parseInt(hex.substring(0, 2), 16);
        const g = parseInt(hex.substring(2, 4), 16);
        const b = parseInt(hex.substring(4, 6), 16);
        document.documentElement.style.setProperty('--primary-rgb', `${r}, ${g}, ${b}`);
      }
    }

    // Dynamic Analytics & Pixel Tracking
    try {
      const masterTracking = JSON.parse(localStorage.getItem('master_tracking_config') || '{}');
      const clarityId = configuracion?.clarity_project_id || masterTracking.clarity_project_id || 'qawomw67u5';
      const gaId = configuracion?.google_analytics_id || masterTracking.google_analytics_id;
      const pixelId = configuracion?.meta_pixel_id || masterTracking.meta_pixel_id;

      if (clarityId && typeof window !== 'undefined' && !(window as any).clarity) {
        (function(c: any, l: any, a: any, r: any, i: any, t?: any, y?: any) {
          c[a] = c[a] || function() { (c[a].q = c[a].q || []).push(arguments); };
          t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i;
          y = l.getElementsByTagName(r)[0]; if (y && y.parentNode) y.parentNode.insertBefore(t, y);
        })(window, document, "clarity", "script", clarityId);
      }
      if (gaId && typeof window !== 'undefined' && !document.getElementById('ga-gtag-script')) {
        const gaScript = document.createElement('script');
        gaScript.id = 'ga-gtag-script';
        gaScript.async = true;
        gaScript.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`;
        document.head.appendChild(gaScript);
        (window as any).dataLayer = (window as any).dataLayer || [];
        function gtag(...args: any[]) { ((window as any).dataLayer).push(args); }
        gtag('js', new Date());
        gtag('config', gaId);
      }
      if (pixelId && typeof window !== 'undefined' && !(window as any).fbq) {
        (function(f: any, b: any, e: any, v: any, n?: any, t?: any, s?: any) {
          if (f.fbq) return; n = f.fbq = function() {
            n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
          };
          if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0';
          n.queue = []; t = b.createElement(e); t.async = !0;
          t.src = v; s = b.getElementsByTagName(e)[0];
          if (s && s.parentNode) s.parentNode.insertBefore(t, s);
        })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
        (window as any).fbq('init', pixelId);
        (window as any).fbq('track', 'PageView');
      }
    } catch (e) {}
  }, [configuracion, mayoristaBranding]);

  const heroVideoUrl = mayoristaBranding?.video || configuracion?.video_hero_url;

  useEffect(() => {
    let timer: any = null;
    const playHeroVideo = () => {
      const v = heroVideoRef.current;
      if (v) {
        v.muted = true;
        v.defaultMuted = true;
        v.playsInline = true;
        v.volume = 0;
        v.controls = false;
        v.setAttribute('muted', 'muted');
        v.setAttribute('playsinline', 'true');
        v.setAttribute('webkit-playsinline', 'true');
        v.setAttribute('x5-playsinline', 'true');
        v.setAttribute('x5-video-player-type', 'h5-page');
        v.setAttribute('x5-video-player-fullscreen', 'false');
        v.setAttribute('disablePictureInPicture', 'true');
        v.setAttribute('disableRemotePlayback', 'true');
        v.setAttribute('autoplay', 'true');

        // Ejecutar fuera de la pila de eventos de interacción con un delay para que WebViews
        // (como TikTok e Instagram) no lo asocien a un gesto de usuario y no lo abran a pantalla completa.
        timer = setTimeout(() => {
          if (v && v.paused) {
            v.play().catch(() => {
              v.muted = true;
              v.volume = 0;
            });
          }
        }, 150);
      }
    };

    playHeroVideo();

    // Reanudar suavemente solo si el usuario vuelve a la app/pestaña (pageshow/visibilitychange)
    const handleVisibility = () => {
      if (!document.hidden && heroVideoRef.current && heroVideoRef.current.paused) {
        playHeroVideo();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pageshow', handleVisibility);

    return () => {
      if (timer) clearTimeout(timer);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pageshow', handleVisibility);
    };
  }, [heroVideoUrl]);
  
  // Product Detail Popup
  const [detailProduct, setDetailProduct] = useState<Producto | null>(null);
  const [stockFicha, setStockFicha] = useState<MapaStock | null>(null);
  useEffect(() => {
    if (!detailProduct || modoDe(detailProduct) === 'libre') { setStockFicha(null); return; }
    let vigente = true;
    cargarStock(detailProduct.tenant_id || getTenantId()).then(m => { if (vigente) setStockFicha(m); });
    return () => { vigente = false; };
  }, [detailProduct]);
  const [carouselIdx, setCarouselIdx] = useState(0);
  const [selectedTalla, setSelectedTalla] = useState<string>('');
  const [selectedEstampado, setSelectedEstampado] = useState<string>('');
  const [selectedCantidad, setSelectedCantidad] = useState(1);
  const [selectedMiembroFamilia, setSelectedMiembroFamilia] = useState<string>('');
  const [famOptionQuantities, setFamOptionQuantities] = useState<Record<string, number>>({});
  const [isDownloadingImage, setIsDownloadingImage] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  // Swipe & Touch Refs for Product Detail Carousel
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const touchEndY = useRef<number | null>(null);
  const isDraggingCarousel = useRef<boolean>(false);

  const handleCarouselTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
    touchEndX.current = e.targetTouches[0].clientX;
    touchStartY.current = e.targetTouches[0].clientY;
    touchEndY.current = e.targetTouches[0].clientY;
  };

  const handleCarouselTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
    touchEndY.current = e.targetTouches[0].clientY;
  };

  const handleCarouselTouchEnd = (allImagesList: any[], estampadosList: string[]) => {
    if (touchStartX.current === null || touchEndX.current === null) return;
    const diffX = touchStartX.current - touchEndX.current;
    const diffY = (touchStartY.current || 0) - (touchEndY.current || 0);

    if (Math.abs(diffX) > 30 && Math.abs(diffX) > Math.abs(diffY)) {
      if (diffX > 0) {
        handleNextDetailImage(allImagesList, estampadosList);
      } else {
        handlePrevDetailImage(allImagesList, estampadosList);
      }
    }
    touchStartX.current = null;
    touchEndX.current = null;
    touchStartY.current = null;
    touchEndY.current = null;
  };

  const handleCarouselMouseDown = (e: React.MouseEvent) => {
    touchStartX.current = e.clientX;
    touchEndX.current = e.clientX;
    isDraggingCarousel.current = true;
  };

  const handleCarouselMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingCarousel.current) return;
    touchEndX.current = e.clientX;
  };

  const handleCarouselMouseUp = (allImagesList: any[], estampadosList: string[]) => {
    if (!isDraggingCarousel.current) return;
    isDraggingCarousel.current = false;
    if (touchStartX.current === null || touchEndX.current === null) return;
    const diffX = touchStartX.current - touchEndX.current;
    if (Math.abs(diffX) > 30) {
      if (diffX > 0) {
        handleNextDetailImage(allImagesList, estampadosList);
      } else {
        handlePrevDetailImage(allImagesList, estampadosList);
      }
    }
    touchStartX.current = null;
    touchEndX.current = null;
  };

  const handleNextDetailImage = (allImagesList: any[], estampadosList: string[]) => {
    if (allImagesList.length <= 1) return;
    setCarouselIdx(prev => {
      const nextIdx = prev + 1 >= allImagesList.length ? 0 : prev + 1;
      const targetImg = allImagesList[nextIdx];
      const estRaw = (targetImg?.estampado || targetImg?.ref)?.trim();
      if (estRaw) {
        const match = estampadosList.find(e => e.toLowerCase() === estRaw.toLowerCase());
        setSelectedEstampado(match || estRaw.toUpperCase());
      } else if (estampadosList.length > 0) {
        setSelectedEstampado(estampadosList[nextIdx % estampadosList.length]);
      }
      return nextIdx;
    });
  };

  const handlePrevDetailImage = (allImagesList: any[], estampadosList: string[]) => {
    if (allImagesList.length <= 1) return;
    setCarouselIdx(prev => {
      const nextIdx = prev - 1 < 0 ? allImagesList.length - 1 : prev - 1;
      const targetImg = allImagesList[nextIdx];
      const estRaw = (targetImg?.estampado || targetImg?.ref)?.trim();
      if (estRaw) {
        const match = estampadosList.find(e => e.toLowerCase() === estRaw.toLowerCase());
        setSelectedEstampado(match || estRaw.toUpperCase());
      } else if (estampadosList.length > 0) {
        setSelectedEstampado(estampadosList[nextIdx % estampadosList.length]);
      }
      return nextIdx;
    });
  };

  const handleDownloadDetailImage = async (
    imgUrl?: string, 
    productName?: string, 
    ref?: string, 
    estampado?: string
  ) => {
    if (!imgUrl || isDownloadingImage) return;

    try {
      setIsDownloadingImage(true);

      // Limpiar parámetros de redimensionamiento para descargar la imagen 100% original en máxima calidad
      let cleanUrl = imgUrl;
      if (cleanUrl.includes('/storage/v1/render/image/public/')) {
        cleanUrl = cleanUrl.replace('/storage/v1/render/image/public/', '/storage/v1/object/public/');
        try {
          const u = new URL(cleanUrl);
          u.search = '';
          cleanUrl = u.toString();
        } catch (e) {}
      }

      const response = await fetch(cleanUrl, { mode: 'cors' });
      if (!response.ok) throw new Error('Error al descargar la imagen');
      const blob = await response.blob();

      // Determinar la extensión correcta
      let ext = 'jpg';
      if (blob.type.includes('png')) ext = 'png';
      else if (blob.type.includes('webp')) ext = 'webp';
      else if (blob.type.includes('jpeg') || blob.type.includes('jpg')) ext = 'jpg';
      else if (blob.type.includes('mp4')) ext = 'mp4';
      else {
        const match = cleanUrl.match(/\.(jpg|jpeg|png|webp|mp4)($|\?)/i);
        if (match) ext = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase();
      }

      // Nombre de archivo descriptivo y limpio para cuando lo guarden en el celular
      const cleanProd = (productName || 'producto')
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
      const cleanRef = ref
        ? `-${ref.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")}`
        : '';
      const cleanEst = estampado
        ? `-${estampado.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")}`
        : '';
      const fileName = `${cleanProd}${cleanRef}${cleanEst}.${ext}`;

      const file = new File([blob], fileName, { type: blob.type || `image/${ext}` });

      // En dispositivos iOS (iPhone / iPad), navigator.share permite guardar directamente en Fotos (Galería)
      // y compartir directamente a WhatsApp, Instagram, etc. con 1 solo toque.
      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || 
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

      if (isIOS && navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            files: [file],
            title: productName || 'Producto',
          });
          setDownloadSuccess(true);
          setTimeout(() => setDownloadSuccess(false), 2500);
          setIsDownloadingImage(false);
          return;
        } catch (shareErr: any) {
          if (shareErr.name === 'AbortError') {
            setIsDownloadingImage(false);
            return;
          }
        }
      }

      // Descarga directa para Android, PC y navegadores estándar:
      // En Android esto descarga el archivo e indexa de inmediato en la Galería del teléfono.
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => window.URL.revokeObjectURL(blobUrl), 2000);

      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 2500);
    } catch (err) {
      console.error('Error al descargar la imagen:', err);
      // Fallback seguro si fetch/cors es bloqueado por alguna URL externa
      try {
        const fallbackLink = document.createElement('a');
        fallbackLink.href = imgUrl;
        fallbackLink.target = '_blank';
        fallbackLink.rel = 'noopener noreferrer';
        fallbackLink.download = `${(productName || 'producto').toLowerCase().replace(/[^a-z0-9]/g, '-')}.jpg`;
        document.body.appendChild(fallbackLink);
        fallbackLink.click();
        document.body.removeChild(fallbackLink);
      } catch (e) {
        window.open(imgUrl, '_blank');
      }
    } finally {
      setIsDownloadingImage(false);
    }
  };

  // Prevenir scroll del body cuando algún modal está abierto
  useEffect(() => {
    if (isCartOpen || isPqrsOpen || !!detailProduct) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isCartOpen, isPqrsOpen, detailProduct]);

  useEffect(() => {
    if (detailProduct) {
      // Use imagenes_extra as the single source of truth for the carousel.
      // imagen_url is stored as the first item in imagenes_extra after saving.
      const rawAllImages = (detailProduct.imagenes_extra || []).map(u => decodeExtraImage(u)).filter(i => i.url);
      // Fallback: if no imagenes_extra, use imagen_url alone
      const allImages = rawAllImages.length > 0
        ? rawAllImages
        : (detailProduct.imagen_url ? [{ url: detailProduct.imagen_url, ref: '', estampado: '' }] : []);
      const safeIdx = Math.min(carouselIdx, Math.max(0, allImages.length - 1));
      const currentImage = allImages[safeIdx];
      const estName = (currentImage?.estampado || currentImage?.ref)?.trim().toUpperCase();
      if (estName) {
        setSelectedEstampado(estName);
      }
    }
  }, [carouselIdx, detailProduct]);

  const openDetail = (producto: Producto) => {
    setDetailProduct(producto);
    setCarouselIdx(0);
    // No preseleccionar talla: el usuario debe elegir manualmente
    const rawT = producto.tallas?.split(',').map(t => t.trim()).filter(Boolean) || [];
    if (rawT.length > 0) {
      setSelectedTalla('');
    } else {
      setSelectedTalla('Única');
    }
    const rawAllImages = (producto.imagenes_extra || []).map(u => decodeExtraImage(u)).filter(i => i.url);
    const firstImg = rawAllImages.length > 0 ? rawAllImages[0] : (producto.imagen_url ? { url: producto.imagen_url, ref: producto.referencia || '', estampado: '' } : null);
    const initialEst = (firstImg?.estampado || firstImg?.ref)?.trim() || producto.estampados?.split(',')[0]?.trim() || '';
    setSelectedEstampado(initialEst.toUpperCase());
    setSelectedCantidad(1);
    setFamOptionQuantities({
      dama_unica: 0,
      dama_plus: 0,
      caballero_unica: 0,
      unisex_2xl: 0,
      '2/4': 0,
      '6/8': 0,
      '10/12': 0,
      '14/16': 0,
      '18': 0
    });
    setSelectedMiembroFamilia('');
  };

  const isFamiliarProduct = (prod?: Producto | null): boolean => {
    if (!prod) return false;
    return Boolean(
      prod.es_producto_familiar || 
      prod.categoria === 'familiar' || 
      (prod.precios_familia && typeof prod.precios_familia === 'object' && Object.keys(prod.precios_familia).length > 0)
    );
  };

  const isFamOptionDisabled = (prod: Producto, adminKey: string): boolean => {
    if (!isFamiliarProduct(prod) || !prod.precios_familia) return false;
    const fam = prod.precios_familia as any;
    const disabledList: string[] = fam.opciones_deshabilitadas || [];
    if (disabledList.includes(adminKey)) return true;
    const det = fam.precios_detallados?.[adminKey];
    if (det && det.deshabilitado === true) return true;
    return false;
  };

  const getFamilyPriceBreakdown = (prod: Producto) => {
    if (!isFamiliarProduct(prod) || !prod.precios_familia) return null;
    const fam = prod.precios_familia as any || {};
    const preciosDetallados = fam.precios_detallados || {};
    const preciosMap = fam.precios_tallas || {};

    const getPrices = (key: string, fallbackDetal = 0, fallbackMayor = 0) => {
      const optObj = preciosDetallados[key];
      let detal = (optObj?.detal !== undefined && optObj?.detal !== null && Number(optObj.detal) > 0)
        ? Number(optObj.detal)
        : (preciosMap[key] ? Number(preciosMap[key]) : fallbackDetal);
      let mayor = (optObj?.mayor !== undefined && optObj?.mayor !== null && Number(optObj.mayor) > 0)
        ? Number(optObj.mayor)
        : (fallbackMayor > 0 ? fallbackMayor : (detal > 0 ? detal : 0));
      return {
        detal: detal > 0 ? getEffectivePrice({ ...prod, precio: detal, precio_detal: detal, precio_por_mayor: mayor, familia_opcion_key: key, talla: key } as any, 'detal', markupPorcentaje, ajustesProductos, descuentoPromocional) : 0,
        mayor: mayor > 0 ? getEffectivePrice({ ...prod, precio: mayor, precio_detal: detal, precio_por_mayor: mayor, familia_opcion_key: key, talla: key } as any, 'mayorista', markupPorcentaje, ajustesProductos, descuentoPromocional) : 0
      };
    };

    const dama = getPrices('Dama Única', Number(fam.dama_unica || fam.mujer || 0), 0);
    const damaPlus = getPrices('Dama Plus', Number(fam.dama_plus || 0), 0);
    const caballero = getPrices('Caballero Única', Number(fam.caballero_unica || fam.hombre || 0), 0);
    const unisex2xl = getPrices('2XL Unisex', Number(fam.unisex_2xl || 0), 0);
    const nino = getPrices('2/4', Number(fam.nino || 0), 0);

    return { dama, damaPlus, caballero, unisex2xl, nino };
  };

  const getFamilyPriceRange = (prod: Producto) => {
    if (!isFamiliarProduct(prod) || !prod.precios_familia) {
      return { minDetal: prod.precio > 0 ? prod.precio : 0, minMayor: (prod.precio_por_mayor && prod.precio_por_mayor > 0) ? prod.precio_por_mayor : 0 };
    }
    const fam = prod.precios_familia as any || {};
    const preciosDetallados = fam.precios_detallados || {};
    const preciosMap = fam.precios_tallas || {};
    const disabledList: string[] = fam.opciones_deshabilitadas || [];

    const optionKeys = ['Dama Única', 'Dama Plus', 'Caballero Única', '2XL Unisex', '2/4', '6/8', '10/12', '14/16', '18'];
    Object.keys(preciosDetallados).forEach(k => { if (!optionKeys.includes(k)) optionKeys.push(k); });
    Object.keys(preciosMap).forEach(k => { if (!optionKeys.includes(k)) optionKeys.push(k); });

    const detalPrices: number[] = [];
    const mayorPrices: number[] = [];

    optionKeys.forEach(key => {
      const isOff = disabledList.includes(key) || preciosDetallados[key]?.deshabilitado === true;
      if (isOff) return;

      const optObj = preciosDetallados[key];
      let d = 0;
      let m = 0;
      if (optObj) {
        d = Number(optObj.detal || 0);
        m = Number(optObj.mayor || 0);
      }
      if (d <= 0 && preciosMap[key] > 0) d = Number(preciosMap[key]);

      if (d <= 0) {
        if (key === 'Dama Única' && fam.dama_unica) d = Number(fam.dama_unica);
        else if (key === 'Dama Plus' && fam.dama_plus) d = Number(fam.dama_plus);
        else if (key === 'Caballero Única' && fam.caballero_unica) d = Number(fam.caballero_unica);
        else if (key === '2XL Unisex' && fam.unisex_2xl) d = Number(fam.unisex_2xl);
        else if (['2/4', '6/8', '10/12', '14/16', '18'].includes(key) && fam.nino) d = Number(fam.nino);
      }

      if (d > 0) detalPrices.push(d);
      if (m > 0) mayorPrices.push(m);
    });

    const minDetalRaw = detalPrices.length > 0 ? Math.min(...detalPrices) : (prod.precio > 0 ? prod.precio : 0);
    const minMayorRaw = mayorPrices.length > 0 ? Math.min(...mayorPrices) : (prod.precio_por_mayor && prod.precio_por_mayor > 0 ? Number(prod.precio_por_mayor) : 0);

    const minDetal = minDetalRaw > 0 ? getEffectivePrice({ ...prod, precio: minDetalRaw }, 'detal', markupPorcentaje, ajustesProductos, descuentoPromocional) : 0;
    const minMayor = minMayorRaw > 0 ? getEffectivePrice({ ...prod, precio: minMayorRaw }, 'mayorista', markupPorcentaje, ajustesProductos, descuentoPromocional) : 0;

    return { minDetal, minMayor };
  };

  const getActiveUnitPrice = (prod: Producto, miembro?: string, talla?: string, bType?: string | null) => {
    if (isFamiliarProduct(prod) && prod.precios_familia) {
      const fam = prod.precios_familia as any;
      const preciosDetallados = fam.precios_detallados || {};
      const preciosMap = fam.precios_tallas || {};

      const currentBuyerMode = bType || buyerType;

      const getOptionPrice = (optKey: string) => {
        const optObj = preciosDetallados[optKey];
        if (optObj) {
          if (currentBuyerMode === '50_unidades') {
            if (optObj.p50 > 0) return Number(optObj.p50);
            if (optObj.mayor > 0) return Number(optObj.mayor);
          }
          if (currentBuyerMode === 'mayorista') {
            if (optObj.mayor > 0) return Number(optObj.mayor);
          }
          if (optObj.detal > 0 && currentBuyerMode !== 'mayorista' && currentBuyerMode !== '50_unidades') {
            return Number(optObj.detal);
          }
        }
        if (currentBuyerMode !== 'mayorista' && currentBuyerMode !== '50_unidades') {
          if (preciosMap[optKey] > 0) return Number(preciosMap[optKey]);
        }
        return 0;
      };

      if (talla && talla !== 'Única') {
        const p = getOptionPrice(talla);
        if (p > 0) return p;
      }

      if (miembro === 'dama_unica') {
        const p = getOptionPrice('Dama Única');
        if (p > 0) return p;
        if (currentBuyerMode === 'mayorista' || currentBuyerMode === '50_unidades') {
          if (preciosDetallados['Dama Única']?.mayor > 0) return Number(preciosDetallados['Dama Única'].mayor);
        }
        if (preciosDetallados['Dama Única']?.detal > 0) return Number(preciosDetallados['Dama Única'].detal);
        if (fam.dama_unica) return Number(fam.dama_unica);
        return 0;
      }
      if (miembro === 'dama_plus') {
        const p = getOptionPrice('Dama Plus');
        if (p > 0) return p;
        if (currentBuyerMode === 'mayorista' || currentBuyerMode === '50_unidades') {
          if (preciosDetallados['Dama Plus']?.mayor > 0) return Number(preciosDetallados['Dama Plus'].mayor);
        }
        if (preciosDetallados['Dama Plus']?.detal > 0) return Number(preciosDetallados['Dama Plus'].detal);
        if (fam.dama_plus) return Number(fam.dama_plus);
        return 0;
      }
      if (miembro === 'caballero_unica') {
        const p = getOptionPrice('Caballero Única');
        if (p > 0) return p;
        if (currentBuyerMode === 'mayorista' || currentBuyerMode === '50_unidades') {
          if (preciosDetallados['Caballero Única']?.mayor > 0) return Number(preciosDetallados['Caballero Única'].mayor);
        }
        if (preciosDetallados['Caballero Única']?.detal > 0) return Number(preciosDetallados['Caballero Única'].detal);
        if (fam.caballero_unica) return Number(fam.caballero_unica);
        return 0;
      }
      if (miembro === 'unisex_2xl') {
        const p = getOptionPrice('2XL Unisex');
        if (p > 0) return p;
        if (currentBuyerMode === 'mayorista' || currentBuyerMode === '50_unidades') {
          if (preciosDetallados['2XL Unisex']?.mayor > 0) return Number(preciosDetallados['2XL Unisex'].mayor);
        }
        if (preciosDetallados['2XL Unisex']?.detal > 0) return Number(preciosDetallados['2XL Unisex'].detal);
        if (fam.unisex_2xl) return Number(fam.unisex_2xl);
        return 0;
      }

      if (miembro === 'nino') {
        if (talla && talla !== 'Única') {
          const p = getOptionPrice(talla);
          if (p > 0) return p;
          if (currentBuyerMode === 'mayorista' || currentBuyerMode === '50_unidades') {
            if (preciosDetallados[talla]?.mayor > 0) return Number(preciosDetallados[talla].mayor);
          } else {
            if (preciosDetallados[talla]?.detal > 0) return Number(preciosDetallados[talla].detal);
          }
        }
        const p = getOptionPrice('2/4');
        if (p > 0) return p;
        if (currentBuyerMode === 'mayorista' || currentBuyerMode === '50_unidades') {
          if (talla && preciosDetallados[talla]?.mayor > 0) return Number(preciosDetallados[talla].mayor);
          if (preciosDetallados['2/4']?.mayor > 0) return Number(preciosDetallados['2/4'].mayor);
        }
        if (preciosDetallados['2/4']?.detal > 0) return Number(preciosDetallados['2/4'].detal);
        if (fam.nino) return Number(fam.nino);
        return 0;
      }

      const { minDetal, minMayor } = getFamilyPriceRange(prod);
      if ((currentBuyerMode === 'mayorista' || currentBuyerMode === '50_unidades') && minMayor > 0) return minMayor;
      if (minDetal > 0) return minDetal;
      return 0;
    }

    const currentBuyerMode = bType || buyerType;
    let basePrice = prod.precio || 0;
    if (currentBuyerMode === '50_unidades') {
      if (prod.precio_50_unidades && Number(prod.precio_50_unidades) > 0) basePrice = Number(prod.precio_50_unidades);
      else if (prod.precio_por_mayor && Number(prod.precio_por_mayor) > 0) basePrice = Number(prod.precio_por_mayor);
    } else if (currentBuyerMode === 'mayorista' && prod.precio_por_mayor && Number(prod.precio_por_mayor) > 0) {
      basePrice = Number(prod.precio_por_mayor);
    }
    if (basePrice > 0 && basePrice < 1000) basePrice *= 1000;
    return basePrice;
  };

  const handleAddFromDetail = () => {
    if (!detailProduct) return;
    const tallas = detailProduct.tallas?.split(',').map(t => t.trim()).filter(Boolean) || [];
    const estampados = detailProduct.estampados?.split(',').map(e => e.trim()).filter(Boolean) || [];

    if (estampados.length > 0 && !selectedEstampado) {
      alert('Por favor selecciona un estampado');
      return;
    }

    if (isFamiliarProduct(detailProduct)) {
      const selectedEntries = Object.entries(famOptionQuantities).filter(([_, q]) => q > 0);
      if (selectedEntries.length === 0) {
        alert('Por favor selecciona al menos una cantidad en las opciones o tallas');
        return;
      }

      selectedEntries.forEach(([key, q]) => {
        let label = '';
        let tVal = 'Única';
        let memberVal = key;

        if (key === 'dama_unica') { label = 'Dama Única'; memberVal = 'dama_unica'; }
        else if (key === 'dama_plus') { label = 'Dama Plus'; memberVal = 'dama_plus'; }
        else if (key === 'caballero_unica') { label = 'Caballero Única'; memberVal = 'caballero_unica'; }
        else if (key === 'unisex_2xl') { label = '2XL Unisex'; memberVal = 'unisex_2xl'; }
        else {
          label = `Niño Talla ${key}`;
          tVal = key;
          memberVal = 'nino';
        }

        const famKey = (key === 'dama_unica' ? 'Dama Única' : key === 'dama_plus' ? 'Dama Plus' : key === 'caballero_unica' ? 'Caballero Única' : key === 'unisex_2xl' ? '2XL Unisex' : key);
        const priceDetal = getActiveUnitPrice(detailProduct, memberVal, tVal, 'detal');
        const priceMayor = getActiveUnitPrice(detailProduct, memberVal, tVal, 'mayorista');
        const price50 = getActiveUnitPrice(detailProduct, memberVal, tVal, '50_unidades');

        const resolvedImg = getVariantImageUrl({ ...detailProduct, estampado: selectedEstampado }, productos) || detailProduct.imagen_url || (detailProduct.imagenes_extra && detailProduct.imagenes_extra.length > 0 ? decodeExtraImage(detailProduct.imagenes_extra[0]).url : '');

        const productToAdd = {
          ...detailProduct,
          es_producto_familiar: true,
          precio: priceDetal > 0 ? priceDetal : 0,
          precio_por_mayor: priceMayor > 0 ? priceMayor : null,
          precio_50_unidades: price50 > 0 ? price50 : null,
          familia_opcion_key: famKey,
          nombre: `${detailProduct.nombre} (${label})`,
          imagen_url: resolvedImg
        };

        addToCart(productToAdd, tVal, selectedEstampado, q);
      });

      const resolvedFamilyImg = getVariantImageUrl({ ...detailProduct, estampado: selectedEstampado }, productos) || detailProduct.imagen_url || (detailProduct.imagenes_extra && detailProduct.imagenes_extra.length > 0 ? decodeExtraImage(detailProduct.imagenes_extra[0]).url : '');
      const totalUnitsSelected = selectedEntries.reduce((sum, [_, q]) => sum + q, 0);
      const isBulkNow = (totalUnits + totalUnitsSelected >= 6) || buyerType === 'mayorista';
      const decisionTotal = selectedEntries.reduce((sum, [k, q]) => {
        let tVal = 'Única';
        let memberVal = k;
        if (['2/4', '6/8', '10/12', '14/16', '18'].includes(k)) {
          tVal = k;
          memberVal = 'nino';
        }
        const uPrice = getActiveUnitPrice(detailProduct, memberVal, tVal, isBulkNow ? 'mayorista' : 'detal');
        const effPrice = getEffectivePrice({ ...detailProduct, precio: uPrice }, isBulkNow ? 'mayorista' : 'detal', markupPorcentaje, ajustesProductos, descuentoPromocional);
        return sum + (effPrice * q);
      }, 0);

      setDetailProduct(null);
      setAddedProductDecision({
        nombre: detailProduct.nombre,
        precio: decisionTotal,
        imagen: resolvedFamilyImg,
        talla: `${totalUnitsSelected} prendas familia`,
        cantidad: totalUnitsSelected
      });
      return;
    }

    if (tallas.length > 0 && !selectedTalla) {
      alert('Por favor selecciona una talla');
      return;
    }

    const priceDetal = getActiveUnitPrice(detailProduct, selectedMiembroFamilia, selectedTalla, 'detal');
    const priceMayor = getActiveUnitPrice(detailProduct, selectedMiembroFamilia, selectedTalla, 'mayorista');
    const price50 = getActiveUnitPrice(detailProduct, selectedMiembroFamilia, selectedTalla, '50_unidades');

    let miembroLabel = '';
    let famKey = '';
    if (selectedMiembroFamilia === 'dama_unica') { miembroLabel = 'Dama Única'; famKey = 'Dama Única'; }
    else if (selectedMiembroFamilia === 'dama_plus') { miembroLabel = 'Dama Plus'; famKey = 'Dama Plus'; }
    else if (selectedMiembroFamilia === 'caballero_unica') { miembroLabel = 'Caballero Única'; famKey = 'Caballero Única'; }
    else if (selectedMiembroFamilia === 'unisex_2xl') { miembroLabel = '2XL Unisex'; famKey = '2XL Unisex'; }
    else if (selectedMiembroFamilia === 'nino') { miembroLabel = 'Niños'; famKey = selectedTalla || '2/4'; }

    const resolvedStandardImg = getVariantImageUrl({ ...detailProduct, estampado: selectedEstampado }, productos) || detailProduct.imagen_url || (detailProduct.imagenes_extra && detailProduct.imagenes_extra.length > 0 ? decodeExtraImage(detailProduct.imagenes_extra[0]).url : '');

    const productToAdd = {
      ...detailProduct,
      precio: priceDetal > 0 ? priceDetal : detailProduct.precio,
      precio_por_mayor: priceMayor > 0 ? priceMayor : (detailProduct.precio_por_mayor || null),
      precio_50_unidades: price50 > 0 ? price50 : (detailProduct.precio_50_unidades || null),
      familia_opcion_key: famKey || undefined,
      nombre: miembroLabel ? `${detailProduct.nombre} (${miembroLabel})` : detailProduct.nombre,
      imagen_url: resolvedStandardImg
    };

    addToCart(productToAdd, selectedTalla, selectedEstampado, selectedCantidad);
    setDetailProduct(null);
    setAddedProductDecision({
      nombre: productToAdd.nombre,
      precio: (priceDetal > 0 ? priceDetal : detailProduct.precio) * selectedCantidad,
      imagen: resolvedStandardImg,
      talla: selectedTalla,
      estampado: selectedEstampado,
      cantidad: selectedCantidad
    });
  };


  
  const { 
    items, addToCart, removeFromCart, updateQuantity, total, clearCart, 
    buyerType, setBuyerType, markupPorcentaje, setMarkupPorcentaje, 
    ajustesProductos, setAjustesProductos, descuentoPromocional, setDescuentoPromocional,
    setIsBulkDiscountEnabled, totalUnits, isBulkDiscountApplied, effectiveCartBuyerType 
  } = useCart();

  const {
    currency,
    setCurrency,
    country,
    setCountry,
    isInternational,
    exchangeRate,
    formatPrice,
    showDetectedBanner,
    dismissDetectedBanner
  } = useCurrency();

  const totalSavings = isBulkDiscountApplied
    ? items.reduce((sum, item) => {
        const priceDetal = getEffectivePrice(item, 'detal', markupPorcentaje, ajustesProductos, descuentoPromocional);
        const priceEffective = getEffectivePrice(item, effectiveCartBuyerType, markupPorcentaje, ajustesProductos, descuentoPromocional);
        return sum + Math.max(0, (priceDetal - priceEffective) * item.cantidad);
      }, 0)
    : 0;

  useEffect(() => {
    setDescuentoPromocional(configuracion?.descuento_promocional || 0);
    if (configuracion) {
      setIsBulkDiscountEnabled(configuracion.descuento_mayor_carrito_activo ?? true);
      if (!(configuracion.preguntar_tipo_cliente ?? false) && buyerType === null) {
        setBuyerType('detal');
      }
    }
  }, [configuracion, buyerType, setBuyerType, setDescuentoPromocional, setIsBulkDiscountEnabled]);

  const getMinijuegosActivos = () => {
    if (configuracion?.activar_minijuegos === false || (configuracion?.activar_minijuegos as any) === 'false') {
      return false;
    }
    try {
      const tenant = getTenantId();
      const globalFlag = localStorage.getItem('config_extra_global_activar_minijuegos');
      if (globalFlag === 'false') return false;

      const tenantFlag = localStorage.getItem(`config_extra_tenant_${tenant}`);
      if (tenantFlag) {
        const parsed = JSON.parse(tenantFlag);
        if (parsed.activar_minijuegos === false) return false;
      }

      if (configuracion?.id) {
        const savedExtra = localStorage.getItem(`config_extra_${configuracion.id}`);
        if (savedExtra) {
          const parsed = JSON.parse(savedExtra);
          if (parsed.activar_minijuegos === false) return false;
        }
      }
    } catch (e) {}

    return configuracion?.activar_minijuegos ?? true;
  };

  const minijuegosActivos = getMinijuegosActivos();

  useEffect(() => {
    if (cargando) return;
    if (!minijuegosActivos) return;
    
    const isTipoModalVisible = showTipoModal || (buyerType === null && (configuracion?.preguntar_tipo_cliente ?? false));
    
    if (isTipoModalVisible) return;

    try {
      const tenant = getTenantId();
      const dismissed = sessionStorage.getItem(`temu_banner_dismissed_${tenant}`);
      if (!dismissed) {
        const timer = setTimeout(() => {
          setShowTemuBanner(true);
        }, 1200);
        return () => clearTimeout(timer);
      }
    } catch (e) {}
  }, [cargando, buyerType, showTipoModal, configuracion, minijuegosActivos]);

  const [formData, setFormData] = useState({
    nombre: '',
    cedula: '',
    email: '',
    telefono: '',
    direccion: '',
    barrio: '',
    ciudad: ''
  });
  const [modalidadPago, setModalidadPago] = useState<'transferencia' | 'contra_entrega' | 'whatsapp'>('contra_entrega');
  const [leadId, setLeadId] = useState<string | null>(null);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);

  const leadIdRef = useRef<string | null>(null);
  const isInsertingRef = useRef(false);
  const isOrderSubmittedRef = useRef(false);
  const isSubmittingOrderRef = useRef(false);

  const getStoreWhatsAppNumber = (customerPhone?: string) => {
    const cleanCustomer = (customerPhone || formData?.telefono || '').replace(/\D/g, '');
    const cleanOverride = (overrideWhatsApp || '').replace(/\D/g, '');
    if (cleanOverride && cleanOverride !== cleanCustomer && cleanOverride.length >= 7) {
      return cleanOverride;
    }
    const cleanActiveAsesor = (activeAsesor?.telefono || '').split(',')[0].replace(/\D/g, '');
    if (cleanActiveAsesor && cleanActiveAsesor !== cleanCustomer && cleanActiveAsesor.length >= 7) {
      return cleanActiveAsesor;
    }
    return (configuracion?.whatsapp || '573185637317').replace(/\D/g, '');
  };

  const saveOrUpdateLead = async (customFormData = formData) => {
    if (isOrderSubmittedRef.current) return;
    const phoneVal = validateWhatsAppPhone(customFormData.telefono, isInternational);
    const currentLeadId = leadIdRef.current || leadId;
    
    // NUNCA guardar o crear borrador/lead si el teléfono no es un celular colombiano válido de 10 dígitos (inicia por 3)
    // Esto evita que la columna de abandonos se llene de números incompletos o inexistentes en WhatsApp.
    if ((!currentLeadId && !phoneVal.isValid) || items.length === 0) return;

    try {
      const tenant = getTenantId();
      const numeroWhatsApp = getStoreWhatsAppNumber(customFormData.telefono);
      
      const metodoEnvioLabel = metodoRecepcion === 'tienda' 
        ? `Recoger en Tienda (${configuracion?.direccion || 'Sede Principal'})` 
        : `Envío a domicilio`;

      const metodoPagoLabel = modalidadPago === 'transferencia' 
        ? '[ Transferencia Bancaria ]' 
        : modalidadPago === 'contra_entrega' 
        ? '[ Pago Contra Entrega ]' 
        : '[ Coordinar por WhatsApp ]';

      let buyerLabel = '';
      if (buyerType === 'mayorista') buyerLabel = 'Mayorista';
      else if (buyerType === '50_unidades') buyerLabel = '50+ unidades';
      else buyerLabel = isBulkDiscountApplied ? 'Al detal (Con descuento por mayor)' : 'Al detal';

      const productosProcesados = items.map(item => {
        const effectivePrice = getEffectivePrice(item, effectiveCartBuyerType, markupPorcentaje, ajustesProductos, descuentoPromocional);
        const isWholesale = effectiveCartBuyerType === 'mayorista' || isBulkDiscountApplied || buyerType === 'mayorista';
        const itemImg = getVariantImageUrl(item, productos) || item.imagen_url;
        return {
          ...item,
          imagen_url: itemImg,
          precio_detal: item.precio_detal || item.precio,
          precio: effectivePrice,
          precio_aplicado_mayor: isWholesale,
          _metodo_pago: metodoPagoLabel,
          _metodo_envio: metodoEnvioLabel,
          _tipo_compra: buyerLabel,
          _departamento: selectedDepartamento || ''
        };
      });

      const ciudadFormateada = customFormData.ciudad 
        ? (selectedDepartamento && !customFormData.ciudad.includes(selectedDepartamento) ? `${customFormData.ciudad}, ${selectedDepartamento}` : customFormData.ciudad)
        : (selectedDepartamento || '');

      let direccionFormateada = '';
      if (metodoRecepcion === 'tienda') {
        direccionFormateada = `Recoger en Tienda (${configuracion?.direccion || 'Sede Principal'})`;
      } else {
        const barrioTxt = customFormData.barrio ? ` (Barrio: ${customFormData.barrio.trim()})` : '';
        direccionFormateada = customFormData.direccion ? `${customFormData.direccion.trim()}${barrioTxt}` : '';
      }

      const cedVal = (customFormData.cedula || '').trim();
      const emailVal = (customFormData.email || '').trim();

      // Payload completo para alimentar en tiempo real el Lead / Carrito Abandonado
      const basePayload: any = {
        nombre: customFormData.nombre.trim() || 'Cliente Anónimo',
        telefono: customFormData.telefono.trim(),
        ciudad: ciudadFormateada || 'Por definir',
        direccion: direccionFormateada,
        cedula: cedVal,
        cliente_cedula: cedVal,
        email: emailVal,
        cliente_email: emailVal,
        tenant_id: tenant,
        estado: 'abandonado',
        linea_whatsapp: numeroWhatsApp,
        productos: productosProcesados,
        total: total,
        metodo_pago: metodoPagoLabel,
        metodo_envio: metodoEnvioLabel,
        modalidad_pago: modalidadPago,
        metodo_recepcion: metodoRecepcion,
        tipo_compra: buyerLabel,
        departamento: selectedDepartamento || ''
      };

      const currentId = leadIdRef.current || leadId;

      if (currentId) {
        // Intento 1: payload completo
        let { error: updateErr } = await supabase.from('leads').update(basePayload).eq('id', currentId);
        
        if (updateErr) {
          console.warn('Lead update con campos completos falló, reintentando sin columnas extendidas:', updateErr.message);
          const p1 = { ...basePayload }; 
          delete p1.metodo_envio; delete p1.modalidad_pago; delete p1.metodo_recepcion; delete p1.tipo_compra; delete p1.departamento;
          let { error: err1 } = await supabase.from('leads').update(p1).eq('id', currentId);
          if (err1) {
            console.warn('Lead update p1 falló, probando sin campos opcionales:', err1.message);
            const p2 = { ...basePayload }; 
            delete p2.cliente_cedula; delete p2.cliente_email; delete p2.cedula; delete p2.email; delete p2.metodo_envio; delete p2.modalidad_pago; delete p2.metodo_recepcion; delete p2.tipo_compra; delete p2.departamento;
            let { error: err2 } = await supabase.from('leads').update(p2).eq('id', currentId);
            if (err2) {
              const p3 = {
                nombre: basePayload.nombre,
                telefono: basePayload.telefono,
                ciudad: basePayload.ciudad,
                direccion: basePayload.direccion,
                tenant_id: basePayload.tenant_id,
                estado: 'abandonado',
                productos: basePayload.productos,
                total: basePayload.total
              };
              await supabase.from('leads').update(p3).eq('id', currentId);
            }
          }
        }
      } else {
        if (isInsertingRef.current) return;
        isInsertingRef.current = true;
        
        // Intento 1: payload completo
        let { data, error } = await supabase.from('leads').insert(basePayload).select('id').single();

        if (error) {
          console.warn('Lead insert completo falló, reintentando sin columnas extendidas:', error.message);
          const p1 = { ...basePayload }; 
          delete p1.metodo_envio; delete p1.modalidad_pago; delete p1.metodo_recepcion; delete p1.tipo_compra; delete p1.departamento;
          const res1 = await supabase.from('leads').insert(p1).select('id').single();
          data = res1.data; error = res1.error;

          if (error) {
            console.warn('Lead insert p1 falló, probando sin campos opcionales:', error.message);
            const p2 = { ...basePayload }; 
            delete p2.cliente_cedula; delete p2.cliente_email; delete p2.cedula; delete p2.email; delete p2.metodo_envio; delete p2.modalidad_pago; delete p2.metodo_recepcion; delete p2.tipo_compra; delete p2.departamento;
            const res2 = await supabase.from('leads').insert(p2).select('id').single();
            data = res2.data; error = res2.error;

            if (error) {
              console.warn('Lead insert p2 falló, probando con payload ultra esencial p3:', error.message);
              const p3 = {
                nombre: basePayload.nombre,
                telefono: basePayload.telefono,
                ciudad: basePayload.ciudad,
                direccion: basePayload.direccion,
                tenant_id: basePayload.tenant_id,
                estado: 'abandonado',
                productos: basePayload.productos,
                total: basePayload.total
              };
              const res3 = await supabase.from('leads').insert(p3).select('id').single();
              data = res3.data; error = res3.error;
            }
          }
        }

        if (data?.id) {
          setLeadId(data.id);
          leadIdRef.current = data.id;
        }
        isInsertingRef.current = false;
      }
    } catch (err) {
      console.error('Error guardando borrador / carrito abandonado:', err);
      isInsertingRef.current = false;
    }
  };


  // Auto-buscar cliente anterior por teléfono para autocompletar Nombre, Cédula, Ciudad y Dirección
  useEffect(() => {
    const cleanPhone = (formData.telefono || '').replace(/\D/g, '');
    if (cleanPhone.length < 7) return;

    const timer = setTimeout(async () => {
      try {
        const tenant = getTenantId();
        // 1. Buscar en clientes_exitosos
        const { data: clienteExito } = await supabase
          .from('clientes_exitosos')
          .select('*')
          .eq('telefono', cleanPhone)
          .eq('tenant_id', tenant)
          .maybeSingle();

        if (clienteExito && clienteExito.nombre) {
          setFormData(prev => ({
            ...prev,
            nombre: prev.nombre.trim() ? prev.nombre : (clienteExito.nombre || prev.nombre)
          }));
          return;
        }

        // 2. Si no está en clientes_exitosos, buscar en el último pedido realizado
        const { data: ultimoPedido } = await supabase
          .from('pedidos')
          .select('cliente_nombre, cliente_cedula, cliente_email, direccion, ciudad, linea_whatsapp')
          .eq('cliente_telefono', cleanPhone)
          .eq('tenant_id', tenant)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (ultimoPedido && ultimoPedido.cliente_nombre) {
          setFormData(prev => ({
            ...prev,
            nombre: prev.nombre.trim() ? prev.nombre : (ultimoPedido.cliente_nombre || prev.nombre),
            cedula: prev.cedula.trim() ? prev.cedula : (ultimoPedido.cliente_cedula || prev.cedula),
            email: prev.email.trim() ? prev.email : (ultimoPedido.cliente_email || prev.email),
            direccion: prev.direccion.trim() ? prev.direccion : (ultimoPedido.direccion || prev.direccion),
            ciudad: prev.ciudad.trim() ? prev.ciudad : (ultimoPedido.ciudad || prev.ciudad)
          }));
        }

        // 3. Fidelización / Retención de Asesor: Si el cliente ya fue atendido por un asesor en pedidos o leads previos,
        // mantenerlo con su asesor asignado para evitar que el round-robin lo mueva a otra asesora
        const isExplicitLink = sessionStorage.getItem(`ws_explicit_${tenant}`) === 'true';
        if (!isExplicitLink) {
          let prevAsesorPhone = ultimoPedido?.linea_whatsapp || null;
          if (!prevAsesorPhone) {
            const { data: ultimoLead } = await supabase
              .from('leads')
              .select('linea_whatsapp')
              .eq('telefono', cleanPhone)
              .eq('tenant_id', tenant)
              .not('linea_whatsapp', 'is', null)
              .order('created_at', { ascending: false })
              .limit(1)
              .maybeSingle();
            if (ultimoLead?.linea_whatsapp) {
              prevAsesorPhone = ultimoLead.linea_whatsapp;
            }
          }

          if (prevAsesorPhone) {
            const cleanPrev = prevAsesorPhone.replace(/\D/g, '');
            const normPrev = cleanPrev.length >= 10 ? cleanPrev.slice(-10) : cleanPrev;
            if (normPrev) {
              let matchedAdvisor = (tiendaAsesores || []).find((a: any) => {
                if (!a.telefono) return false;
                return a.telefono.split(',').some((p: string) => {
                  const cp = p.replace(/\D/g, '');
                  const np = cp.length >= 10 ? cp.slice(-10) : cp;
                  return np === normPrev;
                });
              });

              if (!matchedAdvisor) {
                const { data: dbAsesores } = await supabase
                  .from('asesores')
                  .select('id, nombre, telefono, foto_url')
                  .eq('tenant_id', tenant);
                if (dbAsesores) {
                  matchedAdvisor = dbAsesores.find((a: any) => {
                    if (!a.telefono) return false;
                    return a.telefono.split(',').some((p: string) => {
                      const cp = p.replace(/\D/g, '');
                      const np = cp.length >= 10 ? cp.slice(-10) : cp;
                      return np === normPrev;
                    });
                  });
                }
              }

              if (matchedAdvisor) {
                const primerTel = matchedAdvisor.telefono.split(',')[0].replace(/\D/g, '');
                setOverrideWhatsApp(primerTel);
                sessionStorage.setItem(`ws_override_${tenant}`, primerTel);
                localStorage.setItem(`assigned_asesor_${tenant}`, primerTel);
                setActiveAsesor({
                  id: matchedAdvisor.id,
                  nombre: matchedAdvisor.nombre || 'Asesor Comercial',
                  foto_url: matchedAdvisor.foto_url || '',
                  telefono: primerTel,
                  isMayorista: false
                });
              }
            }
          }
        }
      } catch (e) {
        console.warn('Error autocompletando datos por teléfono:', e);
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [formData.telefono]);

  // Disparar o actualizar lead en tiempo real tan pronto el cliente llena o modifica cualquier campo con celular válido
  useEffect(() => {
    if (isOrderSubmittedRef.current) return;
    const phoneVal = validateWhatsAppPhone(formData.telefono, isInternational);
    const currentLeadId = leadIdRef.current || leadId;

    // Solo se dispara si ya existe un leadId o si el teléfono ya es un celular de WhatsApp válido (10 dígitos)
    if ((!currentLeadId && !phoneVal.isValid) || items.length === 0) return;

    const delayDebounceFn = setTimeout(() => {
      saveOrUpdateLead(formData);
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [formData.nombre, formData.telefono, formData.cedula, formData.email, formData.direccion, formData.ciudad, selectedDepartamento, metodoRecepcion, modalidadPago, items, total, leadId]);

  // Re-disparar lead cuando configuracion cargue (fix race condition: config llega tarde)
  useEffect(() => {
    if (!configuracion) return;
    if (isOrderSubmittedRef.current) return;
    const phoneVal = validateWhatsAppPhone(formData.telefono, isInternational);
    if (!phoneVal.isValid || items.length === 0) return;
    if (leadIdRef.current || leadId) return; // ya existe el lead, no crear duplicado
    
    const t = setTimeout(() => {
      saveOrUpdateLead(formData);
    }, 600);
    return () => clearTimeout(t);
  }, [configuracion]);





  const imageFitStyle = configuracion?.tarjeta_imagen_fit || 'cover';
  const imagePosStyle = configuracion?.tarjeta_imagen_posicion || 'top';
  const imageAspectStyle = configuracion?.tarjeta_imagen_aspecto || '1/1';

  const cardImageStyle = useMemo(() => {
    let aspect = '1 / 1';
    if (imageAspectStyle === '1/1') aspect = '1 / 1';
    else if (imageAspectStyle === '3/4') aspect = '3 / 4';
    else if (imageAspectStyle === '4/5') aspect = '4 / 5';
    else if (imageAspectStyle === '4/3') aspect = '4 / 3';
    else if (imageAspectStyle === '16/9') aspect = '16 / 9';
    else if (imageAspectStyle === 'auto') aspect = 'auto';

    return {
      objectFit: (imageFitStyle || 'contain') as any,
      objectPosition: (imagePosStyle || 'center') as any,
      aspectRatio: aspect,
      width: '100%',
      height: '100%',
      display: 'block',
      backgroundColor: '#ffffff'
    };
  }, [imageFitStyle, imagePosStyle, imageAspectStyle]);

  const productosFiltrados = useMemo(() => {
    const catActual = categorias.find(c => c.slug === filtroCategoria);
    let list = (filtroCategoria === 'todos' 
      ? productos 
      : productos.filter(p => {
          const pCat = (p.categoria || '').toLowerCase().trim();
          return pCat === filtroCategoria.toLowerCase().trim()
            || pCat === (catActual?.nombre || '').toLowerCase().trim()
            || pCat === (catActual?.slug || '').toLowerCase().trim();
        })).filter(p => !p.oculto);

    if (filtroCategoria !== 'todos' && filtroSubcategoria !== 'todas') {
      const subcatActual = subcategorias.find(s => s.slug === filtroSubcategoria);
      list = list.filter(p => {
        const pSub = (p.subcategoria || '').toLowerCase().trim();
        return pSub === filtroSubcategoria.toLowerCase().trim()
          || pSub === (subcatActual?.nombre || '').toLowerCase().trim()
          || pSub === (subcatActual?.slug || '').toLowerCase().trim();
      });
    }

    if (ajustesProductos) {
      list = list.filter(p => {
        const productSetting = ajustesProductos[p.id];
        const isHiddenObject = productSetting && typeof productSetting === 'object' && productSetting.oculto;
        const isHiddenArray = ajustesProductos.hidden_products?.includes(p.id);
        return !isHiddenObject && !isHiddenArray;
      });
    }

    if (busqueda.trim()) {
      const cleanStr = (str: string) => 
        (str || '').normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
      const q = cleanStr(busqueda);
      list = list.filter(p =>
        cleanStr(p.nombre || '').includes(q) ||
        cleanStr(p.descripcion || '').includes(q) ||
        cleanStr(p.categoria || '').includes(q) ||
        cleanStr(p.referencia || '').includes(q)
      );
    }

    return list;
  }, [productos, filtroCategoria, filtroSubcategoria, categorias, subcategorias, ajustesProductos, busqueda]);

  const totalItems = items.reduce((sum, item) => sum + item.cantidad, 0);

  const recommendedProducts = useMemo(() => {
    if (items.length === 0) return [];
    const inCartIds = items.map(i => i.id);
    const available = productos.filter(p => !inCartIds.includes(p.id) && !p.oculto);
    return available.slice(0, 5);
  }, [productos, items]);

  // Auto-rotación de productos recomendados en el carrito cada 3.5s
  useEffect(() => {
    if (!isCartOpen || recommendedProducts.length <= 1) return;
    const interval = setInterval(() => {
      setIsRecommendedAnimating(true);
      setTimeout(() => {
        setRecommendedIdx(prev => (prev + 1) % Math.min(5, recommendedProducts.length));
        setIsRecommendedAnimating(false);
      }, 300);
    }, 3500);
    return () => clearInterval(interval);
  }, [isCartOpen, recommendedProducts.length]);

  const handleEnviarPedido = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Evitar múltiples envíos si ya hay un envío en curso
    if (isSubmittingOrderRef.current) return;
    
    if (buyerType === 'mayorista' && totalUnits < 6) {
      alert(`Tienes que comprar mínimo 6 unidades para poder comprar en nuestro catálogo mayorista. Actualmente llevas ${totalUnits} ${totalUnits === 1 ? 'unidad' : 'unidades'}. Agrega ${6 - totalUnits} más a tu carrito.`);
      return;
    }

    if (!formData.nombre.trim()) {
      alert('Por favor ingresa tu nombre completo.');
      return;
    }
    if (!formData.telefono.trim()) {
      alert('Por favor ingresa tu número de teléfono / WhatsApp.');
      return;
    }
    const phoneVal = validateWhatsAppPhone(formData.telefono, isInternational);
    if (!phoneVal.isValid) {
      alert(phoneVal.message || (isInternational ? 'Por favor verifica tu número telefónico o WhatsApp.' : 'Por favor verifica tu número celular. Debe tener 10 dígitos y pertenecer a un operador en Colombia (iniciando por 3, ej: 300 123 4567).'));
      return;
    }
    if (formData.email.trim() && !formData.email.includes('@')) {
      alert('Por favor ingresa un correo electrónico válido o déjalo en blanco.');
      return;
    }
    if (metodoRecepcion === 'domicilio') {
      if (!isInternational && !selectedDepartamento.trim()) {
        alert('Por favor selecciona tu departamento de residencia.');
        return;
      }
      if (!formData.ciudad.trim()) {
        alert(isInternational ? 'Por favor ingresa tu ciudad o provincia.' : 'Por favor selecciona o ingresa tu ciudad o municipio.');
        return;
      }
      if (!isInternational && !formData.barrio.trim()) {
        alert('Por favor ingresa el nombre de tu barrio.');
        return;
      }
      if (!formData.direccion.trim()) {
        alert('Por favor ingresa tu dirección exacta de entrega (Calle, Carrera, número, apto).');
        return;
      }
      const addrVal = validateAddressFormat(formData.direccion, formData.barrio, formData.ciudad, selectedDepartamento, isInternational);
      if (!addrVal.isValidFormat) {
        alert(addrVal.message);
        return;
      }
    }
    
    // Bloqueo inmediato para prevenir clics repetidos
    isSubmittingOrderRef.current = true;
    setIsSubmittingOrder(true);

    try {
      // Stock real justo antes de confirmar: otra persona pudo comprar lo mismo
      const stockMapa = await cargarStock(effectiveTenant || getTenantId());
      const repartoStock = repartir(items.map(it => ({ prod: it as { referencia?: string; stock_modo?: string | null; dias_encargo?: number | null }, talla: String(it.talla || ''), cantidad: it.cantidad })), stockMapa);
      const sinStock = repartoStock.map((x, i) => ({ x, it: items[i] })).filter(({ x }) => x.bloqueado > 0);
      if (sinStock.length > 0) {
        alert('Algunos productos ya no tienen suficiente stock:\n\n' + sinStock.map(({ x, it }) => `• ${it.nombre}${it.talla ? ' (' + it.talla + ')' : ''}: quedan ${Math.max(0, x.disponible)} y pediste ${it.cantidad}`).join('\n') + '\n\nAjusta las cantidades en tu carrito para continuar.');
        isSubmittingOrderRef.current = false;
        setIsSubmittingOrder(false);
        return;
      }
      const unidadesEncargo = repartoStock.reduce((a, x) => a + x.encargo, 0);
      const diasEncargo = repartoStock.reduce((m, x) => (x.encargo > 0 ? Math.max(m, x.dias) : m), 0);

      // Construir el mensaje para WhatsApp
      let buyerLabel = '';
      if (buyerType === 'mayorista') buyerLabel = 'Mayorista';
      if (buyerType === 'detal' || buyerType === null) buyerLabel = isBulkDiscountApplied ? 'Al detal (Con descuento por mayor aplicable)' : 'Al detal';
      if (buyerType === '50_unidades') buyerLabel = '50+ unidades';

      let mensaje = `Hola, mi nombre es ${formData.nombre}.\n`;
      if (formData.cedula) {
        mensaje += `*Cédula:* ${formData.cedula}\n`;
      }
      if (formData.email?.trim()) {
        mensaje += `*Correo:* ${formData.email.trim()}\n`;
      }
      const metodoPagoLabel = isInternational
        ? '[ Pago Internacional ]'
        : (modalidadPago === 'transferencia' ? '[ Transferencia Bancaria ]' : '[ Pago Contra Entrega ]');

      mensaje += `*Tipo de compra:* ${buyerLabel}\n`;
      mensaje += `*Método de pago:* ${metodoPagoLabel}\n`;
      if (isBulkDiscountApplied) {
        mensaje += `*DESCUENTO AL POR MAYOR APLICADO* (Llevas 6 o mas productos)\n`;
      }
      if (isInternational) {
        mensaje += `*País de destino:* ${country.flag} ${country.name} (${country.dialCode})\n`;
        mensaje += `*Moneda de liquidación:* Dólares (USD) 🌎\n`;
      }
      mensaje += `*Teléfono:* ${country.dialCode ? `${country.dialCode} ` : ''}${formData.telefono}\n`;
      const dirTexto = formData.barrio ? `${formData.direccion} (Barrio ${formData.barrio})` : formData.direccion;
      mensaje += `*Dirección:* ${dirTexto}, ${formData.ciudad}\n\n`;
      
      mensaje += `*PRODUCTOS:*\n`;
      const mensajeProductos = items.map(item => {
        const itemPrice = getEffectivePrice(item, effectiveCartBuyerType, markupPorcentaje, ajustesProductos, descuentoPromocional) * item.cantidad;
        const priceText = itemPrice > 0 ? formatPrice(itemPrice) : 'Precio por acordar con asesor';
        return `- ${item.cantidad}x ${item.nombre} ${item.talla ? `(Talla: ${item.talla}) ` : ''}${item.estampado ? `(Estampado: ${item.estampado}) ` : ''}- ${priceText}`;
      }).join('\n');
      mensaje += mensajeProductos;
      
      if (isInternational) {
        mensaje += `\n\n*TOTAL PRODUCTOS:* ${formatPrice(total)} (~$${total.toLocaleString('es-CO')} COP)`;
        mensaje += `\n*Tasa aplicada:* 1 USD ≈ $${Math.round(exchangeRate).toLocaleString('es-CO')} COP`;
        mensaje += `\n*ENVÍO INTERNACIONAL:* Pendiente por cotizar según peso y país (${country.name}).`;
        mensaje += `\n\n_Hola asesor, por favor indícame las opciones de pago internacional (Transferencia, Enlace de pago, etc.) y el valor del envío a mi país._`;
      } else if (modalidadPago === 'transferencia') {
        mensaje += `\n\n*TOTAL PRODUCTOS:* ${formatPrice(total)}`;
        mensaje += `\n*ENVÍO:* Pendiente por calcular.`;
        
        let metodosInfo = '';
        if (configuracion?.metodos_pago) {
          try {
            const parsed = JSON.parse(configuracion.metodos_pago);
            if (Array.isArray(parsed) && parsed.length > 0) {
              const validMetodos = parsed.filter((m: any) => (m.banco && m.banco.trim()) || (m.numero && m.numero.trim()));
              if (validMetodos.length > 0) {
                metodosInfo = `\n\n💳 *DATOS PARA TRANSFERENCIA:*\n` + validMetodos.map((m: any) => `• *${m.banco}* ${m.tipo ? `(${m.tipo})` : ''}: \`${m.numero}\``).join('\n');
              }
            } else if (typeof configuracion.metodos_pago === 'string' && configuracion.metodos_pago.trim()) {
              metodosInfo = `\n\n💳 *DATOS PARA TRANSFERENCIA:*\n${configuracion.metodos_pago}`;
            }
          } catch {
            if (typeof configuracion.metodos_pago === 'string' && configuracion.metodos_pago.trim()) {
              metodosInfo = `\n\n💳 *DATOS PARA TRANSFERENCIA:*\n${configuracion.metodos_pago}`;
            }
          }
        }
        if (metodosInfo) {
          mensaje += metodosInfo;
          mensaje += `\n\n_Por favor envía el comprobante de pago por este chat para procesar y despachar tu pedido._`;
        }
      } else {
        mensaje += `\n\n*TOTAL PRODUCTOS:* ${formatPrice(total)}`;
        mensaje += `\n*ENVÍO:* PAGO CONTRA ENTREGA\n\nCancela al momento de recibir tu pedido el valor de las prendas + el costo del envío. ¡Fácil, seguro y sin pagos anticipados!`;
      }

      if (unidadesEncargo > 0) mensaje += `\n\n📦 *Nota:* ${unidadesEncargo} unidad(es) son POR ENCARGO, listas en ~${diasEncargo} días.`;

      const numeroWhatsApp = getStoreWhatsAppNumber(formData.telefono);

      let orderId = '';
      // Guardar en la base de datos de pedidos
      try {
        const metodoEnvioLabel = metodoRecepcion === 'tienda' 
          ? `Recoger en Tienda (${configuracion?.direccion || 'Sede Principal'})` 
          : `Envío a domicilio`;

        const metodoPagoStr = metodoPagoLabel;

        const ciudadFormateada = isInternational
          ? (formData.ciudad ? `${formData.ciudad}, ${country.name}` : country.name)
          : (formData.ciudad 
            ? (selectedDepartamento && !formData.ciudad.includes(selectedDepartamento) ? `${formData.ciudad}, ${selectedDepartamento}` : formData.ciudad)
            : (selectedDepartamento || ''));

        const direccionFormateada = formData.direccion 
          ? formData.direccion 
          : (metodoRecepcion === 'tienda' ? `Recoger en Tienda (${configuracion?.direccion || 'Sede Principal'})` : '');

        const productosBase = items.map(item => {
          let effectivePrice = getEffectivePrice(item, effectiveCartBuyerType, markupPorcentaje, ajustesProductos, descuentoPromocional);
          const isWholesale = effectiveCartBuyerType === 'mayorista' || isBulkDiscountApplied || buyerType === 'mayorista';
          const isFam = isFamiliarProduct(item);
          if (effectivePrice <= 0) {
            if (isFam && item.precios_familia) {
              const famPrices = getFamilyOptionPrices(item, item.talla, item.nombre, item.familia_opcion_key);
              if (famPrices) {
                effectivePrice = isWholesale ? (famPrices.mayor || famPrices.detal || 0) : (famPrices.detal || 0);
              }
            } else if (item.precio && item.precio > 0) {
              effectivePrice = item.precio;
            }
          }
          const itemImg = getVariantImageUrl(item, productos) || item.imagen_url;
          return {
            ...item,
            imagen_url: itemImg,
            precio_detal: (item.precio_detal && item.precio_detal > 0) ? item.precio_detal : (item.precio && item.precio > 0 ? item.precio : 0),
            precio: effectivePrice > 0 ? effectivePrice : 0,
            precio_aplicado_mayor: isWholesale,
            _metodo_pago: metodoPagoStr,
            _metodo_envio: metodoEnvioLabel,
            _tipo_compra: buyerLabel,
            _departamento: selectedDepartamento || ''
          };
        });
        // Lo que no hay en stock se guarda aparte, marcado "por encargo"
        const productosProcesados = productosBase.flatMap((p, i) => {
          const rp = repartoStock[i];
          if (!rp || rp.encargo <= 0) return [p];
          const partes = [];
          if (rp.normal > 0) partes.push({ ...p, cantidad: rp.normal });
          partes.push({ ...p, cantidad: rp.encargo, por_encargo: true, dias_encargo: rp.dias });
          return partes;
        });

        const cedVal = (formData.cedula || '').trim();
        const emailVal = (formData.email || '').trim();

        let direccionConDatos = direccionFormateada;
        if (cedVal && !direccionConDatos.includes(cedVal)) {
          direccionConDatos += ` | CC: ${cedVal}`;
        }
        if (emailVal && !direccionConDatos.includes(emailVal)) {
          direccionConDatos += ` | Email: ${emailVal}`;
        }

        let insertPayload: any = {
          cliente_nombre: formData.nombre,
          cliente_telefono: formData.telefono,
          cliente_cedula: cedVal,
          cliente_email: emailVal,
          direccion: direccionConDatos,
          ciudad: ciudadFormateada,
          total: total,
          productos: productosProcesados,
          linea_whatsapp: numeroWhatsApp,
          tenant_id: effectiveTenant || getTenantId(),
          origen: obtenerOrigen() || null,
          metodo_pago: metodoPagoStr,
          metodo_envio: metodoEnvioLabel,
          modalidad_pago: modalidadPago,
          metodo_recepcion: metodoRecepcion,
          tipo_compra: buyerLabel,
          departamento: isInternational ? country.name : (selectedDepartamento || ''),
          estado: modalidadPago === 'contra_entrega' ? 'contra_entrega' : 'pendiente'
        };

        let { data: newOrder, error: dbErr } = await supabase.from('pedidos').insert(insertPayload).select('id').single();

        if (dbErr) {
          console.warn('Insert pedido falló:', dbErr.message);
          // Reintento sin columnas opcionales por si alguna falta
          const pClean = { ...insertPayload };
          delete pClean.cliente_cedula; delete pClean.cliente_email; delete pClean.origen;
          delete pClean.metodo_pago; delete pClean.metodo_envio; delete pClean.modalidad_pago;
          delete pClean.metodo_recepcion; delete pClean.tipo_compra; delete pClean.departamento;
          const retry = await supabase.from('pedidos').insert(pClean).select('id').single();
          if (!retry.error) {
            newOrder = retry.data;
            dbErr = null;
          } else {
            console.error('Error en reintento de pedido:', retry.error);
          }
        }

        if (newOrder) {
          orderId = newOrder.id;
        }

        isOrderSubmittedRef.current = true;
        const currentLeadId = leadIdRef.current || leadId;
        if (currentLeadId) {
          await supabase.from('leads').update({ estado: 'completado' }).eq('id', currentLeadId);
          setLeadId(null);
          leadIdRef.current = null;
        }
      } catch (dbErr) {
        console.error('Error al registrar pedido en base de datos:', dbErr);
      }

      if (modalidadPago === 'transferencia') {
        const finalTargetId = orderId || (leadIdRef.current || leadId);
        if (finalTargetId) {
          const shortOrderId = finalTargetId.slice(0, 8);
          const uploadLink = `${window.location.origin}/pago/${shortOrderId}`;
          mensaje += `\n*Sube tu comprobante de pago aqui:* ${uploadLink}\n`;
        }
      } else if (modalidadPago === 'contra_entrega') {
        const finalTargetId = orderId || (leadIdRef.current || leadId);
        if (finalTargetId) {
          const shortOrderId = finalTargetId.slice(0, 8);
          const guiaLink = `${window.location.origin}/guia/${shortOrderId}`;
          mensaje += `\n*Ver guia / evidencia de envio:* ${guiaLink}\n`;
        }
      }

      let cleanWhatsApp = numeroWhatsApp.replace(/\D/g, '');
      if (cleanWhatsApp.length === 10) {
        cleanWhatsApp = '57' + cleanWhatsApp;
      }
      const whatsappUrl = `https://wa.me/${cleanWhatsApp}?text=${encodeURIComponent(mensaje)}`;

      const dateCode = new Date().toISOString().slice(0,10).replace(/-/g,'');
      const seqNum = orderId ? orderId.slice(0,4).toUpperCase() : Math.floor(1000 + Math.random() * 9000).toString();
      const formattedOrderCode = `#HER-${dateCode}-${seqNum}`;

      setOrderSummaryData({
        orderCode: formattedOrderCode,
        subtotal: total,
        total: total,
        metodoPagoLabel: metodoPagoLabel,
        modalidadPago: modalidadPago,
        whatsappUrl: whatsappUrl
      });

      // Limpiar después de enviar
      setIsCartOpen(false);
      setIsCheckoutMode(false);
      clearCart();
      setFormData({ nombre: '', cedula: '', email: '', telefono: '', direccion: '', barrio: '', ciudad: '' });
    } catch (err) {
      console.error('Error al procesar el pedido:', err);
      alert('Ocurrió un error al procesar el pedido. Por favor intenta nuevamente.');
    } finally {
      setTimeout(() => {
        isOrderSubmittedRef.current = false;
        isSubmittingOrderRef.current = false;
        setIsSubmittingOrder(false);
      }, 2000);
    }
  };

  return (
    <div className="menu-app-container">
      {Boolean(configuracion?.tematica_navidad) && <SnowfallEffect />}
      {/* ── BANNER DE DETECCIÓN AUTOMÁTICA DE UBICACIÓN INTERNACIONAL ── */}
      {showDetectedBanner && (
        <div style={{
          position: 'fixed',
          top: '14px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 99999,
          width: 'calc(100% - 24px)',
          maxWidth: '500px',
          background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
          color: '#ffffff',
          borderRadius: '16px',
          padding: '0.75rem 0.95rem',
          boxShadow: '0 12px 28px -4px rgba(15, 23, 42, 0.4), 0 0 0 1px rgba(255,255,255,0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.65rem',
          fontFamily: "'Poppins', sans-serif"
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', minWidth: 0 }}>
            <span style={{ fontSize: '1.4rem', flexShrink: 0 }}>{country.flag}</span>
            <div style={{ fontSize: '0.76rem', lineHeight: 1.35, color: '#f8fafc' }}>
              <span>Detectamos tu visita desde <strong>{country.name}</strong>. Dolarizamos los precios automáticamente en <strong>USD</strong>.</span>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexShrink: 0 }}>
            <button
              onClick={() => {
                setCurrency('COP');
                dismissDetectedBanner();
              }}
              style={{
                background: 'rgba(255, 255, 255, 0.16)',
                border: 'none',
                color: '#ffffff',
                fontSize: '0.7rem',
                fontWeight: 500,
                padding: '0.32rem 0.6rem',
                borderRadius: '8px',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                fontFamily: "'Poppins', sans-serif"
              }}
            >
              Ver en COP
            </button>
            <button
              onClick={dismissDetectedBanner}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#94a3b8',
                fontSize: '1rem',
                cursor: 'pointer',
                padding: '0 4px',
                display: 'flex',
                alignItems: 'center'
              }}
              aria-label="Cerrar aviso"
            >
              ✕
            </button>
          </div>
        </div>
      )}
      <div className={`menu-app-header ${isMediaVideo(mayoristaBranding?.video || configuracion?.video_hero_url) ? 'has-video' : ''}`} style={{ position: 'relative', overflow: 'visible' }}>
        <div className="hero-media-wrap" style={{ position: 'relative', overflow: 'visible', height: 'clamp(240px, 60vw, 360px)', width: '100%' }}>
          {Boolean(configuracion?.tematica_navidad ?? true) && <ChristmasHeroLights />}
          {/* ── CLIPPED VIDEO / IMAGE BACKGROUND ── */}
          <div className="hero-video-clipper" style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', touchAction: 'pan-y' }}>
            {/* ── TICKER STRIP (TOP EDGE OF HERO) ── */}
            <div className="hero-ticker-wrap" style={{ pointerEvents: 'none', touchAction: 'pan-y' }}>
              <div className="hero-ticker-track">
                {(mayoristaBranding ? [
                  `✨ ${mayoristaBranding.nombre} · Tienda Oficial`,
                  '🚚 Envíos a toda Colombia',
                  '📲 Atención directa por WhatsApp',
                  '💖 Las mejores colecciones y calidad',
                  '💎 Compra fácil, rápida y 100% segura'
                ] : [
                  '🇨🇴 Fabricación colombiana · Indisutex SAS',
                  '🚚 Pago contra entrega en todo Colombia',
                  '📲 Catálogo mayorista por WhatsApp',
                  '💰 Margen de reventa hasta 116%',
                  '📦 Pedido mínimo: 6 unidades',
                  '✅ Precios mayoristas por WhatsApp',
                  '🌟 Envíos a toda Colombia',
                  '💎 Calidad garantizada',
                ]).concat(mayoristaBranding ? [
                  `✨ ${mayoristaBranding.nombre} · Tienda Oficial`,
                  '🚚 Envíos a toda Colombia',
                  '📲 Atención directa por WhatsApp',
                  '💖 Las mejores colecciones y calidad',
                  '💎 Compra fácil, rápida y 100% segura'
                ] : [
                  '🇨🇴 Fabricación colombiana · Indisutex SAS',
                  '🚚 Pago contra entrega en todo Colombia',
                  '📲 Catálogo mayorista por WhatsApp',
                  '💰 Margen de reventa hasta 116%',
                  '📦 Pedido mínimo: 6 unidades',
                  '✅ Precios mayoristas por WhatsApp',
                  '🌟 Envíos a toda Colombia',
                  '💎 Calidad garantizada',
                ]).map((item, i) => (
                  <span key={i} className="hero-ticker-item">{item}</span>
                ))}
              </div>
            </div>

            {(mayoristaBranding?.video || configuracion?.video_hero_url) && (
              isMediaVideo(mayoristaBranding?.video || configuracion?.video_hero_url) ? (
                <video 
                  ref={heroVideoRef}
                  key={mayoristaBranding?.video || configuracion?.video_hero_url || 'hero-video-key'}
                  src={mayoristaBranding?.video || configuracion?.video_hero_url}
                  autoPlay 
                  loop 
                  muted 
                  playsInline 
                  controls={false}
                  disablePictureInPicture
                  // @ts-ignore
                  disableRemotePlayback="true"
                  // @ts-ignore
                  webkit-playsinline="true"
                  // @ts-ignore
                  x5-playsinline="true"
                  // @ts-ignore
                  x5-video-player-type="h5-page"
                  // @ts-ignore
                  x5-video-player-fullscreen="false"
                  aria-hidden="true"
                  tabIndex={-1}
                  preload="auto"
                  className="hero-background-video"
                  style={{ height: '100%', width: '100%', objectFit: 'cover', opacity: 1, filter: 'none', pointerEvents: 'none', userSelect: 'none', touchAction: 'pan-y' }}
                />
              ) : (
                <img 
                  src={getOptimizedImageUrl(mayoristaBranding?.video || configuracion?.video_hero_url, 1000, 80)}
                  className="hero-background-video"
                  alt="Hero"
                  style={{ height: '100%', width: '100%', objectFit: 'cover', opacity: 1, filter: 'none', pointerEvents: 'none', userSelect: 'none', touchAction: 'pan-y' }}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                />
              )
            )}
          </div>

          {/* ── TOP RIGHT ACTION BUTTONS (SEARCH | CART | BURGER) ── */}
          <div className="hero-top-right-actions">
            {/* 0. Selector de Moneda (COP / USD) */}
            <button
              onClick={() => setCurrency(currency === 'COP' ? 'USD' : 'COP')}
              className="hero-action-circle-btn"
              style={{
                width: 'auto',
                height: '38px',
                padding: '0 0.7rem 0 0.5rem',
                borderRadius: '20px',
                fontSize: '0.74rem',
                fontWeight: 600,
                color: '#0f172a',
                fontFamily: "'Poppins', sans-serif",
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.35rem',
                background: 'rgba(255, 255, 255, 0.95)',
                boxShadow: '0 3px 10px rgba(0, 0, 0, 0.1)',
                border: '1px solid rgba(226, 232, 240, 0.9)',
                cursor: 'pointer',
                userSelect: 'none'
              }}
              title={currency === 'COP' ? 'Clic para dolarizar el catálogo (USD)' : 'Clic para ver en pesos colombianos (COP)'}
              aria-label="Cambiar moneda"
            >
              <div style={{
                width: '22px',
                height: '22px',
                borderRadius: '50%',
                background: currency === 'USD' ? '#dcfce7' : '#fef3c7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <Coins size={13} strokeWidth={2.4} style={{ color: currency === 'USD' ? '#16a34a' : '#d97706' }} />
              </div>
              <span style={{ fontWeight: 600, letterSpacing: '0.02em', color: '#1e293b' }}>{currency}</span>
            </button>
            {/* 1. Lupa / Buscador */}
            <button
              onClick={() => {
                setSearchVisible(true);
                setTimeout(() => {
                  const el = document.querySelector('.search-takeover-bar') || document.querySelector('.search-bar-input');
                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }, 100);
              }}
              className="hero-action-circle-btn"
              aria-label="Buscar productos"
            >
              <Search size={17} strokeWidth={2.2} color="var(--primary, #000)" />
            </button>

            {/* 2. Carrito con Badge */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="hero-action-circle-btn hero-cart-circle-btn"
              aria-label="Ver Carrito"
            >
              <ShoppingCart size={17} strokeWidth={2.2} color="var(--primary, #000)" />
              {totalItems > 0 && (
                <span className="hero-cart-badge">{totalItems}</span>
              )}
            </button>

            {/* 3. Menú Hamburguesa */}
            <button
              onClick={() => setIsBurgerMenuOpen(true)}
              className="hero-action-circle-btn"
              aria-label="Abrir menú"
            >
              <Menu size={17} strokeWidth={2.2} className="burger-menu-icon" color="var(--primary, #000)" />
            </button>
          </div>

          {/* ── CENTRAL OVERLAPPING LOGO (HERBARIA STYLE - ANCHORED DIRECTLY TO HERO MEDIA BOTTOM) ── */}
          <div className="hero-center-logo" style={{ position: 'relative' }}>
            {Boolean(configuracion?.tematica_navidad ?? true) && <ChristmasLogoWreath />}
            {(() => {
              const logoSrc = mayoristaBranding?.logo || configuracion?.logo_url || DEFAULT_LOGOS[getTenantId()];
              if (logoSrc && !logoError) {
                return (
                  <img
                    src={logoSrc}
                    alt="Logo"
                    className="store-logo-round"
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                    onError={() => setLogoError(true)}
                  />
                );
              }
              return (
                <div className="store-logo-round store-logo-placeholder">
                  <span className="logo-letter c1" style={{ fontSize: '24px', fontWeight: 'bold' }}>
                    {(mayoristaBranding?.nombre || configuracion?.nombre_negocio || 'T').substring(0, 1).toUpperCase()}
                  </span>
                </div>
              );
            })()}
          </div>
        </div>

        {/* ── TOP RIGHT SEARCH BUTTON ── */}
        <button
          onClick={() => {
            setSearchVisible(true);
            setTimeout(() => {
              const el = document.querySelector('.search-takeover-bar') || document.querySelector('.search-bar-input');
              if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 100);
          }}
          className="hero-top-right-search-btn"
          aria-label="Buscar productos"
        >
          <Search size={22} strokeWidth={2.5} color="var(--primary, #000)" />
        </button>

        {/* ── BURGER MENU PANEL (SIDEBAR - HERBARIA STYLE) ── */}
        <div className={`burger-menu-overlay ${isBurgerMenuOpen ? 'open' : ''}`} onClick={() => setIsBurgerMenuOpen(false)}></div>
        <div className={`burger-menu-panel ${isBurgerMenuOpen ? 'open' : ''}`}>
          
          {/* 1. Header with Close Button, Center Logo & Store Name */}
          <div className="burger-menu-top-header">
            <button className="burger-menu-close" onClick={() => setIsBurgerMenuOpen(false)} aria-label="Cerrar menú">
              <X size={20} />
            </button>
            <div className="burger-store-info">
              {(mayoristaBranding?.logo || configuracion?.logo_url) && (
                <img 
                  src={mayoristaBranding?.logo || configuracion?.logo_url} 
                  alt="Logo" 
                  className="burger-store-logo" 
                />
              )}
              <h3 className="burger-store-title">
                {toTitleCase(mayoristaBranding?.nombre || configuracion?.nombre_negocio || 'Catálogo Digital')}
              </h3>
              {activeAsesor && (
                <div style={{
                  marginTop: '0.5rem',
                  padding: '0.4rem 0.65rem',
                  background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
                  border: '1px solid #a7f3d0',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  width: '100%',
                  boxSizing: 'border-box',
                  fontFamily: "'Poppins', sans-serif"
                }}>
                  {activeAsesor.foto_url ? (
                    <img
                      src={activeAsesor.foto_url}
                      alt={activeAsesor.nombre}
                      style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '50%',
                        objectFit: 'cover',
                        border: '1.5px solid #10b981',
                        flexShrink: 0
                      }}
                    />
                  ) : (
                    <div style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      background: '#10b981',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 500,
                      fontSize: '0.8rem',
                      flexShrink: 0
                    }}>
                      {activeAsesor.nombre.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left', overflow: 'hidden' }}>
                    <span style={{ fontSize: '0.6rem', fontWeight: 500, color: '#047857', textTransform: 'uppercase', letterSpacing: '0.2px', lineHeight: 1.1 }}>
                      {activeAsesor.isMayorista ? '🏪 Mayorista Oficial:' : 'Estás con el asesor:'}
                    </span>
                    <span style={{ fontSize: '0.78rem', fontWeight: 500, color: '#065f46', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', lineHeight: 1.2 }}>
                      {activeAsesor.nombre} {activeAsesor.telefono ? `· 📱 ${activeAsesor.telefono.split(',')[0].trim()}` : ''}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="burger-menu-body">
            {/* 2. Search Input */}
            <div className="burger-search-wrap">
              <Search size={16} className="burger-search-icon" />
              <input
                type="text"
                placeholder="Buscar productos..."
                value={busqueda}
                onChange={e => setBusqueda(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    setIsBurgerMenuOpen(false);
                    setSearchVisible(true);
                  }
                }}
                className="burger-search-input"
              />
              {busqueda && (
                <button onClick={() => setBusqueda('')} className="burger-search-clear">×</button>
              )}
            </div>

            {/* 3. CATEGORÍAS Section (Dropdown Accordion) */}
            <div className="burger-section">
              <button 
                className="burger-section-accordion-btn"
                onClick={() => setIsBurgerCatOpen(!isBurgerCatOpen)}
                type="button"
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <h4 className="burger-section-title">CATEGORÍAS</h4>
                  <span className="burger-cat-badge-pill">{categorias.length}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <span className="burger-cat-toggle-text">{isBurgerCatOpen ? 'Ocultar' : 'Ver todas'}</span>
                  <ChevronDown 
                    size={16} 
                    style={{ transform: isBurgerCatOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s', color: '#78716c' }} 
                  />
                </div>
              </button>

              {!isBurgerCatOpen ? (
                <div className="burger-active-cat-preview" onClick={() => setIsBurgerCatOpen(true)}>
                  <span className="burger-cat-item active" style={{ margin: 0, padding: '0.45rem 0.65rem' }}>
                    <span>{filtroCategoria === 'todos' ? 'Todos los productos' : toTitleCase(categorias.find(c => c.slug === filtroCategoria)?.nombre || filtroCategoria)}</span>
                    <span className="burger-cat-count">{getCategoryCount(filtroCategoria, filtroCategoria)}</span>
                  </span>
                </div>
              ) : (
                <ul className="burger-cat-list">
                  <li 
                    className={`burger-cat-item ${filtroCategoria === 'todos' ? 'active' : ''}`}
                    onClick={() => {
                      selectCategoria('todos');
                      setIsBurgerMenuOpen(false);
                    }}
                  >
                    <span>Todos los productos</span>
                    <span className="burger-cat-count">{getCategoryCount('todos', 'todos')}</span>
                  </li>

                  {categorias.map(cat => {
                    const count = getCategoryCount(cat.slug, cat.nombre);
                    return (
                      <li 
                        key={cat.id}
                        className={`burger-cat-item ${filtroCategoria === cat.slug ? 'active' : ''}`}
                        onClick={() => {
                          selectCategoria(cat.slug);
                          setIsBurgerMenuOpen(false);
                        }}
                      >
                        <span>{toTitleCase(cat.nombre)}</span>
                        {count > 0 && <span className="burger-cat-count">{count}</span>}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* 4. OPCIONES Section */}
            <div className="burger-section">
              <h4 className="burger-section-title">OPCIONES & SERVICIOS</h4>
              
              <div className="burger-tools-grid">
                {/* Info & PQRS */}
                <button
                  onClick={() => { setIsBurgerMenuOpen(false); setIsPqrsOpen(true); }}
                  className="burger-tool-btn"
                >
                  <HelpCircle size={18} color="var(--primary, #f36b8e)" />
                  <span>Info & PQRS</span>
                </button>

                {/* Tipo de Compra */}
                <button
                  onClick={() => { setIsBurgerMenuOpen(false); setShowTipoModal(true); }}
                  className="burger-tool-btn"
                >
                  <RefreshCw size={18} color="var(--primary, #f36b8e)" />
                  <span>Tipo: {buyerType === 'mayorista' ? 'Mayorista' : buyerType === '50_unidades' ? '50+ Unid' : 'Detal'}</span>
                </button>

                {/* Dropshipper */}
                {(ajustesProductos?.botones_extra?.dropshipper_enabled ?? true) && (
                  <a 
                    href={ajustesProductos?.botones_extra?.dropshipper_link || configuracion?.link_dropshipper || (() => {
                      let clean = (overrideWhatsApp || configuracion?.whatsapp || '').replace(/\D/g, '');
                      if (clean.length === 10) clean = '57' + clean;
                      return `https://wa.me/${clean}?text=Hola,%20soy%20dropshipper,%20me%20interesa%20trabajar%20con%20ustedes`;
                    })()} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="burger-tool-btn"
                    onClick={() => setIsBurgerMenuOpen(false)}
                  >
                    <span style={{ fontSize: '1.1rem' }}>🚀</span>
                    <span>{ajustesProductos?.botones_extra?.dropshipper_text || '¿Eres Dropshipper?'}</span>
                  </a>
                )}

                {/* Ganar Dinero */}
                {(ajustesProductos?.botones_extra?.earn_money_enabled ?? true) && (
                  <a 
                    href={ajustesProductos?.botones_extra?.earn_money_link || configuracion?.link_ganar_dinero || (() => {
                      let clean = (overrideWhatsApp || configuracion?.whatsapp || '').replace(/\D/g, '');
                      if (clean.length === 10) clean = '57' + clean;
                      return `https://wa.me/${clean}?text=Hola,%20quiero%20saber%20cómo%20ganar%20dinero%20con%20ustedes`;
                    })()} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="burger-tool-btn"
                    onClick={() => setIsBurgerMenuOpen(false)}
                  >
                    <span style={{ fontSize: '1.1rem' }}>💸</span>
                    <span>{ajustesProductos?.botones_extra?.earn_money_text || 'Ganar Dinero'}</span>
                  </a>
                )}

                {/* Juegos & Premios */}
                {minijuegosActivos && (
                  <button
                    onClick={() => { setIsBurgerMenuOpen(false); setIsGameModalOpen(true); }}
                    className="burger-tool-btn"
                  >
                    <span style={{ fontSize: '1.1rem' }}>🎮</span>
                    <span>Juegos & Premios</span>
                  </button>
                )}

                {/* Activar / Silenciar Sonido (Si hay video) */}
                {isMediaVideo(mayoristaBranding?.video || configuracion?.video_hero_url) && (
                  <button
                    onClick={() => {
                      const newMuted = !heroMuted;
                      setHeroMuted(newMuted);
                      if (heroVideoRef.current) {
                        heroVideoRef.current.muted = newMuted;
                        if (!newMuted) heroVideoRef.current.play().catch(() => {});
                      }
                    }}
                    className="burger-tool-btn"
                  >
                    {heroMuted ? <VolumeX size={18} color="var(--primary, #f36b8e)" /> : <Volume2 size={18} color="var(--primary, #f36b8e)" />}
                    <span>{heroMuted ? 'Activar sonido video' : 'Silenciar video'}</span>
                  </button>
                )}
              </div>
            </div>

            {/* 6. MONEDA Y PAÍS Section */}
            <div className="burger-section">
              <h4 className="burger-section-title">MONEDA Y PAÍS</h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.45rem', marginTop: '0.4rem' }}>
                <button
                  type="button"
                  onClick={() => setCurrency('COP')}
                  style={{
                    padding: '0.6rem 0.5rem',
                    borderRadius: '12px',
                    border: `1.5px solid ${currency === 'COP' ? 'var(--primary, #f36b8e)' : '#e2e8f0'}`,
                    background: currency === 'COP' ? 'rgba(var(--primary-rgb, 243, 107, 142), 0.08)' : '#fafafa',
                    color: currency === 'COP' ? 'var(--primary, #f36b8e)' : '#334155',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.4rem',
                    fontFamily: "'Poppins', sans-serif"
                  }}
                >
                  <Coins size={16} strokeWidth={2.2} style={{ color: currency === 'COP' ? 'var(--primary, #f36b8e)' : '#d97706' }} />
                  <span>COP ($ COL)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCurrency('USD')}
                  style={{
                    padding: '0.6rem 0.5rem',
                    borderRadius: '12px',
                    border: `1.5px solid ${currency === 'USD' ? 'var(--primary, #f36b8e)' : '#e2e8f0'}`,
                    background: currency === 'USD' ? 'rgba(var(--primary-rgb, 243, 107, 142), 0.08)' : '#fafafa',
                    color: currency === 'USD' ? 'var(--primary, #f36b8e)' : '#334155',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.4rem',
                    fontFamily: "'Poppins', sans-serif"
                  }}
                >
                  <Coins size={16} strokeWidth={2.2} style={{ color: currency === 'USD' ? 'var(--primary, #f36b8e)' : '#16a34a' }} />
                  <span>USD ($ INT)</span>
                </button>
              </div>
              <div style={{ marginTop: '0.45rem', fontSize: '0.72rem', color: '#64748b', textAlign: 'center', fontFamily: "'Poppins', sans-serif" }}>
                {currency === 'USD' 
                  ? `Tasa estimada: 1 USD ≈ $${Math.round(exchangeRate).toLocaleString('es-CO')} COP` 
                  : `Ubicación detectada: ${country.name} (${country.code})`
                }
              </div>
            </div>

            {/* 5. SÍGUENOS Section */}
            <div className="burger-section">
              <h4 className="burger-section-title">SÍGUENOS</h4>
              <div className="burger-social-row">
                {/* WhatsApp */}
                <a 
                  href={(() => {
                    let clean = (overrideWhatsApp || configuracion?.whatsapp || '').replace(/\D/g, '');
                    if (clean.length === 10) clean = '57' + clean;
                    return `https://wa.me/${clean}?text=Hola!%20Vengo%20del%20cat%C3%A1logo%20digital`;
                  })()}
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="burger-social-btn burger-whatsapp-btn"
                >
                  <span style={{ fontSize: '1.1rem' }}>📲</span> WhatsApp
                </a>

                {/* Instagram */}
                {((configuracion as any)?.instagram || (configuracion as any)?.link_instagram) && (
                  <a 
                    href={(configuracion as any)?.link_instagram || `https://instagram.com/${((configuracion as any)?.instagram || '').replace('@', '')}`}
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="burger-social-icon-btn"
                    title="Instagram"
                  >
                    <span style={{ fontSize: '1.2rem' }}>📸</span>
                  </a>
                )}

                {/* TikTok */}
                {((configuracion as any)?.tiktok || (configuracion as any)?.link_tiktok) && (
                  <a 
                    href={(configuracion as any)?.link_tiktok || `https://tiktok.com/@${((configuracion as any)?.tiktok || '').replace('@', '')}`}
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="burger-social-icon-btn"
                    title="TikTok"
                  >
                    <span style={{ fontSize: '1.2rem' }}>🎵</span>
                  </a>
                )}
              </div>
            </div>

          </div>
        </div>
      </div>

      <div className="menu-app-body">
        {/* Header Search Takeover vs Normal Row */}

        {searchVisible ? (
          <div className="search-takeover-bar" style={{ marginTop: 0, marginBottom: '0.75rem' }}>
            <Search size={18} style={{ color: 'var(--primary)', flexShrink: 0 }} />
            <input
              className="search-bar-input"
              type="text"
              autoFocus
              placeholder="Buscar producto, categoría, referencia..."
              value={busqueda}
              onChange={e => setBusqueda(e.target.value)}
              style={{ border: 'none', background: 'transparent', outline: 'none', flex: 1, fontSize: '0.9rem', fontWeight: 600 }}
            />
            {busqueda && (
              <button 
                onClick={() => setBusqueda('')}
                style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '1.2rem', cursor: 'pointer', padding: '0 4px' }}
              >
                ×
              </button>
            )}
            <button
              onClick={() => { setSearchVisible(false); setBusqueda(''); }}
              style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', cursor: 'pointer', flexShrink: 0 }}
              aria-label="Cerrar búsqueda"
            >
              <X size={16} />
            </button>
          </div>
        ) : (
          <div style={{ width: '100%', marginBottom: '0.5rem', marginTop: 0 }}>
            <div className="categories-carousel" style={{ paddingBottom: '0.25rem' }}>
              <div 
                className={`category-card story-card ${filtroCategoria === 'todos' ? 'active' : ''}`}
                onClick={() => selectCategoria('todos')}
              >
                <div className="story-avatar-wrapper">
                  <div className="story-avatar-inner" style={{ backgroundColor: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <LayoutGrid size={22} color="var(--primary, #f36b8e)" strokeWidth={2.2} />
                  </div>
                  <span className="cat-story-count">{productos.filter(p => !p.oculto && (!ajustesProductos || (!ajustesProductos.hidden_products?.includes(p.id) && !ajustesProductos[p.id]?.oculto))).length}</span>
                </div>
                <div className="cat-info">
                  <h3>Todos</h3>
                </div>
              </div>
              
              {categorias.map(cat => {
                const count = getCategoryCount(cat.slug, cat.nombre);
                const nameLower = (cat.nombre || '').toLowerCase();
                const slugLower = (cat.slug || '').toLowerCase();

                let CategoryIcon = Tag;
                if (nameLower.includes('familiar') || slugLower.includes('familiar') || nameLower.includes('familia') || nameLower.includes('pareja')) {
                  CategoryIcon = Users;
                } else if (nameLower.includes('vestido') || slugLower.includes('vestido') || nameLower.includes('dama') || nameLower.includes('mujer')) {
                  CategoryIcon = Sparkles;
                } else if (nameLower.includes('body') || nameLower.includes('bodies') || nameLower.includes('bebe') || nameLower.includes('bebê') || nameLower.includes('mameluco')) {
                  CategoryIcon = Baby;
                } else if (nameLower.includes('juanita') || nameLower.includes('niña') || nameLower.includes('princesa')) {
                  CategoryIcon = Heart;
                } else if (nameLower.includes('pijama') || nameLower.includes('noche') || nameLower.includes('dormir')) {
                  CategoryIcon = Moon;
                } else if (nameLower.includes('conjunto') || nameLower.includes('set') || nameLower.includes('duo')) {
                  CategoryIcon = Layers;
                } else if (nameLower.includes('hombre') || nameLower.includes('caballero') || nameLower.includes('niño')) {
                  CategoryIcon = Shirt;
                } else if (nameLower.includes('oferta') || nameLower.includes('promo') || nameLower.includes('descuento') || nameLower.includes('regalo')) {
                  CategoryIcon = Gift;
                }

                return (
                  <div 
                    key={cat.id}
                    className={`category-card story-card ${filtroCategoria === cat.slug ? 'active' : ''}`}
                    onClick={() => selectCategoria(cat.slug)}
                  >
                    <div className="story-avatar-wrapper">
                      <div 
                        className="story-avatar-inner" 
                        style={{ 
                          backgroundColor: '#ffffff', 
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        {cat.imagen_url ? (
                          <img
                            src={cat.imagen_url}
                            alt={cat.nombre}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        ) : (
                          <CategoryIcon size={22} color="var(--primary, #f36b8e)" strokeWidth={2.2} />
                        )}
                      </div>
                      {count > 0 && <span className="cat-story-count">{count}</span>}
                    </div>
                    <div className="cat-info">
                      <h3>{toTitleCase(cat.nombre)}</h3>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Subcategories Filter Chips */}
        {filtroCategoria !== 'todos' && subcategorias.filter(s => s.categoria_id === categorias.find(c => c.slug === filtroCategoria)?.id).length > 0 && (
          <div style={{display: 'flex', gap: '0.5rem', marginBottom: '0.75rem', overflowX: 'auto', paddingBottom: '0.25rem', paddingLeft: '0.25rem'}}>
            <button 
              onClick={() => selectSubcategoria('todas')}
              style={{
                padding: '0.4rem 1rem', borderRadius: '20px', border: 'none', fontWeight: 600, fontSize: '0.8rem',
                backgroundColor: filtroSubcategoria === 'todas' ? 'var(--primary)' : '#eee',
                color: filtroSubcategoria === 'todas' ? 'white' : '#555', cursor: 'pointer', whiteSpace: 'nowrap'
              }}
            >Todas</button>
            
            {subcategorias
              .filter(s => s.categoria_id === categorias.find(c => c.slug === filtroCategoria)?.id)
              .map(subcat => (
                <button 
                  key={subcat.id}
                  onClick={() => selectSubcategoria(subcat.slug)}
                  style={{
                    padding: '0.4rem 1rem', borderRadius: '20px', border: 'none', fontWeight: 600, fontSize: '0.8rem',
                    backgroundColor: filtroSubcategoria === subcat.slug ? 'var(--primary)' : '#eee',
                    color: filtroSubcategoria === subcat.slug ? 'white' : '#555', cursor: 'pointer', whiteSpace: 'nowrap'
                  }}
                >{toTitleCase(subcat.nombre)}</button>
              ))
            }
          </div>
        )}

        {/* Active Filter Badges Bar */}
        {(filtroCategoria !== 'todos' || filtroSubcategoria !== 'todas' || busqueda) && (
          <div className="active-filters-bar">
            <span className="active-filter-title">
              <Filter size={13} /> Filtros:
            </span>
            {filtroCategoria !== 'todos' && (
              <span className="active-filter-pill">
                Cat: <strong>{toTitleCase(categorias.find(c => c.slug === filtroCategoria)?.nombre || filtroCategoria)}</strong>
                <button onClick={() => selectCategoria('todos')} title="Quitar filtro de categoría">×</button>
              </span>
            )}
            {filtroSubcategoria !== 'todas' && (
              <span className="active-filter-pill">
                Sub: <strong>{subcategorias.find(s => s.slug === filtroSubcategoria)?.nombre || filtroSubcategoria}</strong>
                <button onClick={() => selectSubcategoria('todas')} title="Quitar filtro de subcategoría">×</button>
              </span>
            )}
            {busqueda && (
              <span className="active-filter-pill">
                Búsqueda: <strong>"{busqueda}"</strong>
                <button onClick={() => setBusqueda('')} title="Limpiar búsqueda">×</button>
              </span>
            )}
            <button 
              className="clear-all-filters-btn"
              onClick={() => {
                selectCategoria('todos');
                selectSubcategoria('todas');
                setBusqueda('');
              }}
            >
              Limpiar todo
            </button>
          </div>
        )}



        {/* Banner Gancho Mayorista */}
        <div style={{
          background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
          border: '1.5px solid #86efac',
          borderRadius: '12px',
          padding: '0.65rem 0.9rem',
          margin: '0 0.5rem 0.85rem 0.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
          fontFamily: "'Poppins', sans-serif"
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '1.25rem' }}>🏷️</span>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '0.86rem', fontWeight: 600, color: '#166534' }}>
                ¡Precios Mayoristas Activos desde 6 prendas!
              </span>
              <span style={{ fontSize: '0.74rem', color: '#15803d', fontWeight: 400 }}>
                Combina cualquier modelo, talla o estampado para pagar precio al por mayor.
              </span>
            </div>
          </div>
          <span style={{
            background: '#15803d',
            color: '#ffffff',
            fontSize: '0.72rem',
            fontWeight: 600,
            padding: '0.25rem 0.6rem',
            borderRadius: '20px',
            whiteSpace: 'nowrap'
          }}>
            Lleva 6+
          </span>
        </div>

        <InvitarRedes
          nombre={mayoristaBranding?.nombre || configuracion?.nombre_negocio || 'nuestra marca'}
          tiktok={(configuracion as any)?.link_tiktok || (configuracion as any)?.tiktok}
          kick={(configuracion as any)?.link_kick}
        />

        {/* Product List */}
        <div id="catalog-products-grid" className="menu-list">
          {cargando ? (
            <div className="menu-loading">
              <Loader2 className="spinner" size={32} />
            </div>
          ) : productosFiltrados.length === 0 ? (
            <p className="no-items">No hay productos aquí.</p>
          ) : (
            productosFiltrados.map((producto, idx) => (
              <div key={producto.id} className="menu-list-item" onClick={() => openDetail(producto)} style={{cursor:'pointer'}}>
                <div className="item-img" style={{ aspectRatio: cardImageStyle.aspectRatio !== 'auto' ? cardImageStyle.aspectRatio : undefined, position: 'relative', overflow: 'hidden', background: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {producto.video_url ? (
                    <video 
                      src={producto.video_url} 
                      autoPlay 
                      loop 
                      muted 
                      playsInline 
                      controls={false}
                      disablePictureInPicture
                      // @ts-ignore
                      disableRemotePlayback="true"
                      // @ts-ignore
                      webkit-playsinline="true"
                      preload="metadata"
                      style={{ ...cardImageStyle, pointerEvents: 'none', touchAction: 'pan-y' }}
                    />
                  ) : producto.imagen_url ? (
                    <img
                      src={getOptimizedImageUrl(producto.imagen_url, 500, 75)}
                      alt={producto.nombre}
                      loading={idx < 4 ? "eager" : "lazy"}
                      fetchPriority={idx < 4 ? "high" : "auto"}
                      decoding="async"
                      style={cardImageStyle}
                    />
                  ) : (producto.imagenes_extra && producto.imagenes_extra.length > 0 && decodeExtraImage(producto.imagenes_extra[0]).url) ? (
                    <img
                      src={getOptimizedImageUrl(decodeExtraImage(producto.imagenes_extra[0]).url, 500, 75)}
                      alt={producto.nombre}
                      loading={idx < 4 ? "eager" : "lazy"}
                      fetchPriority={idx < 4 ? "high" : "auto"}
                      decoding="async"
                      style={cardImageStyle}
                    />
                  ) : (
                    <div className="img-placeholder" style={cardImageStyle}></div>
                  )}
                  {isFamiliarProduct(producto) && (
                    <div className="sku-badge" style={{ top: '0.5rem', background: '#0284c7' }}>👨‍👩‍👧‍👦 Opción Familiar</div>
                  )}
                  
                  <button 
                    className={`item-add-btn ${addedProductId === producto.id ? 'btn-added' : ''}`}
                    style={{ background: addedProductId === producto.id ? '#16a34a' : (mayoristaBranding?.color || configuracion?.color_primario || 'var(--primary)') }}
                    onClick={e => { 
                      e.stopPropagation(); 
                      const hasOptions = (producto.tallas && producto.tallas.length > 0) || 
                                        (producto.imagenes_extra && producto.imagenes_extra.some(u => Boolean(decodeExtraImage(u).estampado || decodeExtraImage(u).ref))) ||
                                        isFamiliarProduct(producto);
                      if (hasOptions) {
                        openDetail(producto);
                      } else {
                        addToCart(producto, 'Única', 'Estándar', 1);
                        setAddedProductId(producto.id);
                        setTimeout(() => setAddedProductId(null), 1500);
                        const prodImg = producto.imagen_url || (producto.imagenes_extra && producto.imagenes_extra.length > 0 ? decodeExtraImage(producto.imagenes_extra[0]).url : '');
                        const pPrice = getEffectivePrice(producto, buyerType, markupPorcentaje, ajustesProductos, descuentoPromocional);
                        setAddedProductDecision({
                          nombre: producto.nombre,
                          precio: pPrice,
                          imagen: prodImg,
                          talla: 'Única',
                          estampado: 'Estándar',
                          cantidad: 1
                        });
                      }
                    }}
                    aria-label="Añadir al carrito"
                  >
                    {addedProductId === producto.id ? <Check size={18} /> : <Plus size={20} />}
                  </button>
                </div>
                <div className="item-details" style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <h4 className="item-title-poppins">{toTitleCase(producto.nombre)}</h4>
                  
                  {(() => {
                    const priceDetal = getEffectivePrice(producto, 'detal', markupPorcentaje, ajustesProductos, descuentoPromocional);
                    const priceMayor = getEffectivePrice(producto, 'mayorista', markupPorcentaje, ajustesProductos, descuentoPromocional);
                    const hasWholesalePrice = priceMayor > 0 && priceMayor < priceDetal;
                    const companyColor = mayoristaBranding?.color || configuracion?.color_primario || 'var(--primary, #f36b8e)';

                    if (isFamiliarProduct(producto)) {
                      const famBreakdown = getFamilyPriceBreakdown(producto);
                      const validMayorPrices = [
                        famBreakdown?.dama?.mayor,
                        famBreakdown?.caballero?.mayor,
                        famBreakdown?.nino?.mayor,
                        famBreakdown?.damaPlus?.mayor,
                        famBreakdown?.unisex2xl?.mayor,
                      ].filter((p): p is number => typeof p === 'number' && p > 0);
                      const minMayor = validMayorPrices.length > 0 ? Math.min(...validMayorPrices) : 0;

                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.18rem', marginTop: '0.12rem', fontFamily: "'Poppins', sans-serif" }}>
                          {/* Fila 1: Precio desde */}
                          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.2rem' }}>
                            {minMayor > 0 ? (
                              <>
                                <span style={{ fontSize: '0.68rem', color: '#64748b', fontWeight: 400 }}>Desde</span>
                                <strong style={{ fontSize: '0.88rem', fontWeight: 600, color: '#166534', lineHeight: 1.15 }}>
                                  {formatPrice(minMayor)}
                                </strong>
                              </>
                            ) : (
                              <strong style={{ fontSize: '0.8rem', fontWeight: 500, color: '#64748b', lineHeight: 1.15 }}>
                                Consultar con asesor
                              </strong>
                            )}
                          </div>

                          {/* Fila 2: Ver opciones */}
                          <div style={{ 
                            fontSize: '0.72rem', 
                            fontWeight: 500, 
                            color: '#0284c7', 
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.2rem',
                            whiteSpace: 'nowrap'
                          }}>
                            <span>Ver opciones</span>
                            <span style={{ fontSize: '0.65rem' }}>➔</span>
                          </div>
                        </div>
                      );
                    }

                    if (hasWholesalePrice) {
                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.1rem', marginTop: '0.12rem', fontFamily: "'Poppins', sans-serif" }}>
                          {/* Fila 1: Precio Mayorista Destacado + Badge */}
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.15rem', width: '100%', minWidth: 0 }}>
                            <strong style={{ fontSize: '0.84rem', fontWeight: 600, color: '#166534', lineHeight: 1.15, whiteSpace: 'nowrap', flexShrink: 1 }}>
                              {formatPrice(priceMayor)}
                            </strong>
                            <span style={{ 
                              fontSize: '0.52rem', 
                              fontWeight: 600, 
                              color: '#15803d', 
                              background: '#dcfce7', 
                              padding: '0.04rem 0.18rem', 
                              borderRadius: '4px', 
                              border: '1px solid #bbf7d0', 
                              whiteSpace: 'nowrap', 
                              flexShrink: 0,
                              letterSpacing: '-0.2px' 
                            }}>
                              Mayor +6
                            </span>
                          </div>

                          {/* Fila 2: Precio Detal Compacto (Nunca se corta) */}
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.66rem', lineHeight: 1.2 }}>
                            <span style={{ color: '#64748b', fontWeight: 400 }}>Detal:</span>
                            <span style={{ fontWeight: 500, color: '#64748b', textDecoration: ((producto.descuento !== undefined && producto.descuento > 0) || descuentoPromocional > 0) ? 'line-through' : 'none' }}>
                              {formatPrice(priceDetal)}
                            </span>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div style={{ marginTop: '0.1rem' }}>
                        {priceDetal > 0 ? (
                          <strong style={{ fontSize: '1.05rem', fontWeight: 600, color: companyColor, fontFamily: "'Poppins', sans-serif" }}>
                            {formatPrice(priceDetal)}
                          </strong>
                        ) : (
                          <span style={{ fontSize: '0.8rem', fontWeight: 500, color: '#64748b', fontFamily: "'Poppins', sans-serif" }}>
                            Consultar con asesor
                          </span>
                        )}
                      </div>
                    );
                  })()}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* PQRS Modal */}
      {isPqrsOpen && <PqrsModal onClose={() => setIsPqrsOpen(false)} configuracion={configuracion} />}

      {/* Floating Cart Button (Cápsula Flotante Centrada, Compacta y Elegante) */}
      {totalItems > 0 && !isCartOpen && (
        <div 
          style={{ 
            position: 'fixed', 
            bottom: 'max(0.9rem, calc(0.6rem + env(safe-area-inset-bottom)))', 
            left: '50%', 
            transform: 'translateX(-50%)', 
            zIndex: 999, 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            gap: '0.25rem', 
            pointerEvents: 'none',
            width: 'max-content',
            maxWidth: '92vw'
          }}
        >
          <div 
            style={{
              background: '#0f172a',
              color: '#ffffff',
              padding: '0.2rem 0.55rem',
              borderRadius: '16px',
              fontSize: '0.66rem',
              fontWeight: 500,
              boxShadow: '0 3px 10px rgba(0,0,0,0.18)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.25rem',
              fontFamily: "'Poppins', sans-serif",
              pointerEvents: 'auto',
              animation: 'bounceHelper 2.5s infinite ease-in-out',
              letterSpacing: '0.2px'
            }}
          >
            <span>Toca para pagar</span>
            <span style={{ fontSize: '0.74rem' }}>👇</span>
          </div>

          <button 
            className="floating-cart-btn" 
            onClick={() => setIsCartOpen(true)}
            style={{ 
              background: mayoristaBranding?.color || configuracion?.color_primario || 'var(--primary, #f36b8e)',
              boxShadow: `0 6px 18px -3px ${(mayoristaBranding?.color || configuracion?.color_primario || '#f36b8e')}45, 0 3px 8px rgba(0,0,0,0.12)`,
              position: 'relative',
              pointerEvents: 'auto',
              padding: '0.38rem 0.7rem',
              gap: '0.55rem'
            }}
            aria-label={`Ver carrito: ${totalItems} producto${totalItems > 1 ? 's' : ''}, total ${formatPrice(total)}`}
          >
            <div className="cart-icon-wrapper" style={{ gap: '0.4rem' }}>
              <div className="cart-icon-pill" style={{ width: '26px', height: '26px' }}>
                <ShoppingBag size={14} strokeWidth={2.3} />
                <span className="cart-badge" style={{ color: mayoristaBranding?.color || configuracion?.color_primario || '#0f172a', minWidth: '15px', height: '15px', fontSize: '0.62rem', top: '-3px', right: '-4px' }}>{totalItems}</span>
              </div>
              <span className="cart-btn-label" style={{ fontSize: '0.82rem', fontWeight: 600 }}>Pagar Pedido</span>
            </div>
            <div className="cart-total-chip" style={{ padding: '0.2rem 0.5rem', gap: '0.25rem' }}>
              <span className="cart-total-float" style={{ fontSize: '0.82rem' }}>{formatPrice(total)}</span>
              <ChevronRight size={14} strokeWidth={2.4} className="cart-chevron-icon" />
            </div>
          </button>
        </div>
      )}

      {/* Cart Modal */}
      {isCartOpen && (
        <div className="cart-modal-overlay">
          <div className="cart-modal" style={isCheckoutMode ? { maxWidth: '640px' } : undefined}>
             {isCheckoutMode ? (
              <>
                {/* TOP ROW HEADER WITH BACK BUTTON & TITLE & CLOSE BUTTON */}
                <div className="checkout-top-bar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 1.25rem', background: '#ffffff', borderBottom: '1px solid #f1f5f9' }}>
                  <button
                    type="button"
                    onClick={() => setIsCheckoutMode(false)}
                    style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#0f172a', display: 'flex', alignItems: 'center', padding: '0.2rem' }}
                    title="Volver al carrito"
                  >
                    <ArrowLeft size={22} />
                  </button>

                  <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 600, color: '#0f172a', fontFamily: "'Poppins', sans-serif" }}>
                    Formulario de compra
                  </h3>

                  <button 
                    type="button"
                    onClick={() => {
                      setIsCartOpen(false);
                      setIsCheckoutMode(false);
                    }} 
                    className="close-btn"
                    style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '0.2rem', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    title="Cerrar"
                  >
                    <X size={22} />
                  </button>
                </div>
              </>
            ) : (
              <div className="cart-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 1.15rem', background: '#ffffff', borderBottom: '1px solid #f1f5f9' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ width: '42px', height: '42px', borderRadius: '14px', background: `${mayoristaBranding?.color || configuracion?.color_primario || 'var(--primary, #f36b8e)'}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <ShoppingBag size={20} color={mayoristaBranding?.color || configuracion?.color_primario || 'var(--primary, #f36b8e)'} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: '#0f172a', margin: 0, lineHeight: 1.2 }}>
                      Tu carrito
                    </h3>
                    <span style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 400, marginTop: '2px', display: 'block' }}>
                      {totalUnits} {totalUnits === 1 ? 'producto' : 'productos'}
                    </span>
                  </div>
                </div>
                <button 
                  onClick={() => {
                    setIsCartOpen(false);
                    setIsCheckoutMode(false);
                  }} 
                  className="close-btn"
                  style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '0.4rem', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  title="Cerrar carrito"
                >
                  <X size={22} />
                </button>
              </div>
            )}

            {/* Temu Multi-Tier Offer Progress Bar inside Cart */}
            {!isCheckoutMode && items.length > 0 && (
              <div className="shrine-shipping-bar" style={{ padding: '0.75rem 1.1rem', background: '#ffffff', color: '#0f172a', borderBottom: '1px solid #f1f5f9' }}>
                {(() => {
                  const brandColor = mayoristaBranding?.color || configuracion?.color_primario || 'var(--primary, #f36b8e)';

                  if (totalUnits < 6) {
                    const remaining = 6 - totalUnits;
                    const pct = Math.min(100, (totalUnits / 6) * 100);
                    return (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', fontSize: '0.84rem', fontWeight: 500, color: '#0f172a' }}>
                          <span>
                            <span className="animated-flame">🔥</span> Te faltan <span style={{ color: brandColor, fontWeight: 600 }}>{remaining} {remaining === 1 ? 'prenda' : 'prendas'}</span> para <span style={{ fontWeight: 600 }}>por mayor</span>
                          </span>
                          <span style={{ fontSize: '0.76rem', background: brandColor, padding: '0.2rem 0.65rem', borderRadius: '20px', color: '#ffffff', fontWeight: 600, whiteSpace: 'nowrap', flexShrink: 0 }}>
                            {totalUnits}/6 unds
                          </span>
                        </div>
                        <div style={{ height: '6px', background: '#e2e8f0', borderRadius: '6px', overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${pct}%`, background: brandColor, borderRadius: '6px', transition: 'width 0.3s ease' }} />
                        </div>
                      </div>
                    );
                  } else if (totalUnits < 50) {
                    const remaining50 = 50 - totalUnits;
                    const pct50 = Math.min(100, Math.round(((totalUnits - 6) / 44) * 100));
                    return (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', fontSize: '0.84rem', fontWeight: 500, color: '#0f172a' }}>
                          <span>
                            🎉 <span style={{ fontWeight: 600 }}>¡Por mayor activo!</span> Te faltan <span style={{ color: brandColor, fontWeight: 600 }}>{remaining50} prendas</span> para <span style={{ fontWeight: 600 }}>50+ unidades</span>
                          </span>
                          <span style={{ fontSize: '0.76rem', background: '#10b981', padding: '0.2rem 0.65rem', borderRadius: '20px', color: '#ffffff', fontWeight: 600, whiteSpace: 'nowrap', flexShrink: 0 }}>
                            {totalUnits}/50 unds
                          </span>
                        </div>
                        <div style={{ height: '6px', background: '#e2e8f0', borderRadius: '6px', overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${pct50}%`, background: `linear-gradient(90deg, #10b981, ${brandColor})`, borderRadius: '6px', transition: 'width 0.3s ease' }} />
                        </div>
                      </div>
                    );
                  } else {
                    return (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#10b981', fontSize: '0.84rem', fontWeight: 600 }}>
                        <span>🏆 ¡Máximo descuento activado (50+ prendas)!</span>
                      </div>
                    );
                  }
                })()}
              </div>
            )}

            {isCheckoutMode ? (
              <form className="checkout-form" onSubmit={handleEnviarPedido} style={{ padding: '1.15rem', display: 'flex', flexDirection: 'column', flex: 1, gap: '1.15rem', overflowY: 'auto' }}>
                {(() => {
                  const brandColor = configuracion?.color_primario || 'var(--primary, #f36b8e)';
                  const phoneVal = validateWhatsAppPhone(formData.telefono, isInternational);
                  let phoneInputBorder = '1.5px solid #e2e8f0';
                  if (phoneVal.status === 'valid') phoneInputBorder = '1.5px solid #22c55e';
                  else if (phoneVal.status === 'invalid_landline') phoneInputBorder = '1.5px solid #f59e0b';
                  else if (phoneVal.status === 'invalid_length') phoneInputBorder = '1.5px solid #ea580c';

                  return (
                    <>
                      {/* ── BANNER GUÍA CON FLECHITA (ULTRA INTUITIVO) ── */}
                      <div style={{
                        background: 'linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%)',
                        border: '1.5px dashed #10b981',
                        borderRadius: '16px',
                        padding: '0.9rem 1rem',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.55rem',
                        boxShadow: '0 3px 10px rgba(16, 185, 129, 0.08)',
                        fontFamily: "'Poppins', sans-serif"
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                          <div style={{
                            width: '34px',
                            height: '34px',
                            borderRadius: '50%',
                            background: '#10b981',
                            color: '#ffffff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '1.15rem',
                            flexShrink: 0,
                            boxShadow: '0 2px 6px rgba(16, 185, 129, 0.35)',
                            animation: 'bounceHelper 2.5s infinite ease-in-out'
                          }}>
                            👇
                          </div>
                          <div>
                            <h4 style={{ margin: 0, fontSize: '0.92rem', fontWeight: 600, color: '#065f46', fontFamily: "'Poppins', sans-serif" }}>
                              Aquí completas tu pedido en 3 simples pasos:
                            </h4>
                            <p style={{ margin: '0.1rem 0 0 0', fontSize: '0.76rem', color: '#047857', fontWeight: 400 }}>
                              Pon tu nombre, tu dirección, cómo pagar y termina tu compra:
                            </p>
                          </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.45rem', marginTop: '0.2rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: '#ffffff', padding: '0.5rem 0.65rem', borderRadius: '10px', border: '1px solid #d1fae5' }}>
                            <span style={{ background: '#10b981', color: '#fff', width: '19px', height: '19px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: 600, flexShrink: 0 }}>1</span>
                            <span style={{ fontSize: '0.76rem', color: '#065f46', fontWeight: 500 }}>Tu Nombre y WhatsApp</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: '#ffffff', padding: '0.5rem 0.65rem', borderRadius: '10px', border: '1px solid #d1fae5' }}>
                            <span style={{ background: '#10b981', color: '#fff', width: '19px', height: '19px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: 600, flexShrink: 0 }}>2</span>
                            <span style={{ fontSize: '0.76rem', color: '#065f46', fontWeight: 500 }}>Tu Dirección de entrega</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: '#ffffff', padding: '0.5rem 0.65rem', borderRadius: '10px', border: '1px solid #d1fae5' }}>
                            <span style={{ background: '#10b981', color: '#fff', width: '19px', height: '19px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: 600, flexShrink: 0 }}>3</span>
                            <span style={{ fontSize: '0.76rem', color: '#065f46', fontWeight: 500 }}>Forma de pago</span>
                          </div>
                        </div>
                      </div>

                      {/* ── 1. DATOS PERSONALES Y DE CONTACTO (2 Columnas x 2 Filas) ── */}
                      <div style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #f1f5f9', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.85rem', boxShadow: '0 2px 8px rgba(15,23,42,0.03)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span style={{ background: '#0f172a', color: '#ffffff', width: '22px', height: '22px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.74rem', fontWeight: 600, flexShrink: 0 }}>1</span>
                            <h4 style={{ margin: 0, fontSize: '0.96rem', fontWeight: 600, color: '#0f172a', fontFamily: "'Poppins', sans-serif" }}>
                              Tus datos de contacto
                            </h4>
                          </div>
                          <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 500, fontFamily: "'Poppins', sans-serif" }}>
                            Paso 1 de 3
                          </span>
                        </div>

                        {/* Grid 2 Columnas x 2 Filas */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
                          {/* Fila 1 - Col 1: Nombre */}
                          <div className="form-group" style={{ margin: 0 }}>
                            <label style={{ fontSize: '0.82rem', fontWeight: 500, color: '#334155', marginBottom: '0.3rem', display: 'block', fontFamily: "'Poppins', sans-serif" }}>
                              Nombre completo *
                            </label>
                            <input 
                              type="text" 
                              required 
                              value={formData.nombre}
                              onChange={e => setFormData({...formData, nombre: e.target.value})}
                              placeholder="Ej. Juan Pérez"
                              style={{ width: '100%', boxSizing: 'border-box', padding: '0.72rem 0.85rem', borderRadius: '12px', border: '1.5px solid #e2e8f0', background: '#fafafa', fontSize: '0.88rem', outline: 'none', color: '#0f172a', fontFamily: "'Poppins', sans-serif", fontWeight: 400 }}
                            />
                          </div>

                          {/* Fila 1 - Col 2: WhatsApp / Teléfono */}
                          <div className="form-group" style={{ margin: 0 }}>
                            <label style={{ fontSize: '0.82rem', fontWeight: 500, color: '#334155', marginBottom: '0.3rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontFamily: "'Poppins', sans-serif" }}>
                              <span>Teléfono / WhatsApp *</span>
                              {phoneVal.status === 'valid' && (
                                <span style={{ fontSize: '0.72rem', color: '#16a34a', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                                  <Check size={12} style={{ strokeWidth: 3 }} /> Válido
                                </span>
                              )}
                            </label>
                            <div style={{ display: 'flex', gap: '0.4rem' }}>
                              <select
                                value={country.code}
                                onChange={(e) => {
                                  const c = COUNTRIES_DATABASE[e.target.value];
                                  if (c) setCountry(c);
                                }}
                                style={{
                                  padding: '0.72rem 0.55rem',
                                  background: '#f1f5f9',
                                  border: '1.5px solid #e2e8f0',
                                  borderRadius: '12px',
                                  fontSize: '0.82rem',
                                  fontWeight: 500,
                                  color: '#334155',
                                  outline: 'none',
                                  cursor: 'pointer',
                                  flexShrink: 0,
                                  fontFamily: "'Poppins', sans-serif"
                                }}
                                title="Código de país / WhatsApp"
                              >
                                {Object.values(COUNTRIES_DATABASE).map(c => (
                                  <option key={c.code} value={c.code}>
                                    {c.flag} {c.code} {c.dialCode}
                                  </option>
                                ))}
                              </select>
                              <input 
                                type="tel" 
                                required 
                                value={formData.telefono}
                                onChange={e => {
                                  let clean = e.target.value.replace(/\D/g, '');
                                  if (clean.startsWith('57') && clean.length > 10) clean = clean.slice(2);
                                  if (clean.startsWith('0') && clean.length > 10) clean = clean.slice(1);
                                  setFormData({...formData, telefono: clean.slice(0, isInternational ? 15 : 10)});
                                }}
                                maxLength={isInternational ? 15 : 10}
                                inputMode="numeric"
                                pattern="[0-9]*"
                                placeholder={isInternational ? 'Tu número de WhatsApp' : '300 123 4567'}
                                style={{ flex: 1, minWidth: 0, boxSizing: 'border-box', padding: '0.72rem 0.85rem', borderRadius: '12px', border: phoneInputBorder, background: phoneVal.status === 'valid' ? '#f0fdf4' : '#fafafa', fontSize: '0.88rem', outline: 'none', color: '#0f172a', fontFamily: "'Poppins', sans-serif" }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* ── 2. MÉTODO DE ENTREGA Y DIRECCIÓN (2 Columnas x 2 Filas) ── */}
                      <div style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #f1f5f9', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.85rem', boxShadow: '0 2px 8px rgba(15,23,42,0.03)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span style={{ background: '#0f172a', color: '#ffffff', width: '22px', height: '22px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.74rem', fontWeight: 600, flexShrink: 0 }}>2</span>
                            <h4 style={{ margin: 0, fontSize: '0.96rem', fontWeight: 600, color: '#0f172a', fontFamily: "'Poppins', sans-serif" }}>
                              Dirección de entrega (¿A dónde te lo enviamos?)
                            </h4>
                          </div>
                          <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 500, fontFamily: "'Poppins', sans-serif" }}>
                            Paso 2 de 3
                          </span>
                        </div>

                        {/* Selector Entrega (2 Columnas) */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                          <label 
                            style={{ 
                              display: 'flex', 
                              alignItems: 'center', 
                              gap: '0.55rem', 
                              padding: '0.75rem 0.85rem', 
                              borderRadius: '12px', 
                              border: `2px solid ${metodoRecepcion === 'domicilio' ? brandColor : '#e2e8f0'}`, 
                              background: metodoRecepcion === 'domicilio' ? `${brandColor}0d` : '#fafafa', 
                              cursor: 'pointer',
                              transition: 'all 0.15s ease'
                            }}
                          >
                            <input 
                              type="radio" 
                              name="metodoRecepcion" 
                              value="domicilio"
                              checked={metodoRecepcion === 'domicilio'}
                              onChange={() => setMetodoRecepcion('domicilio')}
                              style={{ accentColor: brandColor, width: '16px', height: '16px', cursor: 'pointer', flexShrink: 0 }}
                            />
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontSize: '0.86rem', fontWeight: 600, color: metodoRecepcion === 'domicilio' ? brandColor : '#1e293b', fontFamily: "'Poppins', sans-serif" }}>
                                🚚 Domicilio
                              </div>
                              <div style={{ fontSize: '0.72rem', color: '#64748b', fontFamily: "'Poppins', sans-serif", whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                A tu dirección
                              </div>
                            </div>
                          </label>

                          <label 
                            style={{ 
                              display: 'flex', 
                              alignItems: 'center', 
                              gap: '0.55rem', 
                              padding: '0.75rem 0.85rem', 
                              borderRadius: '12px', 
                              border: `2px solid ${metodoRecepcion === 'tienda' ? brandColor : '#e2e8f0'}`, 
                              background: metodoRecepcion === 'tienda' ? `${brandColor}0d` : '#fafafa', 
                              cursor: 'pointer',
                              transition: 'all 0.15s ease'
                            }}
                          >
                            <input 
                              type="radio" 
                              name="metodoRecepcion" 
                              value="tienda"
                              checked={metodoRecepcion === 'tienda'}
                              onChange={() => {
                                setMetodoRecepcion('tienda');
                                setFormData({ ...formData, direccion: `Recoger en Tienda (${configuracion?.direccion || 'Sede Principal'})` });
                              }}
                              style={{ accentColor: brandColor, width: '16px', height: '16px', cursor: 'pointer', flexShrink: 0 }}
                            />
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontSize: '0.86rem', fontWeight: 600, color: metodoRecepcion === 'tienda' ? brandColor : '#1e293b', fontFamily: "'Poppins', sans-serif", display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                <span>🏪 En tienda</span>
                                <span style={{ fontSize: '0.66rem', color: '#16a34a', background: '#dcfce7', padding: '1px 5px', borderRadius: '6px', fontWeight: 500 }}>Gratis</span>
                              </div>
                              <div style={{ fontSize: '0.72rem', color: '#64748b', fontFamily: "'Poppins', sans-serif", whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                Retirar en sede
                              </div>
                            </div>
                          </label>
                        </div>

                        {metodoRecepcion === 'domicilio' ? (
                          <>
                            {/* Dirección en 2 Columnas x 2 Filas */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
                              {/* Fila 1 - Col 1: Departamento */}
                              <div className="form-group" style={{ margin: 0 }}>
                                <label style={{ fontSize: '0.82rem', fontWeight: 500, color: '#334155', marginBottom: '0.3rem', display: 'block', fontFamily: "'Poppins', sans-serif" }}>
                                  {isInternational ? 'País de entrega *' : 'Departamento *'}
                                </label>
                                <select
                                  value={selectedDepartamento}
                                  onChange={(e) => {
                                    setSelectedDepartamento(e.target.value);
                                    setFormData({ ...formData, ciudad: '' });
                                  }}
                                  style={{ width: '100%', boxSizing: 'border-box', padding: '0.72rem 0.85rem', borderRadius: '12px', border: '1.5px solid #e2e8f0', background: '#fafafa', fontSize: '0.88rem', outline: 'none', color: '#0f172a', fontFamily: "'Poppins', sans-serif" }}
                                >
                                  {isInternational ? (
                                    Object.values(COUNTRIES_DATABASE).map(c => (
                                      <option key={c.code} value={c.name}>{c.flag} {c.name}</option>
                                    ))
                                  ) : (
                                    <option value="">Selecciona departamento</option>
                                  )}
                                  {!isInternational && Object.keys(DEPARTAMENTOS_COLOMBIA).map(depto => (
                                    <option key={depto} value={depto}>{depto}</option>
                                  ))}
                                </select>
                              </div>

                              {/* Fila 1 - Col 2: Ciudad / Municipio */}
                              <div className="form-group" style={{ margin: 0, position: 'relative' }}>
                                <label style={{ fontSize: '0.82rem', fontWeight: 500, color: '#334155', marginBottom: '0.3rem', display: 'block', fontFamily: "'Poppins', sans-serif" }}>
                                  {isInternational ? 'Ciudad / Provincia *' : 'Ciudad / Municipio *'}
                                </label>
                                <div style={{ position: 'relative' }}>
                                  <input 
                                    type="text" 
                                    required 
                                    value={formData.ciudad}
                                    onFocus={() => setIsCityFocused(true)}
                                    onBlur={() => setTimeout(() => setIsCityFocused(false), 200)}
                                    onChange={e => {
                                      setFormData({...formData, ciudad: e.target.value});
                                      setIsCityFocused(true);
                                    }}
                                    placeholder={isInternational ? 'Ej. Tu ciudad / estado' : 'Ej. Cali, Bogotá, Medellín...'}
                                    style={{ width: '100%', boxSizing: 'border-box', padding: '0.72rem 2rem 0.72rem 0.85rem', borderRadius: '12px', border: '1.5px solid #e2e8f0', background: '#fafafa', fontSize: '0.88rem', outline: 'none', color: '#0f172a', fontFamily: "'Poppins', sans-serif" }}
                                  />
                                  <ChevronDown size={16} color="#64748b" style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                                </div>

                                {isCityFocused && !isInternational && (
                                  <div 
                                    style={{ 
                                      position: 'absolute', 
                                      top: 'calc(100% + 4px)', 
                                      left: 0, 
                                      right: 0, 
                                      zIndex: 9999, 
                                      background: '#ffffff', 
                                      borderRadius: '14px', 
                                      border: '1px solid #e2e8f0', 
                                      boxShadow: '0 10px 25px rgba(15, 23, 42, 0.15)', 
                                      maxHeight: '190px', 
                                      overflowY: 'auto',
                                      fontFamily: "'Poppins', sans-serif"
                                    }}
                                  >
                                    {(() => {
                                      const availableCities = selectedDepartamento && DEPARTAMENTOS_COLOMBIA[selectedDepartamento]
                                        ? DEPARTAMENTOS_COLOMBIA[selectedDepartamento].map(muni => ({ ciudad: `${muni}, ${selectedDepartamento}` }))
                                        : TODAS_LAS_CIUDADES_COLOMBIA;
                                      
                                      const filtered = availableCities.filter(item => 
                                        !formData.ciudad || item.ciudad.toLowerCase().includes(formData.ciudad.toLowerCase())
                                      ).slice(0, 30);

                                      if (filtered.length === 0) {
                                        return (
                                          <div style={{ padding: '0.65rem 0.85rem', fontSize: '0.82rem', color: '#94a3b8', textAlign: 'center' }}>
                                            No se encontraron municipios coincidentes
                                          </div>
                                        );
                                      }

                                      return filtered.map((item, idx) => (
                                        <div 
                                          key={idx}
                                          onMouseDown={(e) => {
                                            e.preventDefault();
                                            setFormData({ ...formData, ciudad: item.ciudad });
                                            setIsCityFocused(false);
                                          }}
                                          style={{ 
                                            padding: '0.55rem 0.85rem', 
                                            fontSize: '0.84rem', 
                                            color: '#1e293b', 
                                            cursor: 'pointer', 
                                            borderBottom: idx < filtered.length - 1 ? '1px solid #f1f5f9' : 'none',
                                            transition: 'background 0.12s ease',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            fontWeight: 500
                                          }}
                                          onMouseEnter={(e) => e.currentTarget.style.background = '#f8fafc'}
                                          onMouseLeave={(e) => e.currentTarget.style.background = '#ffffff'}
                                        >
                                          <span>{item.ciudad}</span>
                                          <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>📍 Colombia</span>
                                        </div>
                                      ));
                                    })()}
                                  </div>
                                )}
                              </div>

                              {/* Fila 2 - Col 1: Barrio */}
                              <div className="form-group" style={{ margin: 0 }}>
                                <label style={{ fontSize: '0.82rem', fontWeight: 500, color: '#334155', marginBottom: '0.3rem', display: 'block', fontFamily: "'Poppins', sans-serif" }}>
                                  {isInternational ? 'Código Postal / Sector (Opcional)' : 'Barrio *'}
                                </label>
                                <input 
                                  type="text" 
                                  required 
                                  value={formData.barrio}
                                  onChange={e => setFormData({...formData, barrio: e.target.value})}
                                  placeholder={isInternational ? 'Ej. 0801, Zona 1...' : 'Ej. El Poblado, Chapinero...'}
                                  style={{ width: '100%', boxSizing: 'border-box', padding: '0.72rem 0.85rem', borderRadius: '12px', border: '1.5px solid #e2e8f0', background: '#fafafa', fontSize: '0.88rem', outline: 'none', color: '#0f172a', fontFamily: "'Poppins', sans-serif" }}
                                />
                              </div>

                              {/* Fila 2 - Col 2: Dirección exacta */}
                              <div className="form-group" style={{ margin: 0 }}>
                                <label style={{ fontSize: '0.82rem', fontWeight: 500, color: '#334155', marginBottom: '0.3rem', display: 'block', fontFamily: "'Poppins', sans-serif" }}>
                                  Dirección exacta (Calle, Carrera #) *
                                </label>
                                <input 
                                  type="text" 
                                  required 
                                  value={formData.direccion}
                                  onChange={e => setFormData({...formData, direccion: e.target.value})}
                                  placeholder="Ej. Calle 45 # 23-15 Apt 302"
                                  style={{ width: '100%', boxSizing: 'border-box', padding: '0.72rem 0.85rem', borderRadius: '12px', border: '1.5px solid #e2e8f0', background: '#fafafa', fontSize: '0.88rem', outline: 'none', color: '#0f172a', fontFamily: "'Poppins', sans-serif" }}
                                />
                              </div>
                            </div>

                            <AddressVerifier 
                              direccion={formData.direccion}
                              barrio={formData.barrio}
                              ciudad={formData.ciudad}
                              departamento={isInternational ? country.name : selectedDepartamento}
                            />
                          </>
                        ) : (
                          <div style={{ background: '#ecfdf5', padding: '0.75rem 0.9rem', borderRadius: '12px', border: '1px solid #a7f3d0', color: '#065f46', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span style={{ fontSize: '1.1rem' }}>📍</span>
                            <div>
                              <strong>Dirección de entrega en tienda:</strong>
                              <p style={{ margin: '0.15rem 0 0 0', fontWeight: 500 }}>
                                {configuracion?.direccion || 'Calle 45 # 33-26 (Sede Principal)'}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* ── 3. FORMA DE PAGO ── */}
                      <div style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #f1f5f9', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.85rem', boxShadow: '0 2px 8px rgba(15,23,42,0.03)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span style={{ background: '#0f172a', color: '#ffffff', width: '22px', height: '22px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.74rem', fontWeight: 600, flexShrink: 0 }}>3</span>
                            <h4 style={{ margin: 0, fontSize: '0.96rem', fontWeight: 600, color: '#0f172a', fontFamily: "'Poppins', sans-serif" }}>
                              Forma de pago (¿Cómo prefieres pagar?)
                            </h4>
                          </div>
                          <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 500, fontFamily: "'Poppins', sans-serif" }}>
                            Paso 3 de 3
                          </span>
                        </div>

                        {isInternational ? (
                          <div style={{ padding: '0.85rem 1rem', borderRadius: '14px', background: '#f8fafc', border: '1.5px solid #e2e8f0', display: 'flex', gap: '0.65rem', alignItems: 'center' }}>
                            <span style={{ fontSize: '1.5rem' }}>🌎</span>
                            <div style={{ flex: 1 }}>
                              <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#0f172a', fontFamily: "'Poppins', sans-serif" }}>
                                Envío & Pago Internacional ({country.name})
                              </div>
                              <div style={{ fontSize: '0.74rem', color: '#64748b', fontFamily: "'Poppins', sans-serif", marginTop: '2px' }}>
                                Precios dolarizados en USD. El asesor te suministrará por WhatsApp las opciones de pago internacional (Transferencia, Enlace de pago, etc.) y cotizará el envío a tu país.
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                          {/* Opción 1: Contra Entrega */}
                          <label 
                            style={{ 
                              display: 'flex', 
                              alignItems: 'center', 
                              gap: '0.65rem', 
                              padding: '0.75rem 0.85rem', 
                              borderRadius: '12px', 
                              border: `2px solid ${modalidadPago === 'contra_entrega' ? '#ea580c' : '#e2e8f0'}`, 
                              background: modalidadPago === 'contra_entrega' ? '#fff7ed' : '#fafafa', 
                              cursor: 'pointer',
                              transition: 'all 0.15s ease'
                            }}
                          >
                            <input 
                              type="radio" 
                              name="modalidadPago" 
                              value="contra_entrega"
                              checked={modalidadPago === 'contra_entrega'}
                              onChange={() => {
                                setModalidadPago('contra_entrega');
                              }}
                              style={{ accentColor: '#ea580c', width: '16px', height: '16px', cursor: 'pointer', flexShrink: 0 }}
                            />
                            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: modalidadPago === 'contra_entrega' ? '#fed7aa' : '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: '0.95rem' }}>
                              🚚
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
                                <span style={{ fontSize: '0.88rem', fontWeight: 600, color: modalidadPago === 'contra_entrega' ? '#ea580c' : '#1e293b', fontFamily: "'Poppins', sans-serif" }}>
                                  Pago contra entrega
                                </span>
                                <span style={{ fontSize: '0.66rem', fontWeight: 500, color: '#c2410c', background: '#ffedd5', padding: '1px 6px', borderRadius: '6px', fontFamily: "'Poppins', sans-serif" }}>
                                  🔥 Paga al recibir
                                </span>
                              </div>
                              <div style={{ fontSize: '0.74rem', color: '#64748b', fontFamily: "'Poppins', sans-serif" }}>
                                Pagas al recibir en tu puerta
                              </div>
                            </div>
                          </label>

                          {/* Opción 2: Transferencia Bancaria */}
                          <label 
                            style={{ 
                              display: 'flex', 
                              alignItems: 'center', 
                              gap: '0.65rem', 
                              padding: '0.75rem 0.85rem', 
                              borderRadius: '12px', 
                              border: `2px solid ${modalidadPago === 'transferencia' ? brandColor : '#e2e8f0'}`, 
                              background: modalidadPago === 'transferencia' ? `${brandColor}0d` : '#fafafa', 
                              cursor: 'pointer',
                              transition: 'all 0.15s ease'
                            }}
                          >
                            <input 
                              type="radio" 
                              name="modalidadPago" 
                              value="transferencia"
                              checked={modalidadPago === 'transferencia'}
                              onChange={() => {
                                setModalidadPago('transferencia');
                              }}
                              style={{ accentColor: brandColor, width: '16px', height: '16px', cursor: 'pointer', flexShrink: 0 }}
                            />
                            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: '0.95rem' }}>
                              🏦
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ fontSize: '0.88rem', fontWeight: 600, color: modalidadPago === 'transferencia' ? brandColor : '#1e293b', fontFamily: "'Poppins', sans-serif" }}>
                                Transferencia Bancaria
                              </div>
                              <div style={{ fontSize: '0.74rem', color: '#64748b', fontFamily: "'Poppins', sans-serif" }}>
                                {(() => {
                                  if (configuracion?.metodos_pago) {
                                    try {
                                      const parsed = JSON.parse(configuracion.metodos_pago);
                                      if (Array.isArray(parsed) && parsed.length > 0) {
                                        const bancos = parsed.map((m: any) => m.banco?.trim()).filter(Boolean);
                                        if (bancos.length > 0) return bancos.join(' · ');
                                      }
                                    } catch {}
                                  }
                                  return 'Bancolombia · Nequi · Daviplata';
                                })()}
                              </div>
                            </div>
                          </label>
                        </div>
                        )}
                      </div>

                      {/* ── 4. RESUMEN DEL PEDIDO ── */}
                      <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                          <h4 style={{ margin: 0, fontSize: '0.92rem', fontWeight: 600, color: '#0f172a', fontFamily: "'Poppins', sans-serif" }}>
                            Resumen de tu pedido <span style={{ fontWeight: 400, color: '#64748b', fontSize: '0.78rem' }}>({totalUnits} {totalUnits === 1 ? 'producto' : 'productos'})</span>
                          </h4>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '0.85rem' }}>
                          {items.map(item => {
                            const itemUnitPrice = getEffectivePrice(item, effectiveCartBuyerType, markupPorcentaje, ajustesProductos, descuentoPromocional);
                            const itemTotal = itemUnitPrice * item.cantidad;
                            const thumbUrl = getVariantImageUrl(item, productos) || item.imagen_url || (item.imagenes_extra && item.imagenes_extra.length > 0 ? decodeExtraImage(item.imagenes_extra[0]).url : '');

                            return (
                              <div key={`${item.id}-${item.talla}-${item.estampado}`} style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                                <div style={{ position: 'relative', width: '42px', height: '42px', flexShrink: 0 }}>
                                  {thumbUrl ? (
                                    <img src={getOptimizedImageUrl(thumbUrl, 150, 75)} alt={item.nombre} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '10px', border: '1px solid #e2e8f0' }} />
                                  ) : (
                                    <div style={{ width: '100%', height: '100%', background: '#ffffff', borderRadius: '10px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                      <Package size={16} color="#94a3b8" />
                                    </div>
                                  )}
                                  <span style={{ position: 'absolute', top: '-5px', right: '-5px', background: '#ef4444', color: '#fff', fontSize: '0.66rem', fontWeight: 600, width: '17px', height: '17px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.18)' }}>
                                    {item.cantidad}
                                  </span>
                                </div>

                                <div style={{ flex: 1, minWidth: 0 }}>
                                  <h5 style={{ margin: 0, fontSize: '0.82rem', fontWeight: 600, color: '#0f172a', lineHeight: 1.25, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontFamily: "'Poppins', sans-serif" }}>
                                    {toTitleCase(item.nombre)}
                                  </h5>
                                  {(item.talla || item.estampado) && (
                                    <span style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '1px', display: 'block', fontFamily: "'Poppins', sans-serif" }}>
                                      {[item.talla ? `Talla: ${toTitleCase(item.talla)}` : '', item.estampado ? `Estampado: ${toTitleCase(item.estampado)}` : ''].filter(Boolean).join(' • ')}
                                    </span>
                                  )}
                                </div>

                                <span style={{ fontSize: '0.84rem', fontWeight: 600, color: '#0f172a', flexShrink: 0, fontFamily: "'Poppins', sans-serif" }}>
                                  {formatPrice(itemTotal)}
                                </span>
                              </div>
                            );
                          })}
                        </div>

                        {isBulkDiscountApplied && (
                          <div 
                            className="wholesale-congrats-banner"
                            style={{ 
                              margin: '0.2rem 0 0.65rem 0', 
                              display: 'flex', 
                              alignItems: 'center', 
                              gap: '0.4rem', 
                              color: '#059669', 
                              fontSize: '0.8rem', 
                              fontWeight: 600, 
                              fontFamily: "'Poppins', sans-serif" 
                            }}
                          >
                            <span>🎉</span>
                            <span>¡Felicidades! Aplicaste a compra por mayor</span>
                          </div>
                        )}

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', borderTop: '1px dashed #cbd5e1', paddingTop: '0.65rem', fontSize: '0.82rem', fontFamily: "'Poppins', sans-serif" }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b' }}>
                            <span>Subtotal</span>
                            <span style={{ fontWeight: 600, color: '#0f172a' }}>{formatPrice(totalSavings > 0 ? total + totalSavings : total)}</span>
                          </div>
                          {totalSavings > 0 && (
                            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#059669' }}>
                              <span style={{ fontWeight: 500 }}>🎉 Descuento al por mayor</span>
                              <span style={{ fontWeight: 600 }}>-{formatPrice(totalSavings)}</span>
                            </div>
                          )}
                          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b' }}>
                            <span>Envío</span>
                            <span style={{ fontWeight: 500, color: metodoRecepcion === 'tienda' ? '#16a34a' : '#0f172a' }}>
                              {metodoRecepcion === 'tienda' ? 'Gratis' : (modalidadPago === 'contra_entrega' ? 'Contra entrega' : 'Por calcular')}
                            </span>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', color: '#0f172a', fontWeight: 600, fontSize: '0.94rem', borderTop: '1px solid #e2e8f0', paddingTop: '0.5rem', marginTop: '0.2rem' }}>
                            <span>Total</span>
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.25rem' }}>
                              <span>{formatPrice(total)}</span>
                              {metodoRecepcion === 'domicilio' && (
                                <span style={{ fontSize: '0.76rem', color: '#64748b', fontWeight: 500 }}>+ envío</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* ── 5. BOTÓN DE CONFIRMACIÓN FINAL (UNA SOLA ACCIÓN) ── */}
                      <button 
                        type="submit" 
                        disabled={isSubmittingOrder}
                        style={{
                          width: '100%',
                          padding: '0.95rem 1.25rem',
                          borderRadius: '16px',
                          border: 'none',
                          background: isSubmittingOrder ? '#94a3b8' : brandColor,
                          color: '#ffffff',
                          fontSize: '1.02rem',
                          fontWeight: 600,
                          cursor: isSubmittingOrder ? 'not-allowed' : 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '0.55rem',
                          boxShadow: isSubmittingOrder ? 'none' : `0 4px 16px ${brandColor}40`,
                          fontFamily: "'Poppins', sans-serif",
                          marginTop: '0.25rem',
                          transition: 'all 0.15s ease',
                          opacity: isSubmittingOrder ? 0.8 : 1
                        }}
                      >
                        {isSubmittingOrder ? (
                          <>
                            <Loader2 size={20} className="spin" style={{ animation: 'spin 0.8s linear infinite' }} />
                            <span>Procesando pedido...</span>
                          </>
                        ) : (
                          <>
                            <Check size={20} strokeWidth={2.4} />
                            <span>Terminar Compra y Enviar Pedido — {formatPrice(total)}</span>
                          </>
                        )}
                      </button>
                    </>
                  );
                })()}
              </form>
            ) : (
              <>


                <div className="cart-items">
                  {items.length === 0 ? (
                    <p className="empty-cart">Tu carrito está vacío.</p>
                  ) : (
                    items.map(item => {
                      const brandColor = configuracion?.color_primario || 'var(--primary, #f36b8e)';
                      const itemUnitPrice = getEffectivePrice(item, effectiveCartBuyerType, markupPorcentaje, ajustesProductos, descuentoPromocional);
                      const itemTotalPrice = itemUnitPrice * item.cantidad;
                      const regularUnitPrice = getEffectivePrice(item, 'detal', markupPorcentaje, ajustesProductos, descuentoPromocional);
                      const isItemDiscounted = isBulkDiscountApplied && regularUnitPrice > itemUnitPrice;
                      const regularTotalPrice = regularUnitPrice * item.cantidad;

                      return (
                        <div 
                          key={`${item.id}-${item.talla || 'none'}-${item.estampado || 'none'}`} 
                          className="cart-item"
                          style={{ 
                            background: '#ffffff', 
                            borderRadius: '16px', 
                            border: '1px solid #e2e8f0', 
                            padding: '0.85rem', 
                            display: 'flex', 
                            gap: '0.85rem', 
                            alignItems: 'center', 
                            position: 'relative', 
                            marginBottom: '0.75rem',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.03)'
                          }}
                        >
                          {/* FOTO CUADRADA CON BORDES REDONDEADOS */}
                          {(() => {
                            const cartItemImg = getVariantImageUrl(item, productos) || item.imagen_url || (item.imagenes_extra && item.imagenes_extra.length > 0 ? decodeExtraImage(item.imagenes_extra[0]).url : '');
                            return (
                              <div className="cart-item-img" style={{ width: '72px', height: '72px', borderRadius: '14px', overflow: 'hidden', flexShrink: 0 }}>
                                {cartItemImg ? (
                                  <img src={getOptimizedImageUrl(cartItemImg, 150, 75)} alt={item.nombre} style={{ width: '100%', height: '100%', objectFit: 'cover' }} loading="lazy" decoding="async" />
                                ) : (
                                  <div className="img-placeholder-small" style={{ width: '100%', height: '100%', background: '#f1f5f9' }}></div>
                                )}
                              </div>
                            );
                          })()}

                          {/* DETALLES Y CONTROLES */}
                          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                            {/* TÍTULO Y BOTÓN DE ELIMINAR */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                              <h4 style={{ fontSize: '0.9rem', fontWeight: 500, color: '#0f172a', margin: 0, lineHeight: 1.25, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                                {toTitleCase(item.nombre)}
                              </h4>
                              <button 
                                className="cart-item-remove" 
                                onClick={() => removeFromCart(item.id, item.talla, item.estampado, item.nombre)}
                                style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '0.2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
                                title="Eliminar producto"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>

                            {/* ETIQUETAS DE TALLA / ESTAMPADO */}
                            {(item.talla || item.estampado) && (
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', fontSize: '0.72rem', color: '#64748b' }}>
                                {item.talla && <span style={{ background: '#f1f5f9', padding: '0.1rem 0.4rem', borderRadius: '4px' }}>Talla: {item.talla}</span>}
                                {item.estampado && <span style={{ background: '#f1f5f9', padding: '0.1rem 0.4rem', borderRadius: '4px' }}>Estampado: {toTitleCase(item.estampado)}</span>}
                              </div>
                            )}

                            {/* FILA DE PRECIO Y STEPPER DE CANTIDAD */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.2rem' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                <span style={{ fontSize: '1rem', fontWeight: 600, color: '#0f172a' }}>
                                  {formatPrice(itemTotalPrice)}
                                </span>
                                {isItemDiscounted && (
                                  <span style={{ textDecoration: 'line-through', color: '#94a3b8', fontSize: '0.78rem' }}>
                                    {formatPrice(regularTotalPrice)}
                                  </span>
                                )}
                              </div>

                              {/* STEPPER PILL CON COLOR DE MARCA DINÁMICO */}
                              <div style={{ background: '#f4f4f5', borderRadius: '12px', padding: '0.2rem 0.3rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                                <button 
                                  onClick={() => updateQuantity(item.id, item.cantidad - 1, item.talla, item.estampado, item.nombre)}
                                  style={{ background: 'transparent', border: 'none', color: '#94a3b8', fontWeight: 500, fontSize: '1rem', cursor: 'pointer', padding: '0 0.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                >
                                  −
                                </button>
                                <span style={{ fontSize: '0.88rem', fontWeight: 600, color: '#0f172a', minWidth: '16px', textAlign: 'center' }}>
                                  {item.cantidad}
                                </span>
                                <button 
                                  onClick={() => updateQuantity(item.id, item.cantidad + 1, item.talla, item.estampado, item.nombre)}
                                  style={{ width: '26px', height: '26px', borderRadius: '8px', background: `${brandColor}18`, border: 'none', color: brandColor, fontWeight: 600, fontSize: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                >
                                  +
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Seccion de Upsell / Recomendados (Carrusel Auto-deslizante) */}
                {items.length > 0 && recommendedProducts.length > 0 && (() => {
                  const maxRecs = Math.min(5, recommendedProducts.length);
                  const currentRecIndex = recommendedIdx % maxRecs;
                  const p = recommendedProducts[currentRecIndex];
                  if (!p) return null;
                  const brandColor = configuracion?.color_primario || 'var(--primary, #f36b8e)';
                  const recPrice = getEffectivePrice(p, buyerType, markupPorcentaje, ajustesProductos, descuentoPromocional);

                  return (
                    <div style={{ margin: '0.5rem 1.15rem 0.65rem', padding: '0.65rem 0.85rem', backgroundColor: `${brandColor}0d`, borderRadius: '16px', border: `1px solid ${brandColor}25`, overflow: 'hidden' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.45rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <Sparkles size={14} color={brandColor} />
                          <span style={{ color: '#0f172a', fontSize: '0.78rem', fontWeight: 600, fontFamily: "'Poppins', sans-serif" }}>
                            También te puede interesar:
                          </span>
                        </div>
                        {maxRecs > 1 && (
                          <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                            {Array.from({ length: maxRecs }).map((_, idx) => (
                              <div
                                key={idx}
                                onClick={() => setRecommendedIdx(idx)}
                                style={{
                                  width: idx === currentRecIndex ? '14px' : '5px',
                                  height: '5px',
                                  borderRadius: '4px',
                                  background: idx === currentRecIndex ? brandColor : `${brandColor}40`,
                                  transition: 'all 0.3s ease',
                                  cursor: 'pointer'
                                }}
                              />
                            ))}
                          </div>
                        )}
                      </div>

                      {/* TARJETA DE PRODUCTO CON TRANSICIÓN DE DERECHA A IZQUIERDA */}
                      <div 
                        style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '0.65rem', 
                          backgroundColor: '#ffffff', 
                          padding: '0.5rem 0.65rem', 
                          borderRadius: '12px', 
                          boxShadow: '0 2px 6px rgba(0,0,0,0.03)', 
                          border: '1px solid #f1f5f9',
                          transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s ease',
                          transform: isRecommendedAnimating ? 'translateX(-16px)' : 'translateX(0)',
                          opacity: isRecommendedAnimating ? 0.3 : 1
                        }}
                      >
                        <div style={{ width: '46px', height: '46px', flexShrink: 0, borderRadius: '10px', overflow: 'hidden', backgroundColor: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          {p.imagen_url ? (
                            <img src={getOptimizedImageUrl(p.imagen_url, 150, 75)} alt={p.nombre} loading="lazy" decoding="async" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (p.imagenes_extra && p.imagenes_extra.length > 0 && decodeExtraImage(p.imagenes_extra[0]).url) ? (
                            <img src={getOptimizedImageUrl(decodeExtraImage(p.imagenes_extra[0]).url, 150, 75)} alt={p.nombre} loading="lazy" decoding="async" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            <Package size={18} color="#94a3b8" />
                          )}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <h5 style={{ margin: 0, fontSize: '0.82rem', fontWeight: 500, color: '#0f172a', lineHeight: '1.2', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {toTitleCase(p.nombre)}
                          </h5>
                          <p style={{ margin: '2px 0 0 0', color: '#0f172a', fontWeight: 600, fontSize: '0.86rem' }}>
                            {formatPrice(recPrice)}
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            const pTalla = p.tallas?.split(',')[0]?.trim();
                            const imgEstampados = (p.imagenes_extra || []).map(u => { const d = decodeExtraImage(u); return (d.estampado || d.ref)?.trim(); }).filter(Boolean);
                            const legacyEstampados = p.estampados?.split(',').map(e => e.trim()).filter(Boolean) || [];
                            const allEstampados = imgEstampados.length > 0 ? Array.from(new Set(imgEstampados)) : legacyEstampados;
                            const pEstampado = allEstampados[0] || undefined;
                            addToCart(p, pTalla, pEstampado, 1);
                          }}
                          style={{ 
                            backgroundColor: brandColor, 
                            color: '#ffffff', 
                            border: 'none', 
                            padding: '0.4rem 0.75rem', 
                            borderRadius: '10px', 
                            fontSize: '0.78rem', 
                            fontWeight: 600, 
                            cursor: 'pointer', 
                            whiteSpace: 'nowrap',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.25rem',
                            boxShadow: `0 2px 8px ${brandColor}35`
                          }}
                        >
                          <Plus size={14} /> Agregar
                        </button>
                      </div>
                    </div>
                  );
                })()}

                <div className="cart-footer" style={{ padding: '1rem 1.15rem', background: '#ffffff', borderTop: '1px solid #f1f5f9' }}>
                  {/* SUBTOTAL ROW */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem', fontSize: '0.92rem' }}>
                    <span style={{ color: '#64748b', fontWeight: 400 }}>Subtotal</span>
                    <strong style={{ color: '#0f172a', fontWeight: 600, fontSize: '0.96rem' }}>{formatPrice(totalSavings > 0 ? total + totalSavings : total)}</strong>
                  </div>

                  {totalSavings > 0 && (
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center', 
                      marginBottom: '0.5rem', 
                      background: '#ecfdf5', 
                      border: '1px solid #a7f3d0', 
                      borderRadius: '10px', 
                      padding: '0.35rem 0.65rem',
                      color: '#047857',
                      fontSize: '0.84rem',
                      fontFamily: "'Poppins', sans-serif"
                    }}>
                      <span style={{ fontWeight: 500, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <span>🎉</span> Descuento al por mayor
                      </span>
                      <strong style={{ fontWeight: 600, color: '#059669' }}>
                        -{formatPrice(totalSavings)}
                      </strong>
                    </div>
                  )}

                  {/* ENVÍO ROW */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.92rem' }}>
                    <span style={{ color: '#64748b', fontWeight: 400 }}>Envío</span>
                    <strong style={{ color: '#0f172a', fontWeight: 600, fontSize: '0.92rem' }}>Por calcular</strong>
                  </div>

                  {/* ENVÍO NOTE */}
                  <div style={{ textAlign: 'right', fontSize: '0.74rem', color: '#94a3b8', marginTop: '0.15rem', marginBottom: '0.65rem' }}>
                    Envío gratis o tarifas según tu ciudad
                  </div>

                  <div style={{ height: '1px', background: '#e2e8f0', margin: '0.6rem 0 0.75rem 0' }} />

                  {/* TOTAL ESTIMADO ROW */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.85rem' }}>
                    <span style={{ fontSize: '1.02rem', fontWeight: 600, color: '#0f172a' }}>Total estimado</span>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.25rem' }}>
                      <strong style={{ fontSize: '1.25rem', fontWeight: 600, color: '#0f172a' }}>{formatPrice(total)}</strong>
                      <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 400 }}>+ envío</span>
                    </div>
                  </div>

                  {buyerType === 'mayorista' && totalUnits < 6 && (
                    <div style={{ marginBottom: '0.6rem', background: '#fef2f2', border: '1px solid #fecdd3', color: '#991b1b', padding: '0.45rem 0.65rem', borderRadius: '8px', fontSize: '0.76rem', fontWeight: 600, textAlign: 'center' }}>
                      ⚠️ Mínimo 6 unidades para comprar al por mayor. Agrega {6 - totalUnits} {6 - totalUnits === 1 ? 'unidad más' : 'unidades más'}.
                    </div>
                  )}

                  {/* MAIN CTA BUTTON */}
                  <button 
                    className="checkout-btn" 
                    disabled={items.length === 0}
                    onClick={() => {
                      if (buyerType === 'mayorista' && totalUnits < 6) {
                        alert(`Tienes que comprar mínimo 6 unidades para poder comprar en nuestro catálogo mayorista. Actualmente llevas ${totalUnits} ${totalUnits === 1 ? 'unidad' : 'unidades'}. Agrega ${6 - totalUnits} más a tu carrito o cambia a modo Detal.`);
                        return;
                      }
                      setIsCheckoutMode(true);
                    }}
                    style={{ 
                      width: '100%',
                      padding: '0.88rem 1rem', 
                      fontSize: '0.98rem', 
                      fontWeight: 600,
                      borderRadius: '14px', 
                      background: (buyerType === 'mayorista' && totalUnits < 6) ? '#cbd5e1' : (configuracion?.color_primario || 'var(--primary, #f36b8e)'), 
                      color: '#ffffff',
                      border: 'none',
                      cursor: (buyerType === 'mayorista' && totalUnits < 6) ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.55rem',
                      boxShadow: (buyerType === 'mayorista' && totalUnits < 6) ? 'none' : `0 4px 14px ${(configuracion?.color_primario || '#f36b8e')}40`,
                      fontFamily: "'Poppins', sans-serif"
                    }}
                  >
                    <CreditCard size={18} />
                    Continuar con tu compra
                  </button>

                  {/* HELP LINK */}
                  <div 
                    onClick={() => {
                      const rawNum = overrideWhatsApp || configuracion?.whatsapp || configuracion?.telefono || '573185637317';
                      let cleanNum = rawNum.replace(/\D/g, '');
                      if (cleanNum.length === 10) {
                        cleanNum = '57' + cleanNum;
                      }
                      const msg = encodeURIComponent(`¡Hola! Tengo una duda sobre mi compra/pedido en la tienda.`);
                      window.open(`https://wa.me/${cleanNum}?text=${msg}`, '_blank');
                    }}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem', marginTop: '0.75rem', fontSize: '0.82rem', color: '#64748b', cursor: 'pointer' }}
                  >
                    <MessageCircle size={15} color="#25D366" />
                    <span>¿Preguntas? Escríbenos</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ── MODAL DECISIÓN AL AGREGAR AL CARRITO (Ultra simple e intuitivo) ── */}
      {addedProductDecision && (
        <div 
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 10000,
            background: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(5px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem'
          }}
          onClick={() => setAddedProductDecision(null)}
        >
          <div 
            style={{
              background: '#ffffff',
              borderRadius: '24px',
              maxWidth: '420px',
              width: '100%',
              padding: '1.4rem',
              boxShadow: '0 20px 40px rgba(0,0,0,0.25)',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              position: 'relative',
              animation: 'scaleUpModal 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
              fontFamily: "'Poppins', sans-serif"
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* Botón Cerrar */}
            <button
              onClick={() => setAddedProductDecision(null)}
              style={{
                position: 'absolute',
                top: '1rem',
                right: '1rem',
                background: '#f1f5f9',
                border: 'none',
                borderRadius: '50%',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#64748b'
              }}
              title="Cerrar"
            >
              <X size={18} />
            </button>

            {/* Cabecera con ícono de éxito */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <div style={{
                width: '38px',
                height: '38px',
                borderRadius: '50%',
                background: '#dcfce7',
                color: '#16a34a',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <Check size={22} strokeWidth={2.6} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 600, color: '#0f172a', fontFamily: "'Poppins', sans-serif" }}>
                  ¡Prenda agregada al carrito!
                </h3>
                <span style={{ fontSize: '0.76rem', color: '#64748b', fontWeight: 400 }}>
                  Ya está lista en tu pedido
                </span>
              </div>
            </div>

            {/* Tarjeta de resumen de la prenda recién añadida */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.85rem',
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '16px',
              padding: '0.75rem 0.85rem'
            }}>
              {addedProductDecision.imagen ? (
                <img 
                  src={getOptimizedImageUrl(addedProductDecision.imagen, 120, 80)} 
                  alt={addedProductDecision.nombre} 
                  style={{ width: '56px', height: '56px', objectFit: 'cover', borderRadius: '12px', border: '1px solid #e2e8f0' }} 
                />
              ) : (
                <div style={{ width: '56px', height: '56px', borderRadius: '12px', background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Package size={22} color="#94a3b8" />
                </div>
              )}
              <div style={{ flex: 1, minWidth: 0 }}>
                <h4 style={{ margin: 0, fontSize: '0.88rem', fontWeight: 600, color: '#0f172a', lineHeight: 1.3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontFamily: "'Poppins', sans-serif" }}>
                  {toTitleCase(addedProductDecision.nombre)}
                </h4>
                <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.2rem', fontSize: '0.74rem', color: '#64748b', fontWeight: 400 }}>
                  {addedProductDecision.talla && <span>Talla: <strong>{addedProductDecision.talla}</strong></span>}
                  {addedProductDecision.cantidad > 1 && <span>• Cant: <strong>{addedProductDecision.cantidad}</strong></span>}
                </div>
                <div style={{ fontSize: '0.92rem', fontWeight: 600, color: configuracion?.color_primario || 'var(--primary, #f36b8e)', marginTop: '0.2rem' }}>
                  {formatPrice(addedProductDecision.precio)}
                </div>
              </div>
            </div>

            {/* Pregunta clara y humana */}
            <div style={{ textAlign: 'center', padding: '0.2rem 0' }}>
              <div style={{ fontSize: '0.98rem', fontWeight: 600, color: '#0f172a', fontFamily: "'Poppins', sans-serif" }}>
                ¿Qué deseas hacer ahora?
              </div>
              <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 400, marginTop: '0.15rem' }}>
                Llevas {totalItems} prenda{totalItems > 1 ? 's' : ''} en total ({formatPrice(total)})
              </div>
            </div>

            {/* Botones de acción directos */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {/* Botón 1: Pagar Ahora (Ir a facturación) */}
              <button
                type="button"
                onClick={() => {
                  setAddedProductDecision(null);
                  if (buyerType === 'mayorista' && totalUnits < 6) {
                    setIsCheckoutMode(false);
                    setIsCartOpen(true);
                  } else {
                    setIsCheckoutMode(true);
                    setIsCartOpen(true);
                  }
                }}
                style={{
                  width: '100%',
                  padding: '0.92rem 1.1rem',
                  borderRadius: '16px',
                  border: 'none',
                  background: configuracion?.color_primario || 'var(--primary, #f36b8e)',
                  color: '#ffffff',
                  fontWeight: 600,
                  fontSize: '0.95rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  boxShadow: `0 4px 14px ${(configuracion?.color_primario || '#f36b8e')}40`,
                  fontFamily: "'Poppins', sans-serif"
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <CreditCard size={20} />
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ lineHeight: 1.2 }}>Pagar ahora</div>
                    <div style={{ fontSize: '0.72rem', opacity: 0.92, fontWeight: 400 }}>Ir directo a datos de entrega</div>
                  </div>
                </div>
                <ChevronRight size={18} strokeWidth={2.4} />
              </button>

              {/* Botón 2: Seguir Comprando */}
              <button
                type="button"
                onClick={() => {
                  setAddedProductDecision(null);
                  setShowContinueShoppingToast(true);
                  setTimeout(() => setShowContinueShoppingToast(false), 3500);
                }}
                style={{
                  width: '100%',
                  padding: '0.82rem 1.1rem',
                  borderRadius: '16px',
                  border: '1.5px solid #e2e8f0',
                  background: '#f8fafc',
                  color: '#1e293b',
                  fontWeight: 500,
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  fontFamily: "'Poppins', sans-serif"
                }}
              >
                <ShoppingBag size={18} color="#0284c7" />
                <span>Seguir comprando (Añadir más prendas)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── AVISO FLOTANTE: SEGUIR COMPRANDO ── */}
      {showContinueShoppingToast && (
        <div 
          style={{
            position: 'fixed',
            top: '1.25rem',
            left: '50%',
            zIndex: 10001,
            background: '#0f172a',
            color: '#ffffff',
            padding: '0.7rem 1.25rem',
            borderRadius: '50px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.25)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.65rem',
            fontSize: '0.84rem',
            fontWeight: 500,
            fontFamily: "'Poppins', sans-serif",
            animation: 'fadeInDownToast 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards',
            maxWidth: '90vw'
          }}
        >
          <span style={{ fontSize: '1.1rem' }}>🛍️</span>
          <span>¡Listo! Sigue explorando. Tu carrito está guardado.</span>
        </div>
      )}


      {/* ── PRODUCT DETAIL POPUP ── */}
      {detailProduct && (() => {
        const legacyEstampados = detailProduct.estampados?.split(',').map(e => e.trim().toUpperCase()).filter(Boolean) || [];


        // Single source of truth: imagenes_extra + imagen_url (main image is ALWAYS included 1st)
        const rawAllImages = (detailProduct.imagenes_extra || []).map(u => decodeExtraImage(u)).filter(i => i.url);
        let allImages = [...rawAllImages];
        if (detailProduct.imagen_url && !allImages.some(img => img.url === detailProduct.imagen_url)) {
          const mainRef = (detailProduct.referencia && !detailProduct.referencia.includes('-') ? detailProduct.referencia : '');
          allImages.unshift({ url: detailProduct.imagen_url, ref: mainRef, estampado: '' });
        }
        if (allImages.length === 0 && detailProduct.imagen_url) {
          allImages = [{ url: detailProduct.imagen_url, ref: '', estampado: '' }];
        }
        let rawTallas = detailProduct.tallas?.split(',').map(t => t.trim()).filter(Boolean) || [];
        if (isFamiliarProduct(detailProduct)) {
          if (selectedMiembroFamilia === 'nino') {
            const childSizes = ['4', '6', '8', '10', '12', '14', '16'];
            const customChildSizes = Object.keys((detailProduct.precios_familia as any)?.precios_tallas || {}).filter(k => k !== 'Dama' && k !== 'Caballero');
            rawTallas = Array.from(new Set([...childSizes, ...customChildSizes]));
          } else if (selectedMiembroFamilia === 'hombre' || selectedMiembroFamilia === 'mujer') {
            rawTallas = ['Única'];
          }
        }
        const tallasMap = new Map();
        rawTallas.forEach(t => {
          let key = t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
          if (key === 'talla unica' || key === 'unica' || key === 'tallaunica') {
            key = 'unica';
          }
          
          let displayVal = t;
          if (key === 'unica') displayVal = 'Única';

          if (!tallasMap.has(key)) tallasMap.set(key, displayVal);
        });
        const tallas = Array.from(tallasMap.values());
        const safeIdx = Math.min(carouselIdx, allImages.length - 1);
        const currentImgRef = (allImages[safeIdx]?.estampado || allImages[safeIdx]?.ref)?.trim();
        return (
          <div className="detail-overlay" onClick={() => setDetailProduct(null)}>
            <div className="detail-modal" onClick={e => e.stopPropagation()}>
              {/* Botón Descargar Foto (arriba a la derecha junto al botón cerrar) */}
              <button 
                type="button"
                className="detail-download-top-btn" 
                onClick={(e) => {
                  e.stopPropagation();
                  const currentImgUrl = allImages[safeIdx]?.url || detailProduct.imagen_url || detailProduct.video_url;
                  handleDownloadDetailImage(
                    currentImgUrl, 
                    detailProduct.nombre, 
                    detailProduct.referencia || detailProduct.sku, 
                    currentImgRef
                  );
                }}
                disabled={isDownloadingImage}
                title="Descargar foto en alta calidad para guardar o compartir"
                style={{
                  cursor: isDownloadingImage ? 'wait' : 'pointer',
                  opacity: isDownloadingImage ? 0.8 : 1
                }}
              >
                {isDownloadingImage ? (
                  <Loader2 size={16} className="spin" color="#0f172a" />
                ) : downloadSuccess ? (
                  <Check size={16} color="#16a34a" />
                ) : (
                  <Download size={16} color="#0f172a" />
                )}
              </button>

              {/* Close button */}
              <button className="detail-close" onClick={() => setDetailProduct(null)} title="Cerrar ventana"><X size={20} /></button>

              {/* ── CAROUSEL INTERACTIVO CON SWIPE Y SINCRONIZACIÓN DE ESTAMPADOS ── */}
              {(() => {
                const imgEstampadosList = allImages.map(img => (img.estampado || img.ref)?.trim().toUpperCase()).filter(Boolean);
                const estampadosList = imgEstampadosList.length > 0 ? Array.from(new Set(imgEstampadosList)) : legacyEstampados;

                return (
                  <div 
                    className="detail-carousel"
                    onTouchStart={handleCarouselTouchStart}
                    onTouchMove={handleCarouselTouchMove}
                    onTouchEnd={() => handleCarouselTouchEnd(allImages, estampadosList)}
                    onMouseDown={handleCarouselMouseDown}
                    onMouseMove={handleCarouselMouseMove}
                    onMouseUp={() => handleCarouselMouseUp(allImages, estampadosList)}
                    onMouseLeave={() => handleCarouselMouseUp(allImages, estampadosList)}
                    style={{ 
                      cursor: allImages.length > 1 ? 'grab' : 'default', 
                      userSelect: 'none', 
                      touchAction: 'pan-y', 
                      position: 'relative', 
                      overflow: 'hidden' 
                    }}
                  >
                    {detailProduct.video_url ? (
                      <video 
                        src={detailProduct.video_url} 
                        autoPlay 
                        loop 
                        muted 
                        playsInline 
                        controls={false}
                        disablePictureInPicture
                        // @ts-ignore
                        disableRemotePlayback="true"
                        // @ts-ignore
                        webkit-playsinline="true"
                        preload="metadata" 
                        className="detail-carousel-img" 
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'contain'
                        }}
                      />
                    ) : allImages.length > 0 ? (
                      <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {/* Fondo ambiental desenfocado que armoniza los laterales sin recortar la foto */}
                        <img 
                          src={getOptimizedImageUrl(allImages[safeIdx].url, 200, 30)} 
                          alt="" 
                          aria-hidden="true" 
                          tabIndex={-1}
                          style={{ 
                            position: 'absolute',
                            inset: '-10%',
                            width: '120%', 
                            height: '120%', 
                            objectFit: 'cover', 
                            filter: 'blur(22px) brightness(0.96)', 
                            opacity: 0.35,
                            pointerEvents: 'none',
                            userSelect: 'none'
                          }} 
                        />
                        {/* Imagen principal completa (object-fit: contain) sin ningún recorte */}
                        <img 
                          key={safeIdx}
                          src={getOptimizedImageUrl(allImages[safeIdx].url, 900, 85)} 
                          alt={`${detailProduct.nombre} ${allImages[safeIdx].estampado || allImages[safeIdx].ref || safeIdx}`} 
                          className="detail-carousel-img" 
                          loading="eager" 
                          decoding="async" 
                          draggable={false}
                          style={{ 
                            position: 'relative',
                            width: '100%', 
                            height: '100%', 
                            objectFit: 'contain', 
                            userSelect: 'none', 
                            pointerEvents: 'none',
                            zIndex: 2,
                            animation: 'fadeIn 0.2s ease'
                          }} 
                        />
                      </div>
                    ) : (
                      <div className="detail-carousel-placeholder" />
                    )}

                    {/* Botones de navegación flecha izquierda y derecha */}
                    {allImages.length > 1 && (
                      <>
                        <button
                          type="button"
                          className="carousel-btn carousel-btn-left"
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePrevDetailImage(allImages, estampadosList);
                          }}
                          style={{
                            position: 'absolute',
                            left: '10px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            width: '36px',
                            height: '36px',
                            borderRadius: '50%',
                            background: 'rgba(255, 255, 255, 0.88)',
                            border: '1px solid rgba(255, 255, 255, 0.7)',
                            boxShadow: '0 2px 10px rgba(0,0,0,0.18)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            zIndex: 20,
                            backdropFilter: 'blur(8px)',
                            WebkitBackdropFilter: 'blur(8px)',
                            color: '#0f172a'
                          }}
                          title="Estampado anterior (O desliza hacia la derecha)"
                        >
                          <ChevronLeft size={20} />
                        </button>

                        <button
                          type="button"
                          className="carousel-btn carousel-btn-right"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleNextDetailImage(allImages, estampadosList);
                          }}
                          style={{
                            position: 'absolute',
                            right: '10px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            width: '36px',
                            height: '36px',
                            borderRadius: '50%',
                            background: 'rgba(255, 255, 255, 0.88)',
                            border: '1px solid rgba(255, 255, 255, 0.7)',
                            boxShadow: '0 2px 10px rgba(0,0,0,0.18)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            zIndex: 20,
                            backdropFilter: 'blur(8px)',
                            WebkitBackdropFilter: 'blur(8px)',
                            color: '#0f172a'
                          }}
                          title="Siguiente estampado (O desliza hacia la izquierda)"
                        >
                          <ChevronRight size={20} />
                        </button>
                      </>
                    )}

                    {/* Contador de fotos en la parte superior izquierda */}
                    {allImages.length > 1 && (
                      <div style={{
                        position: 'absolute',
                        top: '12px',
                        left: '12px',
                        background: 'rgba(15, 23, 42, 0.65)',
                        color: '#ffffff',
                        backdropFilter: 'blur(6px)',
                        WebkitBackdropFilter: 'blur(6px)',
                        padding: '0.2rem 0.55rem',
                        borderRadius: '20px',
                        fontSize: '0.72rem',
                        fontWeight: 500,
                        zIndex: 15,
                        fontFamily: "'Poppins', sans-serif"
                      }}>
                        {safeIdx + 1} / {allImages.length}
                      </div>
                    )}

                    {/* Badge de Estampado actual (abajo a la derecha - elegante glass) */}
                    {currentImgRef && (
                      <div style={{
                        position: 'absolute',
                        bottom: '22px',
                        right: '10px',
                        zIndex: 12,
                        pointerEvents: 'none',
                        maxWidth: '65%'
                      }}>
                        <div style={{
                          fontSize: '0.72rem',
                          padding: '0.24rem 0.6rem',
                          background: 'rgba(255, 255, 255, 0.92)',
                          color: '#0f172a',
                          fontWeight: 500,
                          borderRadius: '8px',
                          backdropFilter: 'blur(8px)',
                          WebkitBackdropFilter: 'blur(8px)',
                          border: '1px solid rgba(255, 255, 255, 0.75)',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          fontFamily: "'Poppins', sans-serif"
                        }}>
                          🎨 {toTitleCase(currentImgRef)}
                        </div>
                      </div>
                    )}

                    {/* Dots indicators abajo al centro */}
                    {allImages.length > 1 && allImages.length <= 15 && (
                      <div className="carousel-dots" style={{ zIndex: 15, bottom: '8px' }}>
                        {allImages.map((_, dotIdx) => (
                          <button
                            key={dotIdx}
                            type="button"
                            className={`carousel-dot${dotIdx === safeIdx ? ' active' : ''}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setCarouselIdx(dotIdx);
                              const targetImg = allImages[dotIdx];
                              const estRaw = (targetImg?.estampado || targetImg?.ref)?.trim();
                              if (estRaw) {
                                const match = estampadosList.find(item => item.toLowerCase() === estRaw.toLowerCase());
                                setSelectedEstampado(match || estRaw.toUpperCase());
                              } else if (estampadosList.length > 0) {
                                setSelectedEstampado(estampadosList[dotIdx % estampadosList.length]);
                              }
                            }}
                            style={{
                              width: dotIdx === safeIdx ? '16px' : '6px',
                              height: '6px',
                              borderRadius: '4px',
                              background: dotIdx === safeIdx ? '#ffffff' : 'rgba(255, 255, 255, 0.45)',
                              boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
                              transition: 'all 0.25s ease',
                              cursor: 'pointer'
                            }}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* ── INFO ── */}
              <div className="detail-info">
                <div className="detail-header-row" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.75rem', width: '100%', marginBottom: '0.4rem' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 }}>
                    <h3 className="detail-name" style={{ fontFamily: "'Poppins', sans-serif", fontSize: '1.15rem', fontWeight: 600, color: '#0f172a', margin: 0, lineHeight: 1.25 }}>
                      {toTitleCase(detailProduct.nombre)}
                    </h3>
                    {(() => {
                      if (!stockFicha || !detailProduct.referencia) return null;
                      const ref = String(detailProduct.referencia).trim();
                      let disp = 0;
                      stockFicha.forEach((c, k) => { if (k.startsWith(ref + '|')) disp += Math.max(0, c.disponible); });
                      const encargo = modoDe(detailProduct) === 'encargo';
                      if (disp > 0) return <span style={{ fontSize: '0.74rem', fontWeight: 500, marginTop: '0.2rem', color: disp > 5 ? '#166534' : '#b45309' }}>{disp > 5 ? 'Disponible' : `Quedan pocas unidades (${disp})`}</span>;
                      return <span style={{ fontSize: '0.74rem', fontWeight: 500, marginTop: '0.2rem', color: encargo ? '#6d28d9' : '#b91c1c' }}>{encargo ? `Por encargo · listo en ~${detailProduct.dias_encargo || 7} días` : 'Agotado por ahora'}</span>;
                    })()}
                    {detailProduct.descripcion ? (
                      <span style={{ fontSize: '0.78rem', fontWeight: 400, color: '#64748b', marginTop: '0.18rem', fontFamily: "'Poppins', sans-serif" }}>
                        {toTitleCase(detailProduct.descripcion)}
                      </span>
                    ) : isFamiliarProduct(detailProduct) ? (
                      <span style={{ fontSize: '0.75rem', fontWeight: 500, color: '#0284c7', marginTop: '0.2rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontFamily: "'Poppins', sans-serif" }}>
                        👨‍👩‍👧‍👦 Colección Familiar (Adultos y Niños)
                      </span>
                    ) : tallas.length > 0 && tallas.length <= 6 ? (
                      <span style={{ fontSize: '0.74rem', fontWeight: 500, color: '#64748b', letterSpacing: '0.3px', marginTop: '0.18rem', fontFamily: "'Poppins', sans-serif" }}>
                        Tallas: {tallas.join(' • ')}
                      </span>
                    ) : tallas.length > 6 ? (
                      <span style={{ fontSize: '0.74rem', fontWeight: 500, color: '#64748b', letterSpacing: '0.3px', marginTop: '0.18rem', fontFamily: "'Poppins', sans-serif" }}>
                        Múltiples tallas disponibles
                      </span>
                    ) : null}
                  </div>
                  <div className="detail-price-wrap" style={{ textAlign: 'right', flexShrink: 0, minWidth: '130px' }}>
                    {(() => {
                      if (isFamiliarProduct(detailProduct)) {
                        const famBreakdown = getFamilyPriceBreakdown(detailProduct);
                        const totalFamUnits = Object.values(famOptionQuantities).reduce((sum, q) => sum + (q > 0 ? q : 0), 0);
                        const isBulkEligible = (totalUnits + totalFamUnits >= 6) || buyerType === 'mayorista';
                        const famMode = isBulkEligible ? 'mayorista' : 'detal';

                        const totalFamPrice = Object.entries(famOptionQuantities).reduce((sum, [key, q]) => {
                          if (q <= 0) return sum;
                          let tVal = 'Única';
                          let memberVal = key;
                          if (['2/4', '6/8', '10/12', '14/16', '18'].includes(key)) {
                            tVal = key;
                            memberVal = 'nino';
                          }
                          const uPrice = getActiveUnitPrice(detailProduct, memberVal, tVal, famMode);
                          const effPrice = getEffectivePrice({ ...detailProduct, precio: uPrice }, famMode, markupPorcentaje, ajustesProductos, descuentoPromocional);
                          return sum + (effPrice * q);
                        }, 0);

                        if (totalFamUnits > 0) {
                          return (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', textAlign: 'right', alignItems: 'flex-end', fontFamily: "'Poppins', sans-serif" }}>
                              <div style={{ fontSize: '0.72rem', color: '#0369a1', fontWeight: 600 }}>
                                Subtotal ({totalFamUnits} {totalFamUnits === 1 ? 'prenda' : 'prendas'}):
                              </div>
                              <strong style={{ fontSize: '1.22rem', fontWeight: 600, color: isBulkEligible ? '#166534' : (configuracion?.color_primario || 'var(--primary, #f36b8e)') }}>
                                {formatPrice(totalFamPrice)}
                              </strong>
                              {isBulkEligible ? (
                                <span style={{ fontSize: '0.68rem', fontWeight: 600, color: '#15803d', background: '#dcfce7', padding: '0.12rem 0.45rem', borderRadius: '5px', border: '1px solid #bbf7d0' }}>
                                  ✓ Precio por mayor aplicado
                                </span>
                              ) : (
                                <span style={{ fontSize: '0.68rem', color: '#b45309', background: '#fef3c7', padding: '0.12rem 0.45rem', borderRadius: '5px', border: '1px solid #fde68a' }}>
                                  Faltan {Math.max(1, 6 - (totalUnits + totalFamUnits))} para precio mayor
                                </span>
                              )}
                            </div>
                          );
                        }

                        // Cuando no hay unidades seleccionadas aún (al abrir el modal)
                        const validMayorPrices = [
                          famBreakdown?.dama?.mayor,
                          famBreakdown?.caballero?.mayor,
                          famBreakdown?.nino?.mayor,
                          famBreakdown?.damaPlus?.mayor,
                          famBreakdown?.unisex2xl?.mayor,
                        ].filter((p): p is number => typeof p === 'number' && p > 0);

                        const minMayor = validMayorPrices.length > 0 ? Math.min(...validMayorPrices) : 0;

                        if (minMayor > 0) {
                          return (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', textAlign: 'right', alignItems: 'flex-end', fontFamily: "'Poppins', sans-serif" }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', justifyContent: 'flex-end', whiteSpace: 'nowrap' }}>
                                <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#15803d', background: '#dcfce7', padding: '0.12rem 0.4rem', borderRadius: '5px', border: '1px solid #bbf7d0' }}>
                                  Por mayor:
                                </span>
                                <strong style={{ fontSize: '1.24rem', fontWeight: 600, color: '#166534' }}>
                                  Desde {formatPrice(minMayor)}
                                </strong>
                              </div>
                            </div>
                          );
                        }

                        return (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', textAlign: 'right', alignItems: 'flex-end', fontFamily: "'Poppins', sans-serif" }}>
                            <span style={{ fontSize: '0.85rem', fontWeight: 500, color: '#64748b' }}>
                              Consultar con asesor
                            </span>
                          </div>
                        );
                      }

                      // Para productos NO familiares
                      const activeUnitPriceDetal = getActiveUnitPrice(detailProduct, selectedMiembroFamilia, selectedTalla, 'detal');
                      const activeUnitPriceMayor = getActiveUnitPrice(detailProduct, selectedMiembroFamilia, selectedTalla, 'mayorista');
                      let priceDetal = getEffectivePrice({ ...detailProduct, precio: activeUnitPriceDetal }, 'detal', markupPorcentaje, ajustesProductos, descuentoPromocional);
                      let priceMayor = getEffectivePrice({ ...detailProduct, precio: activeUnitPriceMayor }, 'mayorista', markupPorcentaje, ajustesProductos, descuentoPromocional);

                      const hasWholesale = priceMayor > 0 && priceMayor < priceDetal;

                      if (hasWholesale) {
                        return (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', textAlign: 'right', alignItems: 'flex-end', fontFamily: "'Poppins', sans-serif" }}>
                            {/* 1. PRIMERO: PRECIO AL POR MAYOR */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', justifyContent: 'flex-end', whiteSpace: 'nowrap' }}>
                              <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#15803d', background: '#dcfce7', padding: '0.15rem 0.45rem', borderRadius: '5px', border: '1px solid #bbf7d0' }}>
                                Por mayor +6:
                              </span>
                              <strong style={{ fontSize: '1.26rem', fontWeight: 600, color: '#166534' }}>
                                {formatPrice(priceMayor)}
                              </strong>
                            </div>

                            {/* 2. ABAJO: PRECIO DETAL */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', justifyContent: 'flex-end', whiteSpace: 'nowrap' }}>
                              <span style={{ fontSize: '0.76rem', color: '#64748b', fontWeight: 500 }}>Detal (1 a 5 uds):</span>
                              <span style={{ fontSize: '0.94rem', fontWeight: 500, color: '#64748b' }}>
                                {formatPrice(priceDetal)}
                              </span>
                            </div>
                          </div>
                        );
                      }

                      return (
                        <div style={{ textAlign: 'right', whiteSpace: 'nowrap', fontFamily: "'Poppins', sans-serif" }}>
                          <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 500 }}>Detal</div>
                          {priceDetal > 0 ? (
                            <span style={{ fontSize: '1.18rem', fontWeight: 600, color: configuracion?.color_primario || 'var(--primary, #f36b8e)' }}>
                              {formatPrice(priceDetal)}
                            </span>
                          ) : (
                            <span style={{ fontSize: '0.85rem', fontWeight: 500, color: '#64748b' }}>
                              Consultar con asesor
                            </span>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                </div>

                {/* ── PRODUCTO FAMILIAR OPTION SELECTOR WITH QUANTITIES ── */}
                {isFamiliarProduct(detailProduct) && detailProduct.precios_familia ? (
                  <div className="detail-tallas" style={{ width: '100%', background: 'rgb(248, 250, 252)', padding: '0.85rem', borderRadius: '16px', border: '1.5px solid #e2e8f0', marginBottom: '0.85rem', boxSizing: 'border-box' }}>
                    <p className="detail-section-label" style={{ color: '#0f172a', fontWeight: 600, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.88rem', fontFamily: "'Poppins', sans-serif" }}>
                      👨‍👩‍👧‍👦 Selecciona la Cantidad para cada Opción y Talla:
                    </p>

                    {(() => {
                      const totalFamUnits = Object.values(famOptionQuantities).reduce((sum, q) => sum + (q > 0 ? q : 0), 0);
                      const isBulkEligible = (totalUnits + totalFamUnits >= 6) || buyerType === 'mayorista';

                      return (
                        <>
                          {/* Banner informativo compacto */}
                          <div style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '0.45rem', 
                            padding: '0.45rem 0.65rem', 
                            background: isBulkEligible ? '#dcfce7' : '#f0fdf4', 
                            borderRadius: '8px', 
                            border: isBulkEligible ? '1.5px solid #86efac' : '1px solid #bbf7d0',
                            marginBottom: '0.75rem',
                            fontSize: '0.76rem',
                            color: '#166534',
                            fontFamily: "'Poppins', sans-serif"
                          }}>
                            <span style={{ fontSize: '1rem' }}>{isBulkEligible ? '🎉' : '🏷️'}</span>
                            <span style={{ fontWeight: 500 }}>
                              {isBulkEligible 
                                ? `¡Precios por mayor aplicados! (${totalFamUnits} prendas)` 
                                : 'Precios mayoristas a partir de 6 prendas (puedes combinar opciones)'}
                            </span>
                          </div>

                          {/* ADULTOS / UNISEX */}
                          {(() => {
                            const adultOpts = [
                              { key: 'dama_unica', label: '👩 Dama Única', adminKey: 'Dama Única' },
                              { key: 'dama_plus', label: '👩 Dama Plus', adminKey: 'Dama Plus' },
                              { key: 'caballero_unica', label: '👨 Caballero Única', adminKey: 'Caballero Única' },
                              { key: 'unisex_2xl', label: '🧑 2XL Unisex', adminKey: '2XL Unisex' }
                            ].filter(opt => !isFamOptionDisabled(detailProduct, opt.adminKey));

                            if (adultOpts.length === 0) return null;

                            return (
                              <div style={{ marginBottom: '0.75rem' }}>
                                <span style={{ fontSize: '0.76rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '0.35rem', fontFamily: "'Poppins', sans-serif" }}>
                                  👔 Opciones Adultos / Unisex
                                </span>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.45rem' }}>
                                  {adultOpts.map(opt => {
                                    const optDetalRaw = getActiveUnitPrice(detailProduct, opt.key, 'Única', 'detal');
                                    const optMayorRaw = getActiveUnitPrice(detailProduct, opt.key, 'Única', 'mayorista');
                                    const optDetal = getEffectivePrice({ ...detailProduct, precio: optDetalRaw, precio_detal: optDetalRaw, precio_por_mayor: optMayorRaw, familia_opcion_key: opt.adminKey, talla: opt.adminKey } as any, 'detal', markupPorcentaje, ajustesProductos, descuentoPromocional);
                                    let optMayor = (optMayorRaw > 0 && optMayorRaw < optDetalRaw)
                                      ? getEffectivePrice({ ...detailProduct, precio: optMayorRaw, precio_detal: optDetalRaw, precio_por_mayor: optMayorRaw, familia_opcion_key: opt.adminKey, talla: opt.adminKey } as any, 'mayorista', markupPorcentaje, ajustesProductos, descuentoPromocional)
                                      : 0;
                                    const qty = famOptionQuantities[opt.key] || 0;
                                    const hasMayor = optMayor > 0 && optMayor < optDetal;

                                    return (
                                      <div
                                        key={opt.key}
                                        style={{
                                          padding: '0.55rem 0.4rem',
                                          borderRadius: '10px',
                                          border: qty > 0 ? '2px solid #0284c7' : '1px solid #cbd5e1',
                                          background: qty > 0 ? '#e0f2fe' : '#ffffff',
                                          textAlign: 'center',
                                          boxShadow: qty > 0 ? '0 2px 8px rgba(2,132,199,0.2)' : 'none',
                                          display: 'flex',
                                          flexDirection: 'column',
                                          justifyContent: 'space-between'
                                        }}
                                      >
                                        <div style={{ fontWeight: 600, fontSize: '0.76rem', color: '#0f172a', fontFamily: "'Poppins', sans-serif" }}>
                                          {opt.label}
                                        </div>
                                        
                                        {/* PRECIOS: AL POR MAYOR DESTACADO */}
                                        <div style={{ margin: '0.25rem 0 0.35rem', display: 'flex', flexDirection: 'column', gap: '0.18rem' }}>
                                          {hasMayor && (
                                            <div style={{ 
                                              background: isBulkEligible ? '#dcfce7' : '#f0fdf4',
                                              padding: '0.25rem 0.35rem',
                                              borderRadius: '7px',
                                              border: isBulkEligible ? '1.5px solid #86efac' : '1px solid #bbf7d0',
                                              display: 'flex',
                                              flexDirection: 'column',
                                              alignItems: 'center',
                                              gap: '0.04rem'
                                            }}>
                                              <span style={{ fontSize: '0.64rem', fontWeight: 500, color: '#15803d', fontFamily: "'Poppins', sans-serif" }}>
                                                Al por mayor (+6)
                                              </span>
                                              <strong style={{ fontSize: '1.02rem', fontWeight: 600, color: '#166534', lineHeight: 1.15, fontFamily: "'Poppins', sans-serif" }}>
                                                {formatPrice(optMayor)}
                                              </strong>
                                            </div>
                                          )}
                                          <div style={{ 
                                            fontSize: '0.74rem', 
                                            color: isBulkEligible ? '#94a3b8' : '#64748b', 
                                            fontWeight: 500, 
                                            textDecoration: isBulkEligible ? 'line-through' : 'none', 
                                            fontFamily: "'Poppins', sans-serif",
                                            marginTop: '0.04rem'
                                          }}>
                                            <span style={{ fontSize: '0.66rem', fontWeight: 400, color: '#94a3b8' }}>Detal: </span>
                                            {optDetal > 0 ? formatPrice(optDetal) : 'Por acordar'}
                                          </div>
                                        </div>

                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem', marginTop: 'auto' }}>
                                          <button
                                            type="button"
                                            onClick={() => setFamOptionQuantities(prev => ({ ...prev, [opt.key]: Math.max(0, (prev[opt.key] || 0) - 1) }))}
                                            style={{ width: '26px', height: '26px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#f8fafc', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', fontFamily: "'Poppins', sans-serif" }}
                                          >
                                            −
                                          </button>
                                          <span style={{ fontSize: '0.88rem', fontWeight: 600, minWidth: '18px', textAlign: 'center', color: '#0f172a', fontFamily: "'Poppins', sans-serif" }}>{qty}</span>
                                          <button
                                            type="button"
                                            onClick={() => setFamOptionQuantities(prev => ({ ...prev, [opt.key]: (prev[opt.key] || 0) + 1 }))}
                                            style={{ width: '26px', height: '26px', borderRadius: '6px', border: 'none', background: '#0284c7', color: 'white', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', fontFamily: "'Poppins', sans-serif" }}
                                          >
                                            +
                                          </button>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })()}

                          {/* NIÑOS POR TALLAS */}
                          {(() => {
                            const kidOpts = ['2/4', '6/8', '10/12', '14/16', '18'].filter(sz => !isFamOptionDisabled(detailProduct, sz));

                            if (kidOpts.length === 0) return null;

                            return (
                              <div>
                                <span style={{ fontSize: '0.76rem', fontWeight: 600, color: '#0369a1', display: 'block', marginBottom: '0.35rem', fontFamily: "'Poppins', sans-serif" }}>
                                  👶 Tallas Infantiles (Niños)
                                </span>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: '0.45rem' }}>
                                  {kidOpts.map(sz => {
                                    const optDetalRaw = getActiveUnitPrice(detailProduct, 'nino', sz, 'detal');
                                    const optMayorRaw = getActiveUnitPrice(detailProduct, 'nino', sz, 'mayorista');
                                    const optDetal = getEffectivePrice({ ...detailProduct, precio: optDetalRaw, precio_detal: optDetalRaw, precio_por_mayor: optMayorRaw, familia_opcion_key: sz, talla: sz } as any, 'detal', markupPorcentaje, ajustesProductos, descuentoPromocional);
                                    let optMayor = (optMayorRaw > 0 && optMayorRaw < optDetalRaw)
                                      ? getEffectivePrice({ ...detailProduct, precio: optMayorRaw, precio_detal: optDetalRaw, precio_por_mayor: optMayorRaw, familia_opcion_key: sz, talla: sz } as any, 'mayorista', markupPorcentaje, ajustesProductos, descuentoPromocional)
                                      : 0;
                                    const qty = famOptionQuantities[sz] || 0;
                                    const hasMayor = optMayor > 0 && optMayor < optDetal;

                                    return (
                                      <div
                                        key={sz}
                                        style={{
                                          padding: '0.55rem 0.35rem',
                                          borderRadius: '10px',
                                          border: qty > 0 ? '2px solid #0284c7' : '1px solid #bae6fd',
                                          background: qty > 0 ? '#e0f2fe' : '#ffffff',
                                          textAlign: 'center',
                                          boxShadow: qty > 0 ? '0 2px 8px rgba(2,132,199,0.2)' : 'none',
                                          display: 'flex',
                                          flexDirection: 'column',
                                          justifyContent: 'space-between'
                                        }}
                                      >
                                        <div style={{ fontWeight: 600, fontSize: '0.76rem', color: '#0f172a', fontFamily: "'Poppins', sans-serif" }}>
                                          Talla {sz}
                                        </div>
                                        
                                        {/* PRECIOS: AL POR MAYOR DESTACADO */}
                                        <div style={{ margin: '0.25rem 0 0.35rem', display: 'flex', flexDirection: 'column', gap: '0.18rem' }}>
                                          {hasMayor && (
                                            <div style={{ 
                                              background: isBulkEligible ? '#dcfce7' : '#f0fdf4',
                                              padding: '0.25rem 0.35rem',
                                              borderRadius: '7px',
                                              border: isBulkEligible ? '1.5px solid #86efac' : '1px solid #bbf7d0',
                                              display: 'flex',
                                              flexDirection: 'column',
                                              alignItems: 'center',
                                              gap: '0.04rem'
                                            }}>
                                              <span style={{ fontSize: '0.64rem', fontWeight: 500, color: '#15803d', fontFamily: "'Poppins', sans-serif" }}>
                                                Al por mayor (+6)
                                              </span>
                                              <strong style={{ fontSize: '1.02rem', fontWeight: 600, color: '#166534', lineHeight: 1.15, fontFamily: "'Poppins', sans-serif" }}>
                                                {formatPrice(optMayor)}
                                              </strong>
                                            </div>
                                          )}
                                          <div style={{ 
                                            fontSize: '0.74rem', 
                                            color: isBulkEligible ? '#94a3b8' : '#64748b', 
                                            fontWeight: 500, 
                                            textDecoration: isBulkEligible ? 'line-through' : 'none', 
                                            fontFamily: "'Poppins', sans-serif",
                                            marginTop: '0.04rem'
                                          }}>
                                            <span style={{ fontSize: '0.66rem', fontWeight: 400, color: '#94a3b8' }}>Detal: </span>
                                            {optDetal > 0 ? formatPrice(optDetal) : 'Por acordar'}
                                          </div>
                                        </div>

                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem', marginTop: 'auto' }}>
                                          <button
                                            type="button"
                                            onClick={() => setFamOptionQuantities(prev => ({ ...prev, [sz]: Math.max(0, (prev[sz] || 0) - 1) }))}
                                            style={{ width: '26px', height: '26px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#f8fafc', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', fontFamily: "'Poppins', sans-serif" }}
                                          >
                                            −
                                          </button>
                                          <span style={{ fontSize: '0.88rem', fontWeight: 600, minWidth: '18px', textAlign: 'center', color: '#0f172a', fontFamily: "'Poppins', sans-serif" }}>{qty}</span>
                                          <button
                                            type="button"
                                            onClick={() => setFamOptionQuantities(prev => ({ ...prev, [sz]: (prev[sz] || 0) + 1 }))}
                                            style={{ width: '26px', height: '26px', borderRadius: '6px', border: 'none', background: '#0284c7', color: 'white', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', fontFamily: "'Poppins', sans-serif" }}
                                          >
                                            +
                                          </button>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })()}
                        </>
                      );
                    })()}
                  </div>
                ) : null}

                {/* ── SELECCIÓN GUIADA PASO A PASO: ESTAMPADO + TALLA ── */}
                {(() => {
                  const brandColor = mayoristaBranding?.color || configuracion?.color_primario || 'var(--primary, #f36b8e)';
                  const imgEstampados = allImages.map(img => (img.estampado || img.ref)?.trim().toUpperCase()).filter(Boolean);
                  const estampados = imgEstampados.length > 0 ? Array.from(new Set(imgEstampados)) : legacyEstampados;
                  const hasEstampados = estampados.length > 0;
                  const hasTallas = !isFamiliarProduct(detailProduct) && tallas.length > 0;

                  if (!hasEstampados && !hasTallas) return null;

                  return (
                    <div style={{
                      background: '#f8fafc',
                      borderRadius: '16px',
                      border: '1.5px solid #e2e8f0',
                      padding: '0.85rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.85rem',
                      marginTop: '0.75rem',
                      marginBottom: '0.75rem',
                      width: '100%',
                      boxSizing: 'border-box'
                    }}>
                      {/* PASO 1: ESTAMPADO / COLOR (SOLO DROPDOWN) */}
                      {hasEstampados && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                              <span style={{
                                background: brandColor,
                                color: '#ffffff',
                                width: '20px',
                                height: '20px',
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '0.72rem',
                                fontWeight: 600,
                                flexShrink: 0
                              }}>1</span>
                              <span style={{ fontSize: '0.84rem', fontWeight: 600, color: '#0f172a', fontFamily: "'Poppins', sans-serif" }}>
                                Paso 1: Escoge tu estampado o color
                              </span>
                            </div>
                            <span style={{ fontSize: '0.74rem', color: brandColor, fontWeight: 500, fontFamily: "'Poppins', sans-serif" }}>
                              {selectedEstampado ? `✓ ${toTitleCase(selectedEstampado)}` : 'Toca para elegir 👇'}
                            </span>
                          </div>

                          <select
                            value={selectedEstampado}
                            onChange={(e) => {
                              const val = e.target.value;
                              setSelectedEstampado(val);
                              const valClean = val.trim().toUpperCase();
                              const imgIdx = allImages.findIndex(img => {
                                const est = (img.estampado || img.ref || '').trim().toUpperCase();
                                return est === valClean || (est && valClean && (est.includes(valClean) || valClean.includes(est)));
                              });
                              if (imgIdx !== -1) {
                                setCarouselIdx(imgIdx);
                              }
                            }}
                            style={{
                              width: '100%',
                              padding: '0.65rem 0.85rem',
                              borderRadius: '12px',
                              border: `1.5px solid ${selectedEstampado ? brandColor : '#cbd5e1'}`,
                              background: '#ffffff',
                              color: '#0f172a',
                              fontWeight: 500,
                              fontSize: '0.86rem',
                              cursor: 'pointer',
                              outline: 'none',
                              boxShadow: '0 2px 6px rgba(0,0,0,0.04)',
                              textOverflow: 'ellipsis',
                              fontFamily: "'Poppins', sans-serif"
                            }}
                          >
                            <option value="" disabled>Selecciona un estampado o color...</option>
                            {estampados.map(est => (
                              <option key={est} value={est}>
                                🎨 {toTitleCase(est)}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {/* PASO 2: TALLA */}
                      {hasTallas && (
                        <div style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.45rem',
                          borderTop: hasEstampados ? '1px solid #e2e8f0' : 'none',
                          paddingTop: hasEstampados ? '0.65rem' : '0'
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                              <span style={{
                                background: hasEstampados ? brandColor : '#0f172a',
                                color: '#ffffff',
                                width: '20px',
                                height: '20px',
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '0.72rem',
                                fontWeight: 600,
                                flexShrink: 0
                              }}>{hasEstampados ? '2' : '1'}</span>
                              <span style={{ fontSize: '0.84rem', fontWeight: 600, color: '#0f172a', fontFamily: "'Poppins', sans-serif" }}>
                                Paso {hasEstampados ? '2' : '1'}: Selecciona tu talla
                              </span>
                            </div>
                            <span style={{ fontSize: '0.74rem', color: brandColor, fontWeight: 500, fontFamily: "'Poppins', sans-serif" }}>
                              {selectedTalla ? `✓ Talla ${selectedTalla}` : 'Toca tu talla 👇'}
                            </span>
                          </div>

                          <div className="tallas-grid" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                            {tallas.map(t => {
                              const isSelected = selectedTalla === t;
                              return (
                                <button
                                  key={t}
                                  type="button"
                                  className={`talla-chip${isSelected ? ' active' : ''}`}
                                  onClick={() => setSelectedTalla(t)}
                                  style={{
                                    flex: tallas.length <= 4 ? '1 1 0' : '0 0 auto',
                                    minWidth: '54px',
                                    padding: '0.55rem 0.85rem',
                                    borderRadius: '12px',
                                    border: isSelected ? `2px solid ${brandColor}` : '1.5px solid #cbd5e1',
                                    background: isSelected ? brandColor : '#ffffff',
                                    color: isSelected ? '#ffffff' : '#1e293b',
                                    fontWeight: 600,
                                    fontSize: '0.86rem',
                                    cursor: 'pointer',
                                    fontFamily: "'Poppins', sans-serif",
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '0.3rem',
                                    boxShadow: isSelected ? `0 3px 10px ${brandColor}40` : 'none',
                                    transition: 'all 0.15s ease'
                                  }}
                                >
                                  {isSelected && <span style={{ fontSize: '0.85rem' }}>✓</span>}
                                  <span>{t}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}

                  {/* ── FILA EN 2 COLUMNAS: CANTIDAD + AÑADIR AL CARRITO ── */}
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', width: '100%', marginTop: '1.1rem' }}>
                    {!isFamiliarProduct(detailProduct) && (
                      <div className="detail-cantidad" style={{ flexShrink: 0, minWidth: '110px' }}>
                        <div className="cantidad-control" style={{ height: '44px', borderRadius: '12px' }}>
                          <button className="qty-btn" onClick={() => setSelectedCantidad(q => Math.max(1, q - 1))}>−</button>
                          <span className="qty-value">{selectedCantidad}</span>
                          <button className="qty-btn" onClick={() => setSelectedCantidad(q => q + 1)}>+</button>
                        </div>
                      </div>
                    )}

                    {/* BOTÓN AÑADIR AL CARRITO (COLOR ESTÁTICO DE LA EMPRESA, ROUNDED) */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      {(() => {
                        const brandColor = configuracion?.color_primario || 'var(--primary, #f36b8e)';
                        if (isFamiliarProduct(detailProduct)) {
                          const totalFamUnits = Object.values(famOptionQuantities).reduce((sum, q) => sum + (q > 0 ? q : 0), 0);
                          const isBulkEligible = (totalUnits + totalFamUnits >= 6) || buyerType === 'mayorista';
                          const famMode = isBulkEligible ? 'mayorista' : 'detal';

                          const totalFamPrice = Object.entries(famOptionQuantities).reduce((sum, [key, q]) => {
                            if (q <= 0) return sum;
                            let tVal = 'Única';
                            let memberVal = key;
                            if (['2/4', '6/8', '10/12', '14/16', '18'].includes(key)) {
                              tVal = key;
                              memberVal = 'nino';
                            }
                            const uPrice = getActiveUnitPrice(detailProduct, memberVal, tVal, famMode);
                            const effPrice = getEffectivePrice({ ...detailProduct, precio: uPrice }, famMode, markupPorcentaje, ajustesProductos, descuentoPromocional);
                            return sum + (effPrice * q);
                          }, 0);

                          return (
                            <button 
                              className="detail-add-btn" 
                              style={{ background: brandColor, borderRadius: '12px' }} 
                              onClick={handleAddFromDetail}
                            >
                              <ShoppingCart size={18} />
                              <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {totalFamUnits > 0
                                  ? (totalFamPrice > 0 
                                      ? `Añadir • ${formatPrice(totalFamPrice)} (${totalFamUnits} ${totalFamUnits === 1 ? 'prenda' : 'prendas'})` 
                                      : `Añadir (${totalFamUnits} ${totalFamUnits === 1 ? 'prenda' : 'prendas'}) • Precio por acordar`)
                                  : 'Añadir al carrito'}
                              </span>
                            </button>
                          );
                        }
                        const unitPrice = getEffectivePrice({ ...detailProduct, precio: getActiveUnitPrice(detailProduct, selectedMiembroFamilia, selectedTalla, buyerType) }, buyerType, markupPorcentaje, ajustesProductos, descuentoPromocional);
                        const subtotalPrice = unitPrice * selectedCantidad;
                        return (
                          <button 
                            className="detail-add-btn" 
                            style={{ background: brandColor, borderRadius: '12px' }} 
                            onClick={handleAddFromDetail}
                          >
                            <ShoppingCart size={18} />
                            <span>{subtotalPrice > 0 ? `Añadir • ${formatPrice(subtotalPrice)}` : 'Añadir al carrito (Precio por acordar)'}</span>
                          </button>
                        );
                      })()}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

      {/* ── Modal Selección Tipo de Compra ── */}
      {(showTipoModal || (buyerType === null && !cargando && (configuracion?.preguntar_tipo_cliente ?? false))) && (
        <div className="welcome-tipo-overlay" onClick={() => setShowTipoModal(false)}>
          <div className="welcome-tipo-card" onClick={e => e.stopPropagation()} style={{ position: 'relative' }}>
            <button 
              onClick={() => setShowTipoModal(false)}
              className="welcome-tipo-close-btn"
              title="Cerrar"
            >
              <X size={18} />
            </button>
            <div className="welcome-logo-badge">
              {(mayoristaBranding?.logo || configuracion?.logo_url) ? (
                <img src={mayoristaBranding?.logo || configuracion?.logo_url} alt="Logo" className="welcome-logo-img" />
              ) : (
                <span className="welcome-logo-icon">🛍️</span>
              )}
            </div>
            <h1 className="welcome-title">
              Selecciona tu <span className="highlight-name">Tipo de Compra</span>
            </h1>
            <p className="welcome-subtitle">
              Por favor, selecciona tu modalidad para mostrarte los precios y catálogo correcto:
            </p>

            <div className="welcome-buttons-list">
              <button 
                onClick={() => { setBuyerType('detal'); setShowTipoModal(false); }} 
                className={`welcome-btn btn-detal ${buyerType === 'detal' || buyerType === null ? 'active' : ''}`}
              >
                <span className="btn-icon">🛍️</span>
                <div className="btn-text-wrap">
                  <span className="btn-title">Compras al detal</span>
                  <span className="btn-desc">Para compras individuales y al por menor</span>
                </div>
              </button>

              <button 
                onClick={() => { setBuyerType('mayorista'); setShowTipoModal(false); }} 
                className={`welcome-btn btn-mayorista ${buyerType === 'mayorista' ? 'active' : ''}`}
              >
                <span className="btn-icon">📦</span>
                <div className="btn-text-wrap">
                  <span className="btn-title">Soy mayorista</span>
                  <span className="btn-desc">Precios especiales para distribuidores</span>
                </div>
              </button>

              <button 
                onClick={() => { setBuyerType('50_unidades'); setShowTipoModal(false); }} 
                className={`welcome-btn btn-bulk ${buyerType === '50_unidades' ? 'active' : ''}`}
              >
                <span className="btn-icon">🏭</span>
                <div className="btn-text-wrap">
                  <span className="btn-title">Compras por 50 unidades</span>
                  <span className="btn-desc">Descuentos por volumen alto</span>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}
      {/* ── Modal Aviso de Bienvenida Estilo Temu & Hub de Juegos ── */}
      {minijuegosActivos && (
        <>
          <TemuWelcomeBanner
            isOpen={showTemuBanner}
            onClose={() => {
              setShowTemuBanner(false);
              try { sessionStorage.setItem(`temu_banner_dismissed_${getTenantId()}`, 'true'); } catch (e) {}
            }}
            onStartGame={() => {
              setShowTemuBanner(false);
              try { sessionStorage.setItem(`temu_banner_dismissed_${getTenantId()}`, 'true'); } catch (e) {}
              setIsGameModalOpen(true);
            }}
          />

          <JuegosHubModal
            isOpen={isGameModalOpen}
            onClose={() => setIsGameModalOpen(false)}
            onApplyCoupon={(porcentaje) => setDescuentoPromocional(porcentaje)}
            onApplyFreeShipping={() => {
              try {
                const shippingGift: Producto = {
                  id: 'regalo-envio-gratis-' + Date.now(),
                  nombre: '🚚 REGALO: Envío Gratis en tu Pedido',
                  precio: 0,
                  categoria: 'regalo',
                  subcategoria: 'regalo',
                  stock: 999,
                  imagen_url: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=400',
                  descripcion: '¡Ganado en el juego Supervivencia Stitch!',
                  created_at: new Date().toISOString()
                };
                addToCart(shippingGift, 'Única', 'Estándar', 1);
              } catch (e) {}
            }}
            onAddFreeGift={(nombreGift) => {
              try {
                const giftItem: Producto = {
                  id: 'regalo-juego-' + Date.now(),
                  nombre: nombreGift,
                  precio: 0,
                  categoria: 'regalo',
                  subcategoria: 'regalo',
                  stock: 999,
                  imagen_url: 'https://images.unsplash.com/photo-1596814234568-19ebcc1af3fa?auto=format&fit=crop&q=80&w=400',
                  descripcion: '¡Premio ganado en el centro de juegos!',
                  created_at: new Date().toISOString()
                };
                addToCart(giftItem, 'Única', 'Estándar', 1);
              } catch (e) {}
            }}
            tenantId={getTenantId()}
          />
        </>
      )}

      {/* ── MODAL DE CONFIRMACIÓN / RESUMEN DEL PEDIDO ("Pedido reservado") ── */}
      {orderSummaryData && (
        <div 
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(5px)',
            zIndex: 999999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem'
          }}
        >
          <div 
            style={{
              background: '#ffffff',
              borderRadius: '24px',
              maxWidth: '440px',
              width: '100%',
              maxHeight: '92vh',
              overflowY: 'auto',
              padding: '1.75rem 1.5rem',
              boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
              fontFamily: "'Poppins', sans-serif",
              textAlign: 'center',
              position: 'relative'
            }}
          >
            {/* BADGE DE RELOJ / CONFIRMACIÓN */}
            <div 
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                background: '#fef3c7',
                color: '#d97706',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1rem auto'
              }}
            >
              <span style={{ fontSize: '1.6rem' }}>🕒</span>
            </div>

            {/* TÍTULO Y SUBTÍTULO */}
            <h3 style={{ margin: '0 0 0.35rem 0', fontSize: '1.25rem', fontWeight: 600, color: '#0f172a' }}>
              {orderSummaryData.modalidadPago === 'contra_entrega' ? 'Pedido Registrado' : 'Pedido Reservado'}
            </h3>
            <p style={{ margin: 0, fontSize: '0.84rem', color: '#64748b', lineHeight: 1.45, padding: '0 0.5rem' }}>
              {orderSummaryData.modalidadPago === 'contra_entrega' ? (
                <>Tu pedido <span style={{ color: '#0f172a', fontWeight: 600 }}>{orderSummaryData.orderCode}</span> ha sido registrado en modalidad <strong>Pago Contra Entrega</strong>. Pagarás al recibir tus productos.</>
              ) : (
                <>Tu pedido <span style={{ color: '#0f172a', fontWeight: 600 }}>{orderSummaryData.orderCode}</span> está reservado. Realiza el pago y envía tu comprobante mediante el enlace adjunto.</>
              )}
            </p>


            {/* TABLA DE DETALLES DEL PEDIDO */}
            <div style={{ margin: '1.25rem 0 1.15rem 0', textAlign: 'left', fontSize: '0.86rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0', color: '#64748b' }}>
                <span>Pedido</span>
                <span style={{ fontWeight: 600, color: '#0f172a' }}>{orderSummaryData.orderCode}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0', color: '#64748b' }}>
                <span>Subtotal</span>
                <span style={{ fontWeight: 600, color: '#0f172a' }}>{formatPrice(orderSummaryData.subtotal)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.4rem 0', color: '#64748b' }}>
                <span>Envío</span>
                <span style={{ fontSize: '0.74rem', fontWeight: 600, color: '#b45309', background: '#fef3c7', border: '1px solid #fde68a', padding: '2px 8px', borderRadius: '12px' }}>
                  Por acordar
                </span>
              </div>
              
              <div style={{ borderTop: '1px solid #f1f5f9', margin: '0.5rem 0' }} />

              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0', fontWeight: 600, color: '#0f172a', fontSize: '0.92rem' }}>
                <span>Total</span>
                <span>{formatPrice(orderSummaryData.total)} + envío</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0' }}>
                <span style={{ color: '#64748b' }}>Estado</span>
                <span style={{ 
                  color: orderSummaryData.modalidadPago === 'contra_entrega' ? '#059669' : orderSummaryData.modalidadPago === 'whatsapp' ? '#0284c7' : '#d97706', 
                  fontWeight: 600 
                }}>
                  {orderSummaryData.modalidadPago === 'contra_entrega' ? 'Pago contra entrega' : orderSummaryData.modalidadPago === 'whatsapp' ? 'Por acordar en WhatsApp' : 'Pendiente de pago'}
                </span>
              </div>
            </div>

            {/* DETALLES DE LA FORMA DE PAGO */}
            <div style={{ background: '#fafafa', border: '1px solid #f1f5f9', borderRadius: '16px', padding: '0.95rem 1rem', textAlign: 'left', marginBottom: '1.4rem', fontSize: '0.84rem' }}>
              <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.65rem' }}>
                {orderSummaryData.modalidadPago === 'transferencia' ? '🏦 Transferencia Bancaria' : '🚚 Pago contra entrega'}
              </div>

              {orderSummaryData.modalidadPago === 'transferencia' && (
                <div style={{ fontSize: '0.82rem', color: '#475569', lineHeight: 1.45, fontFamily: "'Poppins', sans-serif" }}>
                  📲 {configuracion?.metodos_pago?.trim() && configuracion.metodos_pago !== '[]'
                    ? 'Los datos para la transferencia bancaria han sido adjuntados en tu mensaje de WhatsApp. Por favor envía tu comprobante de pago por el chat para despachar tu pedido.'
                    : 'Coordina el pago por transferencia directamente por el chat de WhatsApp.'}
                </div>
              )}

              {orderSummaryData.modalidadPago === 'contra_entrega' && (
                <div style={{ fontSize: '0.8rem', color: '#475569', lineHeight: 1.4, fontFamily: "'Poppins', sans-serif" }}>
                  Cancela al momento de recibir tu pedido el valor de las prendas + el costo del envío. ¡Fácil, seguro y sin pagos anticipados!
                </div>
              )}
            </div>

            {/* BOTONES INFERIORES */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
              <button
                type="button"
                onClick={() => {
                  window.open(orderSummaryData.whatsappUrl, '_blank');
                }}
                style={{
                  width: '100%',
                  padding: '0.88rem',
                  borderRadius: '14px',
                  border: 'none',
                  background: '#10b981',
                  color: '#ffffff',
                  fontSize: '0.92rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  boxShadow: '0 4px 14px rgba(16, 185, 129, 0.3)'
                }}
              >
                <span>
                  {orderSummaryData.modalidadPago === 'contra_entrega'
                    ? '🚚 Enviar pedido por WhatsApp'
                    : '📲 Enviar pedido por WhatsApp con enlace de pago'}
                </span>

              </button>

              <button
                type="button"
                onClick={() => setOrderSummaryData(null)}
                style={{
                  width: '100%',
                  padding: '0.82rem',
                  borderRadius: '14px',
                  border: '1.5px solid #fca5a5',
                  background: '#fff5f5',
                  color: '#e11d48',
                  fontSize: '0.88rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.4rem'
                }}
              >
                <span>🏪 Volver a la tienda</span>
              </button>
            </div>
          </div>
        </div>
      )}
      {/* ── MODAL ALERTA ERROR DE ESCRITURA EN ENLACE (TYPO AUTO-CORRECTION) ── */}
      {typoModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          backgroundColor: 'rgba(15, 23, 42, 0.78)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          zIndex: 999999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1.25rem',
          boxSizing: 'border-box',
          fontFamily: "'Poppins', sans-serif"
        }}>
          <div style={{
            background: '#ffffff',
            borderRadius: '24px',
            padding: '2rem 1.5rem',
            maxWidth: '440px',
            width: '100%',
            textAlign: 'center',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
            border: '1px solid #f1f5f9',
            boxSizing: 'border-box'
          }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: '#fef3c7',
              color: '#d97706',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.25rem auto',
              fontSize: '2rem',
              border: '2px solid #fde68a'
            }}>
              🔍
            </div>
            
            <h3 style={{ fontSize: '1.2rem', fontWeight: 600, color: '#0f172a', margin: '0 0 0.5rem 0' }}>
              ¿Buscabas {typoModal.targetName}?
            </h3>
            
            <p style={{ fontSize: '0.88rem', fontWeight: 400, color: '#64748b', margin: '0 0 1.25rem 0', lineHeight: '1.5' }}>
              El enlace ingresado (<code style={{ background: '#fff1f2', color: '#e11d48', padding: '0.2rem 0.45rem', borderRadius: '6px', fontSize: '0.82rem', border: '1px solid #fecdd3' }}>/{typoModal.rawSlug}</code>) contiene un pequeño error de escritura.
            </p>

            <div style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '16px',
              padding: '1rem',
              marginBottom: '1.5rem',
              textAlign: 'left'
            }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 500, color: '#64748b', display: 'block', marginBottom: '0.2rem', textTransform: 'uppercase', letterSpacing: '0.3px' }}>
                Te estamos dirigiendo al catálogo oficial:
              </span>
              <span style={{ fontSize: '0.98rem', fontWeight: 600, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                🛍️ Catálogo Oficial de {typoModal.targetName}
              </span>
            </div>

            <button
              onClick={() => {
                const params = window.location.search;
                window.location.href = `/${typoModal.canonicalSlug}${params}`;
              }}
              style={{
                width: '100%',
                padding: '0.85rem 1.2rem',
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                color: '#ffffff',
                border: 'none',
                borderRadius: '14px',
                fontSize: '0.95rem',
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(16, 185, 129, 0.35)',
                transition: 'all 0.2s',
                fontFamily: "'Poppins', sans-serif"
              }}
            >
              🚀 Ir al catálogo de {typoModal.targetName}
            </button>

            <p style={{ fontSize: '0.78rem', fontWeight: 400, color: '#94a3b8', marginTop: '1.1rem', marginBottom: 0 }}>
              Redirigiendo automáticamente en <strong style={{ fontWeight: 600, color: '#059669' }}>{countdown} segundos</strong>...
            </p>
          </div>
        </div>
      )}

      {/* ── Promotor de Instalación PWA (Engagement para cada negocio) ── */}
      <PWAInstallPrompt 
        storeName={mayoristaBranding?.nombre || configuracion?.nombre_negocio || (effectiveTenant ? effectiveTenant.charAt(0).toUpperCase() + effectiveTenant.slice(1) : 'Catálogo Digital')}
        storeLogo={mayoristaBranding?.logo || configuracion?.logo_url || DEFAULT_LOGOS[effectiveTenant] || ''}
        primaryColor={mayoristaBranding?.color || configuracion?.color_primario || '#6366f1'}
        tenantSlug={mayoristaBranding?.slug || (effectiveTenant && effectiveTenant !== 'default' ? effectiveTenant : '')}
      />

      {/* ── Marca de versión: permite confirmar a simple vista qué despliegue está en vivo ── */}
      <div
        style={{
          position: 'fixed',
          left: '8px',
          bottom: '8px',
          zIndex: 50,
          padding: '3px 9px',
          borderRadius: '999px',
          background: 'rgba(15, 23, 42, 0.78)',
          color: '#ffffff',
          fontSize: '0.68rem',
          fontWeight: 600,
          fontFamily: "'Poppins', sans-serif",
          letterSpacing: '0.02em',
          pointerEvents: 'none'
        }}
      >
        v2026.11.21 · prueba
      </div>

    </div>
  );
}
