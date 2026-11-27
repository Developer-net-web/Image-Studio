
"use strict";

const TextTool = (() => {

    // ------------------------------------------------------------
    // CONFIGURACIÓN
    // ------------------------------------------------------------

    const DEFAULT_OPTIONS = {
        text: "Nuevo texto",
        x: 50,
        y: 50,
        fontSize: 48,
        fontFamily: "Arial",
        color: "#ffffff",
        bold: false,
        italic: false,
        align: "left",
        opacity: 1,
        lineHeight: 1.2
    };

    const FONT_FAMILIES = [
        "Arial",
        "Verdana",
        "Georgia",
        "Tahoma",
        "Times New Roman"
    ];

    let canvas = null;
    let context = null;
    let previewLayer = null;
    let previewText = null;
    let currentOptions = null;
    let dragState = null;

    // ------------------------------------------------------------
    // INICIALIZACIÓN
    // ------------------------------------------------------------

    const initialize = (canvasElement) => {
        if (!canvasElement) {
            throw new Error("No se encontró el Canvas.");
        }

        canvas = canvasElement;
        context = canvas.getContext("2d");

        if (!context) {
            throw new Error("No fue posible obtener el contexto 2D.");
        }

        createPreviewLayer();

        return true;
    };

    // ------------------------------------------------------------
    // CAPA DE PREVISUALIZACIÓN
    // ------------------------------------------------------------

    const createPreviewLayer = () => {
        if (previewLayer) return;

        previewLayer = document.createElement("div");
        previewLayer.className = "text-preview-layer";

        previewText = document.createElement("div");
        previewText.className = "text-preview-element";
        previewText.setAttribute("role", "button");
        previewText.setAttribute("aria-label", "Arrastrar texto sobre la imagen");
        previewText.setAttribute("tabindex", "0");

        previewLayer.appendChild(previewText);
        document.body.appendChild(previewLayer);

        previewText.addEventListener("pointerdown", handlePointerDown);
        previewText.addEventListener("pointermove", handlePointerMove);
        previewText.addEventListener("pointerup", handlePointerUp);
        previewText.addEventListener("pointercancel", handlePointerUp);

        window.addEventListener("resize", refreshPreview);
        window.addEventListener("scroll", refreshPreview, true);
    };

    // ------------------------------------------------------------
    // PREVISUALIZAR TEXTO
    // ------------------------------------------------------------

    const preview = (options = {}) => {
        if (!hasImage()) return false;

        currentOptions = {
            ...DEFAULT_OPTIONS,
            ...currentOptions,
            ...options
        };

        if (!String(currentOptions.text).trim()) {
            previewLayer.style.display = "none";
            return false;
        }

        currentOptions = validateOptions(currentOptions);

        renderPreview();

        return true;
    };

    const renderPreview = () => {
        if (!currentOptions || !previewLayer || !previewText) return;

        const rect = canvas.getBoundingClientRect();

        if (!rect.width || !rect.height) {
            previewLayer.style.display = "none";
            return;
        }

        const scaleX = rect.width / canvas.width;
        const scaleY = rect.height / canvas.height;

        previewLayer.style.display = "block";
        previewLayer.style.left = `${rect.left}px`;
        previewLayer.style.top = `${rect.top}px`;
        previewLayer.style.width = `${rect.width}px`;
        previewLayer.style.height = `${rect.height}px`;

        previewText.textContent = currentOptions.text;

        previewText.style.left = `${currentOptions.x * scaleX}px`;
        previewText.style.top = `${currentOptions.y * scaleY}px`;

        previewText.style.fontFamily = `"${currentOptions.fontFamily}"`;
        previewText.style.fontSize = `${currentOptions.fontSize * scaleY}px`;
        previewText.style.fontWeight = currentOptions.bold ? "bold" : "normal";
        previewText.style.fontStyle = currentOptions.italic ? "italic" : "normal";
        previewText.style.color = currentOptions.color;
        previewText.style.opacity = currentOptions.opacity;
        previewText.style.textAlign = currentOptions.align;
        previewText.style.lineHeight = String(currentOptions.lineHeight);

        previewText.style.transform = getAlignmentTransform(currentOptions.align);
    };

    const refreshPreview = () => {
        if (hasPreview()) {
            renderPreview();
        }
    };

    const getAlignmentTransform = (align) => {
        const transforms = {
            left: "translateX(0)",
            center: "translateX(-50%)",
            right: "translateX(-100%)"
        };

        return transforms[align] || transforms.left;
    };

    // ------------------------------------------------------------
    // ARRASTRAR TEXTO
    // ------------------------------------------------------------

    const handlePointerDown = (event) => {
        if (!hasPreview()) return;

        event.preventDefault();

        const rect = canvas.getBoundingClientRect();

        dragState = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            originalX: currentOptions.x,
            originalY: currentOptions.y,
            scaleX: rect.width / canvas.width,
            scaleY: rect.height / canvas.height
        };

        previewText.classList.add("dragging");
        previewText.setPointerCapture(event.pointerId);
    };

    const handlePointerMove = (event) => {
        if (!dragState || event.pointerId !== dragState.pointerId) return;

        currentOptions.x = dragState.originalX +
            (event.clientX - dragState.startX) / dragState.scaleX;

        currentOptions.y = dragState.originalY +
            (event.clientY - dragState.startY) / dragState.scaleY;

        renderPreview();
    };

    const handlePointerUp = (event) => {
        if (!dragState || event.pointerId !== dragState.pointerId) return;

        previewText.classList.remove("dragging");

        if (previewText.hasPointerCapture(event.pointerId)) {
            previewText.releasePointerCapture(event.pointerId);
        }

        dragState = null;
    };

    // ------------------------------------------------------------
    // APLICAR TEXTO
    // ------------------------------------------------------------

    const apply = () => {
        if (!hasPreview() || !hasImage()) return false;

        const settings = validateOptions(currentOptions);

        HistoryManager.capture();

        context.save();

        try {
            context.font = [
                settings.italic ? "italic" : "normal",
                settings.bold ? "bold" : "normal",
                `${settings.fontSize}px`,
                `"${settings.fontFamily}"`
            ].join(" ");

            context.fillStyle = settings.color;
            context.textAlign = settings.align;
            context.textBaseline = "top";
            context.globalAlpha = settings.opacity;

            const lines = settings.text.split(/\r?\n/);
            const lineHeight = settings.fontSize * settings.lineHeight;

            lines.forEach((line, index) => {
                context.fillText(
                    line,
                    settings.x,
                    settings.y + (index * lineHeight)
                );
            });

        } finally {
            context.restore();
        }

        cancel();

        return true;
    };

    // ------------------------------------------------------------
    // CANCELAR PREVISUALIZACIÓN
    // ------------------------------------------------------------

    const cancel = () => {
        if (previewLayer) {
            previewLayer.style.display = "none";
        }

        if (previewText) {
            previewText.classList.remove("dragging");
        }

        dragState = null;
        currentOptions = null;

        return true;
    };

    // ------------------------------------------------------------
    // VALIDACIONES
    // ------------------------------------------------------------

    const validateOptions = (options) => {
        const fontSize = Number(options.fontSize);
        const x = Number(options.x);
        const y = Number(options.y);
        const opacity = Number(options.opacity);
        const lineHeight = Number(options.lineHeight);

        if (!String(options.text).trim()) {
            throw new Error("El texto no puede estar vacío.");
        }

        if (!Number.isFinite(fontSize) || fontSize < 1 || fontSize > 500) {
            throw new Error("El tamaño de fuente debe estar entre 1 y 500.");
        }

        if (!Number.isFinite(x) || !Number.isFinite(y)) {
            throw new Error("La posición del texto no es válida.");
        }

        if (!FONT_FAMILIES.includes(options.fontFamily)) {
            throw new Error("La familia tipográfica no está disponible.");
        }

        if (!/^#[0-9A-F]{6}$/i.test(options.color)) {
            throw new Error("El color hexadecimal no es válido.");
        }

        if (!["left", "center", "right"].includes(options.align)) {
            throw new Error("La alineación seleccionada no es válida.");
        }

        if (!Number.isFinite(opacity) || opacity < 0 || opacity > 1) {
            throw new Error("La opacidad debe estar entre 0 y 1.");
        }

        if (!Number.isFinite(lineHeight) || lineHeight < 0.5 || lineHeight > 3) {
            throw new Error("El interlineado no es válido.");
        }

        return {
            ...options,
            text: String(options.text),
            fontSize,
            x,
            y,
            opacity,
            lineHeight,
            bold: Boolean(options.bold),
            italic: Boolean(options.italic)
        };
    };

    // ------------------------------------------------------------
    // CONSULTAS
    // ------------------------------------------------------------

    const getFontFamilies = () => [...FONT_FAMILIES];

    const getCurrentOptions = () => {
        return currentOptions ? { ...currentOptions } : null;
    };

    const hasPreview = () => Boolean(
        previewLayer &&
        currentOptions &&
        previewLayer.style.display !== "none"
    );

    // ------------------------------------------------------------
    // UTILIDADES
    // ------------------------------------------------------------

    const hasImage = () => Boolean(canvas?.width && canvas?.height);

    // ------------------------------------------------------------
    // API PÚBLICA
    // ------------------------------------------------------------

    return {
        initialize,
        preview,
        apply,
        cancel,
        refreshPreview,
        getFontFamilies,
        getCurrentOptions,
        hasPreview
    };

})();
