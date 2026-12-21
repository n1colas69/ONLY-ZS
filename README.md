# ONLY ZS

Catálogo de vintage y second hand. Los productos, precios y descripciones siguen en `src/data/products.ts`; las fotos originales se conservan en `public/images/`. En cada compilación se crean variantes WebP estáticas y responsivas. Cloudflare Pages sirve solo archivos; carrito, favoritos, búsqueda, filtros y galería continúan funcionando en el navegador.

## Desarrollo, verificación y build

Requiere Node.js 22.

```bash
npm ci
npm run dev
npm run verify
npm run build
npm run check:export
```

`npm run build` mide las imágenes, genera sus variantes WebP con Sharp, exporta Next.js a `out/` y quita los originales solo de `out/`. Los originales de `public/images/` no se modifican. La ruta `/_next/image` no se usa. `npm run dev` prepara los mismos derivados para desarrollo local.

Las URL antiguas `/gallery.html` e `/index.html` se redirigen desde Pages; `/brand.html?brand=...` y `/?producto=...` conservan su salto a las rutas actuales.

## Publicar en Cloudflare Pages

Cloudflare Pages se conecta directamente al repositorio GitHub. Cada push a `main` genera una publicación de producción y cada pull request puede generar un preview. Ya no se necesita un workflow de GitHub Actions.

En Cloudflare, crea un proyecto Pages importando `n1colas69/ONLY-ZS` y configura:

- Framework preset: **Next.js (Static HTML Export)**
- Production branch: `main`
- Build command: `npm ci && npm run verify && npm run build && npm run check:export`
- Build output directory: `out`
- Root directory: `/`
- Environment variable `NODE_VERSION`: `22`
- Environment variable `SKIP_DEPENDENCY_INSTALL`: `1` (the build command runs the lockfile install itself)

No configures Workers/Functions: el export no necesita servidor. La variable `NEXT_PUBLIC_BASE_PATH` queda vacía para el dominio personalizado. Para compilar la ruta de proyecto `n1colas69.github.io/ONLY-ZS/`, usa `/ONLY-ZS` como valor, pero la publicación principal de ONLY ZS está preparada para `onlyzs.com.ar`.

## Dominio

En Workers & Pages, abre el proyecto y ve a **Custom domains → Set up a custom domain**. Agrega `onlyzs.com.ar`. Para servir un dominio raíz, Cloudflare Pages exige que la zona `onlyzs.com.ar` esté en la cuenta Cloudflare y que el dominio use los nameservers que Cloudflare te asigne. Actualiza la delegación desde el registrador cuando decidas hacerlo; este repositorio no cambia DNS. Pages crea la ruta DNS para el proyecto al completar el flujo. Puedes añadir `www.onlyzs.com.ar` como dominio adicional desde el mismo panel.

El antiguo `public/CNAME` de GitHub Pages no es necesario y fue eliminado. Cloudflare administra el dominio personalizado desde el panel.

## Agregar productos y fotos

1. Agrega el producto a `src/data/products.ts` con su slug, precio, descripción y categoría.
2. Guarda las fotografías originales en `public/images/products/<slug>/` (`1.jpg`, `2.jpg`, etc.).
3. Ejecuta `npm run images` para refrescar dimensiones y huellas; los pasos de build vuelven a generarlas automáticamente.
4. Ejecuta `npm run verify` y sube el cambio a `main`.

Sharp crea WebP de calidad 76 en anchuras de 480, 960, 1280 y hasta 1600 px según el original. Next.js produce `srcset` para que el navegador elija un tamaño apropiado. Las imágenes no prioritarias usan lazy loading; las imágenes principales mantienen prioridad alta. Los archivos derivados se guardan en `public/images-optimized/` durante el build y están excluidos de Git. `npm run check:export` comprueba los recursos y rutas del sitemap, que no se use `/_next/image`, y los límites de Pages. No edites `src/data/image-sizes.ts` a mano.

## Límites y errores comunes

Cloudflare Pages Free documenta 500 builds al mes, una compilación concurrente, un máximo de 20.000 archivos por sitio y 25 MiB por archivo. La optimización mantiene cada imagen por debajo del límite de archivo. Los builds tienen un límite de tiempo documentado de 20 minutos. Revisa la [tabla vigente de límites](https://developers.cloudflare.com/pages/platform/limits/).

Los términos de Cloudflare Developer Platform permiten alojar contenido y no indican una prohibición general de uso comercial. El acuerdo sí prohíbe procesar o recopilar datos de tarjetas en un sitio que recibe servicios Free. ONLY ZS no cobra en la web: el pedido se coordina por WhatsApp. Consulta los [términos específicos de Developer Platform](https://www.cloudflare.com/service-specific-terms-developer-platform/) y el [acuerdo self-serve](https://www.cloudflare.com/terms-update/).

- Si faltan fotos al compilar, confirma que existen en `public/images/`; el script procesa JPEG y PNG recursivamente.
- Si una ruta directa da 404, verifica el slug/ruta generada dentro de `out/` y `trailingSlash: true`.
- Si Cloudflare supera el tiempo de build, revisa el log y la cantidad de imágenes añadidas; el procesamiento ocurre durante el build, nunca en visitas.
- Si el dominio no activa, confirma la zona, nameservers y el estado de **Custom domains** en Cloudflare; revisa también posibles CAA que no permitan emitir el certificado.

## Volver a Vercel

La rama `main` y el proyecto de Vercel no se modifican mientras esta migración no se integre. Si se integra y luego necesitas volver, revierte el commit de migración y restaura la configuración de Vercel (servidor, redirecciones y optimizador) desde la versión anterior. Desconectar Cloudflare Pages y cambiar DNS son acciones separadas que se realizan desde sus paneles; conserva el proyecto de Vercel hasta verificar el cambio.

Guía de edición: [CUSTOMIZATION.md](CUSTOMIZATION.md).
