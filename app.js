(() => {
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

  const search = document.getElementById("search-form");
  if (search) {
    const arrival = document.getElementById("checkin");
    const departure = document.getElementById("checkout");
    const today = new Date();
    const minDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    arrival.min = minDate; departure.min = minDate;
    arrival.addEventListener("change", () => {
      departure.min = arrival.value || minDate;
      if (departure.value && departure.value <= arrival.value) departure.value = "";
    });
    search.addEventListener("submit", event => {
      event.preventDefault();
      const property = document.getElementById("property").value;
      const checkin = arrival.value, checkout = departure.value;
      const guests = document.getElementById("guests").value;
      const toast = document.getElementById("toast");
      const notify = message => {
        toast.textContent = message; toast.classList.add("show");
        window.clearTimeout(window.__toastTimer);
        window.__toastTimer = window.setTimeout(() => toast.classList.remove("show"), 3200);
      };
      if (!property) { notify("Selecciona Hornos o Lima."); return; }
      if (!checkin || !checkout) { notify("Selecciona llegada y salida."); return; }
      if (checkout <= checkin) { notify("La salida debe ser posterior a la llegada."); return; }
      const params = new URLSearchParams({ propiedad: property, llegada: checkin, salida: checkout, huespedes: guests });
      window.location.href = "reservar.html?" + params.toString();
    });
  }

  const reserveForm = document.getElementById("reserve-form");
  if (reserveForm) {
    const params = new URLSearchParams(window.location.search);
    const prop = document.getElementById("reserve-property");
    const checkin = document.getElementById("reserve-checkin");
    const checkout = document.getElementById("reserve-checkout");
    const guests = document.getElementById("reserve-guests");
    if (params.has("propiedad")) prop.value = params.get("propiedad");
    if (params.has("llegada")) checkin.value = params.get("llegada");
    if (params.has("salida")) checkout.value = params.get("salida");
    if (params.has("huespedes")) guests.value = params.get("huespedes");
    const today = new Date();
    const minDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    checkin.min = minDate; checkout.min = checkin.value || minDate;
    checkin.addEventListener("change", () => {
      checkout.min = checkin.value || minDate;
      if (checkout.value && checkout.value <= checkin.value) checkout.value = "";
    });
    reserveForm.addEventListener("submit", event => {
      event.preventDefault();
      if (!prop.value || !checkin.value || !checkout.value || checkout.value <= checkin.value) {
        document.getElementById("reserve-result").textContent = "Revisa la propiedad y las fechas. La salida debe ser posterior a la llegada.";
        document.getElementById("reserve-result").hidden = false;
        return;
      }
      const name = prop.value === "hornos" ? "Hornos" : "Lima";
      const result = document.getElementById("reserve-result");
      result.innerHTML = "";
      const heading = document.createElement("h3"); heading.textContent = "Consulta preparada";
      const detail = document.createElement("p");
      detail.textContent = name + " · " + checkin.value + " al " + checkout.value + " · " + guests.value + " huésped(es)";
      const warning = document.createElement("small");
      warning.textContent = "Todavía no se ha consultado disponibilidad. Esta plataforma no ha enviado una reserva ni procesado un pago.";
      result.append(heading, detail, warning); result.hidden = false;
    });
  }
})();

  // Accesos flotantes de contacto (preparados visualmente; integraciones pendientes).
  const floatingActions = document.createElement("div");
  floatingActions.className = "floating-actions";
  floatingActions.setAttribute("aria-label", "Accesos rápidos");
  floatingActions.innerHTML = `
    <button class="floating-action floating-chat" type="button" aria-label="Chat de ayuda, próximamente" title="Chat de ayuda · Próximamente">
      <span class="floating-action-icon" aria-hidden="true">✦</span>
      <span class="floating-action-label">Chat</span>
    </button>
    <button class="floating-action floating-whatsapp" type="button" aria-label="WhatsApp, próximamente" title="WhatsApp · Próximamente">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.1 3.9A11.8 11.8 0 0 0 1.6 18.1L0 24l6-1.6A11.8 11.8 0 0 0 20.1 3.9ZM12 21a9.1 9.1 0 0 1-4.6-1.2l-.3-.2-3.5.9.9-3.4-.2-.4A9.1 9.1 0 1 1 12 21Zm5-6.8c-.3-.2-1.8-.9-2.1-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1a7.5 7.5 0 0 1-2.2-1.4 8.3 8.3 0 0 1-1.5-1.9c-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.4.3-.6s0-.4 0-.6-.7-1.7-1-2.3c-.2-.5-.5-.5-.7-.5H7.4c-.2 0-.6.1-.9.4s-1.2 1.2-1.2 2.8 1.2 3.2 1.4 3.4a10.8 10.8 0 0 0 4.2 3.7c.6.3 1.1.5 1.5.6.6.2 1.2.2 1.7.1.5-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4s-.2-.2-.5-.3Z"/></svg>
      <span class="floating-action-label">WhatsApp</span>
    </button>`;
  document.body.appendChild(floatingActions);
