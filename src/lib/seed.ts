import type { Db, Product, Variant } from "./types";

/**
 * DATOS DE DEMOSTRACIÓN.
 * ZDM todavía no cargó catálogo ni fotografías propias: todo lo marcado `demo: true`
 * es material temporal de referencia (fotos libres de Unsplash, nombres y precios de muestra).
 * Se oculta de la tienda al desactivar "Modo demostración" en Admin → Configuración.
 */
const u = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1800&q=80`;

const SIZES = ["s", "m", "l", "xl"];

function variants(code: string, colors: string[], stock: number[]): Variant[] {
  const out: Variant[] = [];
  colors.forEach((c, ci) =>
    SIZES.forEach((s, si) =>
      out.push({
        sku: `DEMO-${code}-${c.slice(0, 3).toUpperCase()}-${s.toUpperCase()}`,
        colorId: c,
        sizeId: s,
        stock: stock[(si + ci) % stock.length],
      }),
    ),
  );
  return out;
}

function product(
  n: number,
  name: string,
  categoryId: string,
  price: number,
  images: string[],
  colors: string[],
  stock: number[],
  featured: boolean,
): Product {
  const slug = name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-");
  return {
    id: `p${n}`,
    slug,
    name,
    description: "",
    categoryId,
    collectionId: "col-demo",
    price,
    images: images.map(u),
    variants: variants(String(n).padStart(2, "0"), colors, stock),
    material: "",
    care: "",
    published: true,
    featured,
    createdAt: new Date(Date.UTC(2026, 10, 30 - n)).toISOString(),
    demo: true,
  };
}

export function seed(): Db {
  return {
    sizes: [
      { id: "s", label: "S", order: 1 },
      { id: "m", label: "M", order: 2 },
      { id: "l", label: "L", order: 3 },
      { id: "xl", label: "XL", order: 4 },
    ],
    colors: [
      { id: "negro", name: "Negro", hex: "#080808" },
      { id: "blanco", name: "Blanco", hex: "#FFFFFF" },
      { id: "gris", name: "Gris", hex: "#8A8A8A" },
    ],
    categories: [
      { id: "hoodies", slug: "hoodies", name: "Hoodies", image: u("1561151593-7059b6b4ff57"), order: 1, published: true, sizeGuide: null, demo: true },
      { id: "t-shirts", slug: "t-shirts", name: "Remeras", image: u("1789938581278-4a28ff217f9c"), order: 2, published: true, sizeGuide: null, demo: true },
      { id: "pants", slug: "pants", name: "Pantalones", image: u("1783012687000-26e994270984"), order: 3, published: true, sizeGuide: null, demo: true },
      { id: "jackets", slug: "jackets", name: "Camperas", image: u("1559038295-f32f4d5bb27c"), order: 4, published: true, sizeGuide: null, demo: true },
    ],
    collections: [
      { id: "col-demo", slug: "drop-muestra", name: "Drop de muestra", season: "Temporada a definir", description: "", published: true, demo: true },
    ],
    products: [
      product(1, "Hoodie Muestra 01", "hoodies", 100000, ["1614214191247-5b2d3a734f1b", "1677538537484-324385aff147", "1615320876716-0fc796a5010f"], ["negro"], [6, 4, 0, 3], true),
      product(2, "Campera Muestra 01", "jackets", 100000, ["1793383827703-e4e0c980cda8", "1793383827511-a32d58c9fbd7", "1793383828034-7cc59606dc6f"], ["negro"], [2, 5, 5, 0], true),
      product(3, "Remera Muestra 01", "t-shirts", 100000, ["1610502778270-c5c6f4c7d575", "1789938581278-4a28ff217f9c"], ["negro", "blanco"], [8, 8, 3, 1], true),
      product(4, "Pantalón Muestra 01", "pants", 100000, ["1590463043718-50200caa16d1", "1783012687000-26e994270984"], ["negro"], [4, 0, 4, 2], true),
      product(5, "Hoodie Muestra 02", "hoodies", 100000, ["1673092147872-5ddb03194341", "1615320876716-0fc796a5010f"], ["negro", "gris"], [3, 3, 3, 3], false),
      product(6, "Remera Muestra 02", "t-shirts", 100000, ["1626286199395-9b1def993a59", "1579440648544-afebbc12c0b7"], ["blanco"], [5, 2, 0, 0], false),
      product(7, "Campera Muestra 02", "jackets", 100000, ["1559038217-3fb2db6186f8", "1523398002811-999ca8dec234"], ["negro"], [1, 1, 2, 2], false),
      product(8, "Hoodie Muestra 03", "hoodies", 100000, ["1647797819874-f51a8a8fc5c0", "1513789181297-6f2ec112c0bc"], ["negro"], [0, 0, 0, 0], false),
    ],
    orders: [],
    coupons: [],
    banners: [
      {
        id: "hero",
        name: "Hero de la Home",
        title: "HECHO PARA\nDESTACAR.",
        subtitle: "ZDM / NUEVA COLECCIÓN",
        cta: "COMPRAR EL DROP",
        link: "/shop",
        image: u("1576775068668-c147f14c36f7"),
        imageMobile: u("1732475530155-90158f3b5f79"),
        slides: [
          { image: u("1601003179864-a0fb245d2ce2"), imageMobile: u("1677538537484-324385aff147"), position: "50% 0%" },
          { image: u("1625367637292-c13624f59e61"), imageMobile: u("1559697242-a465f2578a95") },
        ],
        published: true,
        demo: true,
      },
      {
        id: "editorial",
        name: "Campaña editorial de la Home",
        title: "SIN REGLAS.\nSOLO ZDM.",
        subtitle: "",
        cta: "EXPLORAR LA COLECCIÓN",
        link: "/lookbook",
        image: u("1525187440203-df529491b0a4"),
        imageMobile: "",
        published: true,
        demo: true,
      },
    ],
    campaigns: [
      {
        id: "camp-demo",
        slug: "campana-muestra",
        title: "Campaña de muestra",
        season: "Temporada a definir",
        description: "",
        cover: u("1728507497762-b4a09f40e25d"),
        published: true,
        demo: true,
        items: [
          { type: "image", src: u("1728507497762-b4a09f40e25d"), layout: "full", caption: "", productIds: ["p2"] },
          { type: "image", src: u("1559697242-a465f2578a95"), layout: "tall", caption: "", productIds: ["p1", "p3"] },
          { type: "image", src: u("1793383828034-7cc59606dc6f"), layout: "tall", caption: "", productIds: ["p2"] },
          { type: "image", src: u("1653907552366-4aa45a91bc72"), layout: "wide", caption: "", productIds: [] },
          { type: "image", src: u("1660486044177-45cd45bb5e99"), layout: "half", caption: "", productIds: ["p4"] },
          { type: "image", src: u("1793383827751-b26f3825c806"), layout: "half", caption: "", productIds: ["p2", "p4"] },
          { type: "image", src: u("1625367637292-c13624f59e61"), layout: "full", caption: "", productIds: ["p3"] },
        ],
      },
    ],
    look: {
      title: "Look 01",
      image: u("1586231912972-d0970f9ce787"),
      productIds: ["p2", "p3", "p4"],
      published: true,
      demo: true,
    },
    settings: {
      storeName: "ZDM",
      whatsapp: "",
      instagram: "",
      email: "",
      demoMode: true,
      monochrome: true,
      deliveryMethods: [
        { id: "retiro", name: "Retiro a coordinar", price: 0, requiresAddress: false, enabled: true },
        { id: "envio", name: "Envío a domicilio", price: null, requiresAddress: true, enabled: true },
      ],
      paymentMethods: [
        { id: "coordinar", name: "Coordinar pago con la tienda", kind: "manual", enabled: true, instructions: "" },
        { id: "transferencia", name: "Transferencia bancaria", kind: "manual", enabled: false, instructions: "" },
        { id: "bancard", name: "Bancard", kind: "gateway", enabled: false, instructions: "" },
        { id: "pagopar", name: "Pagopar", kind: "gateway", enabled: false, instructions: "" },
      ],
      aboutText: "",
      contactText: "",
      enviosText: "",
      cambiosText: "",
      terminosText: "",
      privacidadText: "",
    },
  };
}
