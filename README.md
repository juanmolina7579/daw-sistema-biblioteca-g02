# Sistema de Gestión de Biblioteca — Universidad de Guayaquil

Aplicación web estática desarrollada para la gestión bibliográfica de la Universidad de Guayaquil. Permite consultar el catálogo público, administrar libros, registrar préstamos y devoluciones, y controlar los usuarios y sus permisos, incorporando validaciones completas en **JavaScript** puro.

## Información académica

| Campo | Detalle |
| --- | --- |
| **Universidad** | Universidad de Guayaquil |
| **Facultad** | Ciencias Matemáticas y Físicas |
| **Carrera** | Ingeniería de Software |
| **Asignatura** | Desarrollo de Aplicaciones Web |
| **Paralelo** | SOF-S-MA-6-3 |
| **Docente** | Johanna Zumba Gamboa |
| **Grupo** | G02 |
| **Periodo lectivo** | 2026 – 2027 Ciclo II |

## Integrantes y distribución de módulos

| Integrante | Módulo asignado | Formularios | Archivo JS |
| --- | --- | --- | --- |
| **Dávila Obando Lía Alejandra** | Administración de Libros | Registro / edición de libros | `js/validaciones-libros.js` |
| **Molina Villacís Juan Diego** | Búsqueda de Libros | Búsqueda y filtros del catálogo | `js/validaciones-busqueda.js` |
| **Morquecho Crow Dylan Alexander** | Préstamos y Devoluciones | Registro de préstamos y registro de devoluciones | `js/validaciones-prestamos.js` |
| **Segura Uvidia David Samuel** | Control de Usuarios | Registro de usuario y edición de usuario | `js/validaciones-usuarios.js` |

## Estructura del proyecto

```text
proyecto/
├── css/
│   ├── estilos-busqueda-libros.css
│   ├── estilos-index.css
│   ├── estilos-libros.css
│   ├── estilos-prestamos.css
│   └── estilos-usuarios.css
├── html/
│   ├── index.html          # Panel principal (inicio)
│   ├── buscar.html         # Búsqueda y consulta de catálogo
│   ├── libros.html         # Registro, edición y catálogo de libros
│   ├── prestamos.html      # Préstamos y devoluciones
│   └── usuarios.html       # Registro, edición y control de usuarios
├── img/
│   ├── libroimg1.jpg
│   ├── libroimg2.jpg
│   ├── libroimg3.jpg
│   └── profile.png
├── js/
│   ├── validaciones-busqueda.js
│   ├── validaciones-libros.js
│   ├── validaciones-prestamos.js
│   └── validaciones-usuarios.js
└── README.md
```

## Funcionalidades y validaciones implementadas

Todos los formularios utilizan `novalidate` y delegan la validación íntegra a **JavaScript** (eventos, expresiones regulares, reglas de negocio, bloqueo de envío ante errores, marcado visual por campo y mensajes de confirmación).

- **Panel Principal (`html/index.html`):** vista general con indicadores del catálogo, accesos rápidos y navegación hacia los cuatro módulos.
- **Búsqueda de Libros (`html/buscar.html`):**
  - Validación de criterio obligatorio (texto de búsqueda o al menos un filtro desplegable).
  - Control de longitud (3 a 60 caracteres), caracteres permitidos y formato ISBN-10 / ISBN-13 cuando el criterio es numérico.
  - Verificación de coherencia entre filtros de categoría, autor y disponibilidad, alternancia de vista en tarjetas/tabla y modal de ficha bibliográfica.
- **Administración de Libros (`html/libros.html`):**
  - Validación de ISBN-10 / ISBN-13 y control de duplicados en el catálogo (con soporte para modo edición).
  - Validación de título, categoría, autor, editorial y cantidad de ejemplares enteros positivos.
  - Actualización dinámica de la tabla de catálogo al registrar o editar libros.
- **Préstamos y Devoluciones (`html/prestamos.html`):**
  - **Préstamos:** validación de usuario, libro, formato de fechas (`AAAA-MM-DD`), coherencia entre fecha de préstamo y fecha límite, y control de préstamos activos duplicados.
  - **Devoluciones:** selección de préstamo activo, fecha de devolución válida respecto a la fecha del préstamo, estado del ejemplar y prevención de devoluciones duplicadas.
- **Control de Usuarios (`html/usuarios.html`):**
  - **Registro y edición:** nombre completo obligatorio (5 a 60 caracteres, solo letras, mínimo nombre y apellido, sin duplicados).
  - Correo institucional obligatorio con formato válido y dominio `@ug.edu.ec`.
  - Coherencia entre rol y permiso (`Administrador` → `Control total`, `Bibliotecario` → `Gestionar préstamos`, `Estudiante` → `Solo consulta`).
  - Descripción obligatoria en edición (10 a 100 caracteres con texto legible).

## Tecnologías utilizadas

- **HTML5** semántico
- **CSS3** (diseño responsivo con Flexbox y CSS Grid)
- **JavaScript (ES6+)** sin librerías ni frameworks externos

## Cómo ejecutar el proyecto

No requiere instalación de dependencias ni compilación.

1. Clona el repositorio:
   ```bash
   git clone <url-del-repositorio>
   ```
2. Abre `html/index.html` en tu navegador web, o inicia un servidor local (por ejemplo, con la extensión **Live Server** en VS Code) y navega a `html/index.html`.
