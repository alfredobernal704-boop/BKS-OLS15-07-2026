import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

const en = {
  common: {
    home: "Home",
    intel: "Intel Panel",
    membership: "Membership",
    profile: "Profile",
    sos: "SOS",
    online: "Online",
    offline: "Offline",
    signIn: "Sign in",
    signUp: "Create account",
    signOut: "Sign out",
    email: "Email",
    password: "Password",
    name: "Full name",
    continue: "Continue",
    cancel: "Cancel",
    save: "Save",
    close: "Close",
    liveEvents: "Live events",
    missionControl: "Mission Control",
    totalAwareness: "Total awareness.",
    onePlanet: "One planet.",
    openDashboard: "Open Dashboard",
    listen: "Listen",
    viewAll: "View all",
    personalized: "Personalized",
    tutorial: "Interactive tutorial",
    replay: "Replay tutorial",
    skip: "Skip",
    next: "Next",
    done: "Done",
  },
  tutorial: {
    step1Title: "Welcome to BASTION-KERN™",
    step1Body: "A single dashboard for planet-wide situational awareness. Let's tour it in 60 seconds.",
    step2Title: "The Bottom Sheet",
    step2Body: "Drag the handle up for details. Three heights: peek, half, full.",
    step3Title: "Six modules",
    step3Body: "Swipe left or right on the sheet header to jump between Events, Weather, Satellites, News, SOS and Local.",
    step4Title: "Intel Panel",
    step4Body: "Real 3D globe and tactical 2D map. Toggle projection, measure distances, plot safe routes.",
    step5Title: "Emergency SOS",
    step5Body: "The red button in the center of the nav is always one tap away.",
    step6Title: "You're set",
    step6Body: "Membership unlocks AI briefings, offline maps and priority alerts. Enjoy the awareness.",
  },
};

const es: typeof en = {
  common: {
    home: "Inicio",
    intel: "Panel Intel",
    membership: "Membresía",
    profile: "Perfil",
    sos: "SOS",
    online: "En línea",
    offline: "Sin conexión",
    signIn: "Iniciar sesión",
    signUp: "Crear cuenta",
    signOut: "Cerrar sesión",
    email: "Correo",
    password: "Contraseña",
    name: "Nombre completo",
    continue: "Continuar",
    cancel: "Cancelar",
    save: "Guardar",
    close: "Cerrar",
    liveEvents: "Eventos en vivo",
    missionControl: "Centro de mando",
    totalAwareness: "Conciencia total.",
    onePlanet: "Un planeta.",
    openDashboard: "Abrir panel",
    listen: "Escuchar",
    viewAll: "Ver todo",
    personalized: "Personalizado",
    tutorial: "Tutorial interactivo",
    replay: "Repetir tutorial",
    skip: "Omitir",
    next: "Siguiente",
    done: "Listo",
  },
  tutorial: {
    step1Title: "Bienvenido a BASTION-KERN™",
    step1Body: "Un solo panel para toda la conciencia situacional del planeta. Vamos a recorrerlo en 60 segundos.",
    step2Title: "El panel inferior",
    step2Body: "Arrastra el asa hacia arriba para ver más. Tres alturas: vista rápida, media, completa.",
    step3Title: "Seis módulos",
    step3Body: "Desliza a los lados en el encabezado para saltar entre Eventos, Clima, Satélites, Noticias, SOS y Local.",
    step4Title: "Panel Intel",
    step4Body: "Globo 3D real y mapa 2D táctico. Cambia la proyección, mide distancias y traza rutas seguras.",
    step5Title: "SOS de emergencia",
    step5Body: "El botón rojo del centro está siempre a un toque.",
    step6Title: "Todo listo",
    step6Body: "La membresía desbloquea briefings de IA, mapas offline y alertas prioritarias. Disfruta la conciencia.",
  },
};

if (typeof window !== "undefined" && !i18n.isInitialized) {
  i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
      resources: {
        en: { translation: en },
        es: { translation: es },
      },
      fallbackLng: "en",
      interpolation: { escapeValue: false },
      detection: { order: ["localStorage", "navigator"], caches: ["localStorage"] },
    });
}

export default i18n;
