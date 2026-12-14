'use strict';

const destinationCards = [...document.querySelectorAll('.destination-card')];
const searchForm = document.getElementById('searchForm');
const destinationInput = document.getElementById('destinationInput');
const categoryInput = document.getElementById('categoryInput');
const durationInput = document.getElementById('durationInput');
const budgetInput = document.getElementById('budgetInput');
const resultsCount = document.getElementById('resultsCount');
const emptyState = document.getElementById('emptyState');
const resetFilters = document.getElementById('resetFilters');
const tripDialog = document.getElementById('tripDialog');
const toast = document.getElementById('toast');
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('show'), 3200);
}

function matchesBudget(cardBudget, selectedBudget) {
  return selectedBudget === 'all' || cardBudget === selectedBudget;
}

function applyFilters(event) {
  if (event) event.preventDefault();
  const destination = destinationInput.value.trim().toLocaleLowerCase('pt-BR');
  const category = categoryInput.value;
  const duration = durationInput.value;
  const budget = budgetInput.value;
  let visible = 0;

  destinationCards.forEach((card) => {
    const name = (card.dataset.name || '').toLocaleLowerCase('pt-BR');
    const location = (card.dataset.location || '').toLocaleLowerCase('pt-BR');
    const categories = (card.dataset.category || '').split(' ');
    const matchesDestination = !destination || name.includes(destination) || location.includes(destination);
    const matchesCategory = category === 'all' || categories.includes(category);
    const matchesDuration = duration === 'all' || card.dataset.duration === duration;
    const matchesPrice = matchesBudget(card.dataset.budget, budget);
    const show = matchesDestination && matchesCategory && matchesDuration && matchesPrice;
    card.hidden = !show;
    if (show) visible += 1;
  });

  resultsCount.textContent = `${String(visible).padStart(2, '0')} ${visible === 1 ? 'experiência' : 'experiências'}`;
  emptyState.hidden = visible !== 0;
  document.getElementById('destinos').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

searchForm.addEventListener('submit', applyFilters);
resetFilters.addEventListener('click', () => {
  searchForm.reset();
  applyFilters();
  showToast('Filtros limpos. Todos os destinos estão visíveis.');
});

// Abre uma janela com as informações do destino selecionado.
destinationCards.forEach((card) => {
  const detailsButton = card.querySelector('.details-button');
  detailsButton.addEventListener('click', () => {
    document.getElementById('dialogTitle').textContent = card.querySelector('h3').textContent;
    document.getElementById('dialogLocation').textContent = card.dataset.location;
    document.getElementById('dialogDescription').textContent = card.dataset.description;
    tripDialog.showModal();
  });
});

document.getElementById('dialogClose').addEventListener('click', () => tripDialog.close());
tripDialog.addEventListener('click', (event) => {
  if (event.target === tripDialog) tripDialog.close();
});
document.getElementById('dialogAction').addEventListener('click', () => {
  tripDialog.close();
  showToast('Legal! Este projeto é demonstrativo e não faz reservas reais.');
});

// Carrossel de experiências: desloca os cartões e atualiza o indicador.
const experienceTrack = document.getElementById('experienceTrack');
const experienceCards = [...experienceTrack.querySelectorAll('.experience-card')];
const carouselCount = document.getElementById('carouselCount');
let activeExperience = 0;

function updateCarousel() {
  const card = experienceCards[0];
  const gap = Number.parseFloat(getComputedStyle(experienceTrack).columnGap) || 15;
  const cardWidth = card.getBoundingClientRect().width + gap;
  const maxIndex = Math.max(0, experienceCards.length - 1);
  activeExperience = Math.min(Math.max(activeExperience, 0), maxIndex);
  experienceTrack.style.transform = `translateX(${-activeExperience * cardWidth}px)`;
  carouselCount.textContent = `${String(activeExperience + 1).padStart(2, '0')} — ${String(experienceCards.length).padStart(2, '0')}`;
}

document.getElementById('carouselNext').addEventListener('click', () => {
  activeExperience = (activeExperience + 1) % experienceCards.length;
  updateCarousel();
});
document.getElementById('carouselPrev').addEventListener('click', () => {
  activeExperience = (activeExperience - 1 + experienceCards.length) % experienceCards.length;
  updateCarousel();
});
window.addEventListener('resize', updateCarousel);

// Menu compacto para telas pequenas.
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');
menuToggle.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
});
navLinks.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Abrir menu');
  });
});

// Formulário demonstrativo de newsletter: valida o e-mail no navegador, sem enviar dados.
document.getElementById('newsletterForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const email = document.getElementById('emailInput');
  if (!email.checkValidity()) {
    email.reportValidity();
    return;
  }
  showToast('Inscrição demonstrativa concluída. Nenhum e-mail foi enviado.');
  email.value = '';
});

document.getElementById('year').textContent = new Date().getFullYear();
updateCarousel();
