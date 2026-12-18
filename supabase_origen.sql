-- De qué red llegó cada visita y cada pedido (TikTok, Kick, Instagram, etc.)
ALTER TABLE public.pedidos ADD COLUMN IF NOT EXISTS origen TEXT;

CREATE TABLE IF NOT EXISTS public.visitas_catalogo (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    tenant_id TEXT NOT NULL DEFAULT 'default',
    fuente TEXT NOT NULL DEFAULT 'directo',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_visitas_catalogo ON public.visitas_catalogo (tenant_id, created_at);
ALTER TABLE public.visitas_catalogo ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Permitir todo a visitas_catalogo" ON public.visitas_catalogo;
CREATE POLICY "Permitir todo a visitas_catalogo" ON public.visitas_catalogo FOR ALL TO public USING (true) WITH CHECK (true);
ALTER TABLE public.configuracion ADD COLUMN IF NOT EXISTS link_tiktok TEXT;
ALTER TABLE public.configuracion ADD COLUMN IF NOT EXISTS link_kick TEXT;
