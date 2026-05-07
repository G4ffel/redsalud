document.addEventListener('DOMContentLoaded', () => {
    // === Lógica de Escala Braden NSRAS (Neonato) ===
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

        riskAlto.classList.remove('risk-selected', 'risk-dimmed');
        riskMod.classList.remove('risk-selected', 'risk-dimmed');
        riskBajo.classList.remove('risk-selected', 'risk-dimmed');

        // Escala Braden NSRAS:
        // En la imagen dice: Alto <= 13, Moderado 13-17, Bajo >= 17 (solapados)
        // Lógica correcta programática para evitar solapamientos visuales en JS:
        // Alto: <= 12
        // Moderado: 13 - 16
        // Bajo: >= 17
        if (answeredCount === bradenRows.length) {
            if (total <= 12) {
                riskAlto.classList.add('risk-selected');
                riskMod.classList.add('risk-dimmed');
                riskBajo.classList.add('risk-dimmed');
            } else if (total >= 13 && total <= 16) {
                riskAlto.classList.add('risk-dimmed');
                riskMod.classList.add('risk-selected');
                riskBajo.classList.add('risk-dimmed');
            } else if (total >= 17) {
                riskAlto.classList.add('risk-dimmed');
                riskMod.classList.add('risk-dimmed');
                riskBajo.classList.add('risk-selected');
            }
        }
    }
});

// Función para mostrar errores y hacer scroll automático
function showError(element, message) {
    alert(message);
    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    element.style.outline = '2px solid red';
    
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

// === Validación del Formulario antes de imprimir ===
window.validateForm = function() {
    // 1. Textos de info paciente
    const patientTexts = document.querySelectorAll('.patient-info input[type="text"], .patient-info input[type="number"], .patient-info input[type="date"]');
    for (let input of patientTexts) {
        if (input.value.trim() === '') {
            showError(input, 'Complete todos los campos de información del paciente: ' + (input.previousElementSibling ? input.previousElementSibling.innerText : ''));
            return;
        }
    }

    // 2. Cirugía Checkboxes
    const cirugiaCbs = document.querySelectorAll('.patient-info input[type="checkbox"]');
    let cirugiaOk = false;
    for (let cb of cirugiaCbs) {
        if (cb.checked) cirugiaOk = true;
    }
    if (!cirugiaOk) {
        showError(cirugiaCbs[0].parentElement, 'Seleccione al menos una opción en el tipo de Cirugía.');
        return;
    }

    // 3. Items de la checklist (columnas)
    const checkItems = document.querySelectorAll('.main-grid .check-item');
    for (let item of checkItems) {
        const textSpan = item.querySelector('span') ? item.querySelector('span').innerText : '';

        // Checkbox individual
        const singleCb = item.querySelector('input[type="checkbox"]:not(.check-inputs input)');
        if (singleCb && !singleCb.checked && !textSpan.includes('¿Cuál es su nombre') && !textSpan.includes('Asistente')) {
            showError(item, 'Falta confirmar la casilla de: "' + textSpan + '"');
            return;
        }
        
        // Grupos de checkboxes (SI/NO/NA)
        const group = item.querySelector('.check-inputs');
        if (group) {
            const groupCbs = group.querySelectorAll('input[type="checkbox"]');
            let groupOk = false;
            for (let cb of groupCbs) {
                if (cb.checked) groupOk = true;
            }
            if (!groupOk) {
                showError(item, 'Falta seleccionar una opción (SI/NO/NA) para: "' + textSpan + '"');
                return;
            }
        }

        // Text input con un checkbox NA al lado
        const textInput = item.querySelector('input[type="text"], input[type="number"]');
        if (textInput && group) {
            const naCb = item.querySelector('.check-inputs input[type="checkbox"]:last-child');
            if (!naCb || !naCb.checked) {
                if (textInput.value.trim() === '') {
                    showError(textInput, 'Complete el campo de texto requerido para: "' + textSpan + '" (o marque NA).');
                    return;
                }
            }
        }
    }

    // Si todo está bien, limpiar estilos y abrir diálogo de impresión
    document.querySelectorAll('[style*="outline: 2px solid red"]').forEach(el => el.style.outline = '');
    
    if (!window.isExportingPDF && typeof window.showGeneralPrintInstructions === 'function') {
        window.showGeneralPrintInstructions(() => window.print());
    } else {
        window.print();
    }
};

// === Función para autocompletar rápidamente en pruebas ===
window.fillFormForTesting = function() {
    document.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = false);

    const allTexts = document.querySelectorAll('input[type="text"]:not(#braden-total), input[type="number"]:not(#braden-total), input[type="date"]');
    allTexts.forEach(input => {
        if (input.type === 'number') {
            input.value = "10";
        } else if (input.type === 'date') {
            input.value = "2026-12-12";
        } else {
            input.value = "Prueba";
        }
    });

    const checkGroups = document.querySelectorAll('.check-inputs');
    checkGroups.forEach(group => {
        const cbs = group.querySelectorAll('input[type="checkbox"]');
        if (cbs.length > 0) cbs[0].checked = true; 
    });

    const spans = document.querySelectorAll('span');
    spans.forEach(span => {
        const cbs = span.querySelectorAll('input[type="checkbox"]');
        if (cbs.length > 1) {
            cbs[0].checked = true;
        }
    });

    const cirugiaGroup = document.querySelectorAll('.patient-info input[type="checkbox"]');
    if (cirugiaGroup.length > 0) cirugiaGroup[0].checked = true;

    const checkItems = document.querySelectorAll('.check-item');
    checkItems.forEach(item => {
        const looseCbs = Array.from(item.querySelectorAll('input[type="checkbox"]')).filter(cb => {
            return !cb.closest('.check-inputs') && !cb.closest('.patient-info');
        });
        
        looseCbs.forEach(cb => {
            const parentCbs = cb.parentElement.querySelectorAll('input[type="checkbox"]');
            if (parentCbs.length === 1) {
                cb.checked = true; 
            }
        });
    });

    const bradenRows = document.querySelectorAll('.braden-row');
    bradenRows.forEach(row => {
        const cells = row.querySelectorAll('.braden-cell');
        if (cells.length > 0) {
            cells[cells.length - 1].click(); // Seleccionar "Riesgo Bajo"
        }
    });
    
    document.querySelectorAll('[style*="outline: 2px solid red"]').forEach(el => el.style.outline = '');
};
