(function () {
    'use strict';

    const STORAGE_KEY = 'bt_theme';
    const root = document.documentElement;
    const siteRoot = root.dataset.root || '.';

    function siteUrl(path) {
        return `${siteRoot}/${String(path).replace(/^\/+/, '')}`;
    }

    function getInitialTheme() {
        let savedTheme = null;
        try {
            savedTheme = localStorage.getItem(STORAGE_KEY);
        } catch (e) {
            // localStorage no disponible (p. ej. modo privado restringido)
        }

        if (savedTheme === 'dark' || savedTheme === 'light') {
            return savedTheme;
        }

        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }

    function updateThemeColor(theme) {
        let meta = document.querySelector('meta[name="theme-color"]');
        if (!meta) {
            meta = document.createElement('meta');
            meta.name = 'theme-color';
            document.head.appendChild(meta);
        }
        meta.setAttribute('content', theme === 'dark' ? '#0b1118' : '#f7f9fc');
    }

    function applyTheme(theme) {
        if (theme === 'dark') {
            root.setAttribute('data-theme', 'dark');
        } else {
            root.removeAttribute('data-theme');
        }
        updateThemeColor(theme);
    }

    function saveTheme(theme) {
        try {
            localStorage.setItem(STORAGE_KEY, theme);
        } catch (e) {
            // Ignorar si localStorage no está disponible
        }
    }

    function isDark() {
        return root.getAttribute('data-theme') === 'dark';
    }

    // Aplicar el tema antes de que se pinte el DOM (el script se carga en <head>)
    applyTheme(getInitialTheme());

    const headerHTML = `
        <header class="header">
            <div class="container header__container">
                <a href="${siteUrl('index.html')}" class="logo__link" aria-label="BT_Magazine, ir al inicio">
                    <i class="fa-solid fa-book-open-reader" aria-hidden="true"></i>
                    <span class="logo__text">BT_Magazine</span>
                </a>
                <nav aria-label="Navegación principal">
                    <ul class="nav__list">
                        <li><a href="${siteUrl('0_html/para_leer.html')}" class="nav__link">Para Leer</a></li>
                        <li><a href="${siteUrl('0_html/para_enviar.html')}" class="nav__link">Para enviar</a></li>
                        <li><a href="${siteUrl('0_html/licencia.html')}" class="nav__link" aria-label="Licencia"><i class="fa-brands fa-creative-commons" aria-hidden="true"></i></a></li>
                        <li><span aria-hidden="true">|</span></li>
                        <li>
                            <button class="theme-toggle" id="themeToggle" type="button" aria-label="Tema oscuro">
                                <i class="fas fa-moon" aria-hidden="true"></i>
                            </button>
                        </li>
                    </ul>
                </nav>
            </div>
        </header>
    `;

    function getFooterHTML() {
        const year = new Date().getFullYear();
        return `
            <footer class="footer">
                <div class="container footer__container">
                    <div class="footer__info">
                        <p>© ${year} - Vazquez Bernal David Ernesto - Estudiante de Biotecnología</p>
                        <p>Archivo de revista de Ingeniería en Biotecnología de UPSIN, con código fuente disponible en <a href="https://github.com/DarahRaccoon/Bt_Magazine" target="_blank" rel="noopener noreferrer" class="footer__link">GitHub</a></p>
                    </div>
                    <div class="footer__license">
                        <a rel="license" href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">
                            <img alt="Licencia Creative Commons BY-SA 4.0" width="88" height="31" loading="lazy" decoding="async" src="${siteUrl('assets/cc-by-sa-4.0.png')}" />
                        </a>
                    </div>
                </div>
            </footer>
        `;
    }

    class HeaderComponent extends HTMLElement {
        connectedCallback() {
            this.innerHTML = headerHTML;
            this.markActiveLink();
            this.initThemeToggle();
        }

        markActiveLink() {
            const currentPath = new URL(window.location.href).pathname;
            this.querySelectorAll('.nav__list a[href]').forEach((link) => {
                const linkPath = new URL(link.getAttribute('href'), window.location.href).pathname;
                if (linkPath === currentPath) {
                    link.setAttribute('aria-current', 'page');
                }
            });
        }

        initThemeToggle() {
            const toggle = this.querySelector('.theme-toggle');
            if (!toggle) return;

            const icon = toggle.querySelector('i');
            const updateToggle = () => {
                const dark = isDark();
                icon.className = `fas ${dark ? 'fa-sun' : 'fa-moon'}`;
                toggle.setAttribute('aria-pressed', String(dark));
                toggle.title = dark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro';
            };

            updateToggle();

            toggle.addEventListener('click', () => {
                const nextTheme = isDark() ? 'light' : 'dark';
                applyTheme(nextTheme);
                saveTheme(nextTheme);
                updateToggle();
            });

            // Si el usuario no ha elegido manualmente, seguir los cambios del sistema
            const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
            const handleSystemChange = (event) => {
                let savedTheme = null;
                try {
                    savedTheme = localStorage.getItem(STORAGE_KEY);
                } catch (e) {
                    // Ignorar
                }
                if (!savedTheme) {
                    applyTheme(event.matches ? 'dark' : 'light');
                    updateToggle();
                }
            };

            if (typeof mediaQuery.addEventListener === 'function') {
                mediaQuery.addEventListener('change', handleSystemChange);
            } else if (typeof mediaQuery.addListener === 'function') {
                mediaQuery.addListener(handleSystemChange);
            }
        }
    }

    class FooterComponent extends HTMLElement {
        connectedCallback() {
            this.innerHTML = getFooterHTML();
        }
    }

    if (!customElements.get('main-header')) {
        customElements.define('main-header', HeaderComponent);
    }
    if (!customElements.get('main-footer')) {
        customElements.define('main-footer', FooterComponent);
    }
})();
