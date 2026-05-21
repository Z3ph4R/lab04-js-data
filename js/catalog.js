// js/catalog.js
let allServices = [];

async function initCatalog() {
    const container = document.getElementById('catalog-container');
    const loading = document.getElementById('loading');
    const errorBlock = document.getElementById('error-block');
    const emptyBlock = document.getElementById('empty-block');

    try {
        loading.style.display = 'flex';

        const response = await fetch('../data/services.json');
        if (!response.ok) throw new Error('Не вдалося завантажити дані');

        const data = await response.json();
        allServices = data.services || data;

        loading.style.display = 'none';
        renderServices(allServices);

        initCatalogControls();

    } catch (error) {
        console.error(error);
        loading.style.display = 'none';
        errorBlock.style.display = 'block';
    }
}

function renderServices(services) {
    const container = document.getElementById('catalog-container');
    container.innerHTML = '';

    if (services.length === 0) {
        document.getElementById('empty-block').style.display = 'block';
        return;
    }

    services.forEach(service => {
        const cardHTML = `
            <div class="service-card">
                <div class="card-image">
                    <img src="${service.image}" alt="${service.title}" 
                         onerror="this.src='https://picsum.photos/id/${service.id + 10}/600/400'">
                </div>
                <div class="card-content">
                    <span class="category-tag">${getCategoryName(service.category)}</span>
                    <h3>${service.title}</h3>
                    <p>${service.description}</p>
                    <div class="card-footer">
                        <div class="price">
                            <strong>${service.price.toLocaleString('uk-UA')} грн</strong>
                            <small>${service.duration}</small>
                        </div>
                        <button class="favorite-btn ${isFavorite(service.id) ? 'active' : ''}" 
                                data-id="${service.id}">❤️</button>
                    </div>
                </div>
            </div>
        `;
        container.innerHTML += cardHTML;
    });

    initFavoriteButtons();
}

// Допоміжні функції
function getCategoryName(cat) {
    const map = { landing: "Лендінг", corporate: "Корпоративний", ecommerce: "Інтернет-магазин" };
    return map[cat] || cat;
}

function isFavorite(id) {
    const favs = JSON.parse(localStorage.getItem('favorites') || '[]');
    return favs.includes(id);
}

function initFavoriteButtons() {
    document.querySelectorAll('.favorite-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = parseInt(btn.dataset.id);
            toggleFavorite(id, btn);
        });
    });
}

function toggleFavorite(id, btn) {
    let favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    if (favorites.includes(id)) {
        favorites = favorites.filter(f => f !== id);
        btn.classList.remove('active');
    } else {
        favorites.push(id);
        btn.classList.add('active');
    }
    localStorage.setItem('favorites', JSON.stringify(favorites));
}

function initCatalogControls() {
    // Пошук
    document.getElementById('search-input').addEventListener('input', applyFilters);
    
    // Фільтри
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            applyFilters();
        });
    });

    // Сортування
    document.getElementById('sort-select').addEventListener('change', applyFilters);
}

function applyFilters() {
    const query = document.getElementById('search-input').value.toLowerCase();
    const activeFilter = document.querySelector('.filter-btn.active').dataset.filter;
    const sortMode = document.getElementById('sort-select').value;

    let filtered = allServices.filter(service => {
        const matchesSearch = service.title.toLowerCase().includes(query) || 
                            service.description.toLowerCase().includes(query);
        const matchesCategory = activeFilter === 'all' || service.category === activeFilter;
        return matchesSearch && matchesCategory;
    });

    // Сортування
    if (sortMode === 'price-low') filtered.sort((a,b) => a.price - b.price);
    if (sortMode === 'price-high') filtered.sort((a,b) => b.price - a.price);
    if (sortMode === 'rating') filtered.sort((a,b) => (b.rating || 0) - (a.rating || 0));

    renderServices(filtered);
}

// Ініціалізація
document.addEventListener('DOMContentLoaded', initCatalog);