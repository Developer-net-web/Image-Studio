
"use strict";

const CanvasManager = (() => {

    // ----------------------------------------
    // VARIABLES
    // ----------------------------------------

    let canvas = null;
    let context = null;
    let container = null;

    let zoom = 1;
    let fitScale = 1;

    const MIN_ZOOM = 0.1;
    const MAX_ZOOM = 5;
    const ZOOM_STEP = 0.1;

    // ----------------------------------------
    // INICIALIZACIÓN
    // ----------------------------------------

    const initialize = (canvasElement, containerElement) => {
        if (!canvasElement || !containerElement) {
            throw new Error("No se encontraron los elementos del Canvas.");
        }

        canvas = canvasElement;
        container = containerElement;
        context = canvas.getContext("2d");

        if (!context) {
            throw new Error("No fue posible inicializar el contexto 2D.");
        }

        return true;
    };

    // ----------------------------------------
    // DIBUJO
    // ----------------------------------------

    const drawImage = (image) => {
        if (!image || !canvas || !context) return;

        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;

        context.clearRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0);

        fit();
    };

    const clear = () => {
        if (!canvas || !context) return;

        context.clearRect(0, 0, canvas.width, canvas.height);

        canvas.width = 0;
        canvas.height = 0;

        canvas.style.width = "";
        canvas.style.height = "";

        zoom = 1;
        fitScale = 1;
    };

    // ----------------------------------------
    // ZOOM
    // ----------------------------------------

    const setZoom = (value) => {
        if (!canvas || !canvas.width || !canvas.height) return;

        zoom = Math.min(Math.max(value, MIN_ZOOM), MAX_ZOOM);

        renderZoom();

        return zoom;
    };

    const zoomIn = () => setZoom(zoom + ZOOM_STEP);

    const zoomOut = () => setZoom(zoom - ZOOM_STEP);

    const fit = () => {
        if (!canvas || !container || !canvas.width || !canvas.height) {
            return;
        }

        const availableWidth = Math.max(container.clientWidth - 70, 1);
        const availableHeight = Math.max(container.clientHeight - 70, 1);

        fitScale = Math.min(
            availableWidth / canvas.width,
            availableHeight / canvas.height,
            1
        );

        zoom = 1;

        renderZoom();
    };

    const renderZoom = () => {
        if (!canvas || !canvas.width || !canvas.height) return;

        const scale = fitScale * zoom;

        canvas.style.width = `${canvas.width * scale}px`;
        canvas.style.height = `${canvas.height * scale}px`;
    };

    // ----------------------------------------
    // INFORMACIÓN
    // ----------------------------------------

    const getDimensions = () => ({
        width: canvas?.width ?? 0,
        height: canvas?.height ?? 0
    });

    const getZoom = () => zoom;

    const getCanvas = () => canvas;

    const getDisplayZoom = () => Math.round(fitScale * zoom * 100);

    const getContext = () => context;

    const hasImage = () => Boolean(canvas?.width && canvas?.height);

    // ----------------------------------------
    // API PÚBLICA
    // ----------------------------------------

    return {
        initialize,
        drawImage,
        clear,
        setZoom,
        zoomIn,
        zoomOut,
        fit,
        getDimensions,
        getZoom,
        getDisplayZoom,
        getCanvas,
        getContext,
        hasImage
    };

})();
