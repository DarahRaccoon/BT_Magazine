(function () {
    'use strict';

    const ASSET_VERSION = '20261225h';
    const siteRoot = document.documentElement.dataset.root || '.';

    let todosLosArticulos = [];
    let articulosFiltrados = [];
    let revistaData = null;
    let searchTimeout = null;

    function siteUrl(path) {
        return `${siteRoot}/${String(path).replace(/^\/+/, '')}`;
    }

    function escapeHtml(value) {
        return String(value ?? '').replace(/[&<>"']/g, (char) => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        })[char]);
    }

    function normalizarTexto(value) {
        return String(value ?? '')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    }

    function getTagType(tipo) {
        const tipoNormalizado = normalizarTexto(tipo).trim();

        if (tipoNormalizado === 'review') return 'review';
        if (tipoNormalizado === 'articulo de investigacion') return 'investigacion';
        if (tipoNormalizado === 'especial') return 'especial';

        return 'default';
    }

    function renderizarArticulos(articulos, disponible) {
        let articulosHTML = '';

        articulos.forEach((art) => {
            const tipo = getTagType(art.tipo);
            const tipoDisplay = art.tipo || 'Artículo';
            const autoresCompletos = art.autores && art.autores.length > 0
                ? art.autores.join(', ')
                : '';

            const esEnlace = disponible && Boolean(art.archivoPDF);
            const titulo = esEnlace
                ? `<a href="${escapeHtml(siteUrl(art.archivoPDF))}" class="article-title" target="_blank" rel="noopener noreferrer">
                        ${escapeHtml(art.titulo)}<span class="sr-only"> (abre PDF en una pestaña nueva)</span>
                    </a>`
                : `<span class="article-title">${escapeHtml(art.titulo)}</span>`;

            articulosHTML += `
                <li>
                    <span class="article-tag" data-tipo="${tipo}">${escapeHtml(tipoDisplay)}</span>
                    ${titulo}
                    ${autoresCompletos ? `<span class="article-meta">${escapeHtml(autoresCompletos)}</span>` : ''}
                </li>
            `;
        });

        if (articulosHTML === '') {
            articulosHTML = '<li class="empty-articles">No hay artículos que coincidan con la búsqueda.</li>';
        }

        return articulosHTML;
    }

    function renderizarBotones(num) {
        const disponible = num.disponible !== false;
        const archivoPDF = num.archivoPDF || '';

        if (disponible && archivoPDF) {
            return `
                <a href="${escapeHtml(siteUrl(archivoPDF))}" class="btn" data-variant="primary" data-size="small" target="_blank" rel="noopener noreferrer">
                    <i class="fas fa-eye" aria-hidden="true"></i> Ver número
                    <span class="sr-only"> (abre PDF en una pestaña nueva)</span>
                </a>
                <a href="${escapeHtml(siteUrl(archivoPDF))}" class="btn" data-variant="secondary" data-size="small" target="_blank" rel="noopener noreferrer" download>
                    <i class="fas fa-download" aria-hidden="true"></i> Descargar PDF
                </a>
            `;
        }

        return `
            <span class="btn" data-variant="primary" data-size="small" aria-disabled="true">
                <i class="fas fa-clock" aria-hidden="true"></i> Próximamente
            </span>
        `;
    }

    function renderizarNumeros(numeros) {
        const container = document.getElementById('cards-container');

        if (!numeros || numeros.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-search" aria-hidden="true"></i>
                    <p>No se encontraron números de la revista.</p>
                </div>
            `;
            return;
        }

        const sorted = [...numeros].sort((a, b) => b.numero - a.numero);
        const filtrados = new Set(articulosFiltrados);
        let cardsHTML = '';

        sorted.forEach((num) => {
            const disponible = num.disponible !== false;
            const articulosMostrar = (num.articulos || []).filter((art) => filtrados.has(art));
            const articulosHTML = renderizarArticulos(articulosMostrar, disponible);
            const botonesHTML = renderizarBotones(num);

            cardsHTML += `
                <article class="card">
                    <div class="card__cover">
                        ${num.portada
                            ? `<img src="${escapeHtml(siteUrl(num.portada))}" alt="Portada Revista N° ${escapeHtml(String(num.numero))}" loading="lazy" decoding="async">`
                            : `<div>
                                <i class="fas fa-book-open" aria-hidden="true"></i>
                                <span>N° ${escapeHtml(String(num.numero))}</span>
                            </div>`
                        }
                    </div>

                    <div class="card__content">
                        <div class="card__header">
                            <div class="card__meta">
                                <h3>No. ${escapeHtml(String(num.numero))}</h3>
                                <p>
                                    <i class="fas fa-calendar-alt" aria-hidden="true"></i> ${escapeHtml(num.fecha || '')}
                                </p>
                            </div>

                            <div class="btn-group">
                                ${botonesHTML}
                            </div>
                        </div>

                        <ul class="card__articles">
                            ${articulosHTML}
                        </ul>
                    </div>
                </article>
            `;
        });

        container.innerHTML = cardsHTML;

        const countEl = document.getElementById('filterCount');
        if (countEl) {
            const total = todosLosArticulos.length;
            const mostrados = articulosFiltrados.length;
            countEl.textContent = mostrados === total
                ? `Mostrando todo (${total})`
                : `Mostrando ${mostrados} artículos`;
        }
    }

    function filtrarArticulos(query) {
        const termino = normalizarTexto(query).trim();

        articulosFiltrados = termino
            ? todosLosArticulos.filter((art) => art.busqueda.includes(termino))
            : [...todosLosArticulos];

        if (revistaData) {
            renderizarNumeros(revistaData.numeros);
        }
    }

    function prepararArticulo(art) {
        const campos = [
            art.titulo,
            ...(art.autores || []),
            ...(art.palabras_clave || [])
        ];

        return {
            ...art,
            busqueda: normalizarTexto(campos.join(' '))
        };
    }

    async function cargarRevista() {
        const container = document.getElementById('cards-container');
        container.setAttribute('aria-busy', 'true');

        try {
            const response = await fetch(`${siteUrl('revista.json')}?v=${ASSET_VERSION}`);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);

            revistaData = await response.json();

            todosLosArticulos = [];
            revistaData.numeros.forEach((num) => {
                num.articulos = (num.articulos || []).map(prepararArticulo);
                todosLosArticulos.push(...num.articulos);
            });

            articulosFiltrados = [...todosLosArticulos];
            renderizarNumeros(revistaData.numeros);
            inicializarBuscador();
        } catch (error) {
            console.error('Error cargando revista:', error);
            container.innerHTML = `
                <div class="error-state" role="alert">
                    <i class="fas fa-exclamation-triangle" aria-hidden="true"></i> Error al cargar los números.
                    <span>Por favor, recarga la página.</span>
                </div>
            `;
        } finally {
            container.setAttribute('aria-busy', 'false');
        }
    }

    function inicializarBuscador() {
        const searchInput = document.getElementById('searchInput');
        const clearButton = document.getElementById('clearSearch');

        if (!searchInput) return;

        searchInput.addEventListener('input', function () {
            clearTimeout(searchTimeout);
            const value = this.value;
            searchTimeout = setTimeout(() => filtrarArticulos(value), 150);
        });

        if (clearButton) {
            clearButton.addEventListener('click', function () {
                clearTimeout(searchTimeout);
                searchInput.value = '';
                filtrarArticulos('');
                searchInput.focus();
            });
        }

        searchInput.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') {
                clearTimeout(searchTimeout);
                this.value = '';
                filtrarArticulos('');
                this.blur();
            }
        });
    }

    cargarRevista();
})();
