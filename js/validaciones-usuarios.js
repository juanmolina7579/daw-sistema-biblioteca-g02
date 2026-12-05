/* Validaciones del módulo Control de usuarios
   Formularios: registro (#form-registro) y edición (#form-edicion) */
"use strict";

(function () {
  const DOMINIO = "@ug.edu.ec";

  // Según la tabla "Roles y permisos" de la página
  const PERMISO_POR_ROL = {
    Administrador: "Control total",
    Bibliotecario: "Gestionar préstamos",
    Estudiante: "Solo consulta",
  };

  const LETRAS = "A-Za-zÁÉÍÓÚÜÑáéíóúüñ";
  // Mínimo dos palabras (nombre y apellido), solo letras, un espacio entre palabras
  const REGEX_NOMBRE = new RegExp(
    "^[" + LETRAS + "]{2,}(?: [" + LETRAS + "]{2,})+$",
  );
  // Parte local del correo: letras/números separados por . _ -
  const REGEX_LOCAL = /^[a-z0-9]+(?:[._-][a-z0-9]+)*$/i;
  const REGEX_CORREO_GENERAL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function validarNombre(valor, nombreIgnorado) {
    const v = valor.trim();
    if (v === "") return "El nombre completo es obligatorio.";
    if (v.length < 5) return "Debe tener al menos 5 caracteres.";
    if (v.length > 60) return "No puede superar los 60 caracteres.";
    if (/\d/.test(v)) return "El nombre no puede contener números.";
    if (!REGEX_NOMBRE.test(v)) {
      return "Ingresa nombre y apellido, solo letras y un espacio entre palabras.";
    }
    const existentes = nombresRegistrados();
    const ignorado = (nombreIgnorado || "").trim().toLowerCase();
    if (existentes.includes(v.toLowerCase()) && v.toLowerCase() !== ignorado) {
      return "Ya existe un usuario registrado con ese nombre.";
    }
    return "";
  }

  function validarCorreo(valor) {
    const v = valor.trim();
    if (v === "") return "El correo institucional es obligatorio.";
    if (/\s/.test(v)) return "El correo no puede contener espacios.";
    if (!REGEX_CORREO_GENERAL.test(v))
      return "Formato de correo no válido (ej. usuario@ug.edu.ec).";
    if (!v.toLowerCase().endsWith(DOMINIO))
      return "El correo debe pertenecer al dominio " + DOMINIO + ".";
    const local = v.slice(0, v.length - DOMINIO.length);
    if (!REGEX_LOCAL.test(local))
      return "El correo contiene caracteres no permitidos antes de la @.";
    if (local.length < 3)
      return "La parte antes de la @ debe tener al menos 3 caracteres.";
    return "";
  }

  function validarRol(select) {
    if (
      select.selectedIndex === -1 ||
      select.options[select.selectedIndex].disabled
    ) {
      return "Selecciona un rol.";
    }
    return "";
  }

  function validarPermiso(selectPermiso, selectRol) {
    if (
      selectPermiso.selectedIndex === -1 ||
      selectPermiso.options[selectPermiso.selectedIndex].disabled
    ) {
      return "Selecciona un permiso.";
    }
    if (validarRol(selectRol) === "") {
      const rol = selectRol.value;
      const permiso = selectPermiso.value;
      if (PERMISO_POR_ROL[rol] !== permiso) {
        return (
          "El rol " +
          rol +
          ' solo puede tener el permiso "' +
          PERMISO_POR_ROL[rol] +
          '".'
        );
      }
    }
    return "";
  }

  function validarDescripcion(valor) {
    const v = valor.trim();
    if (v === "") return "La descripción es obligatoria.";
    if (v.length < 10) return "Debe tener al menos 10 caracteres.";
    if (v.length > 100) return "No puede superar los 100 caracteres.";
    if (!new RegExp("[" + LETRAS + "]{3,}").test(v))
      return "La descripción debe contener texto legible.";
    return "";
  }

  /* Utilidades de interfaz */
  function nombresRegistrados() {
    const celdas = document.querySelectorAll(
      "#lista-usuarios tbody tr td:nth-child(2)",
    );
    return Array.from(celdas).map(function (td) {
      return td.textContent.trim().toLowerCase();
    });
  }

  function mostrarEstado(campo, mensaje) {
    document.getElementById(campo.id + "-error").textContent = mensaje;
    campo.classList.toggle("invalid", mensaje !== "");
    campo.classList.toggle("valid", mensaje === "");
    campo.setAttribute("aria-invalid", mensaje !== "" ? "true" : "false");
  }

  function limpiarEstado(campo) {
    document.getElementById(campo.id + "-error").textContent = "";
    campo.classList.remove("invalid", "valid");
    campo.removeAttribute("aria-invalid");
  }

  function mostrarMensajeForm(cajaId, tipo, texto) {
    const caja = document.getElementById(cajaId);
    caja.textContent = texto;
    caja.className = "form-message " + tipo;
  }

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function actualizarResumen() {
    const filas = document.querySelectorAll("#lista-usuarios tbody tr");
    let activas = 0;
    filas.forEach(function (f) {
      if (f.querySelector(".status-active")) activas++;
    });
    const numeros = document.querySelectorAll(
      ".summary-grid .summary-card strong",
    );
    numeros[0].textContent = pad(filas.length);
    numeros[1].textContent = pad(activas);
    numeros[2].textContent = pad(filas.length - activas);
  }

  function crearCelda(texto) {
    const td = document.createElement("td");
    td.textContent = texto;
    return td;
  }

  function crearBadgeRol(rol) {
    const span = document.createElement("span");
    span.className =
      "status " +
      (rol === "Administrador" ? "status-admin" : "status-returned");
    span.textContent = rol;
    return span;
  }

  function agregarFilaUsuario(datos) {
    const tbody = document.querySelector("#lista-usuarios tbody");
    const tr = document.createElement("tr");
    tr.appendChild(crearCelda(pad(tbody.rows.length + 1)));
    tr.appendChild(crearCelda(datos.nombre));
    const tdRol = document.createElement("td");
    tdRol.appendChild(crearBadgeRol(datos.rol));
    tr.appendChild(tdRol);
    tr.appendChild(crearCelda(datos.permiso));
    const tdEstado = document.createElement("td");
    tdEstado.innerHTML = '<span class="status status-active">Activo</span>';
    tr.appendChild(tdEstado);
    const tdAcc = document.createElement("td");
    tdAcc.innerHTML =
      '<div class="row-actions"><button type="button">Editar</button>' +
      '<button type="button">Desactivar</button><button type="button" class="danger">Eliminar</button></div>';
    tr.appendChild(tdAcc);
    tbody.appendChild(tr);
    actualizarResumen();
  }

  function actualizarFilaUsuario(nombreOriginal, datos) {
    const filas = document.querySelectorAll("#lista-usuarios tbody tr");
    for (const fila of filas) {
      if (
        fila.cells[1].textContent.trim().toLowerCase() ===
        nombreOriginal.trim().toLowerCase()
      ) {
        fila.cells[1].textContent = datos.nombre;
        fila.cells[2].replaceChildren(crearBadgeRol(datos.rol));
        fila.cells[3].textContent = datos.permiso;
        return;
      }
    }
  }

  /* Configuración de formularios */
  function iniciarFormulario(cfg) {
    const form = document.getElementById(cfg.formId);
    if (!form) return;

    const campos = {
      nombre: document.getElementById(cfg.prefijo + "-nombre"),
      correo: document.getElementById(cfg.prefijo + "-correo"),
      rol: document.getElementById(cfg.prefijo + "-rol"),
      permiso: document.getElementById(cfg.prefijo + "-permiso"),
      descripcion: cfg.usaDescripcion
        ? document.getElementById(cfg.prefijo + "-descripcion")
        : null,
    };

    const reglas = {
      nombre: function () {
        return validarNombre(
          campos.nombre.value,
          cfg.nombreOriginal ? cfg.nombreOriginal() : "",
        );
      },
      correo: function () {
        return validarCorreo(campos.correo.value);
      },
      rol: function () {
        return validarRol(campos.rol);
      },
      permiso: function () {
        return validarPermiso(campos.permiso, campos.rol);
      },
      descripcion: function () {
        return validarDescripcion(campos.descripcion.value);
      },
    };

    function validarCampo(nombre) {
      const mensaje = reglas[nombre]();
      mostrarEstado(campos[nombre], mensaje);
      return mensaje === "";
    }

    // Validación en tiempo real
    Object.keys(campos).forEach(function (nombre) {
      const campo = campos[nombre];
      if (!campo) return;
      const evento = campo.tagName === "SELECT" ? "change" : "input";
      campo.addEventListener(evento, function () {
        validarCampo(nombre);
        // Si cambia el rol, revalidar la coherencia con el permiso
        if (
          nombre === "rol" &&
          (campos.permiso.classList.contains("valid") ||
            campos.permiso.classList.contains("invalid"))
        ) {
          validarCampo("permiso");
        }
      });
      campo.addEventListener("blur", function () {
        validarCampo(nombre);
      });
    });

    // Validación al enviar: si hay errores, NO se procesa el formulario
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      let primerInvalido = null;
      let errores = 0;

      Object.keys(campos).forEach(function (nombre) {
        if (!campos[nombre]) return;
        if (!validarCampo(nombre)) {
          errores++;
          if (!primerInvalido) primerInvalido = campos[nombre];
        }
      });

      if (errores > 0) {
        mostrarMensajeForm(
          cfg.mensajeId,
          "error",
          "No se pudo procesar el formulario: corrige " +
            errores +
            (errores === 1 ? " campo marcado" : " campos marcados") +
            " en rojo.",
        );
        primerInvalido.focus();
        return;
      }

      const datos = {
        nombre: campos.nombre.value.trim(),
        correo: campos.correo.value.trim().toLowerCase(),
        rol: campos.rol.value,
        permiso: campos.permiso.value,
      };
      cfg.alEnviarValido(datos, form);
      mostrarMensajeForm(cfg.mensajeId, "ok", cfg.textoExito(datos));
    });

    // Al reiniciar el formulario, limpiar los estados visuales
    form.addEventListener("reset", function () {
      Object.keys(campos).forEach(function (n) {
        if (campos[n]) limpiarEstado(campos[n]);
      });
    });
  }

  /* Inicio */
  document.addEventListener("DOMContentLoaded", function () {
    // 1) Registrar nuevo usuario
    iniciarFormulario({
      formId: "form-registro",
      prefijo: "reg",
      mensajeId: "reg-mensaje",
      usaDescripcion: false,
      alEnviarValido: function (datos, form) {
        agregarFilaUsuario(datos);
        form.reset();
      },
      textoExito: function (d) {
        return (
          '✔ Usuario "' +
          d.nombre +
          '" registrado correctamente con el rol ' +
          d.rol +
          "."
        );
      },
    });

    // 2) Editar información de perfil
    const inputEdicion = document.getElementById("edit-nombre");
    let nombreOriginal = inputEdicion ? inputEdicion.defaultValue : "";
    iniciarFormulario({
      formId: "form-edicion",
      prefijo: "edit",
      mensajeId: "edit-mensaje",
      usaDescripcion: true,
      nombreOriginal: function () {
        return nombreOriginal;
      },
      alEnviarValido: function (datos) {
        actualizarFilaUsuario(nombreOriginal, datos);
        nombreOriginal = datos.nombre;
      },
      textoExito: function (d) {
        return (
          '✔ Los datos de "' + d.nombre + '" se actualizaron correctamente.'
        );
      },
    });
  });
})();
