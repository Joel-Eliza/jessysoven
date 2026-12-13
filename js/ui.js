import { brand } from './config.js';

document.querySelectorAll('[data-whatsapp]').forEach((node) => { node.href = brand.whatsApp; });
document.querySelectorAll('[data-phone]').forEach((node) => {
  node.href = brand.phoneTel;
  node.setAttribute('aria-label', `Call ${brand.phone}`);
});
document.querySelectorAll('[data-instagram]').forEach((node) => { node.href = brand.instagram; });

const credit = document.querySelector('[data-credit]');
if (credit) {
  credit.textContent = brand.creditText;
  credit.href = brand.creditLink;
}

document.querySelector('#schema-json').textContent = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'Bakery',
  name: brand.name,
  slogan: brand.tagline,
  description: brand.description,
  telephone: brand.phone,
  address: { '@type': 'PostalAddress', addressLocality: brand.city, addressCountry: 'IN' },
  founder: brand.bakerFull,
  sameAs: [brand.instagram],
  servesCuisine: ['Brownies', 'Millet bakes', 'Celebration cakes', 'Cookies']
});

const topbar = document.querySelector('[data-topbar]');
const lightSections = [...document.querySelectorAll('.cream, .caramel')];
const updateNavTone = () => {
  const y = window.scrollY + 44;
  topbar.classList.toggle('is-light', lightSections.some((section) => y >= section.offsetTop && y < section.offsetTop + section.offsetHeight));
};
updateNavTone();
window.addEventListener('scroll', updateNavTone, { passive: true });
window.addEventListener('resize', updateNavTone);
