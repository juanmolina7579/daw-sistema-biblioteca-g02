// Validaciones del módulo de préstamos y devoluciones

const formularioPrestamo = document.getElementById("form-prestamo");
const formularioDevolucion = document.getElementById("form-devolucion");

// Formato de fecha AAAA-MM-DD
const regexFecha = /^\d{4}-\d{2}-\d{2}$/;

function mostrarMensaje(elemento, mensaje, tipo) {
  elemento.textContent = mensaje;
  elemento.className = "form-message " + tipo;
}

function limpiarMensaje(elemento) {
  elemento.textContent = "";
  elemento.className = "form-message";
}

function marcarError(campo) {
  campo.classList.add("input-error");
  campo.classList.remove("input-success");
}

function marcarValido(campo) {
  campo.classList.remove("input-error");
  campo.classList.add("input-success");
}

function limpiarEstados(campos) {
  campos.forEach(function (campo) {
    campo.classList.remove("input-error", "input-success");
  });
}

function formatearFecha(fechaIso) {
  const partes = fechaIso.split("-");
  if (partes.length !== 3) return fechaIso;
  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function actualizarResumenPrestamos() {
  const filasPrestamos = document.querySelectorAll("#tabla-prestamos tr");
  const filasDevoluciones = document.querySelectorAll("#tabla-devoluciones tr");
  let activos = 0;

  filasPrestamos.forEach(function (fila) {
    if (fila.cells[5] && fila.cells[5].textContent.trim() === "Activo") {
      activos++;
    }
  });

  const contadores = document.querySelectorAll(
    ".summary-grid .summary-card strong",
  );
  if (contadores.length >= 3) {
    contadores[0].textContent = String(filasPrestamos.length).padStart(2, "0");
    contadores[1].textContent = String(activos).padStart(2, "0");
    contadores[2].textContent = String(filasDevoluciones.length).padStart(
      2,
      "0",
    );
  }
}

// Registro y validación de préstamos
formularioPrestamo.addEventListener("submit", function (evento) {
  evento.preventDefault();

  const campoUsuario = document.getElementById("usuario-prestamo");
  const campoLibro = document.getElementById("libro-prestamo");
  const campoFechaPrestamo = document.getElementById("fecha-prestamo");
  const campoFechaLimite = document.getElementById("fecha-limite");
  const campos = [
    campoUsuario,
    campoLibro,
    campoFechaPrestamo,
    campoFechaLimite,
  ];
  const mensaje = document.getElementById("mensaje-prestamo");

  limpiarMensaje(mensaje);
  limpiarEstados(campos);

  const usuario = campoUsuario.value.trim();
  const libro = campoLibro.value.trim();
  const fechaPrestamo = campoFechaPrestamo.value.trim();
  const fechaLimite = campoFechaLimite.value.trim();

  if (
    usuario === "" ||
    libro === "" ||
    fechaPrestamo === "" ||
    fechaLimite === ""
  ) {
    if (usuario === "") marcarError(campoUsuario);
    else marcarValido(campoUsuario);
    if (libro === "") marcarError(campoLibro);
    else marcarValido(campoLibro);
    if (fechaPrestamo === "") marcarError(campoFechaPrestamo);
    else marcarValido(campoFechaPrestamo);
    if (fechaLimite === "") marcarError(campoFechaLimite);
    else marcarValido(campoFechaLimite);
    mostrarMensaje(
      mensaje,
      "Completa todos los campos antes de registrar el préstamo.",
      "error",
    );
    return;
  }

  if (!regexFecha.test(fechaPrestamo) || !regexFecha.test(fechaLimite)) {
    if (!regexFecha.test(fechaPrestamo)) marcarError(campoFechaPrestamo);
    if (!regexFecha.test(fechaLimite)) marcarError(campoFechaLimite);
    mostrarMensaje(
      mensaje,
      "Ingresa fechas válidas en formato AAAA-MM-DD.",
      "error",
    );
    return;
  }

  if (fechaLimite < fechaPrestamo) {
    marcarValido(campoUsuario);
    marcarValido(campoLibro);
    marcarValido(campoFechaPrestamo);
    marcarError(campoFechaLimite);
    mostrarMensaje(
      mensaje,
      "La fecha límite no puede ser anterior a la fecha del préstamo.",
      "error",
    );
    return;
  }

  const tabla = document.getElementById("tabla-prestamos");

  // Evitar duplicar un préstamo activo del mismo libro para el mismo usuario
  for (let i = 0; i < tabla.rows.length; i++) {
    const filaExistente = tabla.rows[i];
    const estadoExistente = filaExistente.cells[5].textContent.trim();
    if (
      estadoExistente === "Activo" &&
      filaExistente.dataset.usuario === usuario &&
      filaExistente.dataset.libro &&
      filaExistente.dataset.libro.toLowerCase().startsWith(libro.toLowerCase())
    ) {
      marcarError(campoUsuario);
      marcarError(campoLibro);
      mostrarMensaje(
        mensaje,
        "Este usuario ya tiene un préstamo activo para ese libro.",
        "error",
      );
      return;
    }
  }

  const numero = tabla.rows.length + 1;
  const fila = tabla.insertRow();
  fila.dataset.usuario = usuario;
  fila.dataset.libro = libro;
  fila.dataset.fecha = fechaPrestamo;
  fila.innerHTML = `<td>${String(numero).padStart(2, "0")}</td>
        <td>${usuario}</td><td>${libro}</td>
        <td>${formatearFecha(fechaPrestamo)}</td><td>${formatearFecha(fechaLimite)}</td>
        <td><span class="status status-active">Activo</span></td>`;

  // El préstamo recién creado queda disponible para registrar su devolución.
  const opcion = document.createElement("option");
  opcion.value = `${usuario}|${libro}|${fechaPrestamo}`;
  opcion.textContent = `${usuario} — ${libro}`;
  document.getElementById("prestamo-devolucion").appendChild(opcion);

  actualizarResumenPrestamos();
  mostrarMensaje(mensaje, "Préstamo registrado correctamente.", "success");
  formularioPrestamo.reset();
  limpiarEstados(campos);
});

// Registro y validación de devoluciones
formularioDevolucion.addEventListener("submit", function (evento) {
  evento.preventDefault();

  const campoPrestamo = document.getElementById("prestamo-devolucion");
  const campoFechaDevolucion = document.getElementById("fecha-devolucion");
  const campoCondicion = document.getElementById("condicion-libro");
  const campos = [campoPrestamo, campoFechaDevolucion, campoCondicion];
  const mensaje = document.getElementById("mensaje-devolucion");

  limpiarMensaje(mensaje);
  limpiarEstados(campos);

  const prestamo = campoPrestamo.value.trim();
  const fechaDevolucion = campoFechaDevolucion.value.trim();
  const condicion = campoCondicion.value.trim();

  if (prestamo === "" || fechaDevolucion === "" || condicion === "") {
    if (prestamo === "") marcarError(campoPrestamo);
    else marcarValido(campoPrestamo);
    if (fechaDevolucion === "") marcarError(campoFechaDevolucion);
    else marcarValido(campoFechaDevolucion);
    if (condicion === "") marcarError(campoCondicion);
    else marcarValido(campoCondicion);
    mostrarMensaje(
      mensaje,
      "Completa todos los campos para registrar la devolución.",
      "error",
    );
    return;
  }

  if (!regexFecha.test(fechaDevolucion)) {
    marcarError(campoFechaDevolucion);
    mostrarMensaje(mensaje, "Ingresa una fecha de devolución válida.", "error");
    return;
  }

  const datosPrestamo = prestamo.split("|");
  const usuario = datosPrestamo[0];
  const libro = datosPrestamo[1];
  const fechaPrestamo = datosPrestamo[2];

  if (fechaDevolucion < fechaPrestamo) {
    marcarValido(campoPrestamo);
    marcarError(campoFechaDevolucion);
    marcarValido(campoCondicion);
    mostrarMensaje(
      mensaje,
      "La fecha de devolución no puede ser anterior a la fecha del préstamo.",
      "error",
    );
    return;
  }

  const tablaPrestamos = document.getElementById("tabla-prestamos");
  let prestamoEncontrado = false;

  for (let i = 0; i < tablaPrestamos.rows.length; i++) {
    const fila = tablaPrestamos.rows[i];
    if (
      fila.dataset.usuario === usuario &&
      fila.dataset.libro === libro &&
      fila.dataset.fecha === fechaPrestamo
    ) {
      const estado = fila.cells[5].textContent.trim();
      if (estado === "Devuelto") {
        marcarError(campoPrestamo);
        mostrarMensaje(
          mensaje,
          "Este préstamo ya consta como devuelto.",
          "error",
        );
        return;
      }
      fila.cells[5].innerHTML =
        '<span class="status status-returned">Devuelto</span>';
      prestamoEncontrado = true;
      break;
    }
  }

  if (!prestamoEncontrado) {
    marcarError(campoPrestamo);
    mostrarMensaje(
      mensaje,
      "No se encontró el préstamo seleccionado.",
      "error",
    );
    return;
  }

  const tablaDevoluciones = document.getElementById("tabla-devoluciones");
  const numero = tablaDevoluciones.rows.length + 1;
  const filaDevolucion = tablaDevoluciones.insertRow();
  filaDevolucion.innerHTML = `<td>${String(numero).padStart(2, "0")}</td>
        <td>${usuario}</td><td>${libro}</td><td>${formatearFecha(fechaDevolucion)}</td>
        <td>${condicion}</td><td><span class="status status-returned">Recibido</span></td>`;

  document.querySelector(
    `#prestamo-devolucion option[value="${CSS.escape(prestamo)}"]`,
  ).disabled = true;
  actualizarResumenPrestamos();
  mostrarMensaje(mensaje, "Devolución registrada correctamente.", "success");
  formularioDevolucion.reset();
  limpiarEstados(campos);
});
