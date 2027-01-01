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
    menuButton.addEventListener("click", () => {
      const open = nav.classList.toggle("mobile-open");
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
      menuButton.textContent = open ? "×" : "☰";
    });
    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
      nav.classList.remove("mobile-open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Abrir menú");
      menuButton.textContent = "☰";
    }));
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

  // Floating contact shortcuts are visual placeholders until the integrations are enabled.
  const floatingActions = document.createElement("div");
  floatingActions.className = "floating-actions";
  floatingActions.setAttribute("aria-label","Accesos rápidos");
  floatingActions.innerHTML = `
    <button class="floating-action floating-chat" type="button" aria-label="Chat de ayuda, próximamente" title="Chat de ayuda · Próximamente"><span class="floating-action-icon" aria-hidden="true">✦</span><span class="floating-action-label">Chat</span></button>
    <button class="floating-action floating-whatsapp" type="button" aria-label="WhatsApp, próximamente" title="WhatsApp · Próximamente"><svg viewBox="0 0 24 24" aria-hidden="true"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.198-.347.223-.644.075-.297-.149-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.297-.497.099-.198.05-.371-.025-.52-.074-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.67-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.095 3.2 5.076 4.487.709.306 1.262.489 1.693.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347M12.05 2C6.477 2 1.94 6.536 1.94 12.11c0 1.78.465 3.45 1.277 4.9L2 22l5.13-1.196a10.06 10.06 0 0 0 4.92 1.285h.004c5.572 0 10.108-4.536 10.108-10.109 0-2.7-1.05-5.238-2.96-7.147A10.04 10.04 0 0 0 12.05 2"/></svg></svg><span class="floating-action-label">WhatsApp</span></button>`;
  document.body.appendChild(floatingActions);
})();
