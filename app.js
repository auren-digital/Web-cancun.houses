(() => {
  const API = (window.CANCUN_HOUSES_API || document.querySelector('meta[name="cancun-houses-api"]')?.content || '').replace(/\/$/, '');
  const $ = (id) => document.getElementById(id);
  const form = $('availability-form'), propertySelect = $('property'), checkIn = $('check-in'), checkOut = $('check-out');
  const feedback = $('availability-feedback'), dialog = $('booking-dialog'), bookingForm = $('booking-form');
  const today = new Date(); const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0,10);
  checkIn.min = localToday; checkOut.min = localToday; $('year').textContent = new Date().getFullYear();
  checkIn.addEventListener('change', () => { checkOut.min = checkIn.value || localToday; if (checkOut.value && checkOut.value <= checkIn.value) checkOut.value = ''; });
  document.querySelector('.menu-toggle').addEventListener('click', (e) => { const open = document.querySelector('.nav').classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', String(open)); });
  document.querySelectorAll('.nav a').forEach(a => a.addEventListener('click', () => document.querySelector('.nav').classList.remove('open')));
  document.querySelectorAll('.choose-house,.house-photo').forEach(el => el.addEventListener('click', () => { const slug = el.dataset.property || el.closest('.house-card')?.dataset.slug; if (slug) propertySelect.value = slug; }));
  let properties = [];
  async function loadProperties() {
    if (!API) return;
    try {
      const response = await fetch(API + '/api/v1/properties');
      if (!response.ok) throw new Error('No se pudieron cargar las propiedades.');
      const payload = await response.json(); properties = payload.data || [];
      const bySlug = new Map(properties.map(p => [p.slug, p]));
      ['hornos','lima'].forEach(slug => {
        const p = bySlug.get(slug); const card = document.querySelector('[data-slug="' + slug + '"]');
        if (!p || !card) return;
        const name = card.querySelector('h3'); if (p.name) name.textContent = p.name;
        const description = card.querySelector('.house-description'); if (p.description) description.textContent = p.description;
        const image = card.querySelector('.house-photo'); if (p.coverImage || p.imageUrl) { image.style.backgroundImage = 'url("' + (p.coverImage || p.imageUrl) + '")'; image.querySelector('.photo-caption').textContent = 'Galería de la propiedad'; }
      });
      propertySelect.innerHTML = '<option value="">Elige Hornos o Lima</option>' + properties.map(p => '<option value="' + p.slug + '">' + p.name + '</option>').join('');
    } catch (error) { console.warn(error); }
  }
  function getSelectedProperty() { return properties.find(p => p.slug === propertySelect.value); }
  let selected = null;
  form.addEventListener('submit', async (event) => {
    event.preventDefault(); feedback.textContent = ''; feedback.classList.remove('error');
    if (!propertySelect.value) { feedback.textContent = 'Selecciona Hornos o Lima para continuar.'; return; }
    if (!checkIn.value || !checkOut.value || checkOut.value <= checkIn.value) { feedback.textContent = 'Selecciona fechas válidas. La salida debe ser posterior a la llegada.'; return; }
    const property = getSelectedProperty();
    if (!API || !property) { feedback.textContent = 'La consulta de disponibilidad estará disponible cuando se conecte la API y se registren las propiedades. Por ahora puedes explorar Hornos y Lima.'; return; }
    feedback.textContent = 'Consultando disponibilidad…';
    try {
      const params = new URLSearchParams({propertyId: property.id, checkIn: checkIn.value, checkOut: checkOut.value});
      const response = await fetch(API + '/api/v1/availability?' + params);
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.error?.message || 'No fue posible consultar las fechas.');
      if (!payload.data?.available) { feedback.textContent = 'Estas fechas no están disponibles para ' + property.name + '. Prueba con otras fechas.'; return; }
      selected = {property, checkIn: checkIn.value, checkOut: checkOut.value, guests: Number($('guests').value)};
      $('dialog-summary').textContent = property.name + ' · ' + selected.checkIn + ' al ' + selected.checkOut + ' · ' + selected.guests + ' huésped(es).';
      $('booking-feedback').textContent = ''; dialog.showModal();
    } catch (error) { feedback.textContent = error.message; feedback.classList.add('error'); }
  });
  bookingForm.addEventListener('submit', async (event) => {
    event.preventDefault(); const status = $('booking-feedback'); status.classList.remove('error');
    if (!selected) return;
    const submit = bookingForm.querySelector('button[type="submit"]'); submit.disabled = true; submit.textContent = 'Enviando…';
    const body = {propertyId:selected.property.id,guestName:$('guest-name').value.trim(),guestEmail:$('guest-email').value.trim(),guestPhone:$('guest-phone').value.trim(),guests:selected.guests,checkIn:selected.checkIn,checkOut:selected.checkOut,message:$('guest-message').value.trim()};
    try {
      const response = await fetch(API + '/api/v1/bookings',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.error?.message || 'No fue posible enviar la solicitud.');
      status.textContent = 'Solicitud recibida. Tu folio es ' + payload.data.folio + '. El equipo debe confirmar la reservación.';
      bookingForm.reset(); submit.style.display = 'none';
    } catch (error) { status.textContent = error.message; status.classList.add('error'); }
    finally { if (submit.style.display !== 'none') { submit.disabled = false; submit.innerHTML = 'Enviar solicitud <span>→</span>'; } }
  });
  document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  loadProperties();
})();