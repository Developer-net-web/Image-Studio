
"use strict";

const AdjustmentsTool = (() => {

    // ----------------------------------------
    // CONFIGURACIÓN
    // ----------------------------------------

    const DEFAULT_VALUES = {
        brightness: 100,
        contrast: 100,
        saturation: 100,
        grayscale: 0,
        sepia: 0
    };

    const LIMITS = {
        brightness: { min: 0, max: 200 },
        contrast: { min: 0, max: 200 },
        saturation: { min: 0, max: 200 },
        grayscale: { min: 0, max: 100 },
        sepia: { min: 0, max: 100 }
    };

    let canvas = null;
    let context = null;
    let originalSnapshot = null;
    let currentValues = { ...DEFAULT_VALUES };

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

    const preview = (values = {}) => {
        if (!hasImage()) return false;

        if (!originalSnapshot) {
            originalSnapshot = createSnapshotCanvas();
        }

        currentValues = validateValues({
            ...currentValues,
            ...values
        });

        renderAdjustments(originalSnapshot, currentValues);

        return true;
    };

    // ----------------------------------------
    // APLICAR AJUSTES DEFINITIVAMENTE
    // ----------------------------------------

    const apply = (values = {}) => {
        if (!hasImage()) return false;

        const source = originalSnapshot || createSnapshotCanvas();

        const settings = validateValues({
            ...currentValues,
            ...values
        });

        const result = createAdjustedCanvas(source, settings);

        // Restaurar el estado original antes de registrar el historial.
        restoreSnapshot(source);

        HistoryManager.capture();

        // Aplicar el resultado definitivo.
        context.drawImage(result, 0, 0);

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
    // RESTABLECER AJUSTES
    // ----------------------------------------

    const reset = () => {
        return preview(DEFAULT_VALUES);
    };

    // ----------------------------------------
    // PROCESAMIENTO DE IMAGEN
    // ----------------------------------------

    const createAdjustedCanvas = (source, settings) => {
        const result = document.createElement("canvas");

        result.width = source.width;
        result.height = source.height;

        const resultContext = result.getContext("2d");

        resultContext.filter = buildFilter(settings);
        resultContext.drawImage(source, 0, 0);
        resultContext.filter = "none";

        return result;
    };

    const renderAdjustments = (source, settings) => {
        context.clearRect(0, 0, canvas.width, canvas.height);

        context.save();
        context.filter = buildFilter(settings);
        context.drawImage(source, 0, 0);
        context.restore();
    };

    const buildFilter = (settings) => {
        return [
            `brightness(${settings.brightness}%)`,
            `contrast(${settings.contrast}%)`,
            `saturate(${settings.saturation}%)`,
            `grayscale(${settings.grayscale}%)`,
            `sepia(${settings.sepia}%)`
        ].join(" ");
    };

    // ----------------------------------------
    // VALIDACIONES
    // ----------------------------------------

    const validateValues = (values) => {
        const result = {};

        Object.entries(LIMITS).forEach(([key, limits]) => {
            const value = Number(values[key]);

            if (!Number.isFinite(value)) {
                throw new Error(`El valor de ${key} no es válido.`);
            }

            result[key] = Math.min(
                Math.max(value, limits.min),
                limits.max
            );
        });

        return result;
    };

    // ----------------------------------------
    // SNAPSHOTS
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
        currentValues = { ...DEFAULT_VALUES };
    };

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
        getDefaultValues: () => ({ ...DEFAULT_VALUES }),
        getCurrentValues: () => ({ ...currentValues }),
        hasPreview: () => Boolean(originalSnapshot)
    };

})();
