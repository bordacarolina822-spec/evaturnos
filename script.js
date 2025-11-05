document.addEventListener('DOMContentLoaded', () => {

    // =================================================================
    // 1. DATOS DE SIMULACIÓN (Reemplazar con datos reales de una BD)
    // =================================================================

    const turnosDisponibles = {
        'Clínica Médica': 5,
        'Pediatría': 2,
        'Traumatología': 0,
        'Ginecología': 3,
        'Enfermería': 8,
        'Diagnóstico por Imagen': 1
    };
    
    const agentesData = [
        { id: 1, nombre: 'Dr. De La Fuente Sergio', especialidad: 'Clínica Médica', infoUrl: 'medico_de_la_fuente.html', imgSrc: 'ruta/a/imagen_del_medico_1.jpg' },
        { id: 2, nombre: 'Dra. Cristina Lopez', especialidad: 'Pediatría', infoUrl: 'medico_cristina_lopez.html', imgSrc: 'ruta/a/imagen_del_medico_2.jpg' },
        { id: 3, nombre: 'Dr. Simón Romero', especialidad: 'Traumatología', infoUrl: 'medico_simon_romero.html', imgSrc: 'ruta/a/imagen_del_medico_3.jpg' },
        { id: 4, nombre: 'Dr. Pedro Quinto', especialidad: 'Ginecología', infoUrl: 'medico_pedro_quinto.html', imgSrc: 'ruta/a/imagen_del_medico_4.jpg' },
        { id: 5, nombre: 'Enf. Maria Soto', especialidad: 'Enfermería', infoUrl: 'medico_maria_soto.html', imgSrc: 'ruta/a/imagen_del_medico_5.jpg' },
        { id: 6, nombre: 'Lic. Juan Perez', especialidad: 'Diagnóstico por Imagen', infoUrl: 'lic_juan_perez.html', imgSrc: 'ruta/a/imagen_del_medico_6.jpg' }
    ];

    const horariosDisponibles = ['08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30'];

    const ID_MEDICO_ACTUAL = window.ID_MEDICO_ACTUAL || null;

    // =================================================================
    // 2. FUNCIONES DE API (ahora conectadas a PHP real)
    // =================================================================
    async function cargarTurnosOcupados(idMedico, fecha) {
        try {
            const response = await fetch(`php/obtener_turnos.php?id_medico=${idMedico}&fecha=${fecha}`);

            if (!response.ok) {
                console.warn(`[WARN] Falló conexión con backend PHP. Usando datos simulados.`);
                if (idMedico === 1) return ['09:00', '14:30'];
                if (idMedico === 2) return ['10:00'];
                return [];
            }

            const result = await response.json();
            if (result.status === 'success') {
                return result.turnos.map(turno => turno.hora_turno.substring(0, 5));
            } else {
                console.error("Error del servidor:", result.message);
                return [];
            }
        } catch (error) {
            console.error("Error al cargar turnos:", error);
            return [];
        }
    }

    // =================================================================
    // 3. FUNCIONES DE RENDERIZADO (ya existentes)
    // =================================================================
    const mostrarTurnos = () => {
        const turnosElement = document.getElementById('turnosDisponibles');
        if (!turnosElement) return;
        
        let htmlContent = '<ul class="list-unstyled">';
        let hayTurnos = false;
        
        for (const especialidad in turnosDisponibles) {
            const cantidad = turnosDisponibles[especialidad];
            if (cantidad > 0) {
                htmlContent += `<li><strong>${especialidad}:</strong> ${cantidad} turno(s) disponible(s)</li>`;
                hayTurnos = true;
            }
        }
        htmlContent += '</ul>';
        turnosElement.innerHTML = hayTurnos
            ? htmlContent
            : '<p>No hay turnos disponibles hoy.</p>';
    };

    const renderizarAgentes = (containerId, specialtyFilter = null) => {
        const container = document.getElementById(containerId);
        if (!container) return;

        container.innerHTML = '';
        const agentesFiltrados = specialtyFilter
            ? agentesData.filter(agente => agente.especialidad === specialtyFilter)
            : agentesData;

        agentesFiltrados.forEach(agente => {
            const cardHtml = `
                <div class="col-md-4 mb-4">
                    <div class="card h-100 shadow-sm">
                        <img src="${agente.imgSrc}" class="card-img-top" alt="${agente.nombre}" style="object-fit: cover; height: 200px;">
                        <div class="card-body text-center">
                            <h5 class="card-title">${agente.nombre}</h5>
                            <p class="card-text text-muted">${agente.especialidad}</p>
                            <a href="${agente.infoUrl}" class="btn btn-outline-primary">Ver Agenda</a>
                        </div>
                    </div>
                </div>
            `;
            container.innerHTML += cardHtml;
        });

        if (agentesFiltrados.length === 0) {
            container.innerHTML = '<p class="text-center w-100">No se encontraron agentes para esta especialidad.</p>';
        }
    };

    const renderizarEspecialidades = (containerId) => {
        const container = document.getElementById(containerId);
        if (!container) return;
        container.innerHTML = '';
        const especialidades = [...new Set(agentesData.map(a => a.especialidad))];

        especialidades.forEach(especialidad => {
            const totalTurnos = turnosDisponibles[especialidad] || 0;
            container.innerHTML += `
                <div class="col-md-4 mb-4">
                    <div class="card h-100 shadow-sm text-center">
                        <div class="card-body">
                            <h5 class="card-title">${especialidad}</h5>
                            <p class="card-text">Turnos disponibles: ${totalTurnos > 0 ? `<span class="badge bg-success">${totalTurnos}</span>` : `<span class="badge bg-danger">Sin turnos</span>`}</p>
                            <a href="equipo_sanitario.html?especialidad=${encodeURIComponent(especialidad)}" class="btn btn-primary">Ver Agentes</a>
                        </div>
                    </div>
                </div>
            `;
        });
    };

    // =================================================================
    // 4. FUNCIONES DE AGENDA (médico individual)
    // =================================================================
    window.renderizarAgenda = async function(idMedico, fecha) {
        const occupiedHours = await cargarTurnosOcupados(idMedico, fecha);
        const scheduleListContainer = document.getElementById('scheduleList');
        if (!scheduleListContainer) return;

        let scheduleHtml = `<ul class="list-group list-group-flush">`;
        horariosDisponibles.forEach(hour => {
            const isOccupied = occupiedHours.includes(hour);
            scheduleHtml += `
                <li class="list-group-item d-flex justify-content-between align-items-center">
                    <span class="${isOccupied ? 'text-muted text-decoration-line-through' : ''}">${hour}</span>
                    <button class="btn btn-sm ${isOccupied ? 'btn-danger' : 'btn-success'}"
                            ${isOccupied ? 'disabled' : ''}
                            data-hora="${hour}"
                            data-id-medico="${idMedico}"
                            data-bs-toggle="modal"
                            data-bs-target="#turnoModal">
                        ${isOccupied ? 'Ocupado' : 'Reservar'}
                    </button>
                </li>`;
        });
        scheduleHtml += `</ul>`;
        scheduleListContainer.innerHTML = scheduleHtml;
    };

    // =================================================================
    // 5. Inicialización
    // =================================================================
    mostrarTurnos();

    const especialidadesContainer = document.getElementById('especialidades-container');
    if (especialidadesContainer) renderizarEspecialidades('especialidades-container');

    const agentesContainer = document.getElementById('agentes-container');
    if (agentesContainer) {
        const urlParams = new URLSearchParams(window.location.search);
        renderizarAgentes('agentes-container', urlParams.get('especialidad'));
    }

    const fechaTurnoInput = document.getElementById('fechaTurnoInput');
    if (fechaTurnoInput && ID_MEDICO_ACTUAL !== null) {
        const today = new Date().toISOString().split('T')[0];
        fechaTurnoInput.value = today;
        fechaTurnoInput.min = today;
        renderizarAgenda(ID_MEDICO_ACTUAL, today);

        fechaTurnoInput.addEventListener('change', async (e) => {
            await renderizarAgenda(ID_MEDICO_ACTUAL, e.target.value);
        });
    }
});
