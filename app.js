(() => {
  const API = String(window.CANCUN_HOUSES_API || "").trim().replace(/\/$/, "");
  const $ = id => document.getElementById(id);
  const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
  const notify = message => {
    const el = $("toast");
    if (!el) return;
    el.textContent = message; el.classList.add("show");
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
  };
  const api = async (path, options = {}) => {
    if (!API) throw new Error("La API de reservaciones todavía no está conectada.");
    const response = await fetch(API + path, {
      ...options,
      headers: { "Content-Type":"application/json", ...(options.headers || {}) }
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.error?.message || "No fue posible completar la solicitud.");
    return body.data ?? body;
  };

  const nav = document.querySelector(".main-nav");
  const menuButton = document.querySelector(".mobile-menu");
  if (menuButton && nav) {
    const overlay = document.createElement("div");
    overlay.className = "mobile-menu-overlay";
    overlay.innerHTML = `
      <aside class="mobile-menu-drawer" role="dialog" aria-modal="true" aria-label="Menú principal">
        <div class="mobile-drawer-head">
          <img class="mobile-drawer-logo" src="assets/logo-bienvenido-a-casa.jpg" alt="Bienvenido a casa, bienvenido a Cancún">
          <button class="mobile-drawer-close" type="button" aria-label="Cerrar menú">×</button>
          <i aria-hidden="true"></i>
        </div>
        <nav class="mobile-drawer-nav" aria-label="Menú principal">
          <p>MENÚ PRINCIPAL</p>
          <div class="mobile-drawer-links"></div>
        </nav>
        <div class="mobile-drawer-foot"><a class="mobile-drawer-call" href="tel:+529981457564"><span class="mobile-call-icon">☎</span><span class="mobile-call-copy"><strong>Llámanos</strong><small>+52 998 145 7564</small></span><span class="mobile-call-arrow">↗</span></a><a class="mobile-drawer-contact" href="contacto.html">Contáctanos</a></div>
      </aside>`;
    document.body.appendChild(overlay);
    const links = overlay.querySelector(".mobile-drawer-links");
    [...nav.querySelectorAll("a")].forEach((link, index) => {
      const item = document.createElement("a");
      item.href = link.href;
      item.className = "mobile-drawer-link";
      item.innerHTML = `<span class="mobile-drawer-number">${String(index + 1).padStart(2,"0")}</span><span class="mobile-drawer-label">${link.textContent.trim()}</span><span class="mobile-drawer-arrow">›</span>`;
      links.appendChild(item);
    });
    const close = () => {
      overlay.classList.remove("is-open");
      menuButton.setAttribute("aria-expanded","false");
      menuButton.setAttribute("aria-label","Abrir menú");
      document.body.classList.remove("menu-is-open");
    };
    menuButton.setAttribute("aria-expanded","false");
    menuButton.addEventListener("click", () => {
      const open = !overlay.classList.contains("is-open");
      overlay.classList.toggle("is-open",open);
      menuButton.setAttribute("aria-expanded",String(open));
      menuButton.setAttribute("aria-label",open ? "Cerrar menú" : "Abrir menú");
      document.body.classList.toggle("menu-is-open",open);
    });
    overlay.querySelector(".mobile-drawer-close").addEventListener("click",close);
    overlay.addEventListener("click",event => { if(event.target===overlay) close(); });
    overlay.querySelectorAll("a").forEach(link=>link.addEventListener("click",close));
    document.addEventListener("keydown",event=>{if(event.key==="Escape")close();});
  }

  const today = new Date();
  const minDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0,10);
  const setDateRules = (arrival, departure) => {
    if (!arrival || !departure) return;
    arrival.min = minDate;
    departure.min = arrival.value || minDate;
    arrival.addEventListener("change", () => {
      departure.min = arrival.value || minDate;
      if (departure.value && departure.value <= arrival.value) departure.value = "";
    });
  };

  let properties = [];
  const propertyBySlug = slug => properties.find(item => item.slug === slug);
  const syncGuestCapacity = () => {
    const guestSelect = $("reserve-guests");
    const slug = $("reserve-property")?.value;
    if (!guestSelect || !slug) return;
    const capacity = Number(propertyBySlug(slug)?.maxGuests || ({ hornos: 8, lima: 10 }[slug]) || 10);
    [...guestSelect.options].forEach(option => {
      const count = Number(option.value);
      option.disabled = count > capacity;
      option.hidden = count > capacity;
    });
    if (Number(guestSelect.value) > capacity) guestSelect.value = String(capacity);
  };
  const loadProperties = async () => {
    if (!API) return;
    try {
      properties = await api("/properties");
      // Keep the two local listings visible if the API has not been seeded yet.
      // Replace the static options only when the API returns active properties.
      if (properties.length) {
        const homeSelect = $("property");
        if (homeSelect) {
          const selected = homeSelect.value;
          homeSelect.innerHTML = '<option value="">Hornos o Lima</option>' + properties.map(p => '<option value="' + escapeHtml(p.slug) + '">' + escapeHtml(p.name) + '</option>').join("");
          homeSelect.value = selected;
        }
        const reserveSelect = $("reserve-property");
        if (reserveSelect) {
          const selected = new URLSearchParams(location.search).get("propiedad") || reserveSelect.value;
          reserveSelect.innerHTML = '<option value="">Selecciona una casa</option>' + properties.map(p => '<option value="' + escapeHtml(p.slug) + '">' + escapeHtml(p.name) + '</option>').join("");
          reserveSelect.value = selected;
        }
      }
      syncGuestCapacity();
      document.querySelectorAll("[data-property-card]").forEach(card => {
        const p = propertyBySlug(card.dataset.propertyCard);
        if (!p) return;
        const description = card.querySelector("[data-property-description]");
        if (description && p.description) description.textContent = p.description;
      });
    } catch (error) {
      console.warn("No se pudieron cargar las propiedades:", error.message);
    }
  };

  const search = $("search-form");
  if (search) {
    const arrival = $("checkin"), departure = $("checkout");
    setDateRules(arrival, departure);
    search.addEventListener("submit", event => {
      event.preventDefault();
      const property = $("property").value;
      const guests = $("guests").value;
      if (!property) return notify("Selecciona Hornos o Lima.");
      if (!arrival.value || !departure.value) return notify("Selecciona llegada y salida.");
      if (departure.value <= arrival.value) return notify("La salida debe ser posterior a la llegada.");
      const params = new URLSearchParams({ propiedad:property, llegada:arrival.value, salida:departure.value, huespedes:guests });
      location.href = "reservar.html?" + params.toString();
    });
  }

  const reserveForm = $("reserve-form");
  if (reserveForm) {
    const params = new URLSearchParams(location.search);
    const property = $("reserve-property"), arrival = $("reserve-checkin"), departure = $("reserve-checkout");
    const guests = $("reserve-guests"), result = $("reserve-result");
    if (params.has("propiedad")) property.value = params.get("propiedad");
    if (params.has("llegada")) arrival.value = params.get("llegada");
    if (params.has("salida")) departure.value = params.get("salida");
    if (params.has("huespedes")) guests.value = params.get("huespedes");
    setDateRules(arrival, departure);
    property.addEventListener("change", syncGuestCapacity);
    syncGuestCapacity();

    const checkAvailability = async () => {
      const selected = propertyBySlug(property.value);
      if (!selected || !arrival.value || !departure.value || departure.value <= arrival.value) return;
      result.hidden = false;
      result.textContent = "Consultando disponibilidad…";
      try {
        const availability = await api("/availability?"+new URLSearchParams({
          propertyId:selected.id, checkIn:arrival.value, checkOut:departure.value
        }));
        result.textContent = availability.available
          ? "Las fechas aparecen disponibles. Completa tus datos para enviar la solicitud."
          : "Estas fechas no están disponibles. Prueba con otras fechas.";
        result.dataset.available = String(availability.available);
      } catch (error) {
        result.textContent = error.message;
        result.dataset.available = "false";
      }
    };
    [property,arrival,departure].forEach(el => el.addEventListener("change", checkAvailability));
    reserveForm.addEventListener("submit", async event => {
      event.preventDefault();
      if (!property.value || !arrival.value || !departure.value || departure.value <= arrival.value) {
        result.textContent = "Revisa la propiedad y las fechas. La salida debe ser posterior a la llegada.";
        result.hidden = false; return;
      }
      const selected = propertyBySlug(property.value);
      if (!API) {
        result.textContent = "El formulario está preparado, pero la API aún no está conectada. No se ha enviado ninguna reserva.";
        result.hidden = false; return;
      }
      if (!selected) {
        result.textContent = "No se pudo identificar la propiedad. Actualiza la página e inténtalo de nuevo.";
        result.hidden = false; return;
      }
      const submit = reserveForm.querySelector('button[type="submit"]');
      submit.disabled = true; submit.textContent = "Enviando solicitud…";
      try {
        const availability = await api("/availability?"+new URLSearchParams({
          propertyId:selected.id, checkIn:arrival.value, checkOut:departure.value
        }));
        if (!availability.available) throw new Error("Las fechas ya no están disponibles. Elige otras fechas.");
        const payload = {
          propertyId:selected.id,
          guestName:$("guest-name").value.trim(),
          guestEmail:$("guest-email").value.trim(),
          guestPhone:$("guest-phone").value.trim(),
          guests:Number(guests.value),
          checkIn:arrival.value,
          checkOut:departure.value,
          message:$("guest-message").value.trim()
        };
        const booking = await api("/bookings",{method:"POST",body:JSON.stringify(payload)});
        result.innerHTML = "";
        const title = document.createElement("h3"); title.textContent = "Solicitud recibida";
        const folio = document.createElement("p"); folio.textContent = "Tu folio es " + booking.folio + ".";
        const total = document.createElement("p");
        total.textContent = booking.totalAmount > 0 ? "Estancia: " + booking.nights + " noches · Importe estimado: " + new Intl.NumberFormat("es-MX", { style:"currency", currency:booking.currency || "MXN" }).format(booking.totalAmount) : "El importe se confirmará cuando se configure la tarifa de esta propiedad.";
        const note = document.createElement("small"); note.textContent = "Tu solicitud está pendiente de confirmación. El equipo revisará los datos y se pondrá en contacto contigo. No se realizó ningún cobro.";
        result.append(title,folio,total,note); result.hidden = false;
        reserveForm.reset();
      } catch (error) {
        result.textContent = error.message; result.hidden = false;
      } finally {
        submit.disabled = false; submit.textContent = "Enviar solicitud de reservación";
      }
    });
  }

  loadProperties();

  // WhatsApp — acceso visual restaurado; pendiente de configurar el número de atención.
  const whatsappButton = document.createElement("button");
  whatsappButton.className = "whatsapp-floating";
  whatsappButton.type = "button";
  whatsappButton.setAttribute("aria-label", "WhatsApp, próximamente");
  whatsappButton.title = "WhatsApp — próximamente";
  whatsappButton.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M16.04 3.2A12.7 12.7 0 0 0 5.12 22.4L3.3 28.8l6.56-1.72A12.7 12.7 0 1 0 16.04 3.2Zm0 23.1a10.4 10.4 0 0 1-5.3-1.45l-.38-.23-3.9 1.02 1.04-3.8-.25-.4a10.4 10.4 0 1 1 8.79 4.86Zm5.72-7.8c-.31-.16-1.84-.91-2.13-1.02-.29-.1-.5-.16-.71.16-.21.31-.81 1.02-.99 1.23-.18.21-.36.24-.67.08-.31-.16-1.31-.48-2.5-1.53-.92-.82-1.54-1.83-1.72-2.14-.18-.31-.02-.48.14-.64.14-.14.31-.36.47-.54.16-.18.21-.31.31-.52.1-.21.05-.39-.03-.55-.08-.16-.71-1.7-.97-2.33-.25-.61-.51-.53-.71-.54l-.6-.01c-.21 0-.55.08-.84.39-.29.31-1.1 1.07-1.1 2.61s1.13 3.03 1.29 3.24c.16.21 2.22 3.39 5.38 4.75.75.32 1.33.51 1.79.65.75.24 1.43.2 1.97.12.6-.09 1.84-.75 2.1-1.48.26-.73.26-1.36.18-1.49-.08-.13-.29-.21-.6-.36Z"/></svg><span>WhatsApp</span>';
  whatsappButton.addEventListener("click", () => notify("El canal de WhatsApp estará disponible próximamente."));
  document.body.appendChild(whatsappButton);

  // Carey — asistente de orientación para huéspedes.
  const carey = document.createElement("section");
  carey.className = "carey-widget";
  carey.innerHTML = `
    <button class="floating-action floating-chat carey-launcher" type="button" aria-label="Abrir chat con Carey" aria-expanded="false">
      <span class="floating-action-icon carey-launcher-avatar" aria-hidden="true"><img src="1798824028739.jpg" alt=""></span>
      <span class="floating-action-label">Carey</span>
    </button>
    <section class="carey-panel" aria-label="Chat con Carey" aria-hidden="true">
      <header class="carey-head">
        <div class="carey-head-avatar" aria-hidden="true"><img src="1798824028739.jpg" alt=""></div>
        <div class="carey-head-copy"><strong>Carey</strong><span><i></i> Tu compañero de viaje</span></div>
        <button class="carey-close" type="button" aria-label="Cerrar chat">×</button>
      </header>
      <div class="carey-messages" aria-live="polite">
        <div class="carey-welcome">
          <span class="carey-time">AHORA</span>
          <p>¡Hola! Soy Carey 🐢<br>Qué gusto tenerte por aquí. Estoy para ayudarte a encontrar tu lugar ideal en Cancún.</p>
        </div>
        <div class="carey-quick-title">¿QUÉ TE GUSTARÍA HACER?</div>
        <div class="carey-quick-actions">
          <button type="button" data-carey="availability">Consultar disponibilidad <span>→</span></button>
          <button type="button" data-carey="hornos">Conocer Casa Hornos <span>→</span></button>
          <button type="button" data-carey="lima">Conocer Casa Lima <span>→</span></button>
          <button type="button" data-carey="reservation">Ayuda con mi reservación <span>→</span></button>
        </div>
      </div>
      <form class="carey-compose">
        <input type="text" maxlength="500" placeholder="Escribe tu mensaje..." aria-label="Escribe tu mensaje" autocomplete="off">
        <button type="submit" aria-label="Enviar mensaje">➤</button>
      </form>
      <div class="carey-footnote">Carey · Bienvenido a casa, bienvenido a Cancún</div>
    </section>`;
  document.body.appendChild(carey);

  const careyPanel = carey.querySelector(".carey-panel");
  const careyLauncher = carey.querySelector(".carey-launcher");
  const careyMessages = carey.querySelector(".carey-messages");
  const careyInput = carey.querySelector(".carey-compose input");
  const careySetOpen = (open) => {
    careyPanel.classList.toggle("is-open", open);
    careyPanel.setAttribute("aria-hidden", String(!open));
    careyLauncher.setAttribute("aria-expanded", String(open));
    if (open) setTimeout(() => careyInput.focus(), 180);
  };
  careyLauncher.addEventListener("click", () => careySetOpen(!careyPanel.classList.contains("is-open")));
  carey.querySelector(".carey-close").addEventListener("click", () => careySetOpen(false));

  const careyReply = (message, reply, link) => {
    const user = document.createElement("div");
    user.className = "carey-user-message";
    user.textContent = message;
    careyMessages.appendChild(user);
    const answer = document.createElement("div");
    answer.className = "carey-reply";
    answer.textContent = reply;
    careyMessages.appendChild(answer);
    if (link) {
      const anchor = document.createElement("a");
      anchor.className = "carey-inline-link";
      anchor.href = link;
      anchor.textContent = "Ver información";
      careyMessages.appendChild(anchor);
    }
    careyMessages.scrollTop = careyMessages.scrollHeight;
  };
  const careyOptions = {
    availability: ["Consultar disponibilidad", "¡Claro! Para revisar las fechas, abre nuestro buscador y selecciona la casa, llegada, salida y número de huéspedes.", "reservar.html"],
    hornos: ["Conocer Casa Hornos", "¡Vamos a conocer Hornos! Aquí encontrarás la información de esta propiedad y podrás consultar tu estancia.", "hornos.html"],
    lima: ["Conocer Casa Lima", "¡Vamos a conocer Lima! Aquí encontrarás la información de esta propiedad y podrás consultar tu estancia.", "lima.html"],
    reservation: ["Ayuda con mi reservación", "Con gusto te ayudo a orientarte. Cuéntame si quieres consultar una solicitud, modificar fechas o resolver una duda."]
  };
  carey.querySelectorAll("[data-carey]").forEach(button => button.addEventListener("click", () => {
    const option = careyOptions[button.dataset.carey];
    careyReply(option[0], option[1], option[2]);
  }));
  carey.querySelector(".carey-compose").addEventListener("submit", event => {
    event.preventDefault();
    const message = careyInput.value.trim();
    if (!message) return;
    careyReply(message, "¡Gracias por escribirme! Por ahora puedo orientarte sobre nuestras dos casas y el proceso de consulta. Elige una de las opciones de arriba para continuar.", null);
    careyInput.value = "";
  });
  // Public CMS: render only active content returned by the independent API.
  const loadPublishedContent = async () => {
    if (!API) return;
    const pages = {
      "home-hero": {
        title: document.querySelector(".hero-copy h1"),
        subtitle: document.querySelector(".hero-copy p"),
        image: document.querySelector(".hero-photo")
      },
      "experience": {
        title: document.querySelector(".experience-copy h2"),
        subtitle: document.querySelector(".experience-copy p"),
        body: document.querySelector(".host-section p"),
        image: document.querySelector(".experience-image")
      },
      "booking-info": {
        title: document.querySelector(".inner-hero h1"),
        subtitle: document.querySelector(".inner-hero p"),
        body: document.querySelector(".booking-warning")
      },
      "faq-intro": {
        title: document.querySelector(".inner-hero h1"),
        subtitle: document.querySelector(".inner-hero p")
      }
    };
    const pageKey = document.body.dataset.cmsPage;
    const keys = pageKey ? [pageKey] : Object.keys(pages);
    for (const key of keys) {
      const targets = pages[key];
      if (!targets) continue;
      try {
        const content = await api("/content/" + encodeURIComponent(key));
        if (targets.title && content.title) targets.title.textContent = content.title;
        if (targets.subtitle && content.subtitle) targets.subtitle.textContent = content.subtitle;
        if (targets.body && content.body) targets.body.textContent = content.body;
        if (targets.image && content.imageUrl) {
          try {
            const url = new URL(content.imageUrl, location.href);
            if (url.protocol === "https:" || url.protocol === "http:") {
              targets.image.style.backgroundImage = "url(" + JSON.stringify(url.href) + ")";
            }
          } catch (_) {}
        }
      } catch (error) {
        // Missing/unmigrated CMS content leaves the approved static copy visible.
        console.info("CMS no disponible para " + key + ":", error.message);
      }
    }
  };
  loadPublishedContent();

})();
