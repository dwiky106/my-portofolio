// portofolio/js/portfolio-data.js
import { fetchProfile, fetchList } from './firebase-public.js';

// Mencegah data dari database disisipkan sebagai HTML
const esc = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

// Isi semua elemen yang punya data-field="..."
function setField(field, value) {
  if (!value) return;
  document.querySelectorAll(`[data-field="${field}"]`).forEach((el) => {
    el.textContent = value;
  });
}

async function renderProfile() {
  const p = await fetchProfile();
  if (!p) return;

  setField('greeting', p.greeting);
  setField('name', p.name);
  setField('heroDesc', p.heroDesc);

  // Peran dipisah dengan ";" atau baris baru
  if (p.roles && window.setTypewriterRoles) {
    const list = p.roles
      .split(/[;\n]/)
      .map((s) => s.trim())
      .filter(Boolean);
    window.setTypewriterRoles(list);
  }
}

function safeUrl(url) {
  try {
    const u = new URL(url);
    return ['http:', 'https:'].includes(u.protocol) ? u.href : '';
  } catch {
    return '';
  }
}

async function renderEducation() {
  const items = await fetchList('education');
  const container = document.getElementById('eduList');
  if (!container) {
    console.warn('Elemen #eduList tidak ditemukan di index.html');
    return;
  }
  if (items.length === 0) return;

  container.innerHTML = items.map((i) => {
    const link = safeUrl(i.pddiktiUrl);
    return `
      <div class="edu-card">
        <div class="edu-icon">🎓</div>
        <div class="edu-body">
          <h4>${esc(i.institution)}</h4>
          <p class="edu-degree">${esc(i.degree)}</p>
          <div class="edu-meta">
            ${i.year ? `<span>${esc(i.year)}</span>` : ''}
            ${i.ipk ? `<span>IPK ${esc(i.ipk)}</span>` : ''}
          </div>
          ${i.description ? `<p class="edu-desc">${esc(i.description)}</p>` : ''}
          ${link ? `<a class="btn-outline edu-link" href="${esc(link)}" target="_blank" rel="noopener">Lihat di PDDikti ↗</a>` : ''}
        </div>
      </div>
    `;
  }).join('');
}

async function renderSkills() {
  const items = await fetchList('skills');
  const container = document.getElementById('skillList');
  if (!container || items.length === 0) return;

  container.innerHTML = items
    .map((i) => `<li>${esc(i.name)}</li>`)
    .join('');
}

async function renderExperience() {
  const items = await fetchList('experience');
  const container = document.getElementById('expList');
  if (!container || items.length === 0) return;

  const sorted = [...items].sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));

  // Data baru: satu dokumen = satu perusahaan dengan array roles.
  // Data lama: satu dokumen = satu jabatan, digabung per perusahaan.
  const companies = [];
  const legacy = new Map();
  sorted.forEach((i) => {
    if (Array.isArray(i.roles)) {
      companies.push(i);
      return;
    }
    const key = `${i.company}|${i.brand || ''}|${i.period || ''}`;
    if (!legacy.has(key)) {
      const c = { ...i, roles: [] };
      legacy.set(key, c);
      companies.push(c);
    }
    legacy.get(key).roles.push({
      role: i.role,
      rolePeriod: i.rolePeriod,
      description: i.description || i.points,
    });
  });

  container.innerHTML = companies.map((c) => {
    const roles = (c.roles || []).filter((r) => r.role || r.description);

    const roleHtml = roles.map((r, idx) => {
      const lines = (r.description || '')
        .split('\n').map((s) => s.trim()).filter(Boolean);
      const title = esc(r.role || 'Pengalaman kerja');
      const sub = r.rolePeriod ? `<small>${esc(r.rolePeriod)}</small>` : '';

      if (!lines.length) {
        return `<div class="role role-empty"><span>${title}</span>${sub}</div>`;
      }
      return `
        <details class="role"${idx === 0 ? ' open' : ''}>
          <summary><span>${title}</span>${sub}</summary>
          <ul>${lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
        </details>`;
    }).join('');

    return `
      <div class="timeline-item reveal">
        <div class="timeline-dot"></div>
        <div class="timeline-card">
          <div class="timeline-head">
            <div>
              <h3>${esc(c.company)}</h3>
              ${c.brand ? `<span class="company">${esc(c.brand)}</span>` : ''}
            </div>
            ${c.period ? `<span class="period">${esc(c.period)}</span>` : ''}
          </div>
          ${roleHtml}
        </div>
      </div>`;
  }).join('');

  // Pasang observer untuk kartu .reveal yang baru dirender
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('show');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  container.querySelectorAll('.reveal').forEach((el) => io.observe(el));
}

let projectsCache = [];

async function renderProjects() {
  const items = await fetchList('projects');
  const grid = document.getElementById('projectGrid');
  if (!grid || items.length === 0) return;

  projectsCache = [...items].sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));

  grid.innerHTML = projectsCache.map((p, i) => {
    const cover = (p.images || [])[0] || '';
    return `
      <article class="project-card reveal">
        ${cover ? `<img class="project-cover" src="${esc(cover)}" alt="${esc(p.title)}" loading="lazy" />` : ''}
        <div class="project-body">
          <h3>${esc(p.title)}</h3>
          <p class="project-desc">${esc(p.description)}</p>
          ${(p.highlights || []).length ? `
            <ul class="project-highlights">
              ${p.highlights.slice(0, 3).map((h) => `<li>${esc(h)}</li>`).join('')}
            </ul>` : ''}
          ${(p.tags || []).length ? `
            <div class="project-tags">
              ${p.tags.map((t) => `<span>${esc(t)}</span>`).join('')}
            </div>` : ''}
          <button class="btn btn-outline project-more" data-idx="${i}">Lihat Selengkapnya</button>
        </div>
      </article>`;
  }).join('');

  grid.querySelectorAll('.project-more').forEach((btn) => {
    btn.addEventListener('click', () => openProject(Number(btn.dataset.idx)));
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('show');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  grid.querySelectorAll('.reveal').forEach((el) => io.observe(el));
}

function openProject(i) {
  const p = projectsCache[i];
  if (!p) return;
  const link = safeUrl(p.link);

  document.getElementById('modalBody').innerHTML = `
    <h2>${esc(p.title)}</h2>
    <div class="modal-gallery">
      ${(p.images || []).map((src) => `<img src="${esc(src)}" alt="${esc(p.title)}" loading="lazy" />`).join('')}
    </div>
    <p class="modal-desc">${esc(p.description)}</p>
    ${(p.highlights || []).length ? `
      <h4>Fitur & Keahlian</h4>
      <ul>${p.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>` : ''}
    ${(p.tags || []).length ? `
      <div class="project-tags">${p.tags.map((t) => `<span>${esc(t)}</span>`).join('')}</div>` : ''}
    ${link ? `<a class="btn btn-primary" href="${esc(link)}" target="_blank" rel="noopener">Kunjungi Proyek ↗</a>` : ''}
  `;

  document.getElementById('projModal').hidden = false;
  document.body.style.overflow = 'hidden';
}

function closeProject() {
  document.getElementById('projModal').hidden = true;
  document.body.style.overflow = '';
}

document.querySelectorAll('#projModal [data-close]').forEach((el) =>
  el.addEventListener('click', closeProject)
);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeProject();
});

// Jalankan semua. Jika Firebase gagal, halaman tetap tampil dengan konten statis.
(async () => {
  try {
    await Promise.all([
  renderProfile(),
  renderEducation(),
  renderSkills(),
  renderExperience(),
  renderProjects(),
]);
  } catch (err) {
    console.error('Gagal memuat data portofolio:', err);
  }
})();