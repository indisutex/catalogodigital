-- ACCESO SEGURO AL INFORME EJECUTIVO
-- El PIN ya no vive en el código: se guarda cifrado (bcrypt) en una tabla que el público NO puede leer.
-- Se verifica dentro de la base de datos y 5 intentos fallidos bloquean el acceso 15 minutos.
-- Después de ejecutarlo, cambia el PIN desde el informe (botón de la llave, mínimo 6 dígitos).

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

CREATE TABLE IF NOT EXISTS public.informe_acceso (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  pin_hash TEXT NOT NULL,
  intentos INT NOT NULL DEFAULT 0,
  bloqueado_hasta TIMESTAMPTZ,
  actualizado TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.informe_acceso ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.informe_acceso FROM anon, authenticated;

-- PIN inicial: reemplaza TU_PIN_INICIAL por el PIN que quieras (solo números) ANTES de ejecutar, y NO subas ese valor al repositorio.
INSERT INTO public.informe_acceso (id, pin_hash) VALUES (1, extensions.crypt('TU_PIN_INICIAL', extensions.gen_salt('bf')))
ON CONFLICT (id) DO NOTHING;

CREATE OR REPLACE FUNCTION public.informe_verificar(p_pin TEXT) RETURNS JSONB
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE r public.informe_acceso%ROWTYPE;
BEGIN
  SELECT * INTO r FROM public.informe_acceso WHERE id = 1 FOR UPDATE;
  IF r.bloqueado_hasta IS NOT NULL AND r.bloqueado_hasta > now() THEN
    RETURN jsonb_build_object('ok', false, 'bloqueado_segundos', CEIL(EXTRACT(EPOCH FROM (r.bloqueado_hasta - now())))::int, 'restantes', 0);
  END IF;
  IF p_pin IS NOT NULL AND crypt(p_pin, r.pin_hash) = r.pin_hash THEN
    UPDATE public.informe_acceso SET intentos = 0, bloqueado_hasta = NULL WHERE id = 1;
    RETURN jsonb_build_object('ok', true);
  END IF;
  IF r.intentos + 1 >= 5 THEN
    UPDATE public.informe_acceso SET intentos = 0, bloqueado_hasta = now() + interval '15 minutes' WHERE id = 1;
    RETURN jsonb_build_object('ok', false, 'bloqueado_segundos', 900, 'restantes', 0);
  END IF;
  UPDATE public.informe_acceso SET intentos = r.intentos + 1 WHERE id = 1;
  RETURN jsonb_build_object('ok', false, 'restantes', 4 - r.intentos);
END $$;

CREATE OR REPLACE FUNCTION public.informe_cambiar_pin(p_actual TEXT, p_nuevo TEXT) RETURNS JSONB
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE v JSONB;
BEGIN
  IF p_nuevo IS NULL OR p_nuevo !~ '^[0-9]{6,12}$' THEN
    RETURN jsonb_build_object('ok', false, 'error', 'El PIN nuevo debe tener entre 6 y 12 números.');
  END IF;
  v := public.informe_verificar(p_actual);
  IF NOT COALESCE((v->>'ok')::boolean, false) THEN RETURN v; END IF;
  UPDATE public.informe_acceso SET pin_hash = crypt(p_nuevo, gen_salt('bf')), intentos = 0, bloqueado_hasta = NULL, actualizado = now() WHERE id = 1;
  RETURN jsonb_build_object('ok', true);
END $$;

REVOKE ALL ON FUNCTION public.informe_verificar(TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.informe_cambiar_pin(TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.informe_verificar(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.informe_cambiar_pin(TEXT, TEXT) TO anon, authenticated;
NOTIFY pgrst, 'reload schema';
