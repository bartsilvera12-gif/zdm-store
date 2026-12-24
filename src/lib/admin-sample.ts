/**
 * PANEL DE MUESTRA.
 * El panel es una maqueta navegable: lee el catálogo de ejemplo pero no guarda cambios,
 * no sube fotos y no tiene acceso por contraseña. Por eso NO muestra pedidos ni clientes
 * reales: las filas de abajo son ficticias, solo para ver cómo se verían esas pantallas.
 */
export const NAV = [
  { slug: "", label: "Dashboard" },
  { slug: "productos", label: "Productos" },
  { slug: "categorias", label: "Categorías" },
  { slug: "colecciones", label: "Colecciones" },
  { slug: "talles", label: "Talles" },
  { slug: "colores", label: "Colores" },
  { slug: "inventario", label: "Inventario" },
  { slug: "pedidos", label: "Pedidos" },
  { slug: "clientes", label: "Clientes" },
  { slug: "cupones", label: "Cupones y promociones" },
  { slug: "banners", label: "Banners" },
  { slug: "lookbook", label: "Lookbook" },
  { slug: "shop-the-look", label: "Shop the Look" },
  { slug: "configuracion", label: "Configuración" },
];

export const SAMPLE_ORDERS = [
  { number: "EJ-1004", date: "Ejemplo", customer: "Cliente de ejemplo 4", items: 2, total: 200000, status: "Pendiente", payment: "Pendiente" },
  { number: "EJ-1003", date: "Ejemplo", customer: "Cliente de ejemplo 3", items: 1, total: 100000, status: "Confirmado", payment: "Pagado" },
  { number: "EJ-1002", date: "Ejemplo", customer: "Cliente de ejemplo 2", items: 3, total: 300000, status: "Enviado", payment: "Pagado" },
  { number: "EJ-1001", date: "Ejemplo", customer: "Cliente de ejemplo 1", items: 1, total: 100000, status: "Entregado", payment: "Pagado" },
];

export const SAMPLE_CUSTOMERS = [
  { name: "Cliente de ejemplo 1", contact: "ejemplo1@example.com", city: "—", orders: 1, total: 100000 },
  { name: "Cliente de ejemplo 2", contact: "ejemplo2@example.com", city: "—", orders: 1, total: 300000 },
  { name: "Cliente de ejemplo 3", contact: "ejemplo3@example.com", city: "—", orders: 1, total: 100000 },
  { name: "Cliente de ejemplo 4", contact: "ejemplo4@example.com", city: "—", orders: 1, total: 200000 },
];

export const SAMPLE_COUPONS = [
  { code: "EJEMPLO10", type: "Porcentaje", value: "10 %", active: true },
  { code: "EJEMPLOFIJO", type: "Monto fijo", value: "Gs. 20.000", active: false },
];
