import { fetchList, fetchProfile } from './firebase-public.js';

const icons = {
  email: 'fa-solid fa-envelope',
  whatsapp: 'fa-brands fa-whatsapp',
  linkedin: 'fa-brands fa-linkedin',
  instagram: 'fa-brands fa-instagram',
};

const titles = {
  email: 'E-mail',
  whatsapp: 'WhatsApp',
  linkedin: 'LinkedIn',
  instagram: 'Instagram',
};

const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));

const dialog = document.getElementById('contactDialog');
const dialogTitle = document.getElementById('dialogTitle');
const dialogValue = document.getElementById('dialogValue');
const dialogCopy = document.getElementById('dialogCopy');
let currentValue = '';

document.getElementById('dialogClose').addEventListener('click', () => dialog.close());

dialogCopy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(currentValue);
    dialogCopy.textContent = 'Tersalin ✔';
  } catch {
    dialogCopy.textContent = 'Gagal menyalin';
  }
});

function openDialog(type, value) {
  currentValue = value;
  dialogTitle.textContent = titles[type] || type;
  dialogValue.textContent = value;
  dialogCopy.textContent = 'Salin';
  dialog.showModal();
}

async function renderContacts() {
  const wrap = document.getElementById('contactLinks');

  let items;
  try {
    items = await fetchList('contacts');
  } catch (err) {
    console.error('Gagal memuat kontak:', err);
    wrap.innerHTML = '<p>Kontak belum bisa dimuat.</p>';
    return;
  }

  wrap.innerHTML = items.map((c) => {
    const label = titles[c.type] || c.type;
    const icon = `<span class="contact-icon"><i class="${icons[c.type] || 'fa-solid fa-link'}" aria-hidden="true"></i></span>`;
    const text = `<span class="contact-label">${esc(label)}</span>`;

    if (c.type === 'email' || c.type === 'whatsapp') {
      return `<button type="button" class="contact-item" data-type="${esc(c.type)}" data-value="${esc(c.value)}" aria-label="${esc(label)}">${icon}${text}</button>`;
    }
    return `<a class="contact-item" href="${esc(c.value)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(label)}">${icon}${text}</a>`;
  }).join('');

  wrap.querySelectorAll('button[data-type]').forEach((btn) => {
    btn.addEventListener('click', () => openDialog(btn.dataset.type, btn.dataset.value));
  });
}

renderContacts();

// ===== Foto profil dari CMS =====
async function renderAvatar() {
  try {
    const profile = await fetchProfile();
    if (profile?.photo) {
      const avatar = document.getElementById('avatar');
      if (avatar) avatar.src = profile.photo;
    }
  } catch (err) {
    console.error('Gagal memuat foto profil:', err);
  }
}

renderAvatar();
