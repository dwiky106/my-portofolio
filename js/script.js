// ===== Tahun footer =====
document.getElementById('year').textContent = new Date().getFullYear();

// ===== Toggle menu mobile =====
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

navToggle.addEventListener('click', () => {
  navLinks.classList.toggle('open');
});

// Tutup menu saat link diklik
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => navLinks.classList.remove('open'));
});

// ===== Render proyek (dummy data — nanti dari Firebase) =====
const projects = [
  {
    title: 'Dashboard Admin',
    desc: 'Dashboard interaktif dengan chart dan data real-time.',
    images: [
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&q=80',
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&q=80',
      'https://images.unsplash.com/photo-1551434678-e076c223a692?w=600&q=80'
    ],
    tags: ['JavaScript', 'Chart.js', 'Firebase']
  },
  {
    title: 'E-Commerce Mini',
    desc: 'Toko online sederhana dengan keranjang dan checkout.',
    images: [
      'https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=600&q=80',
      'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600&q=80'
    ],
    tags: ['HTML', 'CSS', 'Supabase']
  },
  {
    title: 'Aplikasi Catatan',
    desc: 'Catatan dengan autentikasi dan sinkronisasi cloud.',
    images: [
      'https://images.unsplash.com/photo-1517842645767-c639042777db?w=600&q=80',
      'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=600&q=80'
    ],
    tags: ['Firebase Auth', 'Firestore']
  }
];

function renderProjects(items) {
  const grid = document.getElementById('projectGrid');
  grid.innerHTML = items.map(p => `
    <article class="project-card">
      <div class="stack" data-stack>
        ${p.images.map((src, i) => `
          <img class="stack-img" src="${src}" alt="${p.title} ${i + 1}"
               loading="lazy" style="--i:${i}" />
        `).join('')}
        <div class="stack-nav">
          <button class="stack-btn" data-dir="up" aria-label="Gambar berikutnya">▲</button>
          <button class="stack-btn" data-dir="down" aria-label="Gambar sebelumnya">▼</button>
        </div>
        <span class="stack-count">1 / ${p.images.length}</span>
      </div>
      <div class="project-body">
        <h3>${p.title}</h3>
        <p>${p.desc}</p>
        <div class="project-tags">
          ${p.tags.map(t => `<span>${t}</span>`).join('')}
        </div>
      </div>
    </article>
  `).join('');

  initStacks();
}

// ===== Logika slider bertumpuk =====
// ===== Slider bertumpuk otomatis (loop) =====
function initStacks() {
  document.querySelectorAll('[data-stack]').forEach(stack => {
    const imgs = [...stack.querySelectorAll('.stack-img')];
    const counter = stack.querySelector('.stack-count');
    const total = imgs.length;
    let current = 0;
    let timer = null;
    let paused = false;

    function update() {
      imgs.forEach((img, i) => {
        // Hitung posisi relatif dari gambar aktif (0 = aktif, 1 = berikutnya, dst)
        const offset = (i - current + total) % total;
        img.style.setProperty('--i', offset);
        img.classList.toggle('is-active', offset === 0);
        img.classList.toggle('is-next', offset === 1);
        img.style.zIndex = total - offset;
      });
      counter.textContent = `${current + 1} / ${total}`;
    }

    function next() {
      current = (current + 1) % total;
      update();
    }

    function prev() {
      current = (current - 1 + total) % total;
      update();
    }

    function startAuto() {
      stopAuto();
      timer = setInterval(() => {
        if (!paused) next();
      }, 2500);
    }

    function stopAuto() {
      clearInterval(timer);
    }

    // Jeda saat kursor di atas kartu, lanjut saat keluar
    stack.addEventListener('mouseenter', () => paused = true);
    stack.addEventListener('mouseleave', () => paused = false);

    // Tombol panah tetap bisa dipakai
    stack.querySelector('[data-dir="up"]').addEventListener('click', () => { next(); startAuto(); });
    stack.querySelector('[data-dir="down"]').addEventListener('click', () => { prev(); startAuto(); });

    // Swipe / geser
    let startY = null;
    stack.addEventListener('touchstart', e => startY = e.touches[0].clientY, { passive: true });
    stack.addEventListener('touchend', e => {
      if (startY === null) return;
      const dy = startY - e.changedTouches[0].clientY;
      if (dy > 40) next();
      else if (dy < -40) prev();
      startY = null;
      startAuto();
    });

    // Scroll mouse wheel
    stack.addEventListener('wheel', e => {
      if (Math.abs(e.deltaY) < 20) return;
      e.preventDefault();
      e.deltaY < 0 ? next() : prev();
      startAuto();
    }, { passive: false });

    update();
    startAuto();
  });
}

renderProjects(projects);

// ===== Form kontak (nanti → Firebase) =====
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    alert('Pesan tersimpan (placeholder). Nanti diintegrasikan dengan Firebase.');
    e.target.reset();
  });
}

// ===== Typewriter untuk role =====
// ===== Typewriter untuk role =====
const defaultRoles = [
  'Frontend Developer',
  'UI Enthusiast',
  'JavaScript Lover',
  'Web Builder'
];

const typeEl = document.getElementById('typewriter');
let roles = defaultRoles;
let roleIndex = 0;
let charIndex = 0;
let deleting = false;
let typeTimer = null;

function typeLoop() {
  const current = roles[roleIndex];

  if (!deleting) {
    typeEl.textContent = current.slice(0, charIndex + 1);
    charIndex++;
    if (charIndex === current.length) {
      deleting = true;
      typeTimer = setTimeout(typeLoop, 1400);
      return;
    }
    typeTimer = setTimeout(typeLoop, 70);
  } else {
    typeEl.textContent = current.slice(0, charIndex - 1);
    charIndex--;
    if (charIndex === 0) {
      deleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
    }
    typeTimer = setTimeout(typeLoop, 40);
  }
}

// Dipanggil dari portfolio-data.js saat data Firestore sudah tersedia
window.setTypewriterRoles = (list) => {
  if (!typeEl || !list || list.length === 0) return;
  clearTimeout(typeTimer);
  roles = list;
  roleIndex = 0;
  charIndex = 0;
  deleting = false;
  typeLoop();
};

if (typeEl) window.setTypewriterRoles(defaultRoles);

// ===== Reveal saat di-scroll =====
const revealEls = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('show');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

revealEls.forEach(el => revealObserver.observe(el));

