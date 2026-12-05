// Administración de libros y validaciones del formulario

let isbnOriginalEditado = null;

function mostrarSeccion(idSeccion, boton) {
  document.querySelectorAll(".panel-modulo").forEach((sec) => {
    sec.classList.remove("vista-activa");
    sec.classList.add("vista-oculta");
  });
  document.getElementById(idSeccion).classList.remove("vista-oculta");
  document.getElementById(idSeccion).classList.add("vista-activa");

  document
    .querySelectorAll(".btn-vista")
    .forEach((btn) => btn.classList.remove("activo"));
  if (boton) boton.classList.add("activo");
}

function irAEditar(boton) {
  const fila = boton ? boton.closest("tr") : null;
  if (fila) {
    const celdas = fila.querySelectorAll("td");
    const isbnFila = celdas[0].textContent.trim();
    isbnOriginalEditado = isbnFila.replace(/-/g, "").toUpperCase();

    document.getElementById("isbn").value = isbnFila;
    document.getElementById("titulo").value = celdas[1].textContent.trim();
    document.getElementById("categoria").value = celdas[2].textContent.trim();
    document.getElementById("autor").value = celdas[3].textContent.trim();
    document.getElementById("editorial").value = celdas[4].textContent.trim();
    document.getElementById("ejemplares").value = celdas[5].textContent.trim();

    if (typeof window.limpiarEstadosValidacionLibro === "function") {
      window.limpiarEstadosValidacionLibro();
    }
    document.getElementById("msg-form-libro").textContent =
      "Modo edición activo para ISBN " + isbnFila + ".";
  }
  const primerBtn = document.querySelector(".btn-vista");
  mostrarSeccion("sec-registrar", primerBtn);
}

// Validaciones del formulario de libros

document.addEventListener("DOMContentLoaded", function () {
  const formLibro = document.getElementById("form-libro");
  const inputIsbn = document.getElementById("isbn");
  const inputTitulo = document.getElementById("titulo");
  const selectCategoria = document.getElementById("categoria");
  const selectAutor = document.getElementById("autor");
  const selectEditorial = document.getElementById("editorial");
  const inputEjemplares = document.getElementById("ejemplares");
  const btnLimpiar = document.getElementById("btn-limpiar-libro");
  const msgFormLibro = document.getElementById("msg-form-libro");
  const alertaLibro = document.getElementById("alerta-libro");

  const errorIsbn = document.getElementById("error-isbn");
  const errorTitulo = document.getElementById("error-titulo");
  const errorCategoria = document.getElementById("error-categoria");
  const errorAutor = document.getElementById("error-autor");
  const errorEditorial = document.getElementById("error-editorial");
  const errorEjemplares = document.getElementById("error-ejemplares");

  // Expresiones regulares
  const regexIsbn =
    /^(?:\d{9}[\dX]|\d{13}|97[89]-\d{10}|97[89]-\d{1,5}-\d{1,7}-\d{1,7}-\d)$/;
  const regexTitulo = /^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s.,:¡!¿?\-()]+$/;
  const regexEntero = /^-?\d+$/;
  const regexClasificacion = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s.&\-]+$/;

  // Lee los ISBN que ya están en la tabla
  function obtenerIsbnsRegistrados() {
    const filas = document.querySelectorAll("#sec-catalogo tbody tr");
    return Array.from(filas).map(function (fila) {
      return fila.cells[0].textContent.trim().replace(/-/g, "").toUpperCase();
    });
  }

  // Opciones válidas de cada select
  function obtenerOpcionesValidas(select) {
    return Array.from(select.options)
      .map(function (opt) {
        return opt.value;
      })
      .filter(function (val) {
        return val !== "";
      });
  }

  // Manejo de bordes y mensajes
  function mostrarErrorCampo(campo, contenedorError, mensaje) {
    campo.classList.add("input-error");
    campo.classList.remove("input-success");
    if (contenedorError) contenedorError.textContent = mensaje;
  }

  function marcarCampoValido(campo, contenedorError) {
    campo.classList.remove("input-error");
    campo.classList.add("input-success");
    if (contenedorError) contenedorError.textContent = "";
  }

  function resetearEstadoCampo(campo, contenedorError) {
    campo.classList.remove("input-error", "input-success");
    if (contenedorError) contenedorError.textContent = "";
  }

  function mostrarAlerta(contenedor, tipo, mensaje) {
    contenedor.className = "alerta-feedback alerta-" + tipo;
    contenedor.textContent = (tipo === "exito" ? "✔ " : "✖ ") + mensaje;
  }

  function ocultarAlerta(contenedor) {
    contenedor.className = "alerta-feedback";
    contenedor.textContent = "";
  }

  // Validar ISBN
  function validarIsbn() {
    const valor = inputIsbn.value.trim().toUpperCase();

    if (valor === "") {
      mostrarErrorCampo(inputIsbn, errorIsbn, "El campo ISBN es obligatorio.");
      return false;
    }

    if (!regexIsbn.test(valor)) {
      mostrarErrorCampo(
        inputIsbn,
        errorIsbn,
        "Ingresa un ISBN-10 o ISBN-13 válido (ej. 978-0132350884).",
      );
      return false;
    }

    const isbnNormalizado = valor.replace(/-/g, "");
    const esNuevoOCambiado =
      isbnOriginalEditado === null || isbnNormalizado !== isbnOriginalEditado;
    if (
      esNuevoOCambiado &&
      obtenerIsbnsRegistrados().includes(isbnNormalizado)
    ) {
      mostrarErrorCampo(
        inputIsbn,
        errorIsbn,
        "Este ISBN ya se encuentra registrado en el catálogo.",
      );
      return false;
    }

    marcarCampoValido(inputIsbn, errorIsbn);
    return true;
  }

  // Validar título
  function validarTitulo() {
    const valor = inputTitulo.value.trim();

    if (valor === "") {
      mostrarErrorCampo(
        inputTitulo,
        errorTitulo,
        "El título del libro es obligatorio.",
      );
      return false;
    }

    if (valor.length < 3) {
      mostrarErrorCampo(
        inputTitulo,
        errorTitulo,
        "El título debe contener al menos 3 caracteres.",
      );
      return false;
    }

    if (valor.length > 100) {
      mostrarErrorCampo(
        inputTitulo,
        errorTitulo,
        "El título no puede superar los 100 caracteres.",
      );
      return false;
    }

    if (!regexTitulo.test(valor)) {
      mostrarErrorCampo(
        inputTitulo,
        errorTitulo,
        "El título contiene caracteres no permitidos.",
      );
      return false;
    }

    marcarCampoValido(inputTitulo, errorTitulo);
    return true;
  }

  // Validar selectores (categoría, autor, editorial)
  function validarSelector(select, contenedorError, nombreCampo) {
    const valor = select.value;
    const opcionesValidas = obtenerOpcionesValidas(select);

    if (valor === "") {
      mostrarErrorCampo(
        select,
        contenedorError,
        "Debes seleccionar " + nombreCampo + ".",
      );
      return false;
    }

    if (!opcionesValidas.includes(valor)) {
      mostrarErrorCampo(
        select,
        contenedorError,
        "La opción seleccionada en " + nombreCampo + " no es válida.",
      );
      return false;
    }

    marcarCampoValido(select, contenedorError);
    return true;
  }

  // Validar cantidad de ejemplares
  function validarEjemplares() {
    const valor = inputEjemplares.value.trim();

    if (valor === "") {
      mostrarErrorCampo(
        inputEjemplares,
        errorEjemplares,
        "Ingresa la cantidad de ejemplares.",
      );
      return false;
    }

    if (!regexEntero.test(valor)) {
      mostrarErrorCampo(
        inputEjemplares,
        errorEjemplares,
        "La cantidad de ejemplares debe ser un número entero válido.",
      );
      return false;
    }

    const cantidad = Number(valor);
    const minimoPermitido = isbnOriginalEditado !== null ? 0 : 1;

    if (cantidad < minimoPermitido || cantidad > 100) {
      const mensajeRango =
        minimoPermitido === 1
          ? "Un libro nuevo debe registrar entre 1 y 100 ejemplares."
          : "La cantidad de ejemplares debe estar entre 0 y 100.";
      mostrarErrorCampo(inputEjemplares, errorEjemplares, mensajeRango);
      return false;
    }

    marcarCampoValido(inputEjemplares, errorEjemplares);
    return true;
  }

  // Limpia estilos de error al pasar a modo edición
  window.limpiarEstadosValidacionLibro = function () {
    resetearEstadoCampo(inputIsbn, errorIsbn);
    resetearEstadoCampo(inputTitulo, errorTitulo);
    resetearEstadoCampo(selectCategoria, errorCategoria);
    resetearEstadoCampo(selectAutor, errorAutor);
    resetearEstadoCampo(selectEditorial, errorEditorial);
    resetearEstadoCampo(inputEjemplares, errorEjemplares);
    ocultarAlerta(alertaLibro);
  };

  // Limpia todo el formulario
  function limpiarFormularioLibro() {
    formLibro.reset();
    isbnOriginalEditado = null;
    msgFormLibro.textContent = "";
    window.limpiarEstadosValidacionLibro();
  }

  // Eventos de los campos
  inputIsbn.addEventListener("blur", validarIsbn);
  inputIsbn.addEventListener("input", function () {
    if (
      inputIsbn.classList.contains("input-error") ||
      inputIsbn.value.trim().length >= 10
    ) {
      validarIsbn();
    }
  });

  inputTitulo.addEventListener("blur", validarTitulo);
  inputTitulo.addEventListener("input", function () {
    if (
      inputTitulo.classList.contains("input-error") ||
      inputTitulo.value.trim().length >= 3
    ) {
      validarTitulo();
    }
  });

  selectCategoria.addEventListener("change", function () {
    validarSelector(selectCategoria, errorCategoria, "una categoría");
  });
  selectAutor.addEventListener("change", function () {
    validarSelector(selectAutor, errorAutor, "un autor");
  });
  selectEditorial.addEventListener("change", function () {
    validarSelector(selectEditorial, errorEditorial, "una editorial");
  });

  inputEjemplares.addEventListener("blur", validarEjemplares);
  inputEjemplares.addEventListener("input", function () {
    if (inputEjemplares.value.trim() !== "") {
      validarEjemplares();
    } else {
      resetearEstadoCampo(inputEjemplares, errorEjemplares);
    }
  });

  btnLimpiar.addEventListener("click", limpiarFormularioLibro);

  // Envío del formulario de libros
  formLibro.addEventListener("submit", function (event) {
    event.preventDefault();

    const isbnValido = validarIsbn();
    const tituloValido = validarTitulo();
    const categoriaValida = validarSelector(
      selectCategoria,
      errorCategoria,
      "una categoría",
    );
    const autorValido = validarSelector(selectAutor, errorAutor, "un autor");
    const editorialValida = validarSelector(
      selectEditorial,
      errorEditorial,
      "una editorial",
    );
    const ejemplaresValidos = validarEjemplares();

    if (
      !isbnValido ||
      !tituloValido ||
      !categoriaValida ||
      !autorValido ||
      !editorialValida ||
      !ejemplaresValidos
    ) {
      mostrarAlerta(
        alertaLibro,
        "error",
        "Por favor, corrige los campos marcados en rojo antes de guardar el libro.",
      );
      return;
    }

    const accion = isbnOriginalEditado !== null ? "actualizado" : "registrado";
    const tituloIngresado = inputTitulo.value.trim();
    const isbnIngresado = inputIsbn.value.trim().toUpperCase();
    mostrarAlerta(
      alertaLibro,
      "exito",
      `Libro "${tituloIngresado}" (ISBN ${isbnIngresado}) validado y ${accion} correctamente.`,
    );
    msgFormLibro.textContent =
      "Validación completada (la persistencia en base de datos se integrará en el 2do parcial).";
  });

  // Validación para agregar categorías, autores y editoriales
  const alertaClasif = document.getElementById("alerta-clasif");

  function configurarValidacionClasificacion(config) {
    const input = document.getElementById(config.inputId);
    const btn = document.getElementById(config.btnId);
    const errorSpan = document.getElementById(config.errorId);
    const lista = document.getElementById(config.listaId);
    const selectDestino = document.getElementById(config.selectId);

    function validarYAgregar() {
      const valor = input.value.trim();

      if (valor === "") {
        mostrarErrorCampo(
          input,
          errorSpan,
          "Ingresa " + config.articulo + " " + config.etiqueta + ".",
        );
        mostrarAlerta(
          alertaClasif,
          "error",
          "No se pudo agregar: corrige el campo señalado.",
        );
        return;
      }

      if (valor.length < 3 || valor.length > 50) {
        mostrarErrorCampo(
          input,
          errorSpan,
          "Debe tener entre 3 y 50 caracteres.",
        );
        mostrarAlerta(
          alertaClasif,
          "error",
          "No se pudo agregar: longitud fuera de rango.",
        );
        return;
      }

      if (!regexClasificacion.test(valor)) {
        mostrarErrorCampo(
          input,
          errorSpan,
          "Solo se permiten letras, espacios, puntos, guiones y &.",
        );
        mostrarAlerta(
          alertaClasif,
          "error",
          "No se pudo agregar: caracteres no permitidos.",
        );
        return;
      }

      const existentes = Array.from(lista.querySelectorAll("li")).map(
        function (li) {
          return li.textContent.trim().toLowerCase();
        },
      );

      if (existentes.includes(valor.toLowerCase())) {
        mostrarErrorCampo(
          input,
          errorSpan,
          "Este registro ya existe en la lista.",
        );
        mostrarAlerta(
          alertaClasif,
          "error",
          "No se permiten registros duplicados en " + config.plural + ".",
        );
        return;
      }

      // Agrega el nuevo elemento a la lista y al select
      const nuevoLi = document.createElement("li");
      nuevoLi.textContent = valor;
      lista.appendChild(nuevoLi);

      const nuevaOpt = document.createElement("option");
      nuevaOpt.value = valor;
      nuevaOpt.textContent = valor;
      selectDestino.appendChild(nuevaOpt);

      input.value = "";
      marcarCampoValido(input, errorSpan);
      mostrarAlerta(
        alertaClasif,
        "exito",
        `${config.titulo} "${valor}" ${config.participio} correctamente al catálogo.`,
      );
    }

    btn.addEventListener("click", validarYAgregar);
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        validarYAgregar();
      }
    });
    input.addEventListener("input", function () {
      if (input.value.trim() === "") {
        resetearEstadoCampo(input, errorSpan);
      }
    });
  }

  configurarValidacionClasificacion({
    inputId: "nueva-categoria",
    btnId: "btn-add-categoria",
    errorId: "error-nueva-categoria",
    listaId: "lista-categorias",
    selectId: "categoria",
    articulo: "una",
    etiqueta: "categoría",
    plural: "Categorías",
    titulo: "Categoría",
    participio: "agregada",
  });

  configurarValidacionClasificacion({
    inputId: "nuevo-autor",
    btnId: "btn-add-autor",
    errorId: "error-nuevo-autor",
    listaId: "lista-autores",
    selectId: "autor",
    articulo: "un",
    etiqueta: "autor",
    plural: "Autores",
    titulo: "Autor",
    participio: "agregado",
  });

  configurarValidacionClasificacion({
    inputId: "nueva-editorial",
    btnId: "btn-add-editorial",
    errorId: "error-nueva-editorial",
    listaId: "lista-editoriales",
    selectId: "editorial",
    articulo: "una",
    etiqueta: "editorial",
    plural: "Editoriales",
    titulo: "Editorial",
    participio: "agregada",
  });
});
