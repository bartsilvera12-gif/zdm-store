export type Size = { id: string; label: string; order: number };
export type Color = { id: string; name: string; hex: string };
export type SizeGuide = { columns: string[]; rows: string[][] } | null;

export type Category = {
  id: string;
  slug: string;
  name: string;
  image: string;
  order: number;
  published: boolean;
  /** Tabla de medidas en centímetros. null = todavía no cargada. */
  sizeGuide: SizeGuide;
  demo?: boolean;
};

export type Collection = {
  id: string;
  slug: string;
  name: string;
  season: string;
  description: string;
  published: boolean;
  demo?: boolean;
};

export type Variant = { sku: string; colorId: string; sizeId: string; stock: number };

export type Product = {
  id: string;
  slug: string;
  name: string;
  description: string;
  categoryId: string;
  collectionId: string;
  /** Precio en guaraníes (entero). */
  price: number;
  /** [0] frontal, [1] alternativa / modelo, resto galería. */
  images: string[];
  variants: Variant[];
  material: string;
  care: string;
  published: boolean;
  featured: boolean;
  createdAt: string;
  demo?: boolean;
};

export type OrderItem = {
  productId: string;
  name: string;
  sku: string;
  colorName: string;
  sizeLabel: string;
  price: number;
  qty: number;
  image: string;
};

export type OrderStatus = "pendiente" | "confirmado" | "enviado" | "entregado" | "cancelado";

export type Order = {
  id: string;
  number: string;
  createdAt: string;
  status: OrderStatus;
  paymentStatus: "pendiente" | "pagado";
  customer: { name: string; email: string; phone: string };
  address: { line: string; city: string; department: string; notes: string };
  deliveryId: string;
  deliveryName: string;
  /** null = costo a confirmar con el cliente. */
  deliveryPrice: number | null;
  paymentId: string;
  paymentName: string;
  couponCode: string;
  discount: number;
  subtotal: number;
  total: number;
  items: OrderItem[];
};

export type Coupon = {
  id: string;
  code: string;
  type: "percent" | "fixed";
  value: number;
  active: boolean;
  expiresAt: string;
};

export type Banner = {
  id: string; // "hero" | "editorial"
  name: string;
  title: string;
  subtitle: string;
  cta: string;
  link: string;
  image: string;
  imageMobile: string;
  /** Fotos adicionales que rotan en la portada (solo hero). */
  slides?: { image: string; imageMobile: string; position?: string }[];
  /** Punto de la foto principal que se conserva al recortar, ej. "50% 0%". */
  position?: string;
  published: boolean;
  demo?: boolean;
};

export type CampaignItem = {
  type: "image" | "video";
  src: string;
  layout: "full" | "wide" | "tall" | "half";
  caption: string;
  productIds: string[];
};

export type Campaign = {
  id: string;
  slug: string;
  title: string;
  season: string;
  description: string;
  cover: string;
  published: boolean;
  items: CampaignItem[];
  demo?: boolean;
};

export type Look = {
  title: string;
  image: string;
  productIds: string[];
  published: boolean;
  demo?: boolean;
};

export type DeliveryMethod = { id: string; name: string; price: number | null; requiresAddress: boolean; enabled: boolean };
export type PaymentMethod = {
  id: string;
  name: string;
  kind: "manual" | "gateway";
  enabled: boolean;
  instructions: string;
};

export type Settings = {
  storeName: string;
  whatsapp: string;
  instagram: string;
  email: string;
  /** Muestra el contenido de demostración (marcado demo) en la tienda. */
  demoMode: boolean;
  monochrome: boolean;
  deliveryMethods: DeliveryMethod[];
  paymentMethods: PaymentMethod[];
  aboutText: string;
  contactText: string;
  enviosText: string;
  cambiosText: string;
  terminosText: string;
  privacidadText: string;
};

export type Db = {
  sizes: Size[];
  colors: Color[];
  categories: Category[];
  collections: Collection[];
  products: Product[];
  orders: Order[];
  coupons: Coupon[];
  banners: Banner[];
  campaigns: Campaign[];
  look: Look;
  settings: Settings;
};

/** Producto resuelto para la tienda (colores y talles ya unidos). */
export type ProductView = {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  images: string[];
  categoryId: string;
  categoryName: string;
  collectionId: string;
  colors: Color[];
  sizes: Size[];
  variants: Variant[];
  material: string;
  care: string;
  createdAt: string;
  inStock: boolean;
  sizeGuide: SizeGuide;
};

export type CartItem = {
  sku: string;
  productId: string;
  slug: string;
  name: string;
  image: string;
  price: number;
  colorName: string;
  sizeLabel: string;
  qty: number;
  max: number;
};
