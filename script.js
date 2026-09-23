const products = [
  {
    id: 1,
    name: 'Златисти statement обеци',
    category: 'Обеци',
    code: 'WOW-001',
    image: 'images/products/IMG_2476.jpeg',
    description: 'Модел, който добавя блясък и характер към всяка визия.',
    featured: true
  },
  {
    id: 2,
    name: 'Деликатно колие',
    category: 'Колиета',
    code: 'WOW-002',
    image: 'images/products/IMG_2477.jpeg',
    description: 'Леко, елегантно и универсално колие за ежедневен стил.',
    featured: true
  },
  {
    id: 3,
    name: 'Масивна гривна',
    category: 'Гривни',
    code: 'WOW-003',
    image: 'images/products/IMG_2954.JPG',
    description: 'Гривна с силно присъствие и модерна, визуално богата форма.',
    featured: true
  },
  {
    id: 4,
    name: 'Елегантни обеци',
    category: 'Обеци',
    code: 'WOW-004',
    image: 'images/products/IMG_2880.JPG',
    description: 'Минимален, но изразителен модел с женствен блясък.',
    featured: true
  },
  {
    id: 5,
    name: 'Луксозно колие',
    category: 'Колиета',
    code: 'WOW-005',
    image: 'images/products/IMG_2916.JPG',
    description: 'Изчистен модел с богат финал и заметен акцент.',
    featured: false
  },
  {
    id: 6,
    name: 'Бижутерна гривна',
    category: 'Гривни',
    code: 'WOW-006',
    image: 'images/products/IMG_2475.png',
    description: 'Елегантна гривна, която подчертава ръката и допълва визията.',
    featured: false
  },
  {
    id: 7,
    name: 'Златист пръстен',
    category: 'Пръстени',
    code: 'WOW-007',
    image: 'images/products/65a4c397-19b3-4cae-8496-22e75d3b6052.jpg',
    description: 'Модерно и стилно решение за ежедневна носия.',
    featured: false
  },
  {
    id: 8,
    name: 'Сет от аксесоари',
    category: 'Аксесоари',
    code: 'WOW-008',
    image: 'images/products/download.jpg',
    description: 'Комбинация от допълнителни детайли, които обогатяват образа.',
    featured: false
  }
];

const categories = ['Всички', 'Обеци', 'Колиета', 'Гривни', 'Пръстени', 'Аксесоари'];
const categoryCards = [
  { name: 'Обеци', image: 'images/products/IMG_2880.JPG' },
  { name: 'Колиета', image: 'images/products/IMG_2916.JPG' },
  { name: 'Гривни', image: 'images/products/IMG_2954.JPG' },
  { name: 'Пръстени', image: 'images/products/65a4c397-19b3-4cae-8496-22e75d3b6052.jpg' },
  { name: 'Аксесоари', image: 'images/products/download.jpg' }
];

const filterBar = document.getElementById('filter-bar');
const catalogGrid = document.getElementById('catalog-grid');
const featuredGrid = document.getElementById('featured-grid');
const categoryGrid = document.getElementById('category-grid');
const navLinks = document.querySelector('.nav-links');
const navToggle = document.querySelector('.nav-toggle');
const modal = document.getElementById('product-modal');
const modalImage = document.getElementById('modal-image');
const modalCategory = document.getElementById('modal-category');
const productTitle = document.getElementById('product-title');
const modalCode = document.getElementById('modal-code');
const modalDescription = document.getElementById('modal-description');
const copyCodeBtn = document.getElementById('copy-code-btn');
const closeModalBtn = document.querySelector('.close-modal');

let selectedCategory = 'Всички';
let activeProduct = null;

function renderCategoryCards() {
  categoryGrid.innerHTML = categoryCards
    .map(
      (category) => `
        <article class="category-card">
          <img src="${category.image}" alt="${category.name}" />
          <div class="category-content">
            <h3>${category.name}</h3>
            <button type="button" data-category="${category.name}">Разгледай</button>
          </div>
        </article>
      `
    )
    .join('');

  categoryGrid.querySelectorAll('button[data-category]').forEach((button) => {
    button.addEventListener('click', () => {
      selectedCategory = button.dataset.category;
      renderFilters();
      renderCatalog();
      document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
    });
  });
}

function renderFilters() {
  filterBar.innerHTML = categories
    .map(
      (category) => `
        <button type="button" class="filter ${selectedCategory === category ? 'active' : ''}" data-category="${category}">
          ${category}
        </button>
      `
    )
    .join('');

  filterBar.querySelectorAll('[data-category]').forEach((button) => {
    button.addEventListener('click', () => {
      selectedCategory = button.dataset.category;
      renderFilters();
      renderCatalog();
    });
  });
}

function renderFeaturedProducts() {
  featuredGrid.innerHTML = products
    .filter((product) => product.featured)
    .map(
      (product) => `
        <article class="product-card">
          <img src="${product.image}" alt="${product.name}" />
          <div class="product-meta">
            <h3>${product.name}</h3>
            <p>${product.category}</p>
            <span>${product.code}</span>
          </div>
          <button type="button" data-product-id="${product.id}">Виж модела</button>
        </article>
      `
    )
    .join('');

  featuredGrid.querySelectorAll('[data-product-id]').forEach((button) => {
    button.addEventListener('click', () => openProduct(Number(button.dataset.productId)));
  });
}

function renderCatalog() {
  const visibleProducts = selectedCategory === 'Всички'
    ? products
    : products.filter((product) => product.category === selectedCategory);

  catalogGrid.innerHTML = visibleProducts
    .map(
      (product) => `
        <article class="catalog-card">
          <img src="${product.image}" alt="${product.name}" loading="lazy" />
          <div class="catalog-body">
            <p class="catalog-category">${product.category}</p>
            <h3>${product.name}</h3>
            <span class="catalog-code">${product.code}</span>
          </div>
          <button type="button" data-product-id="${product.id}">Повече за модела</button>
        </article>
      `
    )
    .join('');

  catalogGrid.querySelectorAll('[data-product-id]').forEach((button) => {
    button.addEventListener('click', () => openProduct(Number(button.dataset.productId)));
  });
}

function openProduct(productId) {
  activeProduct = products.find((product) => product.id === productId);
  if (!activeProduct) return;

  modalImage.src = activeProduct.image;
  modalImage.alt = activeProduct.name;
  modalCategory.textContent = activeProduct.category;
  productTitle.textContent = activeProduct.name;
  modalCode.textContent = `Код: ${activeProduct.code}`;
  modalDescription.textContent = activeProduct.description;
  copyCodeBtn.textContent = 'Копирай кода';
  modal.classList.remove('hidden');
  modal.setAttribute('aria-hidden', 'false');
}

function closeModal() {
  modal.classList.add('hidden');
  modal.setAttribute('aria-hidden', 'true');
}

async function copyProductCode() {
  if (!activeProduct) return;

  try {
    await navigator.clipboard.writeText(activeProduct.code);
    copyCodeBtn.textContent = 'Кодът е копиран';
  } catch (error) {
    copyCodeBtn.textContent = 'Кодът е копиран';
  }
}

navToggle.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', String(isOpen));
});

navLinks.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  });
});

closeModalBtn.addEventListener('click', closeModal);
modal.addEventListener('click', (event) => {
  if (event.target === modal) closeModal();
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeModal();
});

copyCodeBtn.addEventListener('click', copyProductCode);

renderCategoryCards();
renderFilters();
renderFeaturedProducts();
renderCatalog();
