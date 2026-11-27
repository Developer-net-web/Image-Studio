
"use strict";

const FiltersTool = (() => {

    // ----------------------------------------
    // FILTROS DISPONIBLES
    // ----------------------------------------

    const FILTERS = {
        original: {
            label: "Original",
            value: "none"
        },
        grayscale: {
            label: "Blanco y negro",
            value: "grayscale(100%)"
        },
        sepia: {
            label: "Sepia",
            value: "sepia(100%)"
        },
        vintage: {
            label: "Vintage",
            value: "sepia(50%) contrast(90%) brightness(95%)"
        },
        vivid: {
            label: "Vívido",
            value: "saturate(160%) contrast(110%)"
        },
        warm: {
            label: "Cálido",
            value: "sepia(25%) saturate(120%)"
        },
        cool: {
            label: "Frío",
            value: "saturate(90%) hue-rotate(10deg)"
        },
        dramatic: {
            label: "Dramático",
            value: "contrast(140%) saturate(110%)"
        },
        faded: {
            label: "Desvanecido",
            value: "contrast(85%) brightness(110%) saturate(75%)"
        }
    };

    let canvas = null;
    let context = null;
    let originalSnapshot = null;
    let currentFilter = "original";

    //const previewImage = new Image();
    //previewImage.src = "/images/filter-preview.jpg";

    // ----------------------------------------
    // INICIALIZACIÓN
    // ----------------------------------------

    const initialize = (canvasElement) => {
        if (!canvasElement) {
            throw new Error("No se encontró el Canvas.");
        }

        canvas = canvasElement;
        context = canvas.getContext("2d");

        return true;
    };

    // ----------------------------------------
    // VISTA PREVIA
    // ----------------------------------------

    const preview = (filterName) => {
        if (!hasImage()) return false;

        const filter = FILTERS[filterName];

        if (!filter) {
            throw new Error("El filtro seleccionado no existe.");
        }

        if (!originalSnapshot) {
            originalSnapshot = createSnapshotCanvas();
        }

        const result = createFilteredCanvas(
            originalSnapshot,
            filter.value
        );

        restoreSnapshot(result);

        currentFilter = filterName;

        return true;
    };

    // ----------------------------------------
    // APLICAR FILTRO DEFINITIVAMENTE
    // ----------------------------------------

    const apply = () => {
        if (!hasImage() || !originalSnapshot) return false;

        const filter = FILTERS[currentFilter];

        if (!filter) {
            throw new Error("El filtro seleccionado no existe.");
        }

        const result = createFilteredCanvas(
            originalSnapshot,
            filter.value
        );

        // Recuperar la imagen original antes de registrar el historial.
        restoreSnapshot(originalSnapshot);

        HistoryManager.capture();

        // Aplicar el resultado definitivo.
        restoreSnapshot(result);

        clearPreviewState();

        return true;
    };

    // ----------------------------------------
    // CANCELAR VISTA PREVIA
    // ----------------------------------------

    const cancel = () => {
        if (!originalSnapshot) return false;

        restoreSnapshot(originalSnapshot);

        clearPreviewState();

        return true;
    };

    // ----------------------------------------
    // RESTABLECER
    // ----------------------------------------

    const reset = () => {
        return preview("original");
    };

    // ----------------------------------------
    // PROCESAMIENTO DE FILTROS
    // ----------------------------------------

    const createFilteredCanvas = (source, filter) => {
        const result = document.createElement("canvas");

        result.width = source.width;
        result.height = source.height;

        const resultContext = result.getContext("2d");

        resultContext.filter = filter;
        resultContext.drawImage(source, 0, 0);
        resultContext.filter = "none";

        return result;
    };

    // ----------------------------------------
    // CONSULTAR FILTROS
    // ----------------------------------------

    const getAvailableFilters = () => {
        return Object.entries(FILTERS).map(([name, filter]) => ({
            name,
            label: filter.label,
            value: filter.value
        }));
    };

    const getCurrentFilter = () => currentFilter;

    // ----------------------------------------
    // UTILIDADES
    // ----------------------------------------

    const createSnapshotCanvas = () => {
        const snapshot = document.createElement("canvas");

        snapshot.width = canvas.width;
        snapshot.height = canvas.height;

        snapshot.getContext("2d").drawImage(canvas, 0, 0);

        return snapshot;
    };

    const restoreSnapshot = (snapshot) => {
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.drawImage(snapshot, 0, 0);
    };

    const clearPreviewState = () => {
        originalSnapshot = null;
        currentFilter = "original";
    };


    const getPreviewDataUrl = (filterName) => {
        if (!hasImage()) return "";

        const filter = FILTERS[filterName];

        if (!filter) {
            throw new Error(`El filtro '${filterName}' no existe.`);
        }

        // Si hay una previsualización activa, utilizar la imagen original.
        const source = originalSnapshot || canvas;

        const maxWidth = 240;
        const maxHeight = 160;

        const scale = Math.min(
            maxWidth / source.width,
            maxHeight / source.height,
            1
        );

        const width = Math.max(1, Math.round(source.width * scale));
        const height = Math.max(1, Math.round(source.height * scale));

        const previewCanvas = document.createElement("canvas");

        previewCanvas.width = width;
        previewCanvas.height = height;

        const previewContext = previewCanvas.getContext("2d");

        if (!previewContext) {
            throw new Error("No fue posible generar la miniatura.");
        }

        previewContext.imageSmoothingEnabled = true;
        previewContext.imageSmoothingQuality = "high";
        previewContext.filter = filter.value;

        previewContext.drawImage(source, 0, 0, width, height);

        previewContext.filter = "none";

        return previewCanvas.toDataURL("image/jpeg", 0.85);
    };    

    //const getPreviewDataUrl = (filterName) => {
    //    const filter = FILTERS[filterName];

    //    if (!filter) {
    //        throw new Error(`El filtro '${filterName}' no existe.`);
    //    }

    //    if (!previewImage.complete || !previewImage.naturalWidth) {
    //        return "";
    //    }

    //    const maxWidth = 240;
    //    const maxHeight = 160;

    //    const scale = Math.min(
    //        maxWidth / previewImage.naturalWidth,
    //        maxHeight / previewImage.naturalHeight,
    //        1
    //    );

    //    const width = Math.max(1, Math.round(previewImage.naturalWidth * scale));
    //    const height = Math.max(1, Math.round(previewImage.naturalHeight * scale));

    //    const previewCanvas = document.createElement("canvas");

    //    previewCanvas.width = width;
    //    previewCanvas.height = height;

    //    const previewContext = previewCanvas.getContext("2d");

    //    if (!previewContext) {
    //        throw new Error("No fue posible generar la miniatura.");
    //    }

    //    previewContext.imageSmoothingEnabled = true;
    //    previewContext.imageSmoothingQuality = "high";
    //    previewContext.filter = filter.value;

    //    previewContext.drawImage(previewImage, 0, 0, width, height);

    //    return previewCanvas.toDataURL("image/jpeg", 0.85);
    //};

    const hasImage = () => Boolean(canvas?.width && canvas?.height);

    // ----------------------------------------
    // API PÚBLICA
    // ----------------------------------------

    return {
        initialize,
        preview,
        apply,
        cancel,
        reset,
        getAvailableFilters,
        getCurrentFilter,
        getPreviewDataUrl,
        hasPreview: () => Boolean(originalSnapshot)
    };

})();
