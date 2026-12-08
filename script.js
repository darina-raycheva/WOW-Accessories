const categoryNames = ['Обеци', 'Гривни', 'Колиета'];
const visibleProducts = products.filter((product) => categoryNames.includes(product.category));
const categoryCoverImages = {
  'Обеци': 'images/categories/earrings.webp',
  'Гривни': 'images/categories/bracelets.webp',
  'Колиета': 'images/categories/necklaces.webp',
};
const filterBar = document.getElementById('filter-bar');
const catalogGrid = document.getElementById('catalog-grid');
const featuredGrid = document.getElementById('featured-grid');
const categoryGrid = document.getElementById('category-grid');
const productSearch = document.getElementById('product-search');
const productCount = document.getElementById('product-count');
const emptyState = document.getElementById('empty-state');
const resetFilters = document.getElementById('reset-filters');
const loadMoreButton = document.getElementById('load-more-products');
const navLinks = document.getElementById('primary-navigation');
const navToggle = document.querySelector('.nav-toggle');
const modal = document.getElementById('product-modal');
const productModal = modal.querySelector('.product-modal');
const modalImage = document.getElementById('modal-image');
const modalGallery = document.getElementById('modal-gallery');
const modalCategory = document.getElementById('modal-category');
const productTitle = document.getElementById('product-title');
const modalCode = document.getElementById('modal-code');
const modalDescription = document.getElementById('modal-description');
const copyCodeBtn = document.getElementById('copy-code-btn');
const copyStatus = document.getElementById('copy-status');
const closeModalBtn = modal.querySelector('.close-modal');

let selectedCategory = 'Всички аксесоари';
let visibleProductLimit = 8;
let activeProduct = null;
let previouslyFocusedElement = null;
let modalImages = [];
let modalImageIndex = 0;
let galleryTouchStartX = null;

function getCategoryFromUrl() {
  const requestedCategory = new URLSearchParams(window.location.search).get('category');
  return categoryNames.includes(requestedCategory) ? requestedCategory : 'Всички аксесоари';
}

function updateCategoryUrl(category) {
  const url = new URL(window.location.href);
  if (category === 'Всички аксесоари') {
    url.searchParams.delete('category');
  } else {
    url.searchParams.set('category', category);
  }
  window.history.replaceState(null, '', url);
}

function renderCategoryCards() {
  if (!categoryGrid) return;

  const categories = [
    ...categoryNames.map((name) => ({
      name,
      image: categoryCoverImages[name],
      href: `catalog.html?category=${encodeURIComponent(name)}`,
    })),
    { name: 'Всички аксесоари', href: 'catalog.html', isAll: true },
  ];

  categoryGrid.innerHTML = categories
    .map(
      (category) =>
        category.isAll
          ? `
            <a class="category-card category-card-all" href="${category.href}" aria-label="Всички аксесоари — разгледай пълния каталог">
              <span class="category-editorial">
                <span class="category-editorial-title">Всички аксесоари</span>
                <span class="category-editorial-slogan">Малко бижу, голяма доза вълшебство.</span>
                <span class="category-editorial-link">Разкрий своя WOW <span class="category-arrow" aria-hidden="true">→</span></span>
              </span>
              <span class="category-meta category-meta-spacer" aria-hidden="true"></span>
            </a>
          `
          : `
            <a class="category-card" href="${category.href}">
              <span class="category-image">
                <img src="${category.image}" alt="" width="600" height="600" loading="lazy" decoding="async" />
              </span>
              <span class="category-meta">
                <span class="category-name">${category.name}</span>
                <span class="category-arrow" aria-hidden="true">→</span>
              </span>
            </a>
          `
    )
    .join('');
}

function renderProductCards(target, items) {
  target.innerHTML = items
    .map(
      (product) => `
        <a
          href="#product-${product.code}"
          class="product-card"
          data-product-id="${product.id}"
          aria-haspopup="dialog"
          aria-label="Виж модела ${product.name}, код ${product.code}"
        >
          <span class="product-image-frame">
            <img
              src="${product.image}"
              alt="${product.name}"
              width="600"
              height="750"
              loading="lazy"
              decoding="async"
              style="object-position: ${product.imagePosition || 'center center'};"
            />
          </span>
          <div class="product-card-body">
            <span class="product-category">${product.category}</span>
            <h3>${product.name}</h3>
            <span class="product-code">Код: ${product.code}</span>
            <span class="product-link">Виж модела <span aria-hidden="true">→</span></span>
          </div>
        </a>
      `
    )
    .join('');

  target.querySelectorAll('[data-product-id]').forEach((card) => {
    card.addEventListener('click', (event) => {
      event.preventDefault();
      openProduct(Number(card.dataset.productId));
    });
  });
}

function renderFilters() {
  if (!filterBar) return;

  const options = ['Всички аксесоари', ...categoryNames];
  filterBar.innerHTML = options
    .map(
      (category) => `
        <button
          type="button"
          class="filter-chip ${selectedCategory === category ? 'active' : ''}"
          data-category="${category}"
          aria-pressed="${selectedCategory === category}"
        >${category}</button>
      `
    )
    .join('');

  filterBar.querySelectorAll('[data-category]').forEach((button) => {
    button.addEventListener('click', () => {
      selectedCategory = button.dataset.category;
      visibleProductLimit = 8;
      updateCategoryUrl(selectedCategory);
      renderFilters();
      renderCatalog();
    });
  });
}

function renderCatalog() {
  if (!catalogGrid) return;

  const searchTerm = productSearch.value.trim().toLocaleLowerCase('bg');
  const filteredProducts = visibleProducts.filter((product) => {
    const matchesCategory = selectedCategory === 'Всички аксесоари' || product.category === selectedCategory;
    const searchableText = `${product.name} ${product.category} ${product.code}`.toLocaleLowerCase('bg');
    return matchesCategory && searchableText.includes(searchTerm);
  });

  const productsToShow = filteredProducts.slice(0, visibleProductLimit);
  renderProductCards(catalogGrid, productsToShow);
  productCount.textContent = `Показани ${productsToShow.length} от ${filteredProducts.length} модела`;
  emptyState.hidden = filteredProducts.length > 0;
  catalogGrid.hidden = filteredProducts.length === 0;
  loadMoreButton.hidden = productsToShow.length >= filteredProducts.length;
}

function renderFeaturedProducts() {
  if (!featuredGrid) return;

  const featuredProducts = products
    .filter((product) => product.featured)
    .sort((first, second) => first.featuredOrder - second.featuredOrder);

  featuredGrid.innerHTML = featuredProducts
    .map(
      (product, index) => `
        <a
            href="#product-${product.code}"
            class="featured-product-button"
            data-featured-index="${index}"
            aria-haspopup="dialog"
            aria-label="Виж модела ${product.name}, код ${product.code}"
          >
            <span class="featured-product-image">
              <img
                src="${product.image}"
                alt="${product.name}"
                width="600"
                height="600"
                loading="lazy"
                decoding="async"
                style="object-position: ${product.imagePosition || 'center center'};"
              />
            </span>
            <span class="featured-product-content">
              <span class="featured-product-name">${product.name}</span>
              <span class="featured-product-description">${product.description}</span>
              <span class="featured-product-code">Код: ${product.code}</span>
              <span class="featured-product-action">Виж модела <span aria-hidden="true">→</span></span>
            </span>
        </a>
      `
    )
    .join('');

  featuredGrid.querySelectorAll('[data-featured-index]').forEach((card) => {
    card.addEventListener('click', (event) => {
      event.preventDefault();
      openProduct(featuredProducts[Number(card.dataset.featuredIndex)]);
    });
  });
}

function renderModalGallery(product) {
  modalImages = [...new Set([product.image, ...(product.gallery || [])])];
  modalImageIndex = 0;
  modalGallery.innerHTML = modalImages
    .map(
      (image, index) => `
        <button
          type="button"
          class="modal-gallery-item ${index === 0 ? 'active' : ''}"
          data-image-index="${index}"
          aria-label="Снимка ${index + 1} за ${product.name}"
          aria-pressed="${index === 0}"
        >
          <img src="${image}" alt="" loading="lazy" decoding="async" />
        </button>
      `
    )
    .join('');
  modalGallery.hidden = modalImages.length < 2;
  modalGallery.querySelectorAll('[data-image-index]').forEach((button) => {
    button.addEventListener('click', () => {
      selectModalImage(Number(button.dataset.imageIndex));
    });
  });
}

function selectModalImage(index) {
  if (index < 0 || index >= modalImages.length) return;

  modalImageIndex = index;
  modalImage.src = modalImages[index];
  modalImage.alt = activeProduct.name;
  modalGallery.querySelectorAll('[data-image-index]').forEach((button) => {
    const isSelected = Number(button.dataset.imageIndex) === index;
    button.classList.toggle('active', isSelected);
    button.setAttribute('aria-pressed', String(isSelected));
  });
}

function openProduct(productOrId) {
  activeProduct = typeof productOrId === 'object'
    ? productOrId
    : products.find((product) => product.id === productOrId);
  if (!activeProduct) return;

  previouslyFocusedElement = document.activeElement;
  modalImage.src = activeProduct.image;
  modalImage.alt = activeProduct.name;
  modalImage.style.objectPosition = activeProduct.imagePosition || 'center center';
  renderModalGallery(activeProduct);
  modalCategory.textContent = activeProduct.category || '';
  modalCategory.hidden = !activeProduct.category;
  productTitle.textContent = activeProduct.name;
  modalCode.textContent = activeProduct.code ? `Код: ${activeProduct.code}` : '';
  modalCode.hidden = !activeProduct.code;
  modalDescription.textContent =
    activeProduct.featuredDescription || activeProduct.description || 'Модел от селекцията на WOW Accessories.';
  copyCodeBtn.textContent = 'Копирай кода';
  copyCodeBtn.hidden = !activeProduct.code;
  copyStatus.textContent = '';
  modal.inert = false;
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  closeModalBtn.focus();
}

function closeModal() {
  if (modal.getAttribute('aria-hidden') === 'true') return;

  modal.setAttribute('aria-hidden', 'true');
  modal.inert = true;
  document.body.classList.remove('modal-open');
  activeProduct = null;
  if (previouslyFocusedElement instanceof HTMLElement) previouslyFocusedElement.focus();
}

function keepFocusInsideModal(event) {
  if (event.key !== 'Tab' || modal.getAttribute('aria-hidden') === 'true') return;
  const focusableElements = [...productModal.querySelectorAll('a[href], button:not([disabled])')];
  const firstElement = focusableElements[0];
  const lastElement = focusableElements[focusableElements.length - 1];

  if (event.shiftKey && document.activeElement === firstElement) {
    event.preventDefault();
    lastElement.focus();
  } else if (!event.shiftKey && document.activeElement === lastElement) {
    event.preventDefault();
    firstElement.focus();
  }
}

async function copyProductCode() {
  if (!activeProduct || !activeProduct.code) return;

  try {
    if (!navigator.clipboard || !navigator.clipboard.writeText) {
      throw new Error('Clipboard API is unavailable.');
    }
    await navigator.clipboard.writeText(activeProduct.code);
    copyStatus.textContent = 'Кодът е копиран';
  } catch (error) {
    const fallbackInput = document.createElement('textarea');
    fallbackInput.value = activeProduct.code;
    fallbackInput.setAttribute('readonly', '');
    fallbackInput.className = 'clipboard-fallback';
    document.body.append(fallbackInput);
    fallbackInput.select();

    try {
      const copied = document.execCommand('copy');
      if (!copied) throw new Error('The browser could not copy the product code.');
      copyStatus.textContent = 'Кодът е копиран';
    } catch (fallbackError) {
      copyStatus.textContent = 'Копирането не беше успешно. Можеш да избереш кода ръчно.';
    } finally {
      fallbackInput.remove();
    }
  }
}

function closeMobileMenu() {
  navLinks.classList.remove('open');
  navToggle.setAttribute('aria-expanded', 'false');
}

navToggle.addEventListener('click', () => {
  const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
  navToggle.setAttribute('aria-expanded', String(!isOpen));
  navLinks.classList.toggle('open', !isOpen);
});

navLinks.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', closeMobileMenu);
});

closeModalBtn.addEventListener('click', closeModal);
modal.addEventListener('click', (event) => {
  if (event.target === modal) closeModal();
});
copyCodeBtn.addEventListener('click', copyProductCode);
productModal.addEventListener('keydown', keepFocusInsideModal);
modalImage.addEventListener('touchstart', (event) => {
  galleryTouchStartX = event.changedTouches[0].clientX;
}, { passive: true });
modalImage.addEventListener('touchend', (event) => {
  if (galleryTouchStartX === null || modalImages.length < 2) return;
  const movement = event.changedTouches[0].clientX - galleryTouchStartX;
  galleryTouchStartX = null;
  if (Math.abs(movement) < 40) return;
  selectModalImage(modalImageIndex + (movement < 0 ? 1 : -1));
}, { passive: true });

window.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (modal.getAttribute('aria-hidden') === 'false') {
    closeModal();
  } else if (navToggle.getAttribute('aria-expanded') === 'true') {
    closeMobileMenu();
    navToggle.focus();
  }
});

if (productSearch) {
  productSearch.addEventListener('input', () => {
    visibleProductLimit = 8;
    renderCatalog();
  });
  resetFilters.addEventListener('click', () => {
    selectedCategory = 'Всички аксесоари';
    productSearch.value = '';
    visibleProductLimit = 8;
    updateCategoryUrl(selectedCategory);
    renderFilters();
    renderCatalog();
    productSearch.focus();
  });
}

if (loadMoreButton) {
  loadMoreButton.addEventListener('click', () => {
    visibleProductLimit += 8;
    renderCatalog();
  });
}

selectedCategory = getCategoryFromUrl();
renderCategoryCards();
renderFeaturedProducts();
renderFilters();
renderCatalog();
