(function () {
    'use strict';

    const ASSET_VERSION = '20261225';

    let todosLosArticulos = [];
    let articulosFiltrados = [];
    let revistaData = null;
    let searchTimeout = null;

    // ============================================================
    // FUNCIÓN PARA ESCAPAR HTML
    // ============================================================

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // ============================================================
    // FUNCIÓN PARA NORMALIZAR TEXTO (quitar tildes)
    // ============================================================

    function normalizarTexto(text) {
        return text
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    }

    // ============================================================
    // FUNCIÓN PARA OBTENER CLASE CSS DEL TIPO DE ARTÍCULO
    // ============================================================

    function getTagClass(tipo) {
        if (!tipo) return 'article-tag--default';

        const tipoLower = tipo.toLowerCase().trim();
        if (tipoLower === 'review') return 'article-tag--review';
        if (tipoLower === 'artículo de investigación' || tipoLower === 'articulo de investigacion') return 'article-tag--investigacion';
        if (tipoLower === 'especial') return 'article-tag--especial';

        return 'article-tag--default';
    }

    function renderizarArticulos(articulos, disponible) {
        let articulosHTML = '';

        articulos.forEach((art) => {
            const tagClass = getTagClass(art.tipo);
            const tipoDisplay = art.tipo || 'Artículo';
            const autoresCompletos = art.autores && art.autores.length > 0
                ? art.autores.join(', ')
                : '';

            const contenido = `
                <span class="article-tag ${tagClass}">${escapeHtml(tipoDisplay)}</span>
                <span class="article-title">${escapeHtml(art.titulo)}</span>
                ${autoresCompletos ? `<span class="article-meta">${escapeHtml(autoresCompletos)}</span>` : ''}
            `;

            const esEnlace = disponible && Boolean(art.archivoPDF);

            if (esEnlace) {
                articulosHTML += `
                    <li>
                        <a href="${escapeHtml(art.archivoPDF)}" class="article-link" target="_blank" rel="noopener noreferrer">
                            ${contenido}
                            <span class="sr-only"> (abre PDF en una pestaña nueva)</span>
                        </a>
                    </li>
                `;
            } else {
                articulosHTML += `
                    <li>
                        <div class="article-link article-link--unavailable">
                            ${contenido}
                        </div>
                    </li>
                `;
            }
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
                <a href="${escapeHtml(archivoPDF)}" class="btn btn--primary btn--small" target="_blank" rel="noopener noreferrer">
                    <i class="fas fa-eye" aria-hidden="true"></i> Ver número
                    <span class="sr-only"> (abre PDF en una pestaña nueva)</span>
                </a>
                <a href="${escapeHtml(archivoPDF)}" class="btn btn--secondary btn--small" target="_blank" rel="noopener noreferrer" download>
                    <i class="fas fa-download" aria-hidden="true"></i> Descargar PDF
                </a>
            `;
        }

        return `
            <span class="btn btn--primary btn--small btn--disabled" aria-disabled="true">
                <i class="fas fa-clock" aria-hidden="true"></i> Próximamente
            </span>
        `;
    }

    // ============================================================
    // FUNCIÓN PARA RENDERIZAR NÚMEROS Y ARTÍCULOS
    // ============================================================

    function renderizarNumeros(numeros) {
        const container = document.getElementById('cards-container');

        if (!numeros || numeros.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-search empty-state__icon" aria-hidden="true"></i>
                    <p class="empty-state__text">No se encontraron números de la revista.</p>
                </div>
            `;
            return;
        }

        const sorted = [...numeros].sort((a, b) => b.numero - a.numero);
        let cardsHTML = '';

        sorted.forEach((num) => {
            const disponible = num.disponible !== false;
            let articulosMostrar = num.articulos || [];

            if (articulosFiltrados.length < todosLosArticulos.length) {
                const idsFiltrados = new Set(articulosFiltrados.map((a) => a.titulo));
                articulosMostrar = articulosMostrar.filter((art) => idsFiltrados.has(art.titulo));
            }

            const articulosHTML = renderizarArticulos(articulosMostrar, disponible);
            const botonesHTML = renderizarBotones(num);

            cardsHTML += `
                <article class="card">
                    <div>
                        <div class="media media--cover">
                            ${num.portada
                                ? `<img src="${escapeHtml(num.portada)}" alt="Portada Revista N° ${escapeHtml(String(num.numero))}" loading="lazy" decoding="async">`
                                : `<div class="card__preview-placeholder">
                                    <i class="fas fa-book-open" aria-hidden="true"></i>
                                    <span>N° ${escapeHtml(String(num.numero))}</span>
                                </div>`
                            }
                        </div>

                        <h3 class="card__number">No. ${escapeHtml(String(num.numero))}</h3>
                        <div class="card__date">
                            <i class="fas fa-calendar-alt" aria-hidden="true"></i> ${escapeHtml(num.fecha || '')}
                        </div>

                        <div class="card__footer">
                            ${botonesHTML}
                        </div>
                    </div>

                    <div class="card__content">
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
                ? `Mostrando todos los artículos (${total})`
                : `Mostrando ${mostrados} de ${total} artículos`;
        }
    }

    // ============================================================
    // FUNCIÓN PARA FILTRAR ARTÍCULOS
    // ============================================================

    function filtrarArticulos(query) {
        if (!query || query.trim() === '') {
            articulosFiltrados = [...todosLosArticulos];
        } else {
            const q = normalizarTexto(query.trim());
            articulosFiltrados = todosLosArticulos.filter((art) => {
                const titulo = normalizarTexto(art.titulo);
                const autores = art.autores ? art.autores.map((a) => normalizarTexto(a)).join(' ') : '';
                const keywords = art.palabras_clave ? art.palabras_clave.map((k) => normalizarTexto(k)).join(' ') : '';
                return `${titulo} ${autores} ${keywords}`.includes(q);
            });
        }

        if (revistaData) {
            renderizarNumeros(revistaData.numeros);
        }
    }

    // ============================================================
    // FUNCIÓN PARA CARGAR REVISTA DESDE JSON
    // ============================================================

    async function cargarRevista() {
        const container = document.getElementById('cards-container');
        container.setAttribute('aria-busy', 'true');

        try {
            const response = await fetch(`revista.json?v=${ASSET_VERSION}`);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);

            revistaData = await response.json();

            todosLosArticulos = [];
            revistaData.numeros.forEach((num) => {
                (num.articulos || []).forEach((art) => {
                    todosLosArticulos.push({ ...art, numero: num.numero, fecha: num.fecha });
                });
            });

            articulosFiltrados = [...todosLosArticulos];
            renderizarNumeros(revistaData.numeros);
            inicializarBuscador();
        } catch (error) {
            console.error('Error cargando revista:', error);
            container.innerHTML = `
                <div class="error-state" role="alert">
                    <i class="fas fa-exclamation-triangle" aria-hidden="true"></i> Error al cargar los números.
                    <span class="error-state__detail">Por favor, recarga la página.</span>
                </div>
            `;
        } finally {
            container.setAttribute('aria-busy', 'false');
        }
    }

    // ============================================================
    // INICIALIZAR BUSCADOR
    // ============================================================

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

    // ============================================================
    // INICIALIZAR REVISTA
    // ============================================================

    cargarRevista();
})();
