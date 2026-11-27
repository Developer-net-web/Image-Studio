
"use strict";

const ImageManager = (() => {

    // ----------------------------------------
    // CONFIGURACIÓN
    // ----------------------------------------

    const MAX_FILE_SIZE = 20 * 1024 * 1024;

    const ALLOWED_TYPES = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    // ----------------------------------------
    // VALIDACIONES
    // ----------------------------------------

    const validateFile = (file) => {
        if (!file) {
            throw new Error("No se seleccionó ningún archivo.");
        }

        if (!ALLOWED_TYPES.includes(file.type)) {
            throw new Error(
                "Formato no válido. Selecciona una imagen PNG, JPG o WEBP."
            );
        }

        if (file.size > MAX_FILE_SIZE) {
            throw new Error(
                "La imagen supera el tamaño máximo permitido de 20 MB."
            );
        }

        return true;
    };

    // ----------------------------------------
    // CARGA DE IMÁGENES
    // ----------------------------------------

    const load = (file) => {
        validateFile(file);

        return new Promise((resolve, reject) => {
            const objectUrl = URL.createObjectURL(file);
            const image = new Image();

            image.onload = () => {
                URL.revokeObjectURL(objectUrl);

                resolve({
                    image,
                    file,
                    metadata: getMetadata(file, image)
                });
            };

            image.onerror = () => {
                URL.revokeObjectURL(objectUrl);

                reject(
                    new Error("No fue posible cargar la imagen seleccionada.")
                );
            };

            image.src = objectUrl;
        });
    };

    // ----------------------------------------
    // METADATOS
    // ----------------------------------------

    const getMetadata = (file, image) => ({
        name: file.name,
        type: file.type,
        format: file.type.split("/")[1].toUpperCase(),
        size: file.size,
        sizeFormatted: formatFileSize(file.size),
        width: image.naturalWidth,
        height: image.naturalHeight,
        dimensions: `${image.naturalWidth} × ${image.naturalHeight}`
    });

    const formatFileSize = (bytes) => {
        if (bytes < 1024 * 1024) {
            return `${(bytes / 1024).toFixed(1)} KB`;
        }

        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    };

    // ----------------------------------------
    // API PÚBLICA
    // ----------------------------------------

    return {
        load,
        validateFile,
        getMetadata,
        formatFileSize
    };

})();
