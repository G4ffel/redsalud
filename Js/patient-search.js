document.addEventListener('DOMContentLoaded', () => {
    const nombreInput = document.getElementById('patient-nombre');
    const rutInput = document.getElementById('patient-rut');
    const edadInput = document.getElementById('patient-edad');

    if (!nombreInput || !rutInput || !edadInput) return;

    // Base de datos simulada
    const mockPatients = [
        { nombre: "Juan Pérez García", rut: "12.345.678-9", edad: "45" },
        { nombre: "María González Soto", rut: "9.876.543-2", edad: "32" },
        { nombre: "Carlos López Silva", rut: "15.678.901-K", edad: "60" },
        { nombre: "Ana Martínez Ruiz", rut: "20.123.456-7", edad: "28" },
        { nombre: "Tomás Castillo Vega", rut: "25.987.654-3", edad: "8" },
        { nombre: "Bebé Rojas Silva", rut: "26.123.456-0", edad: "1 mes" }
    ];

    // Crear el cuadro (dropdown flotante)
    const dropdown = document.createElement('div');
    dropdown.className = 'patient-dropdown';
    dropdown.style.display = 'none';
    dropdown.style.position = 'absolute';
    dropdown.style.backgroundColor = 'white';
    dropdown.style.border = '1px solid #ccc';
    dropdown.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
    dropdown.style.zIndex = '1000';
    dropdown.style.maxHeight = '250px';
    dropdown.style.overflowY = 'auto';
    dropdown.style.borderRadius = '4px';

    document.body.appendChild(dropdown);

    function showDropdown() {
        dropdown.innerHTML = '';
        
        // Título del cuadro
        const title = document.createElement('div');
        title.style.padding = '8px 12px';
        title.style.backgroundColor = '#f4f6f8';
        title.style.borderBottom = '1px solid #ddd';
        title.style.fontSize = '11px';
        title.style.fontWeight = 'bold';
        title.style.color = '#003B5C';
        title.innerText = 'Buscador de Pacientes (Simulado)';
        dropdown.appendChild(title);

        mockPatients.forEach(p => {
            const item = document.createElement('div');
            item.style.padding = '10px 12px';
            item.style.cursor = 'pointer';
            item.style.borderBottom = '1px solid #eee';
            item.style.fontFamily = 'Arial, sans-serif';
            item.style.fontSize = '12px';
            item.style.transition = 'background-color 0.2s';
            
            item.innerHTML = `<strong>${p.nombre}</strong><br><small style="color: #666;">RUT: ${p.rut} &nbsp;|&nbsp; Edad: ${p.edad}</small>`;
            
            item.addEventListener('mouseenter', () => item.style.backgroundColor = '#e6f3f2'); // Hover turquesa claro
            item.addEventListener('mouseleave', () => item.style.backgroundColor = 'white');
            
            item.addEventListener('click', () => {
                nombreInput.value = p.nombre;
                rutInput.value = p.rut;
                edadInput.value = p.edad;
                dropdown.style.display = 'none';
                
                // Efecto visual de que se autocompletaron
                [nombreInput, rutInput, edadInput].forEach(inp => {
                    inp.style.backgroundColor = '#e6f3f2';
                    setTimeout(() => inp.style.backgroundColor = '', 600);
                });
            });
            dropdown.appendChild(item);
        });
        
        const rect = nombreInput.getBoundingClientRect();
        dropdown.style.left = rect.left + 'px';
        dropdown.style.top = (rect.bottom + window.scrollY) + 'px';
        dropdown.style.width = Math.max(rect.width, 260) + 'px';
        dropdown.style.display = 'block';
    }

    nombreInput.addEventListener('focus', showDropdown);
    nombreInput.addEventListener('click', showDropdown);
    
    // Filtrar mientras se escribe
    nombreInput.addEventListener('input', (e) => {
        const val = e.target.value.toLowerCase();
        const items = dropdown.querySelectorAll('div:not(:first-child)');
        items.forEach((item, index) => {
            const p = mockPatients[index];
            if (p.nombre.toLowerCase().includes(val) || p.rut.includes(val)) {
                item.style.display = 'block';
            } else {
                item.style.display = 'none';
            }
        });
    });

    // Ocultar al hacer clic fuera
    document.addEventListener('click', (e) => {
        if (e.target !== nombreInput && !dropdown.contains(e.target)) {
            dropdown.style.display = 'none';
        }
    });
});
