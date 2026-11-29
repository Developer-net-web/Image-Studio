
"use strict";

/**
 * ============================================================
 * Image Studio
 * Editor principal
 * ============================================================
 */

const ImageStudio = (() => {

    // ============================================================
    // Selectores
    // ============================================================

    const selectors = {
        input: "#imageInput",
        canvas: "#imageCanvas",
        canvasWrapper: "#canvasWrapper",
        container: "#canvasContainer",
        emptyState: "#emptyState",
        dropZoneOverlay: "#dropZoneOverlay",
        fileName: "#fileName",
        dimensions: "#imageDimensions",
        format: "#imageFormat",
        propertyName: "#propertyName",
        propertyDimensions: "#propertyDimensions",
        propertyFormat: "#propertyFormat",
        propertySize: "#propertySize",
        zoomValue: "#zoomValue",
        inspectorTitle: "#inspectorTitle",
        toolPanel: "#toolPanel",
        toolPanelContent: "#toolPanelContent",
        imageInformation: "#imageInformation",
        quickActions: "#quickActions",
        inspectorTip: "#inspectorTip",
        btnOpenImage: "#btnOpenImage",
        btnSelectImage: "#btnSelectImage",
        btnExport: "#btnExport",
        btnUndo: "#btnUndo",
        btnRedo: "#btnRedo",
        btnZoomIn: "#btnZoomIn",
        btnZoomOut: "#btnZoomOut",
        btnFit: "#btnFit",
        btnInspectorOptions: "#btnInspectorOptions",
        btnHelp: "#btnHelp",
        inspectorOptionsMenu: "#inspectorOptionsMenu",
        inspectorInformation: "#inspectorInformation",
        inspectorInformationTitle: "#inspectorInformationTitle",
        inspectorInformationDescription: "#inspectorInformationDescription",
        btnShowInspector: "#btnShowInspector",
        editorWorkspace: ".editor-workspace"
    };

    // ============================================================
    // Variables
    // ============================================================

    let canvas = null;
    let currentImage = null;
    let currentFile = null;
    let currentMetadata = null;
    let activeTool = "image";
    let initialized = false;
    let dragCounter = 0;

    // ------------------------------------------------------------
    // INFORMACIÓN DE LA HERRAMIENTA
    // ------------------------------------------------------------

    const TOOL_INFORMATION = {
        image: {
            title: "Imagen",
            description: "Consulta las propiedades de la imagen cargada, como dimensiones, formato y tamaño del archivo."
        },
        crop: {
            title: "Recortar",
            description: "Selecciona una región de la imagen para eliminar las áreas que no necesitas. Puedes elegir diferentes proporciones antes de aplicar el recorte."
        },
        transform: {
            title: "Transformar",
            description: "Gira, refleja o cambia las dimensiones de la imagen para adaptarla a tus necesidades."
        },
        adjust: {
            title: "Ajustes",
            description: "Modifica las propiedades visuales de la imagen para controlar su apariencia."
        },
        filters: {
            title: "Filtros",
            description: "Explora diferentes estilos visuales y previsualiza sus resultados antes de aplicarlos."
        },
        text: {
            title: "Texto",
            description: "Agrega texto personalizado sobre la imagen. Modifica su tipografía, tamaño, color y opacidad, y arrástralo para colocarlo donde quieras."
        }
    };

    const showInspectorInformation = (title, description) => {
        const information = $(selectors.inspectorInformation);
        const informationTitle = $(selectors.inspectorInformationTitle);
        const informationDescription = $(selectors.inspectorInformationDescription);

        if (!information || !informationTitle || !informationDescription) return;

        informationTitle.textContent = title;
        informationDescription.textContent = description;
        information.hidden = false;

        refreshIcons();
    };

    const toggleInspectorInformation = () => {
        const information = $(selectors.inspectorInformation);

        if (!information) return;

        if (!information.hidden) {
            information.hidden = true;
            return;
        }

        const toolInfo = TOOL_INFORMATION[activeTool];

        if (!toolInfo) return;

        showInspectorInformation(toolInfo.title, toolInfo.description);
    };

    // ============================================================
    // Drag & Drop
    // ============================================================

    const isFileDrag = (event) => {
        return Array.from(event.dataTransfer?.types || []).includes("Files");
    };

    const showDropZone = () => {
        const container = $(selectors.container);
        const overlay = $(selectors.dropZoneOverlay);

        if (!container || !overlay) return;

        overlay.hidden = false;
        container.classList.add("drag-over");
    };

    const hideDropZone = () => {
        const container = $(selectors.container);
        const overlay = $(selectors.dropZoneOverlay);

        dragCounter = 0;

        if (container) {
            container.classList.remove("drag-over");
        }

        if (overlay) {
            overlay.hidden = true;
        }
    };

    const handleDragEnter = (event) => {
        if (!isFileDrag(event)) return;

        event.preventDefault();

        dragCounter++;

        showDropZone();
    };

    const handleDragOver = (event) => {
        if (!isFileDrag(event)) return;

        event.preventDefault();

        event.dataTransfer.dropEffect = "copy";

        showDropZone();
    };

    const handleDragLeave = (event) => {
        if (!isFileDrag(event)) return;

        event.preventDefault();

        dragCounter = Math.max(0, dragCounter - 1);

        if (dragCounter === 0) {
            hideDropZone();
        }
    };

    const handleDrop = (event) => {
        if (!isFileDrag(event)) return;

        event.preventDefault();
        event.stopPropagation();

        hideDropZone();

        const file = event.dataTransfer.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Selecciona un archivo de imagen válido.");
            return;
        }

        loadImage(file);
    };

    const preventBrowserFileDrop = (event) => {
        if (!isFileDrag(event)) return;

        event.preventDefault();
    };

    const initializeDragAndDropEvents = () => {
        const container = $(selectors.container);

        if (!container) return;

        container.addEventListener("dragenter", handleDragEnter);
        container.addEventListener("dragover", handleDragOver);
        container.addEventListener("dragleave", handleDragLeave);
        container.addEventListener("drop", handleDrop);

        // Evita que el navegador abra archivos soltados fuera del editor.
        document.addEventListener("dragover", preventBrowserFileDrop);
        document.addEventListener("drop", preventBrowserFileDrop);

        // Limpia el estado si el usuario cancela el arrastre.
        document.addEventListener("dragend", hideDropZone);
    };

    // ============================================================
    // Utilidades
    // ============================================================

    const $ = (selector) => document.querySelector(selector);

    const on = (selector, event, callback) => {
        const element = $(selector);

        if (element) element.addEventListener(event, callback);
    };

    const setText = (selector, value) => {
        const element = $(selector);

        if (element) element.textContent = value;
    };

    const setDisabled = (selector, disabled) => {
        const element = $(selector);

        if (element) element.disabled = disabled;
    };

    const formatFileSize = (bytes) => {
        if (!bytes) return "0 B";
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;

        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    };

    const refreshIcons = () => {
        if (window.lucide?.createIcons) window.lucide.createIcons();
    };

    // ============================================================
    // Información de imagen
    // ============================================================

    const updateImageInformation = () => {
        if (!currentFile || !canvas) return;

        const information = {
            fileName: currentFile.name,
            dimensions: `${canvas.width} × ${canvas.height}`,
            format: currentFile.type.replace("image/", "").toUpperCase(),
            fileSize: currentMetadata?.sizeFormatted || formatFileSize(currentFile.size)
        };

        setText(selectors.fileName, information.fileName);
        setText(selectors.dimensions, information.dimensions);
        setText(selectors.format, information.format);

        setText(selectors.propertyName, information.fileName);
        setText(selectors.propertyDimensions, information.dimensions);
        setText(selectors.propertyFormat, information.format);
        setText(selectors.propertySize, information.fileSize);
    };

    const updateZoomInformation = () => {
        const displayZoom = CanvasManager.getDisplayZoom
            ? CanvasManager.getDisplayZoom()
            : CanvasManager.getZoom() * 100;

        setText(selectors.zoomValue, `${Math.round(displayZoom)}%`);

        TextTool.refreshPreview();
    };

    const updateHistoryButtons = () => {
        setDisabled(selectors.btnUndo, !HistoryManager.canUndo());
        setDisabled(selectors.btnRedo, !HistoryManager.canRedo());
    };

    const updateEditorInformation = () => {
        updateImageInformation();
        updateZoomInformation();
        updateHistoryButtons();
    };

    // ============================================================
    // Carga de imágenes
    // ============================================================

    const openFileDialog = () => {
        $(selectors.input)?.click();
    };

    const loadImage = async (file) => {
        if (!file) return;

        try {
            const result = await ImageManager.load(file);

            currentImage = result.image;
            currentFile = result.file;
            currentMetadata = result.metadata;

            AdjustmentsTool.cancel();
            FiltersTool.cancel();
            TextTool.cancel();

            CanvasManager.drawImage(currentImage);

            if ($(selectors.canvas)) $(selectors.canvas).hidden = false;
            if ($(selectors.emptyState)) $(selectors.emptyState).hidden = true;

            HistoryManager.clear();
            HistoryManager.capture();

            setDisabled(selectors.btnExport, false);

            CanvasManager.fit();

            updateEditorInformation();

            if (activeTool === "crop") CropTool.activate();

        } catch (error) {
            console.error("Error al cargar la imagen:", error);
            alert(error.message || "No fue posible cargar la imagen.");
        }
    };

    const handleImageInput = (event) => {
        const file = event.target.files?.[0];

        if (file) loadImage(file);

        event.target.value = "";
    };

    // ============================================================
    // Zoom
    // ============================================================

    const zoomIn = () => {
        if (!CanvasManager.hasImage()) return;

        CanvasManager.zoomIn();
        updateZoomInformation();
    };

    const zoomOut = () => {
        if (!CanvasManager.hasImage()) return;

        CanvasManager.zoomOut();
        updateZoomInformation();
    };

    const fitCanvas = () => {
        if (!CanvasManager.hasImage()) return;

        CanvasManager.fit();
        updateZoomInformation();
    };

    // ============================================================
    // Ayuda
    // ============================================================

    const mostrarAyuda = () => {
        window.open('http://localhost:5205/Home/ImageStudio', '_blank');        
    };

    // ============================================================
    // Exportación
    // ============================================================

    const exportImage = async () => {
        if (!CanvasManager.hasImage()) return;

        try {
            const result = await ExportService.exportImage(
                CanvasManager.getCanvas(),
                {
                    format: "png",
                    fileName: currentFile?.name || "imagen-editada"
                }
            );

            console.log("Imagen exportada:", result);

        } catch (error) {
            console.error("Error al exportar la imagen:", error);
            alert(error.message || "No fue posible exportar la imagen.");
        }
    };

    // ============================================================
    // Historial
    // ============================================================

    const undo = () => {
        if (activeTool === "adjust") AdjustmentsTool.cancel();
        if (activeTool === "filters") FiltersTool.cancel();
        if (activeTool === "text") TextTool.cancel();

        if (!HistoryManager.canUndo()) return;

        HistoryManager.undo();
        updateEditorInformation();

        if (activeTool === "filters") renderFiltersInspector();
        if (activeTool === "adjust") renderAdjustmentsInspector();
    };

    const redo = () => {
        if (activeTool === "adjust") AdjustmentsTool.cancel();
        if (activeTool === "filters") FiltersTool.cancel();
        if (activeTool === "text") TextTool.cancel();

        if (!HistoryManager.canRedo()) return;

        HistoryManager.redo();
        updateEditorInformation();

        if (activeTool === "filters") renderFiltersInspector();
        if (activeTool === "adjust") renderAdjustmentsInspector();
    };

    // ============================================================
    // Herramienta: Recortar
    // ============================================================

    const renderCropInspector = () => {
        const panel = $(selectors.toolPanelContent);

        if (!panel) return;

        panel.innerHTML = `
            <div class="crop-controls">

                <div class="crop-control-group">

                    <label class="crop-control-label">
                        Proporción
                    </label>

                    <div class="crop-ratio-options">

                        <button type="button"
                                class="crop-ratio-button active"
                                data-ratio="free"
                                aria-pressed="true">

                            <span class="crop-ratio-icon"></span>
                            <span>Libre</span>

                        </button>

                        <button type="button"
                                class="crop-ratio-button"
                                data-ratio="square"
                                aria-pressed="false">

                            <span class="crop-ratio-icon square"></span>
                            <span>1:1</span>

                        </button>

                        <button type="button"
                                class="crop-ratio-button"
                                data-ratio="landscape"
                                aria-pressed="false">

                            <span class="crop-ratio-icon landscape"></span>
                            <span>16:9</span>

                        </button>

                        <button type="button"
                                class="crop-ratio-button"
                                data-ratio="portrait"
                                aria-pressed="false">

                            <span class="crop-ratio-icon portrait"></span>
                            <span>9:16</span>

                        </button>

                        <button type="button"
                                class="crop-ratio-button"
                                data-ratio="classic"
                                aria-pressed="false">

                            <span class="crop-ratio-icon landscape"></span>
                            <span>4:3</span>

                        </button>

                        <button type="button"
                                class="crop-ratio-button"
                                data-ratio="photo"
                                aria-pressed="false">

                            <span class="crop-ratio-icon landscape"></span>
                            <span>3:2</span>

                        </button>

                    </div>

                </div>

                <div class="crop-actions">

                    <button type="button"
                            class="btn btn-apply"
                            id="btnApplyCrop"
                            disabled>

                        <i data-lucide="check"></i>
                        Aplicar recorte

                    </button>

                    <button type="button"
                            class="btn btn-cancel"
                            id="btnCancelCrop">

                        <i data-lucide="x"></i>
                        Cancelar

                    </button>

                </div>

            </div>
        `;

        refreshIcons();
        updateCropControls();
    };

    const updateCropControls = (selection = CropTool.getSelection()) => {
        const applyButton = $("#btnApplyCrop");

        if (applyButton) {
            applyButton.disabled = !selection ||
                selection.width < 10 ||
                selection.height < 10;
        }
    };

    const handleCropSelectionChange = (selection) => {
        updateCropControls(selection);
    };

    const handleApplyCrop = () => {
        if (!CropTool.hasSelection()) {
            alert("Selecciona un área de la imagen para recortar.");
            return;
        }

        try {
            CropTool.apply();

            updateEditorInformation();
            updateCropControls();

        } catch (error) {
            console.error("Error al aplicar el recorte:", error);
            alert(error.message || "No fue posible aplicar el recorte.");
        }
    };

    const handleCancelCrop = () => {
        CropTool.cancel();
        selectTool("image");
    };

    const handleCropRatio = (event) => {
        const button = event.target.closest("[data-ratio]");

        if (!button) return;

        const ratio = button.dataset.ratio;

        CropTool.setRatio(ratio);

        document.querySelectorAll(".crop-ratio-button").forEach(element => {
            const isActive = element === button;

            element.classList.toggle("active", isActive);
            element.setAttribute("aria-pressed", String(isActive));
        });
    };
        const handleCropPanelClick = (event) => {
        if (event.target.closest("#btnApplyCrop")) {
            handleApplyCrop();
            return;
        }

        if (event.target.closest("#btnCancelCrop")) {
            handleCancelCrop();
            return;
        }

        handleCropRatio(event);
    };


    const initializeToolPanelEvents = () => {
        const panel = $(selectors.toolPanelContent);

        if (!panel) return;

        panel.addEventListener("click", (event) => {

            if (activeTool === "crop") {
                handleCropPanelClick(event);
                return;
            }

            if (activeTool === "transform") {
                handleTransformPanelClick(event);
                return;
            }

            if (activeTool === "adjust") {
                handleAdjustmentAction(event);
                return;
            }

            if (activeTool === "filters") {
                handleFilterPanelClick(event);
            }

            if (activeTool === "text") {
                handleTextPanelClick(event);
            }

        });

        panel.addEventListener("input", (event) => {

            if (activeTool === "transform") {
                handleTransformPanelInput(event);
                return;
            }

            if (activeTool === "adjust") {
                handleAdjustmentInput(event);
            }

            if (activeTool === "text") {
                handleTextPanelInput(event);
            }

        });

        // Eventos Change
        // Eventos Change
        panel.addEventListener("change", (event) => {
            if (activeTool !== "text") return;

            if (event.target.id === "textFontFamily") {
                updateTextPreview();
            }
        });
    };

    // ============================================================
    // Herramienta: Transformar
    // ============================================================

    const renderTransformInspector = () => {
        const panel = $(selectors.toolPanelContent);

        if (!panel || !canvas) return;

        panel.innerHTML = `
            <div class="transform-controls">

                <!-- Rotación -->
                <div class="transform-control-group">

                    <label class="transform-control-label">
                        Rotación
                    </label>

                    <div class="transform-action-grid">

                        <button type="button"
                                class="transform-action-button"
                                data-transform="rotate-left">

                            <i data-lucide="rotate-ccw"></i>
                            <span>90° izquierda</span>

                        </button>

                        <button type="button"
                                class="transform-action-button"
                                data-transform="rotate-right">

                            <i data-lucide="rotate-cw"></i>
                            <span>90° derecha</span>

                        </button>

                    </div>

                </div>

                <!-- Voltear -->
                <div class="transform-control-group">

                    <label class="transform-control-label">
                        Voltear
                    </label>

                    <div class="transform-action-grid">

                        <button type="button"
                                class="transform-action-button"
                                data-transform="flip-horizontal">

                            <i data-lucide="flip-horizontal"></i>
                            <span>Horizontal</span>

                        </button>

                        <button type="button"
                                class="transform-action-button"
                                data-transform="flip-vertical">

                            <i data-lucide="flip-vertical"></i>
                            <span>Vertical</span>

                        </button>

                    </div>

                </div>

                <!-- Redimensionar -->
                <div class="transform-control-group">

                    <label class="transform-control-label">
                        Redimensionar
                    </label>

                    <div class="transform-dimensions">

                        <div class="transform-input-group">

                            <label for="transformWidth">
                                Ancho (px)
                            </label>

                            <input type="number"
                                   id="transformWidth"
                                   min="1"
                                   step="1"
                                   value="${canvas.width}">

                        </div>

                        <div class="transform-input-group">

                            <label for="transformHeight">
                                Alto (px)
                            </label>

                            <input type="number"
                                   id="transformHeight"
                                   min="1"
                                   step="1"
                                   value="${canvas.height}">

                        </div>

                    </div>

                    <label class="transform-ratio-option">

                        <input type="checkbox"
                               id="transformMaintainRatio"
                               checked>

                        <span>Mantener proporciones</span>

                    </label>

                    <button type="button"
                            class="transform-apply-button"
                            data-transform="resize">

                        <i data-lucide="check"></i>
                        Aplicar dimensiones

                    </button>

                </div>

            </div>
        `;

        refreshIcons();
    };

    const updateTransformDimensions = (event) => {
        const widthInput = $("#transformWidth");
        const heightInput = $("#transformHeight");
        const maintainRatio = $("#transformMaintainRatio");

        if (!widthInput || !heightInput || !maintainRatio?.checked) return;

        const value = Number.parseInt(event.target.value, 10);

        if (!Number.isSafeInteger(value) || value <= 0) return;

        const originalRatio = canvas.width / canvas.height;

        if (event.target.id === "transformWidth") {
            heightInput.value = Math.round(value / originalRatio);
        }

        if (event.target.id === "transformHeight") {
            widthInput.value = Math.round(value * originalRatio);
        }
    };

    const handleTransform = (action) => {
        if (!CanvasManager.hasImage()) return;

        try {
            let result = false;

            switch (action) {

                case "rotate-left":
                    result = TransformTool.rotateLeft();
                    break;

                case "rotate-right":
                    result = TransformTool.rotateRight();
                    break;

                case "flip-horizontal":
                    result = TransformTool.flipHorizontal();
                    break;

                case "flip-vertical":
                    result = TransformTool.flipVertical();
                    break;

                case "resize": {
                    const width = Number($("#transformWidth")?.value);
                    const height = Number($("#transformHeight")?.value);

                    if (
                        !Number.isSafeInteger(width) ||
                        !Number.isSafeInteger(height) ||
                        width <= 0 ||
                        height <= 0
                    ) {
                        alert("Ingresa dimensiones válidas.");
                        return;
                    }

                    result = TransformTool.resize(width, height);
                    break;
                }

                default:
                    return;
            }

            if (result) {
                updateEditorInformation();
                renderTransformInspector();
            }

        } catch (error) {
            console.error("Error al transformar la imagen:", error);
            alert(error.message || "No fue posible transformar la imagen.");
        }
    };

    const handleTransformPanelClick = (event) => {
        const button = event.target.closest("[data-transform]");

        if (!button) return;

        handleTransform(button.dataset.transform);
    };

    const handleTransformPanelInput = (event) => {
        if (
            event.target.id === "transformWidth" ||
            event.target.id === "transformHeight"
        ) {
            updateTransformDimensions(event);
        }
    };

    // ============================================================
    // Herramienta: Ajustes
    // ============================================================

    const renderAdjustmentsInspector = () => {
        const panel = $(selectors.toolPanelContent);

        if (!panel || !canvas) return;

        const values = AdjustmentsTool.getCurrentValues();

        const controls = [
            {
                key: "brightness",
                label: "Brillo",
                min: 0,
                max: 200,
                unit: "%"
            },
            {
                key: "contrast",
                label: "Contraste",
                min: 0,
                max: 200,
                unit: "%"
            },
            {
                key: "saturation",
                label: "Saturación",
                min: 0,
                max: 200,
                unit: "%"
            },
            {
                key: "grayscale",
                label: "Escala de grises",
                min: 0,
                max: 100,
                unit: "%"
            },
            {
                key: "sepia",
                label: "Sepia",
                min: 0,
                max: 100,
                unit: "%"
            }
        ];

        panel.innerHTML = `
        <div class="adjustment-controls">

            ${controls.map(control => `
                <div class="adjustment-control-group">

                    <div class="adjustment-control-header">
                        <label for="adjustment-${control.key}">
                            ${control.label}
                        </label>

                        <output id="adjustment-value-${control.key}">
                            ${values[control.key]}${control.unit}
                        </output>
                    </div>

                    <input type="range"
                           id="adjustment-${control.key}"
                           class="adjustment-slider"
                           data-adjustment="${control.key}"
                           min="${control.min}"
                           max="${control.max}"
                           step="1"
                           value="${values[control.key]}">

                </div>
            `).join("")}

            <div class="adjustment-actions">

                <button type="button"
                        class="adjustment-reset-button"
                        data-adjustment-action="reset">

                    <i data-lucide="rotate-ccw"></i>
                    Restablecer

                </button>

                <button type="button"
                        class="adjustment-cancel-button"
                        data-adjustment-action="cancel">

                    Cancelar

                </button>

                <button type="button"
                        class="adjustment-apply-button"
                        data-adjustment-action="apply">

                    <i data-lucide="check"></i>
                    Aplicar ajustes

                </button>

            </div>

        </div>
    `;

        refreshIcons();
    };

    const updateAdjustmentValue = (key, value) => {
        const output = $(`#adjustment-value-${key}`);

        if (output) {
            output.textContent = `${value}%`;
        }
    };

    const getAdjustmentValues = () => {
        const values = {};

        document.querySelectorAll("[data-adjustment]").forEach(input => {
            values[input.dataset.adjustment] = Number(input.value);
        });

        return values;
    };

    const handleAdjustmentInput = (event) => {
        const input = event.target.closest("[data-adjustment]");

        if (!input) return;

        try {
            const key = input.dataset.adjustment;
            const values = getAdjustmentValues();

            AdjustmentsTool.preview(values);
            updateAdjustmentValue(key, input.value);

        } catch (error) {
            console.error("Error al previsualizar los ajustes:", error);
            alert(error.message || "No fue posible previsualizar los ajustes.");
        }
    };

    const handleAdjustmentAction = (event) => {
        const button = event.target.closest("[data-adjustment-action]");

        if (!button) return;

        try {
            switch (button.dataset.adjustmentAction) {

                case "reset":
                    AdjustmentsTool.reset();
                    renderAdjustmentsInspector();
                    break;

                case "cancel":
                    AdjustmentsTool.cancel();
                    renderAdjustmentsInspector();
                    break;

                case "apply":
                    if (!AdjustmentsTool.hasPreview()) return;

                    AdjustmentsTool.apply();
                    updateEditorInformation();
                    renderAdjustmentsInspector();
                    break;

                default:
                    return;
            }

        } catch (error) {
            console.error("Error al ejecutar los ajustes:", error);
            alert(error.message || "No fue posible ejecutar los ajustes.");
        }
    };

    // ============================================================
    // Herramienta: Filtros
    // ============================================================

    const renderFiltersInspector = () => {
        const panel = $(selectors.toolPanelContent);

        if (!panel || !canvas) return;

        const filters = FiltersTool.getAvailableFilters();
        const currentFilter = FiltersTool.getCurrentFilter();

        panel.innerHTML = `
            <div class="filter-controls">

                <div class="filter-control-group">

                    <label class="filter-control-label">
                        Selecciona un filtro
                    </label>

                    <div class="filter-grid">

                        ${filters.map(filter => `
                            <button type="button"
                                    class="filter-option ${filter.name === currentFilter ? "active" : ""}"
                                    data-filter="${filter.name}"
                                    aria-pressed="${filter.name === currentFilter}">

                                <span class="filter-preview">
                                    <img src="${FiltersTool.getPreviewDataUrl(filter.name)}"
                                         alt="Vista previa ${filter.label}"
                                         loading="lazy">
                                </span>

                                <span class="filter-option-label">
                                    ${filter.label}
                                </span>

                            </button>
                        `).join("")}

                    </div>

                </div>

                <div class="filter-actions">

                    <button type="button"
                            class="filter-reset-button"
                            data-filter-action="reset">

                        <i data-lucide="rotate-ccw"></i>
                        Original

                    </button>

                    <button type="button"
                            class="filter-cancel-button"
                            data-filter-action="cancel">

                        Cancelar

                    </button>

                    <button type="button"
                            class="filter-apply-button"
                            data-filter-action="apply"
                            ${FiltersTool.hasPreview() ? "" : "disabled"}>

                        <i data-lucide="check"></i>
                        Aplicar filtro

                    </button>

                </div>

            </div>
        `;

        refreshIcons();
    };

    const updateFilterSelection = (filterName) => {
        document.querySelectorAll("[data-filter]").forEach(button => {
            const isActive = button.dataset.filter === filterName;

            button.classList.toggle("active", isActive);
            button.setAttribute("aria-pressed", String(isActive));
        });

        const applyButton = $('[data-filter-action="apply"]');

        if (applyButton) {
            applyButton.disabled = !FiltersTool.hasPreview();
        }
    };

    const handleFilterSelection = (event) => {
        const button = event.target.closest("[data-filter]");

        if (!button) return;

        try {
            const filterName = button.dataset.filter;

            if (FiltersTool.preview(filterName)) {
                updateFilterSelection(filterName);
            }

        } catch (error) {
            console.error("Error al previsualizar el filtro:", error);
            alert(error.message || "No fue posible previsualizar el filtro.");
        }
    };

    const handleFilterAction = (event) => {
        const button = event.target.closest("[data-filter-action]");

        if (!button) return;

        try {
            switch (button.dataset.filterAction) {

                case "reset":
                    FiltersTool.reset();
                    updateFilterSelection("original");
                    break;

                case "cancel":
                    FiltersTool.cancel();
                    renderFiltersInspector();
                    break;

                case "apply":
                    if (!FiltersTool.hasPreview()) return;

                    if (FiltersTool.apply()) {
                        updateEditorInformation();
                        renderFiltersInspector();
                    }
                    break;

                default:
                    return;
            }

        } catch (error) {
            console.error("Error al ejecutar el filtro:", error);
            alert(error.message || "No fue posible ejecutar el filtro.");
        }
    };

    const handleFilterPanelClick = (event) => {
        if (event.target.closest("[data-filter-action]")) {
            handleFilterAction(event);
            return;
        }

        handleFilterSelection(event);
    };

    // ------------------------------------------------------------
    // Panel de texto
    // ------------------------------------------------------------

    const renderTextInspector = () => {
        const panel = $(selectors.toolPanelContent);

        if (!panel || !canvas) return;

        const fontFamilies = TextTool.getFontFamilies();

        panel.innerHTML = `
        <div class="text-controls">

            <div class="text-control-group">
                <label for="textContent" class="text-control-label">
                    Contenido
                </label>

                <textarea
                    id="textContent"
                    class="text-input"
                    rows="4"
                    maxlength="500"
                    placeholder="Escribe tu texto aquí...">Nuevo texto</textarea>
            </div>

            <div class="text-control-group">
                <label for="textFontFamily" class="text-control-label">
                    Tipografía
                </label>

                <select id="textFontFamily" class="text-select">
                    ${fontFamilies.map(font => `
                        <option value="${font}">${font}</option>
                    `).join("")}
                </select>
            </div>

            <div class="text-control-group">
                <label for="textFontSize" class="text-control-label">
                    Tamaño de fuente
                </label>

                <div class="text-control-inline">
                    <input
                        type="range"
                        id="textFontSize"
                        min="12"
                        max="160"
                        value="48"
                        class="text-range">

                    <span id="textFontSizeValue" class="text-control-value">
                        48 px
                    </span>
                </div>
            </div>

            <div class="text-control-group">
                <label for="textColor" class="text-control-label">
                    Color
                </label>

                <div class="text-color-wrapper">
                    <input
                        type="color"
                        id="textColor"
                        class="text-color-input"
                        value="#ffffff">

                    <span id="textColorValue">#FFFFFF</span>
                </div>
            </div>

            <div class="text-control-group">
                <span class="text-control-label">Alineación</span>

                <div class="text-alignment">
                    <button type="button"
                            class="text-option-button active"
                            data-text-align="left"
                            aria-label="Alinear a la izquierda"
                            aria-pressed="true">
                        <i data-lucide="align-left"></i>
                    </button>

                    <button type="button"
                            class="text-option-button"
                            data-text-align="center"
                            aria-label="Centrar texto"
                            aria-pressed="false">
                        <i data-lucide="align-center"></i>
                    </button>

                    <button type="button"
                            class="text-option-button"
                            data-text-align="right"
                            aria-label="Alinear a la derecha"
                            aria-pressed="false">
                        <i data-lucide="align-right"></i>
                    </button>
                </div>
            </div>

            <div class="text-control-group">
                <span class="text-control-label">Estilo</span>

                <div class="text-style-options">
                    <label class="text-checkbox-option">
                        <input type="checkbox" id="textBold">
                        <span>
                            <i data-lucide="bold"></i>
                            Negrita
                        </span>
                    </label>

                    <label class="text-checkbox-option">
                        <input type="checkbox" id="textItalic">
                        <span>
                            <i data-lucide="italic"></i>
                            Cursiva
                        </span>
                    </label>
                </div>
            </div>

            <div class="text-control-group">
                <label for="textOpacity" class="text-control-label">
                    Opacidad
                </label>

                <div class="text-control-inline">
                    <input
                        type="range"
                        id="textOpacity"
                        min="10"
                        max="100"
                        value="100"
                        class="text-range">

                    <span id="textOpacityValue" class="text-control-value">
                        100%
                    </span>
                </div>
            </div>

            <div class="text-actions">
                <button type="button"
                        class="text-add-button"
                        id="btnApplyText"
                        data-text-action="apply"
                        disabled>
                    <i data-lucide="check"></i>
                    Aplicar texto
                </button>

                <button type="button"
                        class="text-cancel-button"
                        data-text-action="cancel">
                    Cancelar
                </button>
            </div>

            <p class="text-help">
                Arrastra el texto sobre la imagen para colocarlo donde quieras.
            </p>

        </div>
    `;

        refreshIcons();

        updateTextPreview();
    };

    const getTextOptions = () => {
        const currentOptions = TextTool.getCurrentOptions() || {};

        return {
            text: $("#textContent")?.value ?? "",
            fontFamily: $("#textFontFamily")?.value ?? "Arial",
            fontSize: Number($("#textFontSize")?.value ?? 48),
            color: $("#textColor")?.value ?? "#ffffff",
            align: $(".text-option-button.active")?.dataset.textAlign ?? "left",
            bold: $("#textBold")?.checked ?? false,
            italic: $("#textItalic")?.checked ?? false,
            opacity: Number($("#textOpacity")?.value ?? 100) / 100,

            // Conserva la posición cuando cambian las propiedades.
            x: currentOptions.x ?? canvas.width / 2,
            y: currentOptions.y ?? canvas.height / 2
        };
    };

    const updateTextPreview = () => {
        try {
            const result = TextTool.preview(getTextOptions());

            const applyButton = $("#btnApplyText");

            if (applyButton) {
                applyButton.disabled = !result;
            }

        } catch (error) {
            console.error("Error al previsualizar texto:", error);
        }
    };

    const handleApplyText = () => {
        try {
            const result = TextTool.apply();

            if (!result) return;

            updateEditorInformation();

            const applyButton = $("#btnApplyText");

            if (applyButton) {
                applyButton.disabled = true;
            }

        } catch (error) {
            console.error("Error al aplicar texto:", error);
        }
    };

    const handleCancelText = () => {
        TextTool.cancel();

        const applyButton = $("#btnApplyText");

        if (applyButton) {
            applyButton.disabled = true;
        }
    };

    const handleAddText = () => {
        try {
            const result = TextTool.add(getTextOptions());

            if (result) {
                updateEditorInformation();
            }
        } catch (error) {
            console.error("Error al insertar texto:", error);
        }
    };

    const handleTextPanelClick = (event) => {
        const alignmentButton = event.target.closest("[data-text-align]");
        const actionButton = event.target.closest("[data-text-action]");

        if (alignmentButton) {
            document.querySelectorAll("[data-text-align]").forEach(button => {
                const active = button === alignmentButton;

                button.classList.toggle("active", active);
                button.setAttribute("aria-pressed", String(active));
            });

            updateTextPreview();

            return;
        }

        if (actionButton?.dataset.textAction === "apply") {
            handleApplyText();
            return;
        }

        if (actionButton?.dataset.textAction === "cancel") {
            handleCancelText();
        }
    };

    const handleTextPanelInput = (event) => {
        const target = event.target;

        if (target.id === "textFontSize") {
            $("#textFontSizeValue").textContent = `${target.value} px`;
        }

        if (target.id === "textColor") {
            $("#textColorValue").textContent = target.value.toUpperCase();
        }

        if (target.id === "textOpacity") {
            $("#textOpacityValue").textContent = `${target.value}%`;
        }

        updateTextPreview();
    };

    // ------------------------------------------------------------
    // MENÚ DEL INSPECTOR
    // ------------------------------------------------------------

    const toggleInspectorMenu = (force) => {
        const menu = $(selectors.inspectorOptionsMenu);
        const button = $(selectors.btnInspectorOptions);

        if (!menu || !button) return;

        const shouldOpen = typeof force === "boolean"
            ? force
            : menu.hidden;

        menu.hidden = !shouldOpen;
        button.setAttribute("aria-expanded", String(shouldOpen));
    };

    const handleInspectorOptionsClick = (event) => {
        const actionButton = event.target.closest("[data-inspector-action]");

        if (!actionButton) return;

        const action = actionButton.dataset.inspectorAction;

        toggleInspectorMenu(false);

        switch (action) {
            case "reset":
                resetActiveTool();
                break;

            case "collapse":
                collapseInspector();
                break;

            case "information":
                toggleInspectorInformation();
                break;
        }
    };

    const handleInspectorOutsideClick = (event) => {
        const menu = $(selectors.inspectorOptionsMenu);
        const button = $(selectors.btnInspectorOptions);

        if (!menu || menu.hidden) return;

        if (menu.contains(event.target) || button?.contains(event.target)) return;

        toggleInspectorMenu(false);
    };

    const handleInspectorKeydown = (event) => {
        if (event.key !== "Escape") return;

        toggleInspectorMenu(false);
    };

    const resetActiveTool = () => {
        try {
            switch (activeTool) {

                case "crop":
                    CropTool.cancel();
                    updateInspector(activeTool);
                    break;

                case "adjust":
                    if (typeof AdjustmentsTool.reset !== "function") {
                        showInspectorInformation(
                            "Restablecimiento no disponible",
                            "La herramienta Ajustes todavía no tiene implementada esta operación."
                        );
                        return;
                    }

                    AdjustmentsTool.reset();
                    updateInspector(activeTool);
                    break;

                case "filters":
                    if (typeof FiltersTool.reset !== "function") {
                        showInspectorInformation(
                            "Restablecimiento no disponible",
                            "La herramienta Filtros todavía no tiene implementada esta operación."
                        );
                        return;
                    }

                    FiltersTool.reset();
                    updateInspector(activeTool);
                    break;

                case "text":
                    TextTool.cancel();

                    if ($("#textContent")) {
                        $("#textContent").value = "";
                    }

                    if ($("#btnApplyText")) {
                        $("#btnApplyText").disabled = true;
                    }

                    break;

                case "transform":
                    showInspectorInformation(
                        "Restablecimiento no disponible",
                        "Las transformaciones aplicadas modifican el Canvas. Para revertirlas puedes utilizar Deshacer en el historial."
                    );
                    break;

                case "image":
                    showInspectorInformation(
                        "Información de imagen",
                        "La herramienta Imagen muestra las propiedades del archivo. No hay ajustes que restablecer."
                    );
                    break;
            }

        } catch (error) {
            console.error("Error al restablecer la herramienta:", error);
        }
    };

    const collapseInspector = () => {
        const workspace = $(selectors.editorWorkspace);
        const showButton = $(selectors.btnShowInspector);

        if (!workspace || !showButton) return;

        workspace.classList.add("inspector-collapsed");
        showButton.hidden = false;

        requestAnimationFrame(() => {
            CanvasManager.fit();
            TextTool.refreshPreview();
        });
    };

    const showInspector = () => {
        const workspace = $(selectors.editorWorkspace);
        const showButton = $(selectors.btnShowInspector);

        if (!workspace || !showButton) return;

        workspace.classList.remove("inspector-collapsed");
        showButton.hidden = true;

        requestAnimationFrame(() => {
            CanvasManager.fit();
            TextTool.refreshPreview();
        });
    };

    const initializeInspectorOptionsEvents = () => {
        const optionsButton = $(selectors.btnInspectorOptions);
        const menu = $(selectors.inspectorOptionsMenu);
        const showButton = $(selectors.btnShowInspector);

        if (!optionsButton || !menu || !showButton) return;

        optionsButton.addEventListener("click", () => {
            toggleInspectorMenu();
        });

        menu.addEventListener("click", handleInspectorOptionsClick);

        showButton.addEventListener("click", showInspector);

        document.addEventListener("click", handleInspectorOutsideClick);
        document.addEventListener("keydown", handleInspectorKeydown);
    };

    // ============================================================
    // Inicialización de herramientas
    // ============================================================

    const initializeTools = () => {
        CropTool.initialize({
            canvas: $(selectors.canvas),
            container: $(selectors.canvasWrapper),
            onSelectionChange: handleCropSelectionChange
        });

        TransformTool.initialize(canvas);
        AdjustmentsTool.initialize(canvas);
        FiltersTool.initialize(canvas);
        TextTool.initialize(canvas);
    };

    // ============================================================
    // Inspector
    // ============================================================

    const updateToolButtons = (tool) => {
        document.querySelectorAll("[data-tool]").forEach((button) => {
            const isActive = button.dataset.tool === tool;

            button.classList.toggle("active", isActive);
            button.setAttribute("aria-pressed", String(isActive));
        });
    };

    const updateInspector = (tool) => {
        const titles = {
            image: "Imagen",
            crop: "Recortar",
            transform: "Transformar",
            adjust: "Ajustes",
            filters: "Filtros",
            text: "Texto"
        };

        setText(selectors.inspectorTitle, titles[tool]);

        const toolPanel = $(selectors.toolPanel);
        const imageInformation = $(selectors.imageInformation);
        const quickActions = $(selectors.quickActions);
        const inspectorTip = $(selectors.inspectorTip);

        if (toolPanel) toolPanel.hidden = tool === "image";
        if (imageInformation) imageInformation.hidden = tool !== "image";
        if (quickActions) quickActions.hidden = tool !== "image";
        if (inspectorTip) inspectorTip.hidden = tool !== "image";

        switch (tool) {

            case "crop":
                renderCropInspector();
                break;

            case "transform":
                renderTransformInspector();
                break;

            case "adjust":
                renderAdjustmentsInspector();
                break;

            case "filters":
                renderFiltersInspector();
                break;

            case "text":
                renderTextInspector();
                break;

            default: {
                const panel = $(selectors.toolPanelContent);

                if (panel) panel.innerHTML = "";

                break;
            }
        }
    };

    const selectTool = (tool) => {
        const availableTools = [
            "image",
            "crop",
            "transform",
            "adjust",
            "filters",
            "text"
        ];

        if (!availableTools.includes(tool)) return;

        if (tool !== "image" && !CanvasManager.hasImage()) return;

        // Cancelar operaciones temporales de la herramienta anterior.
        if (activeTool === "adjust" && tool !== "adjust") {
            AdjustmentsTool.cancel();
        }

        if (activeTool === "filters" && tool !== "filters") {
            FiltersTool.cancel();
        }

        if (activeTool === "text" && tool !== "text") {
            TextTool.cancel();
        }

        activeTool = tool;

        const information = $(selectors.inspectorInformation);

        if (information) {
            information.hidden = true;
        }

        updateToolButtons(tool);
        updateInspector(tool);

        CropTool.deactivate();

        if (tool === "crop" && CanvasManager.hasImage()) {
            CropTool.activate();
        }

        updateEditorInformation();
    };

    // ============================================================
    // Eventos
    // ============================================================

    const initializeEvents = () => {

        on(selectors.btnOpenImage, "click", openFileDialog);
        on(selectors.btnSelectImage, "click", openFileDialog);

        on(selectors.input, "change", handleImageInput);

        on(selectors.btnExport, "click", exportImage);
        on(selectors.btnUndo, "click", undo);
        on(selectors.btnRedo, "click", redo);

        on(selectors.btnZoomIn, "click", zoomIn);
        on(selectors.btnZoomOut, "click", zoomOut);
        on(selectors.btnFit, "click", fitCanvas);
        on(selectors.btnHelp, "click", mostrarAyuda);

        document.querySelectorAll("[data-tool]").forEach((button) => {
            button.addEventListener("click", () => {
                selectTool(button.dataset.tool);
            });
        });

        window.addEventListener("resize", () => {
            if (!CanvasManager.hasImage()) return;

            CanvasManager.fit();
            updateZoomInformation();
        });
    };

    // ============================================================
    // Inicialización
    // ============================================================

    const initialize = () => {
        if (initialized) return;

        canvas = $(selectors.canvas);

        if (!canvas) {
            console.error("No se encontró el elemento Canvas del editor.");
            return;
        }

        CanvasManager.initialize(canvas, $(selectors.container));

        HistoryManager.initialize(canvas, updateHistoryButtons);

        initializeTools();
        initializeEvents();
        initializeDragAndDropEvents();
        /*TextTool.initialize(canvas);*/
        initializeToolPanelEvents();
        initializeInspectorOptionsEvents();

        setDisabled(selectors.btnExport, true);

        updateToolButtons(activeTool);
        updateInspector(activeTool);

        updateHistoryButtons();
        updateZoomInformation();
        refreshIcons();

        initialized = true;
    };

    // ============================================================
    // API pública
    // ============================================================

    return {
        initialize,
        loadImage,
        selectTool,
        exportImage
    };

})();

document.addEventListener("DOMContentLoaded", ImageStudio.initialize);
