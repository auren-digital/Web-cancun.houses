(() => {
  const toast = document.getElementById("toast");
  const property = document.getElementById("property");
  const arrival = document.getElementById("checkin");
  const departure = document.getElementById("checkout");
  const guests = document.getElementById("guests");
  const form = document.getElementById("search-form");
  const menuButton = document.querySelector(".mobile-menu");
  const nav = document.querySelector(".main-nav");
  let toastTimer;

  function notify(message) {
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 3600);
  }

  const now = new Date();
  const localToday = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  arrival.min = localToday;
  departure.min = localToday;

  arrival.addEventListener("change", () => {
    departure.min = arrival.value || localToday;
    if (departure.value && departure.value <= arrival.value) departure.value = "";
  });

  document.querySelectorAll(".property-link").forEach(link => {
    link.addEventListener("click", () => {
      property.value = link.dataset.property;
      property.dispatchEvent(new Event("change", { bubbles: true }));
    });
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    if (!property.value) {
      property.focus();
      notify("Selecciona primero Hornos o Lima.");
      return;
    }
    if (!arrival.value || !departure.value) {
      (arrival.value ? departure : arrival).focus();
      notify("Indica las fechas de llegada y salida.");
      return;
    }
    if (departure.value <= arrival.value) {
      departure.focus();
      notify("La salida debe ser posterior a la llegada.");
      return;
    }

    const houseName = property.value === "hornos" ? "Hornos" : "Lima";
    const dateFormat = value => new Date(value + "T12:00:00").toLocaleDateString("es-MX", { day: "numeric", month: "long", year: "numeric" });
    const summary = document.getElementById("search-summary");
    summary.innerHTML = "";
    const title = document.createElement("h3");
    title.textContent = "Tu consulta está preparada";
    const details = document.createElement("p");
    details.textContent = houseName + " · " + dateFormat(arrival.value) + " al " + dateFormat(departure.value) + " · " + guests.value + (guests.value === "1" ? " huésped" : " huéspedes");
    const note = document.createElement("small");
    note.textContent = "Estas fechas aún no están verificadas. La disponibilidad y las condiciones deben confirmarse directamente antes de reservar.";
    summary.append(title, details, note);
    summary.hidden = false;
    summary.scrollIntoView({ behavior: "smooth", block: "center" });
  });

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
  document.querySelectorAll('a[href="#search-form"]').forEach(link => link.addEventListener("click", () => {
    if (link.dataset.property) property.value = link.dataset.property;
  }));
})();