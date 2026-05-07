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
        { nombre: "Bebé Rojas Silva", rut: "26.123.456-0", edad: "1 mes" },
        { nombre: "Matías Polanco", rut: "21.164.456-7", edad: "24" }
    ];

    rutInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            
            // Limpia el input de puntos, guiones y espacios
            const cleanRut = (r) => r.replace(/[^0-9kK]/g, '').toLowerCase();
            const searchRutCleaned = cleanRut(rutInput.value);
            
            // Busca coincidencia comparando los RUTs limpios
            const patient = mockPatients.find(p => cleanRut(p.rut) === searchRutCleaned);
            
            if (patient) {
                nombreInput.value = patient.nombre;
                rutInput.value = patient.rut; // Rellena con el formato correcto (puntos y guion)
                edadInput.value = patient.edad;
                
                // Efecto visual de autocompletado
                [nombreInput, rutInput, edadInput].forEach(inp => {
                    inp.style.backgroundColor = '#e6f3f2';
                    setTimeout(() => inp.style.backgroundColor = '', 600);
                });
            } else {
                alert('Paciente no encontrado en la base de datos simulada.');
            }
        }
    });

    // Restringir ciertos campos a solo letras
    document.querySelectorAll('input[type="text"]').forEach(input => {
        const id = input.id || '';
        const parentText = input.parentElement ? input.parentElement.textContent : '';
        
        // Identificar campos que deben ser solo letras
        if (
            id === 'patient-nombre' ||
            parentText.includes('Nombre Enfermera') ||
            parentText.includes('Nombre y firma') ||
            parentText.includes('PABELLONERO') ||
            parentText.includes('ARSENALERO') ||
            parentText.includes('Patólogo') ||
            parentText.includes('Cirujano') ||
            parentText.includes('Anestesista')
        ) {
            input.addEventListener('input', function() {
                // Permite letras, espacios, guiones y caracteres acentuados
                this.value = this.value.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ\s\-]/g, '');
            });
        }
    });
});
