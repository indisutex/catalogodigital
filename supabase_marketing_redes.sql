-- CONEXIÓN OFICIAL CON REDES (Meta: Instagram/Facebook, TikTok)
-- Los tokens de acceso van CIFRADOS en una tabla que el público NO puede leer: solo el servidor (service_role).

ALTER TABLE public.social_cuentas ADD COLUMN IF NOT EXISTS detalle TEXT;
ALTER TABLE public.social_cuentas ADD COLUMN IF NOT EXISTS conectada_en TIMESTAMPTZ;
ALTER TABLE public.social_cuentas ADD COLUMN IF NOT EXISTS foto_url TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS social_cuentas_ref_uq ON public.social_cuentas (tenant_id, plataforma, proveedor_ref) WHERE proveedor_ref IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.social_tokens (
  cuenta_id UUID PRIMARY KEY REFERENCES public.social_cuentas(id) ON DELETE CASCADE,
  token_cifrado TEXT NOT NULL,
  refresh_cifrado TEXT,
  expira TIMESTAMPTZ,
  refresh_expira TIMESTAMPTZ,
  actualizado TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.social_tokens ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.social_tokens FROM anon, authenticated;

NOTIFY pgrst, 'reload schema';
