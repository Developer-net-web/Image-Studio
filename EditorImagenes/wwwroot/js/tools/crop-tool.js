
"use strict";

const CropTool = (() => {

    // ----------------------------------------
    // VARIABLES
    // ----------------------------------------

    let canvas = null;
    let context = null;
    let container = null;

    let overlay = null;
    let selectionElement = null;

    let selection = null;
    let isSelecting = false;
    let startPoint = null;
    let enabled = false;

    let onSelectionChange = null;

    const MIN_SIZE = 10;

    const RATIOS = {
        free: null,
        square: 1,
        landscape: 16 / 9,
        portrait: 9 / 16,
        classic: 4 / 3,
        photo: 3 / 2
    };

    // ----------------------------------------
    // INICIALIZACIÓN
    // ----------------------------------------

    const initialize = (options = {}) => {
        canvas = options.canvas;
        container = options.container;
        onSelectionChange = options.onSelectionChange ?? null;

        if (!canvas || !container) {
            throw new Error("No se pudo inicializar CropTool.");
        }

        context = canvas.getContext("2d");

        overlay = container.querySelector("#cropOverlay");
        selectionElement = container.querySelector("#cropSelection");

        if (!overlay || !selectionElement) {
            throw new Error("No se encontraron los elementos del área de recorte.");
        }

        bindEvents();

        return true;
    };

    // ----------------------------------------
    // ACTIVAR / DESACTIVAR
    // ----------------------------------------

    const activate = () => {
        if (!canvas) return;

        enabled = true;
        canvas.style.cursor = "crosshair";
    };

    const deactivate = () => {
        enabled = false;

        cancel();

        if (canvas) {
            canvas.style.cursor = "default";
        }
    };

    // ----------------------------------------
    // EVENTOS
    // ----------------------------------------

    const bindEvents = () => {
        canvas.addEventListener("pointerdown", handlePointerDown);
        canvas.addEventListener("pointermove", handlePointerMove);
        canvas.addEventListener("pointerup", handlePointerUp);
        canvas.addEventListener("pointercancel", handlePointerUp);
        canvas.addEventListener("lostpointercapture", handleLostPointerCapture);
    };

    const handlePointerDown = (event) => {
        if (!enabled || !canvas.width || !canvas.height) return;

        if (event.button !== 0) return;

        event.preventDefault();

        const point = getCanvasCoordinates(event);

        isSelecting = true;
        startPoint = point;

        selection = {
            x: point.x,
            y: point.y,
            width: 0,
            height: 0
        };

        try {
            canvas.setPointerCapture(event.pointerId);
        } catch (error) {
            console.warn("No se pudo capturar el puntero.", error);
        }

        notifySelectionChange();
    };

    const handlePointerMove = (event) => {
        if (!enabled || !isSelecting || !startPoint) return;

        const point = getCanvasCoordinates(event);

        selection = {
            x: Math.min(startPoint.x, point.x),
            y: Math.min(startPoint.y, point.y),
            width: Math.abs(point.x - startPoint.x),
            height: Math.abs(point.y - startPoint.y)
        };

        notifySelectionChange();
    };

    const handlePointerUp = (event) => {
        if (!isSelecting) return;

        finishSelection(event);
    };

    const handleLostPointerCapture = () => {
        if (!isSelecting) return;

        finishSelection();
    };

    const finishSelection = (event = null) => {
        isSelecting = false;
        startPoint = null;

        if (
            !selection ||
            selection.width < MIN_SIZE ||
            selection.height < MIN_SIZE
        ) {
            selection = null;
        }

        if (
            event &&
            canvas.hasPointerCapture(event.pointerId)
        ) {
            canvas.releasePointerCapture(event.pointerId);
        }

        notifySelectionChange();
    };

    // ----------------------------------------
    // REPRESENTACIÓN VISUAL
    // ----------------------------------------

    const renderSelection = () => {
        if (!overlay || !selectionElement || !canvas || !selection) {
            if (overlay) overlay.hidden = true;
            return;
        }

        const canvasRect = canvas.getBoundingClientRect();
        const wrapperRect = container.getBoundingClientRect();

        if (!canvasRect.width || !canvasRect.height) {
            overlay.hidden = true;
            return;
        }

        // Escala visual del canvas.
        const scaleX = canvasRect.width / canvas.width;
        const scaleY = canvasRect.height / canvas.height;

        // Posición del canvas relativa al wrapper.
        const offsetX = canvasRect.left - wrapperRect.left - container.clientLeft;
        const offsetY = canvasRect.top - wrapperRect.top - container.clientTop;

        overlay.hidden = false;

        overlay.style.left = `${offsetX}px`;
        overlay.style.top = `${offsetY}px`;
        overlay.style.width = `${canvasRect.width}px`;
        overlay.style.height = `${canvasRect.height}px`;

        // Posición y dimensiones de la selección.
        selectionElement.style.left = `${selection.x * scaleX}px`;
        selectionElement.style.top = `${selection.y * scaleY}px`;
        selectionElement.style.width = `${selection.width * scaleX}px`;
        selectionElement.style.height = `${selection.height * scaleY}px`;
    };

    // ----------------------------------------
    // COORDENADAS
    // ----------------------------------------

    const getCanvasCoordinates = (event) => {
        const rect = canvas.getBoundingClientRect();

        if (!rect.width || !rect.height) {
            return { x: 0, y: 0 };
        }

        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;

        return {
            x: Math.max(
                0,
                Math.min(canvas.width, (event.clientX - rect.left) * scaleX)
            ),
            y: Math.max(
                0,
                Math.min(canvas.height, (event.clientY - rect.top) * scaleY)
            )
        };
    };

    // ----------------------------------------
    // PROPORCIONES
    // ----------------------------------------

    const setRatio = (ratioName) => {
        if (!enabled || !canvas?.width || !canvas?.height) return;

        const ratio = RATIOS[ratioName];

        if (ratio === undefined) return;

        if (!ratio) {
            cancel();
            return;
        }

        const width = canvas.width;
        const height = width / ratio;

        const finalHeight = Math.min(height, canvas.height);
        const finalWidth = Math.min(width, finalHeight * ratio);

        selection = {
            x: (canvas.width - finalWidth) / 2,
            y: (canvas.height - finalHeight) / 2,
            width: finalWidth,
            height: finalHeight
        };

        notifySelectionChange();
    };

    const center = () => {
        if (!enabled || !selection || !canvas) return;

        selection.x = (canvas.width - selection.width) / 2;
        selection.y = (canvas.height - selection.height) / 2;

        notifySelectionChange();
    };

    // ----------------------------------------
    // APLICAR RECORTE
    // ----------------------------------------

    const apply = () => {
        if (!enabled || !selection || !canvas || !context) return false;

        if (
            selection.width < MIN_SIZE ||
            selection.height < MIN_SIZE
        ) {
            return false;
        }

        const x = Math.round(selection.x);
        const y = Math.round(selection.y);
        const width = Math.round(selection.width);
        const height = Math.round(selection.height);

        const cropCanvas = document.createElement("canvas");

        cropCanvas.width = width;
        cropCanvas.height = height;

        const cropContext = cropCanvas.getContext("2d");

        if (!cropContext) return false;

        cropContext.drawImage(
            canvas,
            x,
            y,
            width,
            height,
            0,
            0,
            width,
            height
        );

        HistoryManager.capture();

        canvas.width = width;
        canvas.height = height;

        context = canvas.getContext("2d");
        context.drawImage(cropCanvas, 0, 0);

        cancel();

        CanvasManager.fit();

        return true;
    };

    // ----------------------------------------
    // CANCELAR
    // ----------------------------------------

    const cancel = () => {
        selection = null;
        isSelecting = false;
        startPoint = null;

        if (overlay) {
            overlay.hidden = true;
        }

        notifySelectionChange();
    };

    // ----------------------------------------
    // INFORMACIÓN
    // ----------------------------------------

    const getSelection = () => {
        return selection ? { ...selection } : null;
    };

    const hasSelection = () => Boolean(selection);

    const notifySelectionChange = () => {
        renderSelection();
        onSelectionChange?.(getSelection());
    };

    // ----------------------------------------
    // API PÚBLICA
    // ----------------------------------------

    return {
        initialize,
        activate,
        deactivate,
        setRatio,
        center,
        apply,
        cancel,
        getSelection,
        hasSelection
    };

})();
