/* ==========================================================================
   Sabores Rotisería — Lógica del menú, filtros, carrito fraccionado y WhatsApp
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_CART_KEY = 'sabores_rotiseria_carrito_v2';
  const STORAGE_NOTE_KEY = 'sabores_rotiseria_nota_v1';

  // Estado de la aplicación
  let categoriaActiva = 'Todos';
  let carrito = cargarCarrito();
  let notaPedido = cargarNota();
  let toastTimer = null;

  // Referencias al DOM
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');

  const filterBar = document.getElementById('filter-bar');
  const menuGrid = document.getElementById('menu-grid');
  const menuStatus = document.getElementById('menu-status');

  const cartTrigger = document.getElementById('cart-trigger');
  const cartCountBadge = document.getElementById('cart-count');
  const mobileCartBar = document.getElementById('mobile-cart-bar');
  const mobileCartCount = document.getElementById('mobile-cart-count');
  const mobileCartTotal = document.getElementById('mobile-cart-total');

  const cartBackdrop = document.getElementById('cart-backdrop');
  const cartDrawer = document.getElementById('cart-drawer');
  const cartClose = document.getElementById('cart-close');
  const cartSubtitle = document.getElementById('cart-subtitle');
  const cartEmpty = document.getElementById('cart-empty');
  const cartItemsList = document.getElementById('cart-items');
  const cartNoteBox = document.getElementById('cart-note-box');
  const cartNoteInput = document.getElementById('cart-note');
  const cartFooter = document.getElementById('cart-footer');
  const cartTotalEl = document.getElementById('cart-total');
  const cartDisclaimerEl = document.getElementById('cart-disclaimer');
  const btnWhatsapp = document.getElementById('btn-whatsapp');
  const btnVaciar = document.getElementById('btn-clear-cart');
  const btnEmptyExplore = document.getElementById('btn-empty-explore');

  const toastEl = document.getElementById('toast');
  const toastMsg = document.getElementById('toast-message');

  // =========================================================================
  // Utilidades numéricas, precios y formato de unidades
  // =========================================================================

  function redondearCantidad(valor) {
    return Math.round(Number(valor) * 100) / 100;
  }

  function tienePrecio(plato) {
    return typeof plato.precio === 'number' && !Number.isNaN(plato.precio) && plato.precio > 0;
  }

  function formatearARS(valor) {
    return '$' + Math.round(valor).toLocaleString('es-AR');
  }

  function formatearNumeroCantidad(cantidad) {
    return String(redondearCantidad(cantidad));
  }

  function formatearCantidadCorta(plato, cantidad) {
    const num = formatearNumeroCantidad(cantidad);
    switch (plato.tipoUnidad) {
      case 'kg':
        return `${num} kg`;
      case 'docena':
        return `${num} doc.`;
      default:
        return num;
    }
  }

  function formatearDetalleCantidad(plato, cantidad) {
    const cant = redondearCantidad(cantidad);
    const num = String(cant);
    switch (plato.tipoUnidad) {
      case 'kg':
        return `${num} kg de ${plato.nombre}`;
      case 'docena':
        return `${num} ${cant === 1 ? 'docena' : 'docenas'} de ${plato.nombre}`;
      case 'entero':
        return `${num} ${cant === 1 ? 'entero' : 'enteros'} de ${plato.nombre}`;
      case 'unidad':
        return `${num} ${cant === 1 ? 'unidad' : 'unidades'} de ${plato.nombre}`;
      default:
        return `${num} x ${plato.nombre} (${plato.unidad})`;
    }
  }

  function formatearPasoHint(plato) {
    if (plato.tipoUnidad === 'kg') {
      return `Desde ${plato.minimo} kg (de a ${plato.paso} kg)`;
    }
    return plato.unidad;
  }

  // =========================================================================
  // Persistencia segura en localStorage
  // =========================================================================

  function cargarCarrito() {
    try {
      const guardado = localStorage.getItem(STORAGE_CART_KEY);
      if (!guardado) return [];
      const parsed = JSON.parse(guardado);
      if (!Array.isArray(parsed)) return [];

      return parsed
        .map((item) => {
          if (!item || typeof item.id !== 'string') return null;
          const plato = obtenerPlatoPorId(item.id);
          if (!plato) return null;
          const cant = redondearCantidad(item.cantidad);
          if (!(cant > 0)) return null;
          return { id: plato.id, cantidad: Math.max(plato.minimo, cant) };
        })
        .filter(Boolean);
    } catch {
      return [];
    }
  }

  function guardarCarrito() {
    try {
      localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(carrito));
    } catch {
      // Silencioso si el navegador bloquea almacenamiento local
    }
  }

  function cargarNota() {
    try {
      return localStorage.getItem(STORAGE_NOTE_KEY) || '';
    } catch {
      return '';
    }
  }

  function guardarNota(texto) {
    try {
      localStorage.setItem(STORAGE_NOTE_KEY, texto);
    } catch {
      // Silencioso
    }
  }

  // =========================================================================
  // Consultas sobre platos y totales
  // =========================================================================

  function obtenerPlatoPorId(id) {
    return MENU_NAVIDENO.find((plato) => plato.id === id);
  }

  function obtenerCantidadEnCarrito(id) {
    const item = carrito.find((entry) => entry.id === id);
    return item ? redondearCantidad(item.cantidad) : 0;
  }

  function obtenerTotales() {
    let cantidadPlatos = 0;
    let totalConfirmado = 0;
    let cantidadAConsultar = 0;

    carrito.forEach((entry) => {
      const plato = obtenerPlatoPorId(entry.id);
      if (!plato) return;
      cantidadPlatos += 1;
      if (tienePrecio(plato)) {
        totalConfirmado += Math.round(plato.precio * entry.cantidad);
      } else {
        cantidadAConsultar += 1;
      }
    });

    return {
      cantidadPlatos,
      totalConfirmado,
      cantidadAConsultar,
      tieneAConsultar: cantidadAConsultar > 0
    };
  }

  // =========================================================================
  // Filtros de categoría (sincronizados con los botones de index.html)
  // =========================================================================

  function actualizarFiltrosUI() {
    if (!filterBar) return;

    const botones = filterBar.querySelectorAll('.filter-btn');
    botones.forEach((btn) => {
      const categoria = btn.dataset.categoria;
      const activa = categoria === categoriaActiva;
      btn.classList.toggle('is-active', activa);
      btn.setAttribute('aria-pressed', String(activa));

      const countEl = btn.querySelector('.filter-count');
      if (countEl) {
        const cantidad =
          categoria === 'Todos'
            ? MENU_NAVIDENO.length
            : MENU_NAVIDENO.filter((p) => p.categoria === categoria).length;
        countEl.textContent = String(cantidad);
      }
    });
  }

  // =========================================================================
  // Renderizado de la grilla de platos
  // =========================================================================

  function crearAccionTarjetaHTML(plato, cantidad) {
    if (cantidad > 0) {
      const etiquetaCant = formatearCantidadCorta(plato, cantidad);
      return `
        <div class="card-qty-stepper" role="group" aria-label="Cantidad de ${plato.nombre}">
          <button
            type="button"
            class="card-qty-btn"
            data-action="dec"
            data-id="${plato.id}"
            aria-label="Restar ${plato.paso} ${plato.tipoUnidad === 'kg' ? 'kg' : 'unidad'} de ${plato.nombre}"
          >−</button>
          <span class="card-qty-num" aria-live="polite">${etiquetaCant}</span>
          <button
            type="button"
            class="card-qty-btn"
            data-action="inc"
            data-id="${plato.id}"
            aria-label="Sumar ${plato.paso} ${plato.tipoUnidad === 'kg' ? 'kg' : 'unidad'} de ${plato.nombre}"
          >+</button>
        </div>
      `;
    }

    return `
      <button type="button" class="btn-add" data-action="add" data-id="${plato.id}">
        + Agregar
      </button>
    `;
  }

  function crearTarjetaPlato(plato, index) {
    const cantidad = obtenerCantidadEnCarrito(plato.id);
    const article = document.createElement('article');
    article.className = 'dish-card';
    article.style.animationDelay = `${Math.min(index * 35, 220)}ms`;
    article.dataset.id = plato.id;

    const badgeDestacado = plato.destacado
      ? `<span class="dish-featured-tag">
           <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
             <path d="M12 2l2.6 6.2L21 9l-4.8 4.2L17.6 20 12 16.6 6.4 20l1.4-6.8L3 9l6.4-.8L12 2z"/>
           </svg>
           ${plato.destacado}
         </span>`
      : '';

    const precioHTML = tienePrecio(plato)
      ? `<span class="dish-price">${formatearARS(plato.precio)}</span>
         <span class="dish-price-note">${formatearPasoHint(plato)}</span>`
      : `<span class="dish-price dish-price--consultar">A consultar</span>
         <span class="dish-price-note">${formatearPasoHint(plato)}</span>`;

    article.innerHTML = `
      <div class="dish-media">
        <img
          src="${plato.imagen}"
          alt="${plato.nombre} — Sabores Rotisería"
          loading="lazy"
          decoding="async"
        >
        ${badgeDestacado}
      </div>
      <div class="dish-body">
        <div class="dish-meta">
          <span class="dish-unit-badge">${plato.unidad}</span>
          <span class="dish-category-label">${plato.categoria}</span>
        </div>
        <h3 class="dish-title">${plato.nombre}</h3>
        <p class="dish-desc">${plato.descripcion}</p>
        <div class="dish-footer">
          <div class="dish-price-group">
            ${precioHTML}
          </div>
          ${crearAccionTarjetaHTML(plato, cantidad)}
        </div>
      </div>
    `;

    return article;
  }

  function renderizarMenu() {
    if (!menuGrid) return;

    const filtrados =
      categoriaActiva === 'Todos'
        ? MENU_NAVIDENO
        : MENU_NAVIDENO.filter((plato) => plato.categoria === categoriaActiva);

    menuGrid.innerHTML = '';

    const fragment = document.createDocumentFragment();
    filtrados.forEach((plato, idx) => {
      fragment.appendChild(crearTarjetaPlato(plato, idx));
    });
    menuGrid.appendChild(fragment);

    if (menuStatus) {
      menuStatus.textContent =
        categoriaActiva === 'Todos'
          ? `Mostrando los ${filtrados.length} platos del menú navideño.`
          : `Mostrando ${filtrados.length} platos en ${categoriaActiva}.`;
    }
  }

  function actualizarControlTarjeta(id) {
    if (!menuGrid) return;
    const card = menuGrid.querySelector(`.dish-card[data-id="${CSS.escape(id)}"]`);
    if (!card) return;
    const plato = obtenerPlatoPorId(id);
    if (!plato) return;

    const footer = card.querySelector('.dish-footer');
    if (!footer) return;

    const cantidad = obtenerCantidadEnCarrito(id);
    const controlActual = footer.querySelector('.btn-add, .card-qty-stepper');
    if (!controlActual) return;

    const wrapper = document.createElement('div');
    wrapper.innerHTML = crearAccionTarjetaHTML(plato, cantidad);
    controlActual.replaceWith(wrapper.firstElementChild);
  }

  // =========================================================================
  // Operaciones del carrito (con soporte para `minimo` y `paso`)
  // =========================================================================

  function agregarAlCarrito(id) {
    const plato = obtenerPlatoPorId(id);
    if (!plato) return;

    const existente = carrito.find((item) => item.id === id);
    if (existente) {
      existente.cantidad = redondearCantidad(existente.cantidad + plato.paso);
    } else {
      carrito.push({ id: plato.id, cantidad: redondearCantidad(plato.minimo) });
    }

    const cantActual = obtenerCantidadEnCarrito(id);
    guardarCarrito();
    actualizarControlTarjeta(id);
    renderizarCarrito();
    animarContador();
    mostrarToast(`${formatearCantidadCorta(plato, cantActual)} de ${plato.nombre}`);
  }

  function cambiarCantidad(id, direccion) {
    const plato = obtenerPlatoPorId(id);
    if (!plato) return;

    const idx = carrito.findIndex((item) => item.id === id);
    if (idx === -1) return;

    const nuevaCantidad = redondearCantidad(carrito[idx].cantidad + direccion * plato.paso);

    if (nuevaCantidad < plato.minimo) {
      carrito.splice(idx, 1);
    } else {
      carrito[idx].cantidad = nuevaCantidad;
    }

    guardarCarrito();
    actualizarControlTarjeta(id);
    renderizarCarrito();
    animarContador();
  }

  function eliminarDelCarrito(id) {
    carrito = carrito.filter((item) => item.id !== id);
    guardarCarrito();
    actualizarControlTarjeta(id);
    renderizarCarrito();
  }

  function vaciarCarrito() {
    const idsPrevios = carrito.map((item) => item.id);
    carrito = [];
    guardarCarrito();
    idsPrevios.forEach(actualizarControlTarjeta);
    renderizarCarrito();
    mostrarToast('Se vació tu pedido');
  }

  function animarContador() {
    if (!cartCountBadge) return;
    cartCountBadge.classList.remove('is-bump');
    void cartCountBadge.offsetWidth;
    cartCountBadge.classList.add('is-bump');
    setTimeout(() => cartCountBadge.classList.remove('is-bump'), 260);
  }

  // =========================================================================
  // Renderizado del carrito lateral y barra móvil
  // =========================================================================

  function formatearTotalDrawer(totales) {
    if (totales.totalConfirmado > 0 && totales.tieneAConsultar) {
      return `${formatearARS(totales.totalConfirmado)} + a consultar`;
    }
    if (totales.totalConfirmado > 0) {
      return formatearARS(totales.totalConfirmado);
    }
    return 'A consultar';
  }

  function formatearTotalMovil(totales) {
    if (totales.totalConfirmado > 0 && totales.tieneAConsultar) {
      return `${formatearARS(totales.totalConfirmado)} + cons.`;
    }
    if (totales.totalConfirmado > 0) {
      return formatearARS(totales.totalConfirmado);
    }
    return 'A consultar';
  }

  function renderizarCarrito() {
    const totales = obtenerTotales();
    const { cantidadPlatos, tieneAConsultar } = totales;

    // Contadores de navbar y barra flotante móvil
    if (cartCountBadge) {
      cartCountBadge.textContent = String(cantidadPlatos);
    }
    if (cartTrigger) {
      cartTrigger.setAttribute(
        'aria-label',
        cantidadPlatos === 1
          ? 'Abrir pedido, 1 plato agregado'
          : `Abrir pedido, ${cantidadPlatos} platos agregados`
      );
    }

    if (mobileCartBar && mobileCartCount && mobileCartTotal) {
      mobileCartCount.textContent = String(cantidadPlatos);
      mobileCartTotal.textContent = formatearTotalMovil(totales);
      const mostrarBarra = cantidadPlatos > 0;
      mobileCartBar.classList.toggle('is-visible', mostrarBarra);
      document.body.classList.toggle('has-mobile-cart', mostrarBarra);
    }

    if (cartSubtitle) {
      cartSubtitle.textContent =
        cantidadPlatos === 0
          ? 'Todavía no sumaste platos'
          : cantidadPlatos === 1
            ? '1 plato seleccionado para el 24/12'
            : `${cantidadPlatos} platos seleccionados para el 24/12`;
    }

    const estaVacio = carrito.length === 0;
    if (cartEmpty) cartEmpty.hidden = !estaVacio;
    if (cartItemsList) cartItemsList.hidden = estaVacio;
    if (cartNoteBox) cartNoteBox.hidden = estaVacio;
    if (cartFooter) cartFooter.hidden = estaVacio;

    if (!cartItemsList) return;
    cartItemsList.innerHTML = '';

    if (estaVacio) return;

    const fragment = document.createDocumentFragment();

    carrito.forEach((entry) => {
      const plato = obtenerPlatoPorId(entry.id);
      if (!plato) return;

      const cantCorta = formatearCantidadCorta(plato, entry.cantidad);
      const detalleLinea = formatearDetalleCantidad(plato, entry.cantidad);
      const esPriced = tienePrecio(plato);
      const subtotalTexto = esPriced
        ? formatearARS(plato.precio * entry.cantidad)
        : 'A consultar';
      const precioUnitarioTexto = esPriced
        ? `${formatearARS(plato.precio)} ${plato.unidad.toLowerCase()}`
        : `${plato.unidad} · Precio a consultar`;

      const li = document.createElement('li');
      li.className = 'cart-item';

      li.innerHTML = `
        <img class="cart-item-img" src="${plato.imagen}" alt="${plato.nombre}">
        <div class="cart-item-info">
          <div class="cart-item-top">
            <span class="cart-item-name">${detalleLinea}</span>
            <button
              type="button"
              class="cart-item-remove"
              data-cart-action="remove"
              data-id="${plato.id}"
              aria-label="Quitar ${plato.nombre} del pedido"
              title="Quitar"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M3 6h18"/>
                <path d="M8 6V4h8v2"/>
                <path d="M19 6l-1 14H6L5 6"/>
                <path d="M10 11v6"/>
                <path d="M14 11v6"/>
              </svg>
            </button>
          </div>
          <span class="cart-item-unit">${precioUnitarioTexto}</span>
          <div class="cart-item-bottom">
            <div class="qty-control" role="group" aria-label="Cantidad de ${plato.nombre}">
              <button type="button" class="qty-btn" data-cart-action="dec" data-id="${plato.id}" aria-label="Restar ${plato.nombre}">−</button>
              <span class="qty-value">${cantCorta}</span>
              <button type="button" class="qty-btn" data-cart-action="inc" data-id="${plato.id}" aria-label="Sumar ${plato.nombre}">+</button>
            </div>
            <span class="cart-item-subtotal${esPriced ? '' : ' cart-item-subtotal--consultar'}">${subtotalTexto}</span>
          </div>
        </div>
      `;

      fragment.appendChild(li);
    });

    cartItemsList.appendChild(fragment);

    if (cartTotalEl) {
      cartTotalEl.textContent = formatearTotalDrawer(totales);
      cartTotalEl.classList.toggle(
        'cart-total-value--compact',
        totales.totalConfirmado > 0 && tieneAConsultar
      );
    }

    if (cartDisclaimerEl) {
      cartDisclaimerEl.textContent = tieneAConsultar
        ? 'Total estimado. Incluye platos con precio a confirmar y el monto final de los productos por peso se confirma al pesar.'
        : 'Total estimado. El monto final de los productos por peso se confirma al pesar.';
    }

    if (btnWhatsapp) {
      btnWhatsapp.disabled = estaVacio;
    }
  }

  // =========================================================================
  // Apertura y cierre del carrito lateral
  // =========================================================================

  function abrirCarrito() {
    if (!cartDrawer || !cartBackdrop) return;
    cerrarMenuMovil();
    cartDrawer.classList.add('is-open');
    cartBackdrop.classList.add('is-open');
    cartDrawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('drawer-open');
    if (cartClose) {
      setTimeout(() => cartClose.focus(), 120);
    }
  }

  function cerrarCarrito() {
    if (!cartDrawer || !cartBackdrop) return;
    cartDrawer.classList.remove('is-open');
    cartBackdrop.classList.remove('is-open');
    cartDrawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('drawer-open');
  }

  // =========================================================================
  // Mensaje y enlace de WhatsApp
  // =========================================================================

  function construirMensajeWhatsApp() {
    const totales = obtenerTotales();
    const lineas = [
      `Hola *${CONFIG_LOCAL.nombre}*! Quiero encargar el siguiente pedido para el *Menú Navideño (${CONFIG_LOCAL.fechaEvento})*:`,
      ''
    ];

    carrito.forEach((entry) => {
      const plato = obtenerPlatoPorId(entry.id);
      if (!plato) return;
      const detalle = formatearDetalleCantidad(plato, entry.cantidad);
      const precioTexto = tienePrecio(plato)
        ? formatearARS(plato.precio * entry.cantidad)
        : 'Precio a consultar';
      lineas.push(`- ${detalle} (${precioTexto})`);
    });

    lineas.push('');
    lineas.push(`*Total estimado:* ${formatearTotalDrawer(totales)}`);

    const notaLimpia = notaPedido.trim();
    if (notaLimpia) {
      lineas.push(`*Aclaraciones:* ${notaLimpia}`);
    }

    lineas.push('');
    lineas.push('Total estimado. El monto final de los productos por peso se confirma al pesar.');

    return lineas.join('\n');
  }

  function enviarPedidoWhatsApp() {
    if (carrito.length === 0) return;

    const mensaje = construirMensajeWhatsApp();
    const textoCodificado = encodeURIComponent(mensaje);
    const url = `https://wa.me/${CONFIG_LOCAL.whatsappNumero}?text=${textoCodificado}`;

    window.open(url, '_blank', 'noopener,noreferrer');
  }

  // =========================================================================
  // Toast y menú móvil
  // =========================================================================

  function mostrarToast(mensaje) {
    if (!toastEl || !toastMsg) return;
    toastMsg.textContent = mensaje;
    toastEl.classList.add('is-visible');

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2300);
  }

  function cerrarMenuMovil() {
    if (!navLinks || !navToggle) return;
    navLinks.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
  }

  // =========================================================================
  // Delegación de eventos e inicialización
  // =========================================================================

  if (filterBar) {
    filterBar.addEventListener('click', (event) => {
      const btn = event.target.closest('.filter-btn');
      if (!btn) return;
      const categoria = btn.dataset.categoria;
      if (!categoria || categoria === categoriaActiva) return;

      categoriaActiva = categoria;
      actualizarFiltrosUI();
      renderizarMenu();
    });
  }

  if (menuGrid) {
    menuGrid.addEventListener('click', (event) => {
      const btn = event.target.closest('button[data-action]');
      if (!btn) return;
      const { action, id } = btn.dataset;
      if (!id) return;

      if (action === 'add') {
        agregarAlCarrito(id);
      } else if (action === 'inc') {
        cambiarCantidad(id, 1);
      } else if (action === 'dec') {
        cambiarCantidad(id, -1);
      }
    });
  }

  if (cartItemsList) {
    cartItemsList.addEventListener('click', (event) => {
      const btn = event.target.closest('button[data-cart-action]');
      if (!btn) return;
      const { cartAction, id } = btn.dataset;
      if (!id) return;

      if (cartAction === 'inc') {
        cambiarCantidad(id, 1);
      } else if (cartAction === 'dec') {
        cambiarCantidad(id, -1);
      } else if (cartAction === 'remove') {
        eliminarDelCarrito(id);
      }
    });
  }

  if (cartNoteInput) {
    cartNoteInput.value = notaPedido;
    cartNoteInput.addEventListener('input', (event) => {
      notaPedido = event.target.value;
      guardarNota(notaPedido);
    });
  }

  if (cartTrigger) cartTrigger.addEventListener('click', abrirCarrito);
  if (mobileCartBar) mobileCartBar.addEventListener('click', abrirCarrito);
  if (cartClose) cartClose.addEventListener('click', cerrarCarrito);
  if (cartBackdrop) cartBackdrop.addEventListener('click', cerrarCarrito);
  if (btnWhatsapp) btnWhatsapp.addEventListener('click', enviarPedidoWhatsApp);
  if (btnVaciar) btnVaciar.addEventListener('click', vaciarCarrito);

  if (btnEmptyExplore) {
    btnEmptyExplore.addEventListener('click', () => {
      cerrarCarrito();
      const menuSection = document.getElementById('menu');
      if (menuSection) {
        menuSection.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  const footerCartLink = document.getElementById('footer-open-cart');
  if (footerCartLink) {
    footerCartLink.addEventListener('click', (event) => {
      event.preventDefault();
      abrirCarrito();
    });
  }

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const abierto = navLinks.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(abierto));
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', cerrarMenuMovil);
    });
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!navbar) return;
      navbar.classList.toggle('is-scrolled', window.scrollY > 10);
    },
    { passive: true }
  );

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      cerrarCarrito();
      cerrarMenuMovil();
    }
  });

  // Render inicial
  actualizarFiltrosUI();
  renderizarMenu();
  renderizarCarrito();
})();
