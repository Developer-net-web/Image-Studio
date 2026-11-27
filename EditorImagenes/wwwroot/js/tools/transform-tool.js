
"use strict";

const TransformTool = (() => {

    // ----------------------------------------
    // VARIABLES
    // ----------------------------------------

    let canvas = null;
    let context = null;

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
    // ROTACIÓN
    // ----------------------------------------

    const rotateRight = () => rotate(90);

    const rotateLeft = () => rotate(-90);

    const rotate = (degrees) => {
        if (!hasImage()) return false;

        const radians = degrees * Math.PI / 180;

        const source = createSnapshotCanvas();

        const swapDimensions = Math.abs(degrees) % 180 === 90;

        const newWidth = swapDimensions
            ? source.height
            : source.width;

        const newHeight = swapDimensions
            ? source.width
            : source.height;

        HistoryManager.capture();

        canvas.width = newWidth;
        canvas.height = newHeight;

        context.translate(newWidth / 2, newHeight / 2);
        context.rotate(radians);

        context.drawImage(
            source,
            -source.width / 2,
            -source.height / 2
        );

        context.setTransform(1, 0, 0, 1, 0, 0);

        CanvasManager.fit();

        return true;
    };

    // ----------------------------------------
    // VOLTEAR
    // ----------------------------------------

    const flipHorizontal = () => flip(true, false);

    const flipVertical = () => flip(false, true);

    const flip = (horizontal, vertical) => {
        if (!hasImage()) return false;

        const source = createSnapshotCanvas();

        HistoryManager.capture();

        context.save();

        context.clearRect(0, 0, canvas.width, canvas.height);

        context.translate(
            horizontal ? canvas.width : 0,
            vertical ? canvas.height : 0
        );

        context.scale(
            horizontal ? -1 : 1,
            vertical ? -1 : 1
        );

        context.drawImage(source, 0, 0);

        context.restore();

        return true;
    };

    // ----------------------------------------
    // REDIMENSIONAR
    // ----------------------------------------

    const resize = (width, height) => {
        if (!hasImage()) return false;

        if (
            !Number.isInteger(width) ||
            !Number.isInteger(height) ||
            width <= 0 ||
            height <= 0
        ) {
            throw new Error("Las dimensiones deben ser enteros positivos.");
        }

        const source = createSnapshotCanvas();

        HistoryManager.capture();

        canvas.width = width;
        canvas.height = height;

        context.drawImage(source, 0, 0, width, height);

        CanvasManager.fit();

        return true;
    };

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

    const hasImage = () => Boolean(canvas?.width && canvas?.height);

    // ----------------------------------------
    // API PÚBLICA
    // ----------------------------------------

    return {
        initialize,
        rotateRight,
        rotateLeft,
        flipHorizontal,
        flipVertical,
        resize
    };

})();
