-- MARKETING / REDES SOCIALES (centralizar publicaciones en Instagram, TikTok y Facebook)
-- Solo agrega tablas nuevas. No guarda contraseñas ni tokens de redes: esas llaves viven solo en el servidor.

CREATE TABLE IF NOT EXISTS public.social_cuentas (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   TEXT NOT NULL,
  plataforma  TEXT NOT NULL CHECK (plataforma IN ('instagram','facebook','tiktok')),
  nombre      TEXT NOT NULL,
  usuario     TEXT,
  estado      TEXT NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente','conectada','error')),
  proveedor_ref TEXT,
  activa      BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS social_cuentas_tenant_idx ON public.social_cuentas (tenant_id);

CREATE TABLE IF NOT EXISTS public.social_posts (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    TEXT NOT NULL,
  titulo       TEXT,
  texto        TEXT,
  medios       JSONB NOT NULL DEFAULT '[]'::jsonb,
  cuentas      JSONB NOT NULL DEFAULT '[]'::jsonb,
  programado_para TIMESTAMPTZ,
  estado       TEXT NOT NULL DEFAULT 'borrador' CHECK (estado IN ('borrador','programado','publicando','publicado','error','cancelado')),
  resultados   JSONB NOT NULL DEFAULT '{}'::jsonb,
  creado_por   TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS social_posts_tenant_idx ON public.social_posts (tenant_id, estado);
CREATE INDEX IF NOT EXISTS social_posts_prog_idx ON public.social_posts (programado_para);

ALTER TABLE public.social_cuentas ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Permitir todo a social_cuentas" ON public.social_cuentas;
CREATE POLICY "Permitir todo a social_cuentas" ON public.social_cuentas FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE public.social_posts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Permitir todo a social_posts" ON public.social_posts;
CREATE POLICY "Permitir todo a social_posts" ON public.social_posts FOR ALL USING (true) WITH CHECK (true);

NOTIFY pgrst, 'reload schema';
