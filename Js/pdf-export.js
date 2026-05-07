window.downloadPDF = function (type) {
    const originalPrint = window.print;
    let isValid = false;

    // Sobrescribimos temporalmente window.print
    window.isExportingPDF = true;
    window.print = function () {
        isValid = true;
    };

    // Validar el formulario
    if (typeof window.validateForm === 'function') {
        window.validateForm();
    } else if (typeof validateForm === 'function') {
        validateForm();
    } else {
        isValid = true;
    }

    // Restaurar
    window.print = originalPrint;
    window.isExportingPDF = false;

    // Si la validación pasó, mostrar el modal de instrucciones
    if (isValid) {
        showPrintInstructions(() => {
            // Cambiamos el título para que el archivo PDF tenga un nombre perfecto
            const originalTitle = document.title;
            const dateStr = new Date().toISOString().split('T')[0];
            document.title = `Lista_Chequeo_${type}_${dateStr}`;

            // Ejecutar el motor nativo
            window.print();

            // Restaurar el título original
            document.title = originalTitle;
        });
    }
};

function showPrintInstructions(onConfirm) {
    // Evitar duplicados
    if (document.getElementById('pdf-modal-overlay')) return;

    const overlay = document.createElement('div');
    overlay.id = 'pdf-modal-overlay';
    overlay.style.position = 'fixed';
    overlay.style.top = '0';
    overlay.style.left = '0';
    overlay.style.width = '100vw';
    overlay.style.height = '100vh';
    overlay.style.backgroundColor = 'rgba(0,0,0,0.6)';
    overlay.style.display = 'flex';
    overlay.style.justifyContent = 'center';
    overlay.style.alignItems = 'center';
    overlay.style.zIndex = '99999';
    overlay.style.fontFamily = 'Arial, sans-serif';
    overlay.style.backdropFilter = 'blur(4px)'; // Toque premium

    const modal = document.createElement('div');
    modal.style.backgroundColor = 'white';
    modal.style.padding = '35px 40px';
    modal.style.borderRadius = '16px';
    modal.style.width = '420px';
    modal.style.boxShadow = '0 20px 40px rgba(0,0,0,0.3)';
    modal.style.textAlign = 'center';
    modal.style.animation = 'fadeIn 0.3s ease-out';

    // Inyectar keyframes para la animación
    const style = document.createElement('style');
    style.innerHTML = `@keyframes fadeIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }`;
    document.head.appendChild(style);

    const title = document.createElement('h3');
    title.innerText = 'Descarga de PDF';
    title.style.color = '#008784'; // RedSalud Primary
    title.style.marginTop = '0';
    title.style.fontSize = '20px';
    title.style.marginBottom = '15px';

    const text = document.createElement('p');
    text.innerHTML = `A continuación, se abrirá una ventana para guardar el archivo. Sigue estos pasos:<br><br>
    <div style="text-align: left; background: #f8f9fa; padding: 15px; border-radius: 8px; border-left: 4px solid #008784;">
        <b>1.</b> En la ventana que aparecerá, busca <b>Destino</b>.<br>
        <b>2.</b> Cambia la opción a <b>"Guardar como PDF"</b>.<br>
        <b>3.</b> Haz clic en el botón <b>Guardar</b>.
    </div>`;
    text.style.fontSize = '15px';
    text.style.color = '#444';
    text.style.lineHeight = '1.6';
    text.style.margin = '20px 0';

    const btn = document.createElement('button');
    btn.innerText = 'Entendido, continuar';
    btn.style.backgroundColor = '#008784';
    btn.style.color = 'white';
    btn.style.border = 'none';
    btn.style.padding = '12px 24px';
    btn.style.borderRadius = '8px';
    btn.style.cursor = 'pointer';
    btn.style.fontWeight = 'bold';
    btn.style.fontSize = '15px';
    btn.style.width = '100%';
    btn.style.transition = 'background-color 0.2s';

    btn.onmouseover = () => btn.style.backgroundColor = '#006d6a';
    btn.onmouseout = () => btn.style.backgroundColor = '#008784';

    btn.onclick = () => {
        document.body.removeChild(overlay);
        onConfirm();
    };

    modal.appendChild(title);
    modal.appendChild(text);
    modal.appendChild(btn);
    overlay.appendChild(modal);
    document.body.appendChild(overlay);
}

window.showGeneralPrintInstructions = function(onConfirm) {
    if (document.getElementById('print-modal-overlay')) return;

    const overlay = document.createElement('div');
    overlay.id = 'print-modal-overlay';
    overlay.style.position = 'fixed';
    overlay.style.top = '0';
    overlay.style.left = '0';
    overlay.style.width = '100vw';
    overlay.style.height = '100vh';
    overlay.style.backgroundColor = 'rgba(0,0,0,0.6)';
    overlay.style.display = 'flex';
    overlay.style.justifyContent = 'center';
    overlay.style.alignItems = 'center';
    overlay.style.zIndex = '99999';
    overlay.style.fontFamily = 'Arial, sans-serif';
    overlay.style.backdropFilter = 'blur(4px)';

    const modal = document.createElement('div');
    modal.style.backgroundColor = 'white';
    modal.style.padding = '35px 40px';
    modal.style.borderRadius = '16px';
    modal.style.width = '420px';
    modal.style.boxShadow = '0 20px 40px rgba(0,0,0,0.3)';
    modal.style.textAlign = 'center';
    modal.style.animation = 'fadeIn 0.3s ease-out';

    const title = document.createElement('h3');
    title.innerText = 'Impresión de Documento';
    title.style.color = '#008784';
    title.style.marginTop = '0';
    title.style.fontSize = '20px';
    title.style.marginBottom = '15px';

    const text = document.createElement('p');
    text.innerHTML = `Para una impresión óptima, asegúrate de configurar lo siguiente en la ventana que aparecerá:<br><br>
    <div style="text-align: left; background: #f8f9fa; padding: 15px; border-radius: 8px; border-left: 4px solid #008784; font-size: 14px;">
        <b>1.</b> Activa la opción <b>"Gráficos de fondo"</b>.<br>
        <b>2.</b> Desactiva <b>"Encabezados y pies de página"</b>.<br>
        <b>3.</b> Establece los márgenes en <b>"Ninguno"</b> o <b>"Mínimo"</b>.<br>
        <b>4.</b> Ajusta la escala a <b>"Ajustar a la página"</b> o <b>90-100%</b>.
    </div>`;
    text.style.fontSize = '15px';
    text.style.color = '#444';
    text.style.lineHeight = '1.6';
    text.style.margin = '20px 0';

    const btn = document.createElement('button');
    btn.innerText = 'Entendido, imprimir';
    btn.style.backgroundColor = '#008784';
    btn.style.color = 'white';
    btn.style.border = 'none';
    btn.style.padding = '12px 24px';
    btn.style.borderRadius = '8px';
    btn.style.cursor = 'pointer';
    btn.style.fontWeight = 'bold';
    btn.style.fontSize = '15px';
    btn.style.width = '100%';
    btn.style.transition = 'background-color 0.2s';

    btn.onmouseover = () => btn.style.backgroundColor = '#006d6a';
    btn.onmouseout = () => btn.style.backgroundColor = '#008784';

    btn.onclick = () => {
        document.body.removeChild(overlay);
        onConfirm();
    };

    modal.appendChild(title);
    modal.appendChild(text);
    modal.appendChild(btn);
    overlay.appendChild(modal);
    document.body.appendChild(overlay);
};
