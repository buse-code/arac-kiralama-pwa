document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('filterForm');
  const grid = document.getElementById('vehicleGrid');
  const feedback = document.getElementById('feedbackBox');
  if (!form || !grid) return;
  async function loadVehicles() {
    try {
      const data = await apiRequest('/vehicles');
      const items = Array.isArray(data) ? data : (data.data || data.vehicles || []);
      if (!items.length) {
        grid.innerHTML = '<p class="meta">Gosterilecek arac kaydi bulunamadi.</p>';
        return;
      }
      grid.innerHTML = items.map((v) => '<article class="card"><h2 style="font-size:1.05rem;margin:0 0 0.4rem;">' + (v.brand || '') + ' ' + (v.model || '') + ' (' + (v.year || '') + ')</h2><p class="meta" style="margin:0 0 0.5rem;">Plaka: ' + (v.plate || '-') + ' - Durum: ' + (v.status || '-') + '</p><p style="margin:0 0 0.75rem;font-weight:600;">' + (v.daily_rate ? (v.daily_rate + ' TL / gun') : '') + '</p><a href="/detail.html?id=' + v.id + '" class="btn btn-outline">Detay</a></article>').join('');
    } catch (err) {
      if (feedback) feedback.innerHTML = '<p class="meta">' + err.message + '</p>';
    }
  }
  form.addEventListener('submit', (e) => { e.preventDefault(); loadVehicles(); });
  loadVehicles();
});
