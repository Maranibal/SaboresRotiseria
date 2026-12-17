/* ==========================================================================
   Sabores Rotisería — Menú Navideño Real
   Editá precios, unidades o el número de WhatsApp directamente acá abajo.
   Si un plato todavía no tiene precio definido, dejá `precio: null` para que
   se muestre automáticamente como "A consultar".
   ========================================================================== */

const CONFIG_LOCAL = {
  nombre: 'Sabores Rotisería',
  // Formato internacional sin "+" ni espacios (54 + 9 + código de área + número)
  whatsappNumero: '5492227534582',
  fechaEvento: '24 de diciembre'
};

const CATEGORIAS = [
  'Todos',
  'Entradas',
  'Principales',
  'Ensaladas'
];

const MENU_NAVIDENO = [
  // ── ENTRADAS ─────────────────────────────────────────────────────────────
  {
    id: 'pionono-atun',
    nombre: 'Pionono de atún',
    categoria: 'Entradas',
    unidad: 'Por kilo',
    tipoUnidad: 'kg',
    minimo: 0.25,
    paso: 0.25,
    precio: 42000,
    descripcion:
      'Masa casera húmeda rellena con atún, huevo duro, aceitunas y mayonesa suave, decorado listo para llevar a la mesa.',
    imagen: 'images/pionono-atun.jpg',
    destacado: null
  },
  {
    id: 'pionono-primavera',
    nombre: 'Pionono primavera',
    categoria: 'Entradas',
    unidad: 'Por kilo',
    tipoUnidad: 'kg',
    minimo: 0.25,
    paso: 0.25,
    precio: 40000,
    descripcion:
      'Masa casera rellena con jamón cocido, queso en fetas, tomate fresco, huevo duro y mayonesa.',
    imagen: 'images/pionono-primavera.jpg',
    destacado: null
  },
  {
    id: 'tomates-rellenos',
    nombre: 'Tomates rellenos',
    categoria: 'Entradas',
    unidad: 'Por unidad', // Si preferís venderlos por peso, cambiá a 'Por kilo', tipoUnidad: 'kg', minimo: 0.25, paso: 0.25
    tipoUnidad: 'unidad',
    minimo: 1,
    paso: 1,
    precio: null, // A consultar
    descripcion:
      'Tomates frescos rellenos con arroz, atún, huevo y mayonesa.',
    imagen: 'images/tomates-rellenos.jpg',
    destacado: null
  },
  {
    id: 'lengua-vinagreta',
    nombre: 'Lengua a la vinagreta',
    categoria: 'Entradas',
    unidad: 'Por kilo',
    tipoUnidad: 'kg',
    minimo: 0.25,
    paso: 0.25,
    precio: 25000,
    descripcion:
      'Tierna lengua vacuna cocida a fuego lento y cortada fina, macerada en vinagreta, ajo, morrón y huevo.',
    imagen: 'images/lengua-vinagreta.jpg',
    destacado: null
  },
  {
    id: 'empanadas-carne',
    nombre: 'Empanadas fritas de carne cortada a cuchillo',
    categoria: 'Entradas',
    unidad: 'Por docena',
    tipoUnidad: 'docena',
    minimo: 1,
    paso: 1,
    precio: 30000,
    descripcion:
      'Empanadas fritas de carne cortada a cuchillo, las conocidas por todos :) .',
    imagen: 'images/empanadas.jpg',
    destacado: 'Clásico de la casa'
  },

  // ── PRINCIPALES ──────────────────────────────────────────────────────────
  {
    id: 'vitel-tone',
    nombre: 'Vitel toné',
    categoria: 'Principales',
    unidad: 'Por kilo',
    tipoUnidad: 'kg',
    minimo: 0.25,
    paso: 0.25,
    precio: 48000,
    descripcion:
      'Peceto tierno y cortado bien fino, con salsa cremosa de atún.',
    imagen: 'images/vitel-tone.jpg',
    destacado: 'Más pedido'
  },
  {
    id: 'matambre-arrollado',
    nombre: 'Matambre arrollado',
    categoria: 'Principales',
    unidad: 'Por kilo',
    tipoUnidad: 'kg',
    minimo: 0.25,
    paso: 0.25,
    precio: 48000,
    descripcion:
      'Matambre vacuno casero prensado artesanalmente con relleno casero.',
    imagen: 'images/matambre.jpg',
    destacado: 'Clásico de la casa'
  },
  {
    id: 'pollo-relleno',
    nombre: 'Pollo relleno',
    categoria: 'Principales',
    unidad: 'Entero', // Si preferís venderlo por peso, cambiá a 'Por kilo', tipoUnidad: 'kg', minimo: 0.25, paso: 0.25
    tipoUnidad: 'entero',
    minimo: 0.5,
    paso: 0.5,
    precio: null, // A consultar
    descripcion:
      'Pollo entero al horn relleno con cebolla, morron, 3 clase de queso, puerro, huevo, aceitunas y zanahoria.',
    imagen: 'images/pollo-relleno.jpg',
    destacado: null
  },
  {
    id: 'ballotina-ave',
    nombre: 'Ballotina de ave',
    categoria: 'Principales',
    unidad: 'Por kilo',
    tipoUnidad: 'kg',
    minimo: 0.25,
    paso: 0.25,
    precio: null, // A consultar
    descripcion:
      'Arrollado tierno de ave relleno listo para disfrutar frío o tibio.',
    imagen: 'images/ballotina-ave.jpg',
    destacado: null
  },

  // ── ENSALADAS ────────────────────────────────────────────────────────────
  {
    id: 'ensalada-rusa',
    nombre: 'Ensalada rusa',
    categoria: 'Ensaladas',
    unidad: 'Por kilo',
    tipoUnidad: 'kg',
    minimo: 0.25,
    paso: 0.25,
    precio: 18000,
    descripcion:
      'Papas y zanahorias en cubos, arvejas  y mayonesa .',
    imagen: 'images/ensalada-rusa.jpg',
    destacado: 'Infaltable'
  },
  {
    id: 'ensalada-waldorf',
    nombre: 'Ensalada Waldorf',
    categoria: 'Ensaladas',
    unidad: 'Por kilo',
    tipoUnidad: 'kg',
    minimo: 0.25,
    paso: 0.25,
    precio: null, // A consultar
    // descripcion:
    //   'Manzana fresca, apio en rodajas finas y nueces tostadas, ligados con un aderezo suave y refrescante.',
    imagen: 'images/ensalada-waldorf.jpg',
    destacado: null
  },
  {
    id: 'mayonesa-ave',
    nombre: 'Mayonesa de ave',
    categoria: 'Ensaladas',
    unidad: 'Por kilo',
    tipoUnidad: 'kg',
    minimo: 0.25,
    paso: 0.25,
    precio: null, // A consultar
    descripcion:
      'Clásica ensalada fresca de pollo desmenuzado, papa, zanahoria y arvejas, unida con mayonesa.',
    imagen: 'images/mayonesa-ave.jpg',
    destacado: null
  }
];
