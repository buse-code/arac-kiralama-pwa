const TOKEN_KEY = 'bmb315_jwt_token';
const USER_KEY = 'bmb315_user';
const CACHE_LIST_KEY = 'bmb315_last_vehicles_list';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function getUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
  } catch {
    return null;
  }
}

function setAuthSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

function clearAuthSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

function saveLastVehiclesList(payload) {
  try {
    localStorage.setItem(CACHE_LIST_KEY, JSON.stringify({
      savedAt: new Date().toISOString(),
      payload
    }));
  } catch {
    // Depolama kotası aşılırsa sessizce geç
  }
}

function loadLastVehiclesList() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_LIST_KEY) || 'null');
  } catch {
    return null;
  }
}

async function apiRequest(url, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };
  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || 'İstek başarısız oldu');
    error.status = response.status;
    error.details = data.errors || null;
    throw error;
  }

  return data;
}

function renderNavbar(activePage) {
  const user = getUser();
  const canManage = user && (user.role === 'admin' || user.role === 'staff');

  const navHtml = `
    <header class="topbar">
      <div class="topbar-inner">
        <a class="brand" href="/index.html">Araç Kiralama PWA</a>
        <nav class="nav-links" aria-label="Ana Menü">
          <a href="/index.html" class="${activePage === 'list' ? 'active' : ''}">Araç Listesi</a>
          ${canManage ? `<a href="/form.html" class="${activePage === 'form' ? 'active' : ''}">Araç Ekle</a>` : ''}
          ${
            user
              ? `<span class="meta" style="margin:0 0.25rem;">${escapeHtml(user.full_name)} (${escapeHtml(user.role)})</span>
                 <button type="button" id="logoutBtn">Çıkış</button>`
              : `<a href="/login.html" class="${activePage === 'login' ? 'active' : ''}">Giriş / Kayıt</a>`
          }
        </nav>
      </div>
    </header>
  `;

  document.body.insertAdjacentHTML('afterbegin', navHtml);

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      clearAuthSession();
      window.location.href = '/login.html';
    });
  }

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch((err) => {
        console.error('Service Worker kaydı başarısız:', err);
      });
    });
  }
}

function bindOfflineBanner(bannerId = 'offlineBanner') {
  const banner = document.getElementById(bannerId);
  if (!banner) return;

  function updateStatus() {
    if (!navigator.onLine) {
      banner.classList.add('visible');
    } else {
      banner.classList.remove('visible');
    }
  }

  window.addEventListener('online', updateStatus);
  window.addEventListener('offline', updateStatus);
  updateStatus();
}