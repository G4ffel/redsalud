window.validateForm = function() {
    function showError(element, message) {
        alert(message);
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        
        element.style.transition = 'outline 0.3s';
        element.style.outline = '2px solid red';
        element.style.outlineOffset = '2px';
        
        if (element.focus && typeof element.focus === 'function') {
            element.focus({preventScroll: true});
        }
        
        // Quitar el rojo inmediatamente si el usuario interactúa
        const clearRed = () => {
            element.style.outline = '';
            element.removeEventListener('input', clearRed);
            element.removeEventListener('change', clearRed);
            element.removeEventListener('click', clearRed);
        };
        
        element.addEventListener('input', clearRed);
        element.addEventListener('change', clearRed);
        element.addEventListener('click', clearRed);
        
        setTimeout(() => {
            element.style.outline = '';
        }, 3500);
    }

    // 1. Check patient info text inputs
    const patientTexts = document.querySelectorAll('.patient-info input[type="text"], .patient-info input[type="number"], .patient-info input[type="date"]');
    for (let input of patientTexts) {
        if (input.value.trim() === '') {
            let label = input.parentElement.innerText.replace(':', '').trim();
            showError(input, 'Complete el campo de información del paciente: ' + label);
            return;
        }
    }

    // 2. Check cirugía checkboxes - at least one
    const cirugiaCbs = document.querySelectorAll('.patient-info input[type="checkbox"]');
    let cirugiaOk = false;
    for (let cb of cirugiaCbs) {
        if (cb.checked) cirugiaOk = true;
    }
    if (!cirugiaOk) {
        const cirugiaGroup = document.querySelector('.patient-info > div:nth-child(3)');
        showError(cirugiaGroup || cirugiaCbs[0], 'Seleccione al menos una opción en el tipo de Cirugía.');
        return;
    }

    // 3. Check each check-item
    const checkItems = document.querySelectorAll('.check-item');
    for (let item of checkItems) {
        let questionText = "esta opción";
        const span = item.querySelector('span');
        const strong = item.querySelector('strong');
        if (span && span.innerText.trim()) {
            questionText = span.innerText.trim();
        } else if (strong && strong.innerText.trim()) {
            questionText = strong.innerText.trim();
        } else {
            questionText = item.innerText.replace(/SI|NO|NA/g, '').trim();
        }

        // Single checkbox
        const singleCbOrig = item.querySelector('input[type="checkbox"]:not(.check-inputs input)');
        if (singleCbOrig && !singleCbOrig.checked) {
            // Exception: if there's a text input inside check-item, sometimes it's an alternative, but typically both are required.
            showError(item, 'Falta confirmar la casilla de: "' + questionText + '"');
            return;
        }

        // Group checkboxes (SI / NO / NA) - at least one
        const group = item.querySelector('.check-inputs');
        if (group) {
            const groupCbs = group.querySelectorAll('input[type="checkbox"]');
            let groupOk = false;
            for (let cb of groupCbs) {
                if (cb.checked) groupOk = true;
            }
            if (!groupOk) {
                showError(group, 'Seleccione una opción (Ej: SI/NO/NA) en: "' + questionText + '"');
                return;
            }
        }

        // Text input if present inside check-item
        const textInput = item.querySelector('input[type="text"], input[type="number"]');
        if (textInput) {
            // Ver si hay un checkbox NA cerca que esté marcado
            const naCb = Array.from(item.querySelectorAll('input[type="checkbox"]')).find(cb => {
                const parentText = cb.parentElement ? cb.parentElement.innerText : '';
                return parentText.includes('NA') || (cb.nextSibling && cb.nextSibling.textContent && cb.nextSibling.textContent.includes('NA'));
            });

            if (!naCb || !naCb.checked) {
                if (textInput.value.trim() === '') {
                    showError(textInput, 'Complete el campo de texto para: "' + questionText + '" (o marque NA si aplica)');
                    return;
                }
            }
        }
    }

    // 4. Check all other text inputs (tables, field-groups, etc.)
    const allTexts = document.querySelectorAll('input[type="text"]:not(.patient-info input):not(.check-item input):not(#braden-total):not([disabled]), input[type="number"]:not(.patient-info input):not(.check-item input):not(#braden-total):not([disabled]), input[type="date"]:not(.patient-info input):not(.check-item input):not([disabled])');
    for (let input of allTexts) {
        if (input.value.trim() === '') {
            const fg = input.closest('.field-group');
            if (fg) {
                const naCb = fg.querySelector('input[type="checkbox"]');
                if (naCb && naCb.checked) {
                    continue; // NA está marcado, se permite vacío
                }
            }

            let contextMsg = 'Complete este campo de texto.';
            const tr = input.closest('tr');
            if (tr) {
                const criterio = tr.querySelector('.col-criterio');
                if (criterio) {
                    contextMsg = 'Complete el valor en la tabla para: ' + criterio.innerText.trim();
                }
            } else if (fg) {
                contextMsg = 'Falta completar información en: ' + fg.innerText.split(':')[0].trim();
            } else if (input.previousSibling && input.previousSibling.textContent && input.previousSibling.textContent.trim()) {
                contextMsg = 'Complete el campo: ' + input.previousSibling.textContent.trim();
            }
            showError(input, contextMsg);
            return;
        }
    }

    // 5. Escala Braden Q check
    const bradenRows = document.querySelectorAll('.braden-row');
    for (let row of bradenRows) {
        if (!row.querySelector('.selected')) {
            const criterio = row.querySelector('.col-criterio').innerText.trim();
            showError(row, 'Falta seleccionar una opción en la Escala Braden Q para: "' + criterio + '"');
            return;
        }
    }

    // If all validations pass
    if (!window.isExportingPDF && typeof window.showGeneralPrintInstructions === 'function') {
        window.showGeneralPrintInstructions(() => window.print());
    } else {
        window.print();
    }
}

// Lógica de Escala Braden Q
document.addEventListener('DOMContentLoaded', () => {
    const bradenRows = document.querySelectorAll('.braden-row');
    const totalInput = document.getElementById('braden-total');
    const riskAlto = document.getElementById('braden-riesgo-alto');
    const riskMod = document.getElementById('braden-riesgo-mod');
    const riskBajo = document.getElementById('braden-riesgo-bajo');

    bradenRows.forEach(row => {
        const cells = row.querySelectorAll('.braden-cell');
        cells.forEach(cell => {
            cell.addEventListener('click', () => {
                cells.forEach(c => c.classList.remove('selected'));
                cell.classList.add('selected');
                updateBradenTotal();
            });
        });
    });

    function updateBradenTotal() {
        let total = 0;
        let answeredCount = 0;
        bradenRows.forEach(row => {
            const selected = row.querySelector('.selected');
            if (selected) {
                total += parseInt(selected.getAttribute('data-score'));
                answeredCount++;
            }
        });
        
        if(answeredCount > 0) {
            totalInput.value = total;
        } else {
            totalInput.value = '';
        }

        // Resetear clases
        riskAlto.classList.remove('risk-selected', 'risk-dimmed');
        riskMod.classList.remove('risk-selected', 'risk-dimmed');
        riskBajo.classList.remove('risk-selected', 'risk-dimmed');

        // Si se respondieron todas, resaltar la que corresponde
        if (answeredCount === bradenRows.length) {
            if (total <= 16) {
                riskAlto.classList.add('risk-selected');
                riskMod.classList.add('risk-dimmed');
                riskBajo.classList.add('risk-dimmed');
            } else if (total >= 17 && total <= 21) {
                riskAlto.classList.add('risk-dimmed');
                riskMod.classList.add('risk-selected');
                riskBajo.classList.add('risk-dimmed');
            } else if (total >= 22) {
                riskAlto.classList.add('risk-dimmed');
                riskMod.classList.add('risk-dimmed');
                riskBajo.classList.add('risk-selected');
            }
        }
    }
});

// Función para rellenar automáticamente el formulario para pruebas
window.fillFormForTesting = function() {
    // 1. Limpiar todos los checkboxes primero
    document.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = false);

    // 2. Textos
    const allTexts = document.querySelectorAll('input[type="text"]:not(#braden-total):not([disabled]), input[type="number"]:not(#braden-total):not([disabled]), input[type="date"]:not([disabled])');
    allTexts.forEach(input => {
        if (input.type === 'number') {
            input.value = "10";
        } else if (input.type === 'date') {
            input.value = "2026-12-12";
        } else {
            input.value = "Prueba";
        }
    });

    // 3. Marcar checkboxes inteligentemente
    // Grupos con SI/NO/NA
    const checkGroups = document.querySelectorAll('.check-inputs');
    checkGroups.forEach(group => {
        const cbs = group.querySelectorAll('input[type="checkbox"]');
        if (cbs.length > 0) cbs[0].checked = true; // Marcar "SI"
    });

    // Checkboxes en spans (ej. Sello ocular: Si No)
    const spans = document.querySelectorAll('span');
    spans.forEach(span => {
        const cbs = span.querySelectorAll('input[type="checkbox"]');
        if (cbs.length > 1) {
            cbs[0].checked = true; // Marcar el primero
        }
    });

    // Grupo especial de cirugía
    const cirugiaGroup = document.querySelectorAll('.patient-info input[type="checkbox"]');
    if (cirugiaGroup.length > 0) cirugiaGroup[0].checked = true;

    // Checkboxes sueltos (confirmaciones simples)
    const checkItems = document.querySelectorAll('.check-item');
    checkItems.forEach(item => {
        const looseCbs = Array.from(item.querySelectorAll('input[type="checkbox"]')).filter(cb => {
            return !cb.closest('.check-inputs') && !cb.closest('.patient-info');
        });
        
        looseCbs.forEach(cb => {
            const parentCbs = cb.parentElement.querySelectorAll('input[type="checkbox"]');
            if (parentCbs.length === 1) {
                cb.checked = true; // Confirmación simple
            }
        });
    });
    
    // Casos especiales: "Nombre del procedimiento realizado..." checkbox al lado de un texto
    const inputConCb = document.querySelector('input[type="text"] + input[type="checkbox"]');
    if (inputConCb) inputConCb.checked = true;

    // 4. Escala Braden Q
    const bradenRows = document.querySelectorAll('.braden-row');
    bradenRows.forEach(row => {
        const cells = row.querySelectorAll('.braden-cell');
        if (cells.length > 0) {
            cells[cells.length - 1].click(); // Riesgo Bajo (opción 4)
        }
    });
    
    // 5. Limpiar alertas visuales previas
    const errorItems = document.querySelectorAll('[style*="outline: 2px solid red"]');
    errorItems.forEach(el => {
        el.style.outline = '';
    });
}
