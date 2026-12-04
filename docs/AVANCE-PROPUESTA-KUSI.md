# Avance vs propuesta web Kusi

Contraste entre [Propuesta web Kusi.pdf](../public/docs/Propuesta%20web%20Kusi.pdf) (03/09/2026) y el estado del código al **19/10/2026**.

Leyenda:

- **Hecho** — está en el código y se puede usar (con o sin datos reales).
- **Parcial** — existe, pero no cubre todo lo pactado o falta afinar.
- **Falta** — no está construido.
- **Operación** — el código existe, pero falta configurar servicios o cargar contenido de Kusi.

No incluye inversión, forma de pago ni plazo comercial de la propuesta.

---

## Resumen

| Área | Estado |
|---|---|
| Sitio público (home, catálogos, fichas, contacto) | **Hecho** |
| Reservas, cupos, cupones, checkout | **Hecho** |
| Pagos (transferencia + Mercado Pago) | **Hecho** (falta token de MP en producción) |
| Panel admin de productos, órdenes, usuarios, consultas | **Hecho** |
| Panel de usuario | **Hecho** |
| SEO técnico inicial y responsive | **Hecho** |
| Filtros de búsqueda | **Parcial** |
| Blog público + admin | **Falta** |
| Firebase, Supabase, contenido real, dominio | **Operación** |

El único bloque grande de **producto** que falta de la propuesta es el **blog**. El resto es operación, contenido de Kusi o detalles de ficha/filtros.

---

## 1–2. Descripción y objetivos

| Punto pactado | Estado | Nota |
|---|---|---|
| Presencia digital profesional | **Hecho** | Identidad Kusi en home, textos y paleta. |
| Exhibir experiencias | **Hecho** | Excursiones, paquetes y viajes grupales. |
| Búsqueda y selección | **Parcial** | Catálogos + filtros; no están todos los de la lista 4. |
| Reservas y pagos online | **Hecho** | Transferencia y Mercado Pago. Getnet no aplica. |
| Uso en celular | **Hecho** | Layout responsive. |
| Centralizar clientes, reservas y consultas | **Hecho** | Admin órdenes / usuarios / consultas. |
| Autogestión sin el desarrollador | **Hecho** | Panel `/admin` (hoy abierto en preview hasta Firebase). |
| Códigos de descuento | **Hecho** | Cupones + comisión de vendedora. |
| Base escalable | **Hecho** | Next.js + Firebase/Supabase por módulos. |

---

## 3. Estructura del sitio

### 3.1 Home — **Hecho**

Hay presentación, experiencias destacadas, accesos a excursiones / paquetes / viajes grupales, CTAs, quiénes somos, consultas y contacto.

Pendiente de **operación**: fotos/videos reales del hero (los carga Kusi en Contenido).

### 3.2 Quiénes somos — **Hecho**

Filosofía, valores (Preservación, Comunidad, Autenticidad) y texto institucional. Las imágenes las carga la agencia.

### 3.3 Excursiones — **Hecho / Parcial**

Hay catálogo `/excursiones` y ficha `/excursiones/[slug]`.

| Campo de la propuesta | Estado |
|---|---|
| Nombre, imágenes, descripción | **Hecho** |
| Duración, destino (`location`), precio | **Hecho** |
| Fechas y cupos (salidas) | **Hecho** |
| Condiciones / no incluido / extras | **Hecho** |
| Modalidad | **Parcial** | Hoy es `difficulty` / categoría, no un campo “modalidad” aparte. |
| Servicios incluidos | **Parcial** | Hay no incluido y extras; “incluido” no es un listado tan explícito como en grupales. |
| Filtros del catálogo | **Parcial** | Ver sección 4. |

### 3.4 Paquetes — **Hecho / Parcial**

Hay listado y ficha. Un paquete agrupa excursiones del catálogo.

| Campo | Estado |
|---|---|
| Nombre, imágenes, descripción, precio, cupos | **Hecho** |
| Servicios incluidos (excursiones del pack) | **Hecho** |
| Itinerario, duración, destino, no incluidos, condiciones | **Parcial** | Dependen de las excursiones armadas o no están como campos propios del paquete. |
| Filtros en el listado | **Falta** | El catálogo de paquetes no filtra. |

### 3.5 Viajes grupales — **Hecho**

Listado, ficha, fechas inicio/fin, duración, destino, itinerario, incluye / no incluye, seña, cupos. Filtros de destino, duración y fecha en el listado.

---

## 4. Filtros y búsqueda — **Parcial**

Pactado: tipo, destino, duración, rango de precio, fecha, modalidad, disponibilidad, categorías.

| Filtro | Excursiones | Viajes grupales | Paquetes |
|---|---|---|---|
| Categoría / tipo | Hecho | — | Falta |
| Destino | Hecho | Hecho | Falta |
| Duración | Hecho | Hecho | Falta |
| Precio máximo | Hecho | Falta | Falta |
| Fecha | Hecho (salidas con cupo) | Hecho (rango del viaje) | Falta |
| Modalidad | Falta | Falta | Falta |
| Disponibilidad (solo con cupo) | Falta como filtro aparte | Falta como filtro aparte | Falta |

---

## 5. Disponibilidad y cupos — **Hecho**

Fechas y cupos en admin, se muestran al usuario, se descuentan al reservar y no se puede pasar el cupo.

---

## 6. Reservas y compra — **Hecho**

Flujo: elegir experiencia → fecha → pasajeros → datos → cupón → total → pago → confirmación → queda en `/mi-cuenta/reservas`.

---

## 7. Cupones — **Hecho**

Alta/edición en admin: % o monto fijo, vigencia, tope de usos, activo/inactivo, a qué producto aplica. En checkout se valida y descuenta. Extra respecto de la propuesta: comisión de vendedora (no estaba en el PDF).

---

## 8. Pasarela de pago — **Hecho / Operación**

Código: transferencia (CBU/alias en contenido) + Mercado Pago (preferencia + webhook). Getnet se sacó.

Falta en **operación**: `MERCADOPAGO_ACCESS_TOKEN` y datos bancarios reales.

---

## 9. Panel de administración — **Hecho / Falta blog**

| Módulo | Estado |
|---|---|
| Excursiones, paquetes, viajes grupales | **Hecho** |
| Imágenes (subida) | **Hecho** (necesita Supabase) |
| Fechas y cupos | **Hecho** |
| Órdenes / pasajeros / estado de pago | **Hecho** |
| Usuarios | **Hecho** |
| Cupones | **Hecho** |
| Consultas | **Hecho** |
| Contenido del home | **Hecho** |
| Blog (crear/editar/publicar) | **Falta** |

Hoy `/admin` se abre **sin login** si no hay Firebase. Cuando se configure Firebase, el acceso queda protegido.

---

## 10. Panel de usuario — **Hecho**

Registro, login, recuperar contraseña, perfil, historial de reservas y estados.

---

## 11. Blog — **Falta**

No hay rutas públicas ni admin de posts. Solo existe una carpeta de storage `blog` reservada, sin usar.

Esto también figura como entregable (punto 22).

---

## 12. Formularios — **Hecho**

Consulta general, consulta ligada a un producto, datos de reserva y pasajeros. Quedan en admin.

---

## 13–14. Responsive y UX — **Hecho**

Recorrido: descubrir → explorar → filtrar → consultar → reservar → pagar → confirmar.

---

## 15–16. Técnico y seguridad — **Hecho / Operación**

Arquitectura lista. Auth (NextAuth + Firebase), roles admin, validación Zod, APIs de admin protegidas **cuando hay Firebase**. Hasta entonces el admin está en vista previa abierta.

---

## 17. SEO inicial — **Hecho / Parcial**

Títulos, descriptions, URLs, sitemap, robots, Open Graph. El sitemap cubre home, excursiones y paquetes; **no incluye viajes grupales**. Posicionamiento orgánico continuo queda fuera de presupuesto, como dice la propuesta.

---

## 18. Rendimiento — **Hecho**

Next.js, imágenes optimizadas, recortes en storage.

---

## 19. Material de Kusi — **Operación**

| Material | Estado |
|---|---|
| Logo | **Hecho** (`/logoKusi.png`) |
| Paleta y tipografías | **Hecho** |
| Textos de identidad | **Hecho** (defaults; editables en Contenido) |
| Fotos, videos, catálogo real | **Falta cargar** |
| Legal / comercial (opcional en la propuesta) | **Falta** (no hay páginas de términos/privacidad) |

---

## 20. Puesta en producción — **Parcial / Operación**

Hay repo en GitHub y deploy en Vercel. Falta dominio definitivo de Kusi, Firebase, Supabase, Resend y Mercado Pago.

---

## 21. Pruebas — **Parcial**

El build de producción pasa. Falta una pasada completa de QA con Firebase + pagos reales (formularios, login, cupos, cupones, MP, mobile).

---

## 22. Entregables

| Entregable | Estado |
|---|---|
| Plataforma web | **Hecho** (código) |
| Panel admin | **Hecho** (falta blog) |
| Panel usuario | **Hecho** |
| Reservas | **Hecho** |
| Cupos | **Hecho** |
| Cupones | **Hecho** |
| Pasarela de pago | **Hecho** (conectar MP) |
| Formularios | **Hecho** |
| Blog administrable | **Falta** |
| SEO inicial | **Hecho** |
| Sitio en producción | **Parcial** (Vercel; falta infra y dominio) |

---

## Para el esquema de trabajo

Orden sugerido, separado de “lo que falta construir” vs “lo que falta conectar”:

1. **Infra** — Firebase, Supabase, Resend, token de Mercado Pago, CBU/alias.
2. **Cerrar admin** — al cargar Firebase, `/admin` deja de ser público.
3. **Contenido** — fotos, experiencias, paquetes, un viaje grupal de prueba.
4. **QA** — reserva, cupón, transferencia y Mercado Pago en celular.
5. **Producto pendiente** — **blog** (único módulo grande que no está).
6. **Detalles si Kusi lo pide** — filtro modalidad/disponibilidad; filtros en paquetes; campo “incluido” más explícito en excursiones; sitemap de viajes grupales; páginas legales.

Cuando se termine un ítem, conviene marcar la fila de este archivo para que el esquema no se desactualice.
