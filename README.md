
# 🖼️ Image Studio

**Image Studio** es un editor de imágenes web diseñado para explorar y desarrollar herramientas de edición directamente desde el navegador.

El proyecto busca ofrecer una experiencia intuitiva que permita cargar imágenes, realizar modificaciones visuales y aplicar diferentes herramientas de edición sin necesidad de instalar aplicaciones adicionales.

Su desarrollo representa una oportunidad para poner en práctica conceptos de manipulación de imágenes, interacción con elementos gráficos y construcción de interfaces dinámicas.

## 🎯 Objetivo del proyecto

Desarrollar un editor de imágenes web que permita a los usuarios modificar y personalizar sus imágenes mediante herramientas de edición accesibles desde una interfaz sencilla e intuitiva.

El proyecto también tiene como propósito experimentar con diferentes técnicas de procesamiento gráfico y fortalecer los conocimientos relacionados con el desarrollo de aplicaciones web.

## ✨ Funcionalidades

El editor contempla las siguientes herramientas:

### 🖼️ Gestión de imágenes
- Cargar imágenes desde el equipo.
- Arrastrar y soltar archivos mediante Drag & Drop.
- Visualizar información de la imagen.
- Consultar dimensiones, formato y tamaño del archivo.

### ✂️ Recorte
- Seleccionar un área específica de la imagen.
- Ajustar el área de recorte.
- Aplicar o cancelar los cambios.

### 🔄 Transformación
- Rotar imágenes hacia la izquierda o derecha.
- Voltear imágenes horizontal y verticalmente.
- Modificar las dimensiones de la imagen.

### 🎨 Ajustes
- Modificar brillo.
- Ajustar contraste.
- Controlar saturación.
- Aplicar otros ajustes visuales.

### 🌈 Filtros
- Aplicar diferentes filtros visuales.
- Visualizar una vista previa antes de confirmar los cambios.
- Restablecer los valores originales.

### 🔤 Texto
- Incorporar texto sobre las imágenes.
- Personalizar tipografía, tamaño y color.
- Configurar alineación, negritas y cursivas.
- Ajustar la posición y opacidad del texto.
- Visualizar los cambios antes de aplicarlos.

### ↩️ Historial de edición
- Deshacer cambios.
- Rehacer acciones.
- Mantener un historial de modificaciones durante la edición.

### 📤 Exportación
- Exportar imágenes modificadas.
- Seleccionar el formato de salida disponible.

## 🧩 Interfaz del editor

La interfaz está organizada en diferentes áreas para facilitar el proceso de edición:

- **Barra superior:** acceso a las acciones principales del editor.
- **Panel de herramientas:** permite seleccionar las diferentes herramientas de edición.
- **Área de trabajo:** espacio central donde se visualiza y modifica la imagen.
- **Panel de propiedades:** contiene las opciones correspondientes a la herramienta seleccionada.
- **Barra de estado:** muestra información relacionada con la imagen y el nivel de zoom.

## 📁 Organización del proyecto

La estructura principal de los archivos JavaScript se organiza de la siguiente manera:

```text
wwwroot/
├── js/
│   ├── core/
│   │   ├── editor.js
│   │   ├── canvas-manager.js
│   │   ├── image-manager.js
│   │   ├── history-manager.js
│   │   └── export-service.js
│   │
│   ├── tools/
│   │   ├── crop-tool.js
│   │   ├── transform-tool.js
│   │   ├── adjustments-tool.js
│   │   ├── filters-tool.js
│   │   └── text-tool.js
│   │
│   └── theme-manager.js
│
└── css/
    ├── theme.css
    ├── editor.css
    ├── crop-tool.css
    ├── transform-tool.css
    ├── adjustments-tool.css
    ├── filters-tool.css
    ├── text-tool.css
    └── responsive.css
```

## 🚀 Ejecución del proyecto

1. Clonar el repositorio:

```bash
git clone URL_DEL_REPOSITORIO
```

2. Abrir la solución en Visual Studio o Visual Studio Code.

3. Restaurar las dependencias del proyecto:

```bash
dotnet restore
```

4. Ejecutar la aplicación:

```bash
dotnet run
```

5. Abrir en el navegador la dirección local indicada por la consola.

## 🛠️ Consideraciones

- Se admiten imágenes en formatos JPEG, PNG y WEBP.
- El tamaño máximo permitido para cargar una imagen es de 20 MB.
- Las herramientas de edición permiten previsualizar determinados cambios antes de aplicarlos.
- El editor cuenta con opciones para alternar entre tema claro y oscuro.
- La interfaz está diseñada para adaptarse a diferentes tamaños de pantalla.

## ☕ Café Virtual

Este proyecto forma parte de las actividades de desarrollo y aprendizaje de **Café Virtual**, una comunidad orientada a compartir conocimientos, experimentar con tecnologías y construir proyectos colaborativos.

La intención es aprender mediante la práctica, intercambiar ideas y fortalecer nuestras habilidades como desarrolladores.

---

**Café Virtual** ☕💻  
*Aprender, compartir y construir juntos.*
