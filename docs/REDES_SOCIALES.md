# Redes sociales: conectar Instagram, Facebook y TikTok (APIs oficiales)

Todo se hace **una sola vez**. Las llaves nunca van en el código ni en el navegador: solo en las variables de entorno de Hostinger.

## 0. Variables en Hostinger (Node → Variables de entorno)

| Variable | Qué es |
|---|---|
| `SUPABASE_SERVICE_ROLE_KEY` | Llave `service_role` de Supabase (Project Settings → API Keys). **Secreta.** |
| `SOCIAL_ENC_KEY` | Una frase larga y aleatoria (40+ caracteres). Cifra los tokens. **Guárdala: si la cambias hay que reconectar las cuentas.** |
| `SOCIAL_PUBLIC_URL` | `https://pijamasalmayor.com` (sin barra final) |
| `META_APP_ID`, `META_APP_SECRET` | De tu app de Meta (paso 1) |
| `TIKTOK_CLIENT_KEY`, `TIKTOK_CLIENT_SECRET` | De tu app de TikTok (paso 2) |
| `META_GRAPH_VERSION` | Opcional (por defecto `v23.0`) |

Después de agregarlas, **reinicia la aplicación** en Hostinger. Con las variables listas, los botones de la pestaña *Cuentas* en `/marketing` se activan.

## 1. Meta (Instagram + Facebook)

1. Entra a <https://developers.facebook.com> con la cuenta de Facebook que administra las páginas → **Mis apps → Crear app** → tipo **Empresa** (Business).
2. En **Configuración → Básica** copia el *Identificador de la app* (`META_APP_ID`) y la *Clave secreta* (`META_APP_SECRET`).
3. **Agregar producto → Inicio de sesión con Facebook para empresas** (Facebook Login). En **URI de redireccionamiento de OAuth válidos** agrega:
   `https://pijamasalmayor.com/api/social/callback/meta`
4. Cada **Instagram debe ser cuenta Profesional (Business o Creator) y estar vinculada a una Página de Facebook** (Instagram → Configuración → Cuenta → Cuenta profesional; luego vincular la Página).
5. Permisos que usa la app: `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `instagram_basic`, `instagram_content_publish`, `business_management`.
6. **Modo desarrollo = funciona ya con tus propias cuentas.** Mientras la app esté en modo *Desarrollo*, los administradores/desarrolladores/probadores de la app pueden conectar y publicar en sus propias páginas e Instagram **sin revisión de Meta**. Agrega a quien lo necesite en **Roles de la app**.
7. Para publicar en cuentas de **terceros** (que no son roles de tu app) hay que pasar la **Revisión de apps** de Meta (permisos avanzados + verificación de empresa). No es necesario para tus marcas.

## 2. TikTok

1. Entra a <https://developers.tiktok.com> → **Manage apps → Connect an app**.
2. Agrega los productos **Login Kit** y **Content Posting API**. En *Login Kit* → **Redirect URI** pon:
   `https://pijamasalmayor.com/api/social/callback/tiktok`
3. Scopes: `user.info.basic` y `video.publish`.
4. Copia *Client key* (`TIKTOK_CLIENT_KEY`) y *Client secret* (`TIKTOK_CLIENT_SECRET`).
5. **Importante:** hasta que TikTok **audite** tu app, las publicaciones por API salen **privadas (solo yo)** y solo desde cuentas agregadas como *Target Users* en modo sandbox. Para publicar en público hay que enviar la app a **auditoría** (formulario en el portal; suele tardar unos días o semanas). El sistema ya elige solo la privacidad más abierta permitida.
6. TikTok exige que cada publicación sea un **video** (MP4/MOV, hasta 50 MB aquí).

## 3. Conectar las cuentas

1. Entra a `/marketing` con el PIN de administrador → pestaña **Cuentas**.
2. Elige la **marca** (arriba) y pulsa **Conectar Instagram y Facebook** o **Conectar TikTok**.
3. Inicia sesión en la red, acepta los permisos y marca todas las páginas/cuentas que quieras. Al volver, las cuentas aparecen como **Conectada**.
4. Repite con otra marca para asignarle otras cuentas.

## 4. Cómo publica

- Al **Enviar a la cola** (ya) o **Programar**, la publicación queda guardada. Un vigilante en el servidor revisa la cola cada minuto y publica lo que ya tocó.
- Resultado por cuenta: *Publicado*, o *Con error* con el motivo (token vencido, archivo no válido, etc.).
- **Instagram**: foto, carrusel (hasta 10) y video (se publica como Reel). Requiere archivos públicos (ya lo son, vienen de tu almacenamiento).
- **Facebook**: texto, foto(s) o video en la página.
- **TikTok**: video.
- Los tokens de Meta de página no vencen; el de TikTok se renueva solo (dura 1 año; después hay que reconectar).

## 5. Límites y cuidado

- El vigilante corre dentro del proceso de Node de Hostinger. Si la app se reinicia, sigue al arrancar; lo que quedó "publicando" más de 20 minutos se marca con error para que lo revises.
- Rotar llaves: cambia la variable en Hostinger y reinicia. Si cambias `SOCIAL_ENC_KEY`, reconecta las cuentas.
- Nunca pegues llaves en el chat ni en el repositorio.
