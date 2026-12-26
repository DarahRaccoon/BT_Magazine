(function () {
    'use strict';

    const CONTENIDO_POR_TIPO = {
        investigacion: {
            intro: [
                'Para los artículos de investigación, el manuscrito debe seguir la estructura estándar <strong>IMRyDC</strong> (Introducción, Materiales-Métodos, Resultados-Discusión y Conclusión).',
                'Organiza el documento en el siguiente orden:'
            ],
            secciones: [
                {
                    titulo: 'Título',
                    parrafos: [
                        'Debe ser claro, conciso y descriptivo del contenido del artículo. Debe reflejar el objetivo principal de la investigación y captar el interés del lector.',
                        'Se recomienda que no exceda las 15 palabras.'
                    ]
                },
                {
                    titulo: 'Autores',
                    parrafos: [
                        'Incluir nombres completos (iniciando por apellidos) de todos los autores.',
                        'Designar a uno de los autores como autor de correspondencia y añadir su correo electrónico junto a su nombre. Se contactará con este en caso de correcciones o aclaraciones.'
                    ]
                },
                {
                    titulo: 'Resumen',
                    parrafos: [
                        'Debe sintetizar el contenido del artículo de manera clara y estructurada, incluyendo justificación del artículo, metodología, resultados principales y conclusiones.',
                        'Máximo 250 palabras. No debe contener citas bibliográficas.'
                    ]
                },
                {
                    titulo: 'Palabras clave',
                    parrafos: [
                        'Seleccionar <strong>3-5 palabras clave</strong> que representen los temas principales del artículo.'
                    ]
                },
                {
                    titulo: 'Introducción',
                    parrafos: [
                        'Presenta el estado actual de la investigación sobre el tema y justifica la relevancia del estudio. Debe incluir el objetivo principal y, opcionalmente, las hipótesis planteadas.'
                    ]
                },
                {
                    titulo: 'Materiales y métodos',
                    parrafos: [
                        'Describir detalladamente el diseño experimental, la muestra utilizada, los materiales, instrumentos y procedimientos empleados. Debe incluir información suficiente para que otro investigador pueda replicar el estudio.'
                    ]
                },
                {
                    titulo: 'Resultados y discusión',
                    parrafos: [
                        'Se presentan los hallazgos encontrados de manera objetiva y clara y se interpretan en relación con los objetivos planteados y la literatura existente.',
                        'Destacar los hallazgos más relevantes, explicar posibles limitaciones y sugerir líneas de investigación futuras.',
                        'Utilizar tablas y figuras cuando sea necesario para mejorar la comunicación de los datos.'
                    ]
                },
                {
                    titulo: 'Conclusiones',
                    parrafos: [
                        'Resumir los principales hallazgos y su significado en el contexto del campo de estudio. Debe responder a los objetivos planteados y destacar las implicaciones prácticas o teóricas del trabajo.'
                    ]
                },
                {
                    titulo: 'Bibliografía',
                    parrafos: [
                        'Listar todas las referencias citadas en el texto siguiendo el <strong>formato APA (7ma edición)</strong>. Asegurarse de que todas las citas en el texto correspondan con las referencias listadas y viceversa.'
                    ]
                }
            ]
        },

        review: {
            intro: [
                'Los artículos de revisión (<strong>Review</strong>) analizan y sintetizan literatura científica reciente sobre un tema de biotecnología. No requieren una sección experimental de materiales y métodos.',
                'Organiza el documento en el siguiente orden:'
            ],
            secciones: [
                {
                    titulo: 'Título',
                    parrafos: [
                        'Debe ser claro, conciso e indicar que se trata de una revisión o síntesis del tema abordado.',
                        'Se recomienda que no exceda las 15 palabras.'
                    ]
                },
                {
                    titulo: 'Autores',
                    parrafos: [
                        'Incluir nombres completos (iniciando por apellidos) de todos los autores.',
                        'Designar a uno de los autores como autor de correspondencia y añadir su correo electrónico junto a su nombre.'
                    ]
                },
                {
                    titulo: 'Resumen',
                    parrafos: [
                        'Sintetizar el tema de la revisión, el enfoque del análisis, los principales hallazgos o tendencias identificadas y las conclusiones.',
                        'Máximo 250 palabras. No debe contener citas bibliográficas.'
                    ]
                },
                {
                    titulo: 'Palabras clave',
                    parrafos: [
                        'Seleccionar <strong>3-5 palabras clave</strong> que representen los temas principales del artículo.'
                    ]
                },
                {
                    titulo: 'Introducción',
                    parrafos: [
                        'Presentar de manera general y rápida el tema central, su relevancia y el objetivo de la revisión.'
                    ]
                },
                {
                    titulo: 'Materiales y métodos',
                    parrafos: [
                        'Describir detalladamente el método de búsqueda, los criterios de inclusión/exclusión de artículos.'
                    ]
                },
                {
                    titulo: 'Desarrollo / Temas principales',
                    parrafos: [
                        'Organizar la información revisada en subtemas lógicos (por ejemplo: mecanismos, aplicaciones, retos actuales o comparativas).',
                        'Apoyarse en tablas comparativas y figuras cuando ayuden a sintetizar la información.'
                    ]
                },
                {
                    titulo: 'Conclusiones',
                    parrafos: [
                        'Resumir el panorama general derivado de la revisión, destacar vacíos de conocimiento y proponer perspectivas futuras.'
                    ]
                },
                {
                    titulo: 'Bibliografía',
                    parrafos: [
                        'Listar todas las referencias citadas en el texto siguiendo el <strong>formato APA (7ma edición)</strong>. Se recomienda priorizar fuentes científicas recientes.'
                    ]
                }
            ]
        },

        especial: {
            intro: [
                'La categoría <strong>Especial</strong> permite un formato más flexible para textos de divulgación, ensayos, notas de actualidad o colaboraciones temáticas.',
                'Se recomienda seguir esta estructura básica:'
            ],
            secciones: [
                {
                    titulo: 'Título',
                    parrafos: [
                        'Atractivo, claro y acorde al tono divulgativo o de opinión del texto.'
                    ]
                },
                {
                    titulo: 'Autores',
                    parrafos: [
                        'Incluir nombres completos (iniciando por apellidos) de todos los autores y designar un autor de correspondencia con su correo electrónico.'
                    ]
                },
                {
                    titulo: 'Introducción',
                    parrafos: [
                        'Plantear de forma directa el tema, su importancia o la postura central del texto para captar el interés del lector.'
                    ]
                },
                {
                    titulo: 'Cuerpo del texto',
                    parrafos: [
                        'Desarrollar las ideas de forma clara y accesible. Se permite dividir el contenido con subtítulos para facilitar la lectura.'
                    ]
                },
                {
                    titulo: 'Cierre o reflexión final',
                    parrafos: [
                        'Concluir con las ideas clave, implicaciones o una reflexión que invite a la discusión.'
                    ]
                },
                {
                    titulo: 'Referencias (opcional)',
                    parrafos: [
                        'Si se citan datos, estudios o fuentes externas, incluirlas al final siguiendo el <strong>formato APA (7ma edición)</strong>.'
                    ]
                }
            ]
        }
    };

    const panel = document.getElementById('secciones-panel');
    const botones = document.querySelectorAll('.enviar__selector-btn');

    if (!panel || botones.length === 0) return;

    function renderizarTipo(tipo) {
        const data = CONTENIDO_POR_TIPO[tipo];
        if (!data) return;

        const introHTML = data.intro
            .map((texto) => `<p>${texto}</p>`)
            .join('');

        const seccionesHTML = data.secciones
            .map(
                (sec) => `
                <div class="enviar__seccion">
                    <h4>${sec.titulo}</h4>
                    ${sec.parrafos.map((p) => `<p>${p}</p>`).join('')}
                </div>
            `
            )
            .join('');

        panel.innerHTML = `${introHTML}${seccionesHTML}`;
        panel.dataset.tipo = tipo;

        botones.forEach((btn) => {
            btn.setAttribute('aria-pressed', String(btn.dataset.tipo === tipo));
        });
    }

    botones.forEach((btn) => {
        btn.addEventListener('click', () => renderizarTipo(btn.dataset.tipo));
    });

    // Renderizado inicial
    renderizarTipo('investigacion');
})();
