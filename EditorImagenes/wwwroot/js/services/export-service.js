
"use strict";

/**
 * ============================================================
 * Image Studio
 * Servicio de exportación de imágenes
 * ============================================================
 */

const ExportService = (() => {

    // ============================================================
    // Configuración
    // ============================================================

    const supportedFormats = {
        png: {
            mimeType: "image/png",
            extension: "png"
        },
        jpeg: {
            mimeType: "image/jpeg",
            extension: "jpg"
        },
        webp: {
            mimeType: "image/webp",
            extension: "webp"
        }
    };

    const defaultOptions = {
        format: "png",
        quality: 0.92,
        fileName: "imagen-editada"
    };

    // ============================================================
    // Exportación
    // ============================================================

    const exportImage = (canvas, options = {}) => {
        if (!(canvas instanceof HTMLCanvasElement)) {
            throw new Error("El elemento Canvas proporcionado no es válido.");
        }

        if (!canvas.width || !canvas.height) {
            throw new Error("No hay ninguna imagen disponible para exportar.");
        }

        const settings = {
            ...defaultOptions,
            ...options
        };

        const format = settings.format.toLowerCase();
        const configuration = supportedFormats[format];

        if (!configuration) {
            throw new Error(`El formato '${format}' no es compatible.`);
        }

        const quality = Math.min(1, Math.max(0, Number(settings.quality)));

        return new Promise((resolve, reject) => {
            canvas.toBlob((blob) => {
                if (!blob) {
                    reject(new Error("No fue posible generar el archivo de imagen."));
                    return;
                }

                const fileName = sanitizeFileName(settings.fileName);
                const file = new File(
                    [blob],
                    `${fileName}.${configuration.extension}`,
                    { type: configuration.mimeType }
                );

                downloadFile(file);

                resolve({
                    file,
                    fileName: file.name,
                    format,
                    mimeType: blob.type,
                    size: blob.size,
                    sizeFormatted: formatFileSize(blob.size),
                    width: canvas.width,
                    height: canvas.height
                });

            }, configuration.mimeType, format === "png" ? undefined : quality);
        });
    };

    // ============================================================
    // Descarga
    // ============================================================

    const downloadFile = (file) => {
        const url = URL.createObjectURL(file);
        const link = document.createElement("a");

        link.href = url;
        link.download = file.name;

        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(url);
    };

    // ============================================================
    // Utilidades
    // ============================================================

    const sanitizeFileName = (fileName) => {
        return String(fileName || defaultOptions.fileName)
            .trim()
            .replace(/\.[^/.]+$/, "")
            .replace(/[<>:"/\\|?*\x00-\x1F]/g, "-")
            .replace(/\s+/g, "-")
            .replace(/-+/g, "-") || defaultOptions.fileName;
    };

    const formatFileSize = (bytes) => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;

        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    };

    const getSupportedFormats = () => {
        return Object.keys(supportedFormats);
    };

    // ============================================================
    // API pública
    // ============================================================

    return {
        exportImage,
        getSupportedFormats
    };

})();
