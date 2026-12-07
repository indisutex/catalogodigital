-- CONTROL DE STOCK: Pedidos ⇄ Bodega ⇄ Fábrica (una sola cifra para todos).
-- Ejecutar completo en Supabase > SQL Editor. Es seguro correrlo más de una vez.
--
-- Cada referencia + talla tiene 4 cifras:
--   en_bodega    = lo contado en Bodega (tabla bodega_conteos)
--   comprometido = unidades de pedidos abiertos (vendidos y aún sin despachar)
--   disponible   = en_bodega - comprometido   ← lo único que se le promete al cliente
--   en_fabrica   = órdenes de producción que todavía no se han recibido en Bodega

-- 1. Cómo se vende cada producto cuando no hay stock
--    libre   = sin control (como hasta hoy; sirve mientras no se haya contado)
--    control = no deja vender más del disponible
--    encargo = deja vender más del disponible, marcado "por encargo" con días estimados
ALTER TABLE public.productos ADD COLUMN IF NOT EXISTS stock_modo TEXT NOT NULL DEFAULT 'libre';
ALTER TABLE public.productos ADD COLUMN IF NOT EXISTS dias_encargo INTEGER NOT NULL DEFAULT 7;
ALTER TABLE public.productos DROP CONSTRAINT IF EXISTS productos_stock_modo_check;
ALTER TABLE public.productos ADD CONSTRAINT productos_stock_modo_check CHECK (stock_modo IN ('libre', 'control', 'encargo'));

-- 2. Órdenes de producción (Fábrica)
CREATE TABLE IF NOT EXISTS public.fabrica_ordenes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    tenant_id TEXT NOT NULL DEFAULT 'default',
    referencia TEXT NOT NULL,
    producto_nombre TEXT,
    talla TEXT NOT NULL DEFAULT '',
    cantidad INTEGER NOT NULL CHECK (cantidad > 0),
    tipo TEXT NOT NULL DEFAULT 'stock' CHECK (tipo IN ('stock', 'pedido')),   -- stock = tiro largo; pedido = para cubrir ventas
    estado TEXT NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'produciendo', 'lista', 'recibida', 'cancelada')),
    fecha_prometida DATE,
    nota TEXT,
    creado_por TEXT,
    recibido_cantidad INTEGER,
    recibido_por TEXT,
    recibido_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_fabrica_ordenes_estado ON public.fabrica_ordenes (estado, tenant_id);

ALTER TABLE public.fabrica_ordenes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Permitir todo a fabrica_ordenes" ON public.fabrica_ordenes;
CREATE POLICY "Permitir todo a fabrica_ordenes" ON public.fabrica_ordenes FOR ALL TO public USING (true) WITH CHECK (true);

-- Columnas que usa el cálculo (si ya existen, no pasa nada)
ALTER TABLE public.pedidos ADD COLUMN IF NOT EXISTS estado TEXT;
ALTER TABLE public.pedidos ADD COLUMN IF NOT EXISTS numero_guia TEXT;
ALTER TABLE public.pedidos ADD COLUMN IF NOT EXISTS pantallazo_url TEXT;
ALTER TABLE public.pedidos ADD COLUMN IF NOT EXISTS modalidad_pago TEXT;

-- 3. Las cuatro cifras por tienda + referencia + talla (solo números, sin datos de clientes)
CREATE OR REPLACE VIEW public.stock_disponible AS
WITH bodega AS (
    SELECT tenant_id, referencia, lower(btrim(talla)) AS talla, SUM(cantidad)::int AS en_bodega
    FROM public.bodega_conteos
    GROUP BY 1, 2, 3
),
comp AS (
    SELECT p.tenant_id,
           it->>'referencia' AS referencia,
           lower(btrim(COALESCE(it->>'talla', ''))) AS talla,
           SUM(CASE WHEN COALESCE(it->>'cantidad', '') ~ '^[0-9]+$' THEN (it->>'cantidad')::int ELSE 1 END)::int AS comprometido
    FROM public.pedidos p
    CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(p.productos) = 'array' THEN p.productos ELSE '[]'::jsonb END) it
    WHERE lower(COALESCE(p.estado, '')) NOT IN ('cancelado', 'despachado', 'contra_despachado', 'entregado_pagado', 'entregado', 'completado')
      AND COALESCE(btrim(p.numero_guia), '') = ''
      -- un pedido que nunca pagó ni mandó comprobante deja de reservar a los 2 días
      AND NOT (lower(COALESCE(p.estado, '')) = 'pendiente' AND COALESCE(p.pantallazo_url, '') = ''
               AND COALESCE(p.modalidad_pago, '') <> 'contra_entrega' AND p.created_at < now() - interval '2 days')
      AND COALESCE(it->>'referencia', '') <> ''
      AND COALESCE(it->>'por_encargo', 'false') <> 'true'
    GROUP BY 1, 2, 3
),
fab AS (
    SELECT tenant_id, referencia, lower(btrim(talla)) AS talla, SUM(cantidad)::int AS en_fabrica
    FROM public.fabrica_ordenes
    WHERE estado IN ('pendiente', 'produciendo', 'lista')
    GROUP BY 1, 2, 3
),
claves AS (
    SELECT tenant_id, referencia, talla FROM bodega
    UNION SELECT tenant_id, referencia, talla FROM comp
    UNION SELECT tenant_id, referencia, talla FROM fab
)
SELECT c.tenant_id, c.referencia, c.talla,
       COALESCE(b.en_bodega, 0) AS en_bodega,
       COALESCE(m.comprometido, 0) AS comprometido,
       COALESCE(b.en_bodega, 0) - COALESCE(m.comprometido, 0) AS disponible,
       COALESCE(f.en_fabrica, 0) AS en_fabrica
FROM claves c
LEFT JOIN bodega b USING (tenant_id, referencia, talla)
LEFT JOIN comp m USING (tenant_id, referencia, talla)
LEFT JOIN fab f USING (tenant_id, referencia, talla);

GRANT SELECT ON public.stock_disponible TO anon, authenticated;
