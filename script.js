// ========================================
// RECORDATORIO DE MEDICAMENTOS
// ========================================

// Recuperamos los medicamentos guardados en el navegador
let medicamentos =
    JSON.parse(localStorage.getItem("medicamentos")) || [];

// Capturamos los elementos del HTML
const formMedicamento = document.getElementById("formMedicamento");
const listaMedicamentos = document.getElementById("listaMedicamentos");


// ========================================
// SOLICITAR PERMISO PARA NOTIFICACIONES
// ========================================

if ("Notification" in window) {
    if (Notification.permission === "default") {
        Notification.requestPermission();
    }
}


// ========================================
// REGISTRAR UN MEDICAMENTO
// ========================================

formMedicamento.addEventListener("submit", function (event) {

    // Evita que la página se actualice
    event.preventDefault();

    // Obtenemos la información del formulario
    const nombre = document.getElementById("nombre").value;
    const dosis = document.getElementById("dosis").value;
    const hora = document.getElementById("hora").value;
    const frecuencia = document.getElementById("frecuencia").value;
    const notas = document.getElementById("notas").value;

    // Creamos el medicamento
    const medicamento = {
        id: Date.now(),
        nombre: nombre,
        dosis: dosis,
        hora: hora,
        frecuencia: frecuencia,
        notas: notas,
        ultimoAviso: ""
    };

    // Agregamos el medicamento al arreglo
    medicamentos.push(medicamento);

    // Guardamos en localStorage
    guardarMedicamentos();

    // Mostramos los medicamentos
    mostrarMedicamentos();

    // Limpiamos el formulario
    formMedicamento.reset();

    alert("💊 Medicamento registrado correctamente");
});


// ========================================
// GUARDAR MEDICAMENTOS
// ========================================

function guardarMedicamentos() {

    localStorage.setItem(
        "medicamentos",
        JSON.stringify(medicamentos)
    );

}


// ========================================
// MOSTRAR MEDICAMENTOS
// ========================================

function mostrarMedicamentos() {

    listaMedicamentos.innerHTML = "";

    // Si no hay medicamentos registrados
    if (medicamentos.length === 0) {

        listaMedicamentos.innerHTML = `
            <p class="mensaje-vacio">
                Aún no tienes medicamentos registrados.
            </p>
        `;

        return;
    }

    // Recorremos todos los medicamentos
    medicamentos.forEach(function (medicamento) {

        const tarjeta = document.createElement("div");

        tarjeta.classList.add("medicamento");

        tarjeta.innerHTML = `
            <h3>💊 ${medicamento.nombre}</h3>

            <p>
                <strong>Dosis:</strong>
                ${medicamento.dosis}
            </p>

            <p>
                <strong>Hora:</strong>
                <span class="hora">
                    ${medicamento.hora}
                </span>
            </p>

            <p>
                <strong>Frecuencia:</strong>
                ${medicamento.frecuencia}
            </p>

            <p>
                <strong>Notas:</strong>
                ${medicamento.notas || "Sin notas"}
            </p>

            <button 
                class="btn-eliminar"
                onclick="eliminarMedicamento(${medicamento.id})"
            >
                🗑️ Eliminar
            </button>
        `;

        listaMedicamentos.appendChild(tarjeta);

    });

}


// ========================================
// ELIMINAR MEDICAMENTO
// ========================================

function eliminarMedicamento(id) {

    const confirmar = confirm(
        "¿Estás seguro de eliminar este recordatorio?"
    );

    if (confirmar) {

        medicamentos = medicamentos.filter(
            medicamento => medicamento.id !== id
        );

        guardarMedicamentos();

        mostrarMedicamentos();

    }

}


// ========================================
// REVISAR HORARIOS
// ========================================

function revisarRecordatorios() {

    const ahora = new Date();

    const horas = String(
        ahora.getHours()
    ).padStart(2, "0");

    const minutos = String(
        ahora.getMinutes()
    ).padStart(2, "0");

    const horaActual = `${horas}:${minutos}`;

    // Fecha actual para evitar repetir
    // la notificación durante el mismo minuto
    const fechaActual = ahora.toDateString();

    medicamentos.forEach(function (medicamento) {

        const claveAviso =
            fechaActual + "-" + horaActual;

        if (
            medicamento.hora === horaActual &&
            medicamento.ultimoAviso !== claveAviso
        ) {

            // Guardamos que ya se mostró el aviso
            medicamento.ultimoAviso = claveAviso;

            guardarMedicamentos();

            // Alerta en pantalla
            alert(
                "💊 ¡Hora de tu medicamento!\n\n" +
                medicamento.nombre +
                "\nDosis: " +
                medicamento.dosis
            );

            // Notificación del navegador
            mostrarNotificacion(medicamento);

        }

    });

}


// ========================================
// MOSTRAR NOTIFICACIÓN
// ========================================

function mostrarNotificacion(medicamento) {

    if (!("Notification" in window)) {
        return;
    }

    if (Notification.permission === "granted") {

        new Notification(
            "💊 Recordatorio de medicamento",
            {
                body:
                    "Es hora de tomar " +
                    medicamento.nombre +
                    ". Dosis: " +
                    medicamento.dosis
            }
        );

    }

}


// ========================================
// REVISAR CADA 30 SEGUNDOS
// ========================================

setInterval(
    revisarRecordatorios,
    30000
);


// Mostrar medicamentos al abrir la aplicación
mostrarMedicamentos();

// Revisar recordatorios inmediatamente
revisarRecordatorios();