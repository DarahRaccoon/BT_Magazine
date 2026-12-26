# BT_Magazine

Sitio estático de la revista estudiantil de Ingeniería en Biotecnología de la UPSIN, junto con las fuentes LaTeX de la revista en `Revista/`.

## Estructura web

- `index.html` — página de inicio.
- `0_html/` — páginas de publicaciones, envíos y licencia.
- `0_css/` — hoja de estilos.
- `0_js/` — componentes compartidos y lógica de cada página.
- `website_resources/` — imágenes originales y variantes responsive.
- `assets/` y `favicon.*` — fuente local, distintivo de licencia e iconos del sitio.
- `revista.json` — datos de números y artículos.

## Vista local

Sirve la raíz del repositorio por HTTP (abrir `index.html` con `file://` no funciona porque las páginas leen `revista.json`):

```bash
python3 -m http.server 8000
```

Después abre `http://localhost:8000/`.
