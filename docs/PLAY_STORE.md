# Publicar el catálogo en Google Play

El catálogo se publica como **TWA** (Trusted Web Activity): una app de Android liviana que abre
`pijamasalmayor.com` a pantalla completa, sin barra del navegador. Cada cambio que subes a `main`
se ve en la app sin volver a publicar en Play.

## Lo que ya está listo en el repositorio
- `public/manifest.json` completo (nombre, íconos 192/512 y maskable, categoría, idioma).
- `public/icons/` con los íconos de la app.
- `public/privacidad.html` → disponible en `https://pijamasalmayor.com/privacidad` (Play la exige).
- `server.js` sirve `/.well-known/assetlinks.json` (verifica que la app y el sitio son del mismo dueño).
- `android/twa-manifest.json` con la configuración para Bubblewrap.
- `playstore/` con el ícono de 512 px y el gráfico de funciones de 1024×500.

## Lo que falta (solo tú puedes hacerlo)
1. **Cuenta de Google Play Console** (pago único de 25 USD) y verificación de identidad.
2. **Ícono propio**: el logo actual es solo texto ("INDISUTEX S.A.S.") y se ve muy pequeño como ícono. Sube un cuadrado de 512×512 con el símbolo de la marca y reemplaza `public/icons/*.png` y `playstore/icono-512.png`.
3. **Capturas de pantalla** del teléfono (mínimo 2, ideal 4–8): catálogo, producto, carrito, pedido.
4. **Generar el paquete** (en un computador con Node y Java 17):
   ```bash
   npm i -g @bubblewrap/cli
   cd android
   bubblewrap init --manifest=https://pijamasalmayor.com/manifest.json   # acepta los valores de twa-manifest.json
   bubblewrap build
   ```
   Crea el keystore la primera vez y **guárdalo con su contraseña**: sin él no puedes actualizar la app. Se genera `app-release-bundle.aab` para subir a Play.
5. **Huella de firma**: en Play Console → Integridad de la app → Firma de la app, copia el *SHA-256 del certificado de firma*. Ponla en Hostinger como variable de entorno:
   - `ANDROID_PACKAGE=com.indisutex.catalogo`
   - `ANDROID_SHA256=AA:BB:...` (si tienes varias, sepáralas con coma)
   Reinicia la app Node y comprueba que `https://pijamasalmayor.com/.well-known/assetlinks.json` muestre la huella. Sin esto la app abre con la barra del navegador.

## Ficha de la tienda (texto sugerido)
**Nombre:** Catálogo Digital Indisutex

**Descripción corta (80):** Pijamas y ropa al por mayor. Mira el catálogo y haz tu pedido fácil.

**Descripción completa:**
Explora el catálogo digital de Indisutex con las marcas Lovely, Pijamas Lucerito, Saramantha y Sublimados Majestic.
• Mira productos con fotos, tallas, estampados y precios al detal y por mayor.
• Arma tu pedido y envíalo con un toque.
• Sube el comprobante de pago desde la misma app.
• Catálogo siempre actualizado.

**Categoría:** Compras · **Contacto:** el correo o sitio de la empresa · **Política de privacidad:** `https://pijamasalmayor.com/privacidad`

## Respuestas para "Seguridad de los datos" (Play Console)
- Datos recopilados: nombre, teléfono, dirección (para entregar pedidos) y fotos (comprobante de pago, opcional).
- Se comparten con: transportadoras y medios de pago, solo para completar el pedido.
- Cifrado en tránsito: **sí** (HTTPS).
- El usuario puede pedir que se eliminen sus datos: **sí**, por WhatsApp (ver política de privacidad).
- Sin anuncios, sin compras dentro de la app de Google (los pagos son pedidos fuera de Play).

## Clasificación de contenido y público
- Público objetivo: **mayores de 18**. Contenido: sin violencia ni contenido sensible.
- App de compras que **no usa Google Play Billing**: se vende ropa física, está permitido.

## Antes de enviar a revisión
- [ ] Ícono 512 propio y capturas listas.
- [ ] `assetlinks.json` muestra la huella de Play.
- [ ] La política de privacidad abre sin iniciar sesión.
- [ ] Probar la app en un teléfono real desde la pista de pruebas internas.
