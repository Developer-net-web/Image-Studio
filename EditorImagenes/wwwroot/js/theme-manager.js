"use strict";

/**
 * ============================================================
 * Image Studio
 * Theme Manager - Gestión de temas
 * ============================================================
 */

const ThemeManager = (() => {

    // ============================================================
    // Configuración
    // ============================================================

    const STORAGE_KEY = "image-studio-theme";
    const THEMES = {
        LIGHT: "light",
        DARK: "dark"
    };

    const root = document.documentElement;
    const buttonId = "btnTheme";

    let initialized = false;

    // ============================================================
    // Almacenamiento
    // ============================================================

    const getSavedTheme = () => {
        try {
            const theme = localStorage.getItem(STORAGE_KEY);

            return Object.values(THEMES).includes(theme)
                ? theme
                : null;

        } catch (error) {
            console.error("Error al consultar el tema guardado:", error);
            return null;
        }
    };

    const saveTheme = (theme) => {
        try {
            localStorage.setItem(STORAGE_KEY, theme);
        } catch (error) {
            console.error("Error al guardar la preferencia de tema:", error);
        }
    };

    // ============================================================
    // Preferencias del sistema
    // ============================================================

    const getSystemTheme = () => {
        return window.matchMedia?.("(prefers-color-scheme: dark)").matches
            ? THEMES.DARK
            : THEMES.LIGHT;
    };

    const getPreferredTheme = () => {
        return getSavedTheme() || getSystemTheme();
    };

    // ============================================================
    // Interfaz
    // ============================================================

    const updateButton = (theme) => {
        const button = document.getElementById(buttonId);

        if (!button) return;

        const isDark = theme === THEMES.DARK;

        button.innerHTML = `
            <i data-lucide="${isDark ? "sun" : "moon"}"></i>
        `;

        button.title = isDark
            ? "Cambiar a tema claro"
            : "Cambiar a tema oscuro";

        button.setAttribute("aria-label", button.title);

        if (window.lucide?.createIcons) {
            window.lucide.createIcons();
        }
    };

    // ============================================================
    // Aplicación del tema
    // ============================================================

    const setTheme = (theme, persist = true) => {
        if (!Object.values(THEMES).includes(theme)) {
            console.error("El tema seleccionado no es válido:", theme);
            return;
        }

        root.setAttribute("data-theme", theme);

        updateButton(theme);

        if (persist) {
            saveTheme(theme);
        }
    };

    // ============================================================
    // Alternar tema
    // ============================================================

    const toggle = () => {
        const currentTheme = root.getAttribute("data-theme");

        const newTheme = currentTheme === THEMES.DARK
            ? THEMES.LIGHT
            : THEMES.DARK;

        setTheme(newTheme);
    };

    // ============================================================
    // Eventos
    // ============================================================

    const initializeEvents = () => {
        const button = document.getElementById(buttonId);

        button?.addEventListener("click", toggle);
    };

    // ============================================================
    // Inicialización
    // ============================================================

    const initialize = () => {
        if (initialized) return;

        setTheme(getPreferredTheme(), false);

        initializeEvents();

        initialized = true;
    };

    // ============================================================
    // API pública
    // ============================================================

    return {
        initialize,
        setTheme,
        toggle,
        getPreferredTheme
    };

})();

document.addEventListener("DOMContentLoaded", ThemeManager.initialize);
