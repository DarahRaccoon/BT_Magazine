(function () {
    'use strict';

    const ASSET_VERSION = '20261225h';
    const cover = document.querySelector('[data-latest-cover]');
    const title = document.querySelector('[data-latest-title]');
    const desc = document.querySelector('[data-latest-desc]');
    const viewLink = document.querySelector('[data-latest-view]');
    const downloadLink = document.querySelector('[data-latest-download]');

    if (!cover || !title) return;

    fetch(`revista.json?v=${ASSET_VERSION}`)
        .then((response) => {
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return response.json();
        })
        .then((data) => {
            const numeros = Array.isArray(data.numeros) ? data.numeros : [];
            const latest = numeros.find((num) => num.destacado === true)
                || numeros.find((num) => num.numero === 0)
                || numeros[0];

            if (!latest) return;

            const fecha = latest.fecha || '';
            title.textContent = `Número ${latest.numero}${fecha ? ' · ' + fecha : ''}`;

            if (latest.descripcion && desc) {
                desc.textContent = latest.descripcion;
            }

            if (latest.portada && cover.getAttribute('src') !== latest.portada) {
                cover.src = latest.portada;
            }
            cover.alt = `Portada del Número ${latest.numero} de BT_Magazine`;

            if (latest.archivoPDF) {
                if (viewLink) viewLink.href = latest.archivoPDF;
                if (downloadLink) downloadLink.href = latest.archivoPDF;
            }
        })
        .catch((error) => {
            console.warn('No se pudo actualizar la tarjeta del último número:', error);
        });
})();
