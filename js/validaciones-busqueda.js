// Funciones y validaciones del módulo de búsqueda de libros

function alternarVista(modo) {
  const cards = document.getElementById("vista-cards");
  const tabla = document.getElementById("vista-tabla");
  const btnG = document.getElementById("btn-grid");
  const btnT = document.getElementById("btn-tabla");

  if (modo === "grid") {
    cards.style.display = "grid";
    tabla.style.display = "none";
    btnG.classList.add("active");
    btnT.classList.remove("active");
  } else {
    cards.style.display = "none";
    tabla.style.display = "block";
    btnG.classList.remove("active");
    btnT.classList.add("active");
  }
}

function filtrarCatalogo() {
  const q = document
    .getElementById("campo-busqueda")
    .value.toLowerCase()
    .trim();
  const cat = document.getElementById("filtro-categoria").value;
  const aut = document.getElementById("filtro-autor").value;
  const disp = document.getElementById("filtro-disponibilidad").value;

  const cards = document.querySelectorAll(".book-card");
  const filas = document.querySelectorAll("#tbody-libros tr");
  let contador = 0;

  cards.forEach((card, idx) => {
    const titulo = card.getAttribute("data-titulo").toLowerCase();
    const autor = card.getAttribute("data-autor").toLowerCase();
    const categoria = card.getAttribute("data-categoria");
    const autorOrig = card.getAttribute("data-autor");
    const estado = card.getAttribute("data-estado");
    const isbn = card.getAttribute("data-isbn").toLowerCase();

    const isbnSinGuiones = isbn.replace(/-/g, "");
    const qSinGuiones = q.replace(/-/g, "");

    const matchTexto =
      q === "" ||
      titulo.includes(q) ||
      autor.includes(q) ||
      categoria.toLowerCase().includes(q) ||
      isbn.includes(q) ||
      (qSinGuiones !== "" && isbnSinGuiones.includes(qSinGuiones));
    const matchCat = cat === "todos" || categoria === cat;
    const matchAut = aut === "todos" || autorOrig === aut;
    const matchDisp = disp === "todos" || estado === disp;

    const visible = matchTexto && matchCat && matchAut && matchDisp;
    card.style.display = visible ? "flex" : "none";
    if (filas[idx]) filas[idx].style.display = visible ? "" : "none";

    if (visible) contador++;
  });

  document.getElementById("contador-libros").textContent = contador;
  document.getElementById("sin-resultados").style.display =
    contador === 0 ? "block" : "none";
}

function limpiarFiltros() {
  document.getElementById("campo-busqueda").value = "";
  document.getElementById("filtro-categoria").value = "todos";
  document.getElementById("filtro-autor").value = "todos";
  document.getElementById("filtro-disponibilidad").value = "todos";
  filtrarCatalogo();
}

function abrirFicha(
  isbn,
  titulo,
  autor,
  categoria,
  editorial,
  ubicacion,
  stock,
  estado,
  sinopsis,
) {
  document.getElementById("m-isbn").textContent = isbn;
  document.getElementById("m-titulo").textContent = titulo;
  document.getElementById("m-autor").textContent = autor;
  document.getElementById("m-categoria").textContent = categoria;
  document.getElementById("m-editorial").textContent = editorial;
  document.getElementById("m-ubicacion").textContent = ubicacion;
  document.getElementById("m-stock").textContent =
    stock + (stock === 1 ? " ejemplar" : " ejemplares");
  const esDisponible = estado.toLowerCase() === "disponible";
  document.getElementById("m-estado").innerHTML =
    '<span class="status ' +
    (esDisponible ? "status-active" : "status-borrowed") +
    '">' +
    estado +
    "</span>";
  document.getElementById("m-sinopsis").textContent = sinopsis;

  const btnPrestar = document.getElementById("m-btn-prestar");
  if (stock > 0) {
    btnPrestar.href = "prestamos.html";
    btnPrestar.textContent = "Ir a Préstamos";
    btnPrestar.classList.remove("disabled");
    btnPrestar.removeAttribute("aria-disabled");
  } else {
    btnPrestar.removeAttribute("href");
    btnPrestar.textContent = "Agotado";
    btnPrestar.classList.add("disabled");
    btnPrestar.setAttribute("aria-disabled", "true");
  }

  document.getElementById("modal-ficha").classList.add("active");
}

function cerrarFicha() {
  document.getElementById("modal-ficha").classList.remove("active");
}

window.addEventListener("click", function (e) {
  const modal = document.getElementById("modal-ficha");
  if (e.target === modal) {
    cerrarFicha();
  }
});

window.addEventListener("keydown", function (e) {
  if (e.key === "Escape") {
    cerrarFicha();
  }
});

// Validación del formulario de búsqueda

document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("form-busqueda-libros");
  const inputBusqueda = document.getElementById("campo-busqueda");
  const selectCategoria = document.getElementById("filtro-categoria");
  const selectAutor = document.getElementById("filtro-autor");
  const selectDisponibilidad = document.getElementById("filtro-disponibilidad");
  const btnLimpiar = document.getElementById("btn-limpiar");

  const errorBusqueda = document.getElementById("error-busqueda");
  const errorCategoria = document.getElementById("error-categoria");
  const errorAutor = document.getElementById("error-autor");
  const errorDisponibilidad = document.getElementById("error-disponibilidad");
  const alertaFeedback = document.getElementById("alerta-feedback");

  // Expresiones regulares para el texto y el ISBN
  const regexTextoSeguro = /^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s\-.]+$/;
  const regexSoloNumericoOIsbn = /^[\d\-\s]+$/;
  const regexIsbn =
    /^(?:\d{9}[\dX]|\d{13}|97[89]-\d{10}|97[89]-\d{1,5}-\d{1,7}-\d{1,7}-\d)$/;

  // Valores permitidos en los filtros
  const categoriasValidas = [
    "todos",
    "Ingeniería de Software",
    "Bases de Datos",
    "Literatura",
    "Psicología",
  ];
  const autoresValidos = [
    "todos",
    "Robert C. Martin",
    "Abraham Silberschatz",
    "Gabriel García Márquez",
    "Miguel de Cervantes",
    "Daniel Goleman",
    "Antoine de Saint-Exupéry",
  ];
  const disponibilidadesValidas = ["todos", "disponible", "prestamo"];

  // Revisa si hay al menos un filtro desplegable seleccionado
  function hayFiltroSeleccionado() {
    return (
      selectCategoria.value !== "todos" ||
      selectAutor.value !== "todos" ||
      selectDisponibilidad.value !== "todos"
    );
  }

  // Valida el campo de búsqueda
  function validarTerminoBusqueda() {
    const valor = inputBusqueda.value.trim();

    // Obligatorio si no se eligió ningún filtro
    if (valor === "") {
      if (!hayFiltroSeleccionado()) {
        mostrarErrorCampo(
          inputBusqueda,
          errorBusqueda,
          "Debes ingresar un término de búsqueda o seleccionar al menos un filtro.",
        );
        return false;
      }
      resetearEstadoCampo(inputBusqueda, errorBusqueda);
      return true;
    }

    // Mínimo 3 caracteres
    if (valor.length < 3) {
      mostrarErrorCampo(
        inputBusqueda,
        errorBusqueda,
        "El término de búsqueda debe contener al menos 3 caracteres.",
      );
      return false;
    }

    // Máximo 60 caracteres
    if (valor.length > 60) {
      mostrarErrorCampo(
        inputBusqueda,
        errorBusqueda,
        "El término de búsqueda no puede superar los 60 caracteres.",
      );
      return false;
    }

    // Caracteres permitidos
    if (!regexTextoSeguro.test(valor)) {
      mostrarErrorCampo(
        inputBusqueda,
        errorBusqueda,
        "El texto contiene caracteres no válidos. Solo se permiten letras, números, puntos y guiones.",
      );
      return false;
    }

    // Si solo escribe números o guiones, valida que sea un ISBN válido
    if (regexSoloNumericoOIsbn.test(valor) && !regexIsbn.test(valor)) {
      mostrarErrorCampo(
        inputBusqueda,
        errorBusqueda,
        "Si buscas por ISBN, ingresa un formato válido de 10 o 13 dígitos (ej. 978-0132350884).",
      );
      return false;
    }

    marcarCampoValido(inputBusqueda, errorBusqueda);
    return true;
  }

  // Valida los tres selectores
  function validarFiltrosSelect() {
    let valido = true;

    if (!categoriasValidas.includes(selectCategoria.value)) {
      mostrarErrorCampo(
        selectCategoria,
        errorCategoria,
        "Categoría no válida.",
      );
      valido = false;
    } else if (selectCategoria.value !== "todos") {
      marcarCampoValido(selectCategoria, errorCategoria);
    } else {
      resetearEstadoCampo(selectCategoria, errorCategoria);
    }

    if (!autoresValidos.includes(selectAutor.value)) {
      mostrarErrorCampo(selectAutor, errorAutor, "Autor no válido.");
      valido = false;
    } else if (selectAutor.value !== "todos") {
      marcarCampoValido(selectAutor, errorAutor);
    } else {
      resetearEstadoCampo(selectAutor, errorAutor);
    }

    if (!disponibilidadesValidas.includes(selectDisponibilidad.value)) {
      mostrarErrorCampo(
        selectDisponibilidad,
        errorDisponibilidad,
        "Estado de disponibilidad no válido.",
      );
      valido = false;
    } else if (selectDisponibilidad.value !== "todos") {
      marcarCampoValido(selectDisponibilidad, errorDisponibilidad);
    } else {
      resetearEstadoCampo(selectDisponibilidad, errorDisponibilidad);
    }

    return valido;
  }

  // Mensajes y estilos de error/éxito
  function mostrarErrorCampo(input, contenedorError, mensaje) {
    input.classList.add("input-error");
    input.classList.remove("input-success");
    if (contenedorError) contenedorError.textContent = mensaje;
  }

  function marcarCampoValido(input, contenedorError) {
    input.classList.remove("input-error");
    input.classList.add("input-success");
    if (contenedorError) contenedorError.textContent = "";
  }

  function resetearEstadoCampo(input, contenedorError) {
    input.classList.remove("input-error", "input-success");
    if (contenedorError) contenedorError.textContent = "";
  }

  function mostrarAlerta(tipo, mensaje) {
    alertaFeedback.className = "alerta-feedback alerta-" + tipo;
    alertaFeedback.textContent = (tipo === "exito" ? "✔ " : "✖ ") + mensaje;
  }

  function ocultarAlerta() {
    alertaFeedback.className = "alerta-feedback";
    alertaFeedback.textContent = "";
  }

  function limpiarTodo() {
    limpiarFiltros();
    resetearEstadoCampo(inputBusqueda, errorBusqueda);
    resetearEstadoCampo(selectCategoria, errorCategoria);
    resetearEstadoCampo(selectAutor, errorAutor);
    resetearEstadoCampo(selectDisponibilidad, errorDisponibilidad);
    ocultarAlerta();
  }

  // Eventos al escribir, cambiar filtros o limpiar
  inputBusqueda.addEventListener("input", function () {
    const valor = inputBusqueda.value.trim();
    if (valor === "") {
      resetearEstadoCampo(inputBusqueda, errorBusqueda);
      ocultarAlerta();
    } else if (valor.length >= 3 || !regexTextoSeguro.test(valor)) {
      validarTerminoBusqueda();
    }
  });

  inputBusqueda.addEventListener("blur", function () {
    if (inputBusqueda.value.trim() !== "") {
      validarTerminoBusqueda();
    }
  });

  [selectCategoria, selectAutor, selectDisponibilidad].forEach(
    function (select) {
      select.addEventListener("change", function () {
        if (inputBusqueda.value.trim() === "" && hayFiltroSeleccionado()) {
          resetearEstadoCampo(inputBusqueda, errorBusqueda);
        }
        validarFiltrosSelect();
      });
    },
  );

  btnLimpiar.addEventListener("click", limpiarTodo);

  // Envío del formulario
  form.addEventListener("submit", function (event) {
    event.preventDefault();

    const sonFiltrosValidos = validarFiltrosSelect();
    const esBusquedaValida = validarTerminoBusqueda();

    if (!esBusquedaValida || !sonFiltrosValidos) {
      mostrarAlerta(
        "error",
        "Por favor, corrige los errores señalados antes de consultar el catálogo.",
      );
      return;
    }

    // Filtra el catálogo y muestra confirmación
    filtrarCatalogo();
    const resultados = Number(
      document.getElementById("contador-libros").textContent,
    );
    const textoResultados =
      resultados === 1
        ? "Se encontró 1 libro en el acervo."
        : `Se encontraron ${resultados} libros en el acervo.`;
    mostrarAlerta(
      "exito",
      `Búsqueda ejecutada exitosamente. ${textoResultados}`,
    );
  });
});
