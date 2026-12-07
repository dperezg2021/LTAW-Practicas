document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('search-input');
    const searchSuggestions = document.getElementById('search-suggestions');
    const searchBtn = document.getElementById('search-btn');
    const noResultsMessage = document.getElementById('no-results-message');

    if (!searchInput || !searchSuggestions) return;

    async function searchProducts(query) {
        try {
            const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
            if (!response.ok) throw new Error('Search request failed');
            const products = await response.json();

            return products.map(product => ({
                id: product.id,
                nombre: product.nombre,
                artista: product.artista || '',
                url: `producto.html?id=${product.id}`,
                imagen: product.imagen ? `MEDIA/${product.imagen}` : 'MEDIA/default.png'
            }));
        } catch (error) {
            console.error('Error searching products:', error);
            return [];
        }
    }

    function displaySuggestions(suggestions) {
        searchSuggestions.innerHTML = '';

        if (suggestions.length === 0) {
            if (noResultsMessage) noResultsMessage.classList.remove('hidden');
            searchSuggestions.classList.add('hidden');
            return;
        }

        if (noResultsMessage) noResultsMessage.classList.add('hidden');
        searchSuggestions.classList.remove('hidden');

        suggestions.forEach(product => {
            const li = document.createElement('li');
            li.className = 'suggestion-item';
            li.innerHTML = `
                <a href="${product.url}" class="suggestion-link">
                    <div class="suggestion-content">
                        <img src="${product.imagen}" alt="${product.nombre}" class="suggestion-img">
                        <div class="suggestion-text">
                            <div class="suggestion-title">${product.nombre}</div>
                            <div class="suggestion-artist">${product.artista}</div>
                        </div>
                    </div>
                </a>
            `;
            searchSuggestions.appendChild(li);
        });
    }

    let searchTimeout;
    searchInput.addEventListener('input', function () {
        const query = this.value.trim();
        clearTimeout(searchTimeout);

        if (query.length < 2) {
            searchSuggestions.innerHTML = '';
            searchSuggestions.classList.add('hidden');
            if (noResultsMessage) noResultsMessage.classList.add('hidden');
            return;
        }

        searchTimeout = setTimeout(async () => {
            const suggestions = await searchProducts(query);
            displaySuggestions(suggestions);
        }, 300);
    });

    if (searchBtn) {
        searchBtn.addEventListener('click', async () => {
            const query = searchInput.value.trim();
            if (!query) return;

            const suggestions = await searchProducts(query);
            const exactMatch = suggestions.find(
                item => item.nombre.toLowerCase() === query.toLowerCase()
            );

            if (exactMatch) {
                window.location.href = exactMatch.url;
            } else {
                displaySuggestions(suggestions);
            }
        });
    }

    document.addEventListener('click', (e) => {
        if (!e.target.closest('#search-container')) {
            searchSuggestions.classList.add('hidden');
        }
    });

    searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && searchBtn) {
            e.preventDefault();
            searchBtn.click();
        }
    });
});
