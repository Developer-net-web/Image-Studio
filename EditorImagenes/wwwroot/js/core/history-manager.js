
"use strict";

const HistoryManager = (() => {

    // ----------------------------------------
    // CONFIGURACIÓN
    // ----------------------------------------

    const MAX_HISTORY = 10;

    let canvas = null;
    let context = null;

    let undoStack = [];
    let redoStack = [];

    let onChange = null;

    // ----------------------------------------
    // INICIALIZACIÓN
    // ----------------------------------------

    const initialize = (canvasElement, callback = null) => {
        if (!canvasElement) {
            throw new Error("No se encontró el Canvas para el historial.");
        }

        canvas = canvasElement;
        context = canvas.getContext("2d");
        onChange = callback;

        clear();

        return true;
    };

    // ----------------------------------------
    // ESTADOS
    // ----------------------------------------

    const createSnapshot = () => {
        if (!canvas || !canvas.width || !canvas.height) {
            return null;
        }

        return {
            width: canvas.width,
            height: canvas.height,
            imageData: context.getImageData(
                0,
                0,
                canvas.width,
                canvas.height
            )
        };
    };

    const capture = () => {
        const snapshot = createSnapshot();

        if (!snapshot) return false;

        undoStack.push(snapshot);

        if (undoStack.length > MAX_HISTORY) {
            undoStack.shift();
        }

        redoStack = [];

        notifyChange();

        return true;
    };

    const restore = (snapshot) => {
        if (!snapshot || !canvas || !context) return;

        canvas.width = snapshot.width;
        canvas.height = snapshot.height;

        context.putImageData(snapshot.imageData, 0, 0);
    };

    // ----------------------------------------
    // DESHACER / REHACER
    // ----------------------------------------

    const undo = () => {
        if (undoStack.length <= 1) return false;

        const currentState = createSnapshot();

        if (!currentState) return false;

        redoStack.push(currentState);
        undoStack.pop();

        restore(undoStack[undoStack.length - 1]);

        notifyChange();

        return true;
    };

    const redo = () => {
        if (redoStack.length === 0) return false;

        const nextState = redoStack.pop();

        undoStack.push(nextState);

        restore(nextState);

        notifyChange();

        return true;
    };

    // ----------------------------------------
    // UTILIDADES
    // ----------------------------------------

    const clear = () => {
        undoStack = [];
        redoStack = [];

        notifyChange();
    };

    const canUndo = () => undoStack.length > 1;

    const canRedo = () => redoStack.length > 0;

    const notifyChange = () => {
        onChange?.({
            canUndo: canUndo(),
            canRedo: canRedo()
        });
    };

    // ----------------------------------------
    // API PÚBLICA
    // ----------------------------------------

    return {
        initialize,
        capture,
        undo,
        redo,
        clear,
        canUndo,
        canRedo
    };

})();
