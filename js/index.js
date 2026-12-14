document.addEventListener('DOMContentLoaded', () => {
  const track = document.querySelector('.slides-track');
  if (!track) return;

  const slides = Array.from(track.children);
  const prevBtn = document.querySelector('.flecha-prev');
  const nextBtn = document.querySelector('.flecha-next');
  const dotsContainer = document.querySelector('.carrusel-dots');
  let currentIndex = 0;

  slides.forEach((_, index) => {
    const dot = document.createElement('button');
    dot.classList.add('dot-btn');
    if (index === 0) dot.classList.add('active');
    dot.setAttribute('aria-label', `Ir a opinión ${index + 1}`);
    dot.addEventListener('click', () => goToSlide(index));
    dotsContainer.appendChild(dot);
  });

  const dots = Array.from(dotsContainer.children);

  function goToSlide(index) {
    currentIndex = index;
    track.style.transform = `translateX(-${currentIndex * 100}%)`;
    dots.forEach((d, i) => d.classList.toggle('active', i === currentIndex));
  }

  nextBtn?.addEventListener('click', () => {
    goToSlide((currentIndex + 1) % slides.length);
  });

  prevBtn?.addEventListener('click', () => {
    goToSlide((currentIndex - 1 + slides.length) % slides.length);
  });
});