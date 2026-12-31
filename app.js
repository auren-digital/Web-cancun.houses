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