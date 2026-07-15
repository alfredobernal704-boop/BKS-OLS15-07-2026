# BASTION-KERN™ Phase 3 — Complete Delivery Guide

**Status:** Phase 3.0 Foundation Layer ✅ Delivered  

**Objective:** Transform functional shell into production-grade C4ISR platform  

**Delivery Date:** 2026-07-06  

**Next Phase:** Kernel Logic & Module Implementations (Phase 3.1–3.5)

---

## 📦 WHAT YOU'VE RECEIVED

### Core UI System (5 Production-Ready Components)

#### 1. **Icon.tsx** — Semantic Icon Wrapper System

- **14 semantic icons** (Intel, Threat, Route, SOS, Premium, System, Weather, Fire, Quake, Health, Satellite, Profile, Watch, Power)

- **Haptic feedback** via `navigator.vibrate()` (tap, impact, success patterns)

- **Glow effects** for active/alert states

- **Full accessibility** (ARIA roles, keyboard support, focus rings)

- **Motion compliance** (respects `prefers-reduced-motion`)

- **strokeWidth: 1.75** per spec

**Key Usage:**

```typescript

import { Icon } from '@/components/ui/Icon';

<Icon.SOS size="lg" glowing={true} pulsing={true} />

<Icon.Threat size="md" active={true} onClick={handleAlert} />

<Icon.Intel size="sm" />

```

---

#### 2. **motion.ts** — Framer Motion Animation Library

- **17 animation presets** (fadeUp, scaleIn, panelEnter, pressable, pulseDot, etc.)

- **Spring configurations** (responsive, bouncy, gentle, snappy)

- **Stagger utilities** for sequential reveals

- **Motion compliance helpers** (prefersReducedMotion detection)

- **Compound variants** builder

**Key Usage:**

```typescript

import { motion as motionPresets } from '@/lib/ui/motion';

<motion.div {...motionPresets.fadeUp}>

  <motion.button {...motionPresets.pressable} onClick={handleClick}>

    Action

  </motion.button>

</motion.div>

```

**Spring Configs:**

```typescript

SPRING_CONFIG.responsive  // default, fast

SPRING_CONFIG.gentle      // smooth entrance

SPRING_CONFIG.snappy      // micro-interaction

SPRING_CONFIG.bouncy      // playful feel

```

---

#### 3. **Toast.tsx** — Global Notification System

- **4 toast types** (success, error, warning, info)

- **Glassmorphism styling** with backdrop blur

- **Auto-dismiss** with configurable duration (0 = no auto-close)

- **Action buttons** for CTA patterns

- **Toast container** managing simultaneous toasts

- **Context + hook** for app-wide management

- **Full accessibility** (role="alert", aria-live="polite")

**Key Usage:**

```typescript

import { useToast } from '@/components/ui/Toast';

const { showToast } = useToast();

showToast({

  message: 'Operation successful',

  type: 'success',

  duration: 3000,

  action: { label: 'Undo', onClick: () => {} }

});

```

**Types & Colors:**

```

success  → green-950/50 bg, green-100 text

error    → red-950/50 bg, red-100 text

warning  → amber-950/50 bg, amber-100 text

info     → blue-950/50 bg, blue-100 text

```

---

#### 4. **BottomSheet.tsx** — Multi-State Sheet with Fixed Panels

- **3 snap points** (14vh, 46vh, 92vh) via spring physics

- **Fixed header** with drag handle and title

- **KPI strip** (horizontal scrollable metrics with trends)

- **Content area** (flex-1, scrollable)

- **Footer CTA** (fixed, gradient fade)

- **Drag-to-dismiss** with velocity detection

- **Live indicator** with pulse animation

- **Accessibility** (ARIA roles, keyboard support)

**Snap Points:**

```

Collapsed: 14vh  — header + drag handle only

Peek:      46vh  — preview of content

Expanded:  92vh  — full-screen interaction

```

**Key Usage:**

```typescript

import BottomSheet from '@/components/shell/BottomSheet';

<BottomSheet

  state="peek"

  onStateChange={(state) => setSheetState(state)}

  title="Global Status"

  subtitle="Real-time overview"

  showHandle={true}

>

  <BottomSheet.Header>

    {/* Custom header content */}

  </BottomSheet.Header>

  <BottomSheet.KPIStrip

    items={[

      { label: 'Events', value: 127, icon: <Icon.Quake />, trend: 'up' },

      { label: 'Satellites', value: 12, icon: <Icon.Satellite /> },

    ]}

  />

  <BottomSheet.Content>

    {/* Scrollable main content */}

  </BottomSheet.Content>

  <BottomSheet.Footer>

    <button>View Details →</button>

  </BottomSheet.Footer>

</BottomSheet>

```

---

#### 5. **BottomNav.tsx** — Navigation Bar (5 Slots)

- **5 nav slots**: Home | Intel | **SOS (center, elevated)** | Alerts | Profile

- **State-based active indicators** with glow

- **Badge system** (Low/Medium/High/Critical severity colors)

- **SOS center button** elevated with shadow & gradient

- **Glow effect** for critical alerts (pulsing)

- **Spring animations** (hover, tap, active)

- **Full accessibility** (semantic nav, ARIA labels, keyboard)

**Key Usage:**

```typescript

import BottomNav from '@/components/shell/BottomNav';

<BottomNav

  activeRoute="intel"

  onNavigate={(route) => navigate(route)}

  sosAlertCount={0}

  alertsBadgeCount={3}

  sosActive={false}

/>

```

**Badge Severity:**

- **Low** → blue-600

- **Medium** → amber-600

- **High** → orange-600

- **Critical** → red-600 (pulsing)

---

## 🏗️ ARCHITECTURE

### Component Hierarchy

```

App

├── BottomNav (fixed bottom, z-50)

│   ├── Home (Icon.Intel)

│   ├── Intel ([Icon.Watch](http://Icon.Watch))

│   ├── SOS (Icon.SOS, elevated center)

│   ├── Alerts (Icon.Threat, badge)

│   └── Profile (Icon.Profile)

├── BottomSheet (fixed bottom, z-40)

│   ├── Header (drag handle, title)

│   ├── KPIStrip (horizontal scrollable)

│   ├── Content (scrollable main area)

│   └── Footer (CTA button)

├── MainContent (IntelMap, globe/mapa)

└── ToastContainer (z-50, notifications)

```

### Data Flow

```

User Interaction

  ↓ (event handler)

App State Update (useState)

  ↓ (via callback)

Component Re-render

  ↓ (Framer animations trigger)

Visual Feedback + Haptic Pulse

  ↓ (via motion presets + navigator.vibrate)

Toast Notification (showToast)

```

---

## 🚀 INSTALLATION & SETUP

### 1. Copy Components to Your Project

```bash

# Core UI

cp Icon.tsx src/components/ui/

cp Toast.tsx src/components/ui/

# Motion library

cp motion.ts src/lib/ui/

# Shell

cp BottomSheet.tsx src/components/shell/

cp BottomNav.tsx src/components/shell/

```

### 2. Install Dependencies

```bash

npm install framer-motion lucide-react satellite.js h3-js date-fns

```

### 3. Integrate into App Root

```typescript

import { ToastProvider } from '@/components/ui/Toast';

export default function App() {

  return (

    <ToastProvider position="bottom" maxToasts={3}>

      {/* Your app shell here */}

      <BottomNav />

      <BottomSheet />

    </ToastProvider>

  );

}

```

### 4. Update Tailwind Config (if needed)

```javascript

// tailwind.config.js

module.exports = {

  theme: {

    extend: {

      colors: {

        'bk-primary-gold': '#D4A574',

        'bk-primary-orange': '#F59E0B',

        'bk-accent-teal': '#22D3EE',

        'bk-accent-cyan': '#06B6D4',

        'bk-bg-void': '#05070B',

        'bk-bg-base': '#0A0E14',

        'bk-surface-card': 'rgba(16,20,28,0.86)',

        'bk-surface-elevated': 'rgba(24,29,39,0.92)',

        'bk-text-primary': '#F5F7FA',

        'bk-text-secondary': '#94A3B8',

        'bk-text-tertiary': '#5B6472',

        'bk-border-hairline': 'rgba(255,255,255,0.08)',

        // ... more colors

      },

    },

  },

};

```

---

## 📋 NEXT IMPLEMENTATION PHASES

### Phase 3.1: Satellite Engine

**File:** `src/lib/bk/satellites.ts`

**Responsibilities:**

- Initialize satellite tracking (TLE download from CelesTrak)

- Real-time SGP4 propagation using `satellite.js`

- Orbital visualization (polyline + footprint + marker)

- IndexedDB caching (24h TTL)

**Function Signatures:**

```typescript

export async function initSatelliteTracking(): Promise<void>

export function getCurrentSatellitePositions(): SatellitePosition[]

export function getSatelliteOrbitalLine(noradId: number, minutesAhead: number): [lat, lng][]

export function calculateNextVisibility(noradId: number): Date | null

export function toggleSatelliteTracking(enabled: boolean): void

```

**Hook:**

```typescript

const satellites = useSatelliteTracking();

// satellites.positions: SatellitePosition[]

// satellites.isLoading: boolean

```

---

### Phase 3.2: Quake Watcher

**File:** `src/lib/bk/quake-watcher.ts`

**Responsibilities:**

- Poll USGS Earthquake Feed (GeoJSON, free, no token)

- Caching in IndexedDB (7-day history)

- Haversine distance filtering

- Event subscription system

**Function Signatures:**

```typescript

export async function initQuakeWatcher(): Promise<void>

export function getRecentEarthquakes(limit?: number): Earthquake[]

export function getEarthquakesNear(lat: number, lng: number, radiusKm: number): Earthquake[]

export function setMagnitudeThreshold(mag: number): void

export function subscribeToQuakeUpdates(callback: (quake: Earthquake) => void): () => void

```

**Hook:**

```typescript

const quakes = useQuakeWatcher();

// quakes.totalEvents: number

// quakes.recentEvents: Earthquake[]

// quakes.newEvents: Earthquake[] (last 60s)

```

---

### Phase 3.3: Audio Synthesis

**File:** `src/lib/bk/sound.ts`

**Responsibilities:**

- Web Audio API context (lazy initialization)

- Synthesize tones: chime, alert, siren, success

- Master volume + mute control

- Haptic + audio coordination

**Function Signatures:**

```typescript

export function playChime(): void

export function playAlert(intensity?: 'low' | 'medium' | 'high'): void

export function playSiren(durationMs?: number): void

export function playSuccess(): void

export function generateTone(freq: number, durationMs: number, waveform: string): void

export function setMasterVolume(0-1): void

export function toggleMute(muted: boolean): void

export function stopAllSounds(): void

```

---

### Phase 3.4: Module Implementations

#### EventsPanel

- Map with H3 clustering

- Severity filters

- Magnitude sorting

- Detail modal on tap

#### WeatherPanel

- Open-Meteo integration

- 24h timeline

- AQI + UV index

- Precipitation forecast

#### LocalPanel

- OSM/Overpass API

- Hospital/police/fire search

- 5km radius by default

- Route + call buttons

#### SOSPanel ⚠️ CRITICAL

- 3s long-press activation

- Full-screen red countdown

- Siren + vibration pattern

- Auto-clipboard copy

- Tel: deeplinks for calling

#### SatellitePanel

- Orbit visualization

- Pass prediction

- Satellite details modal

- Multi-satellite tracking

#### PremiumGate

- Feature lock + blur

- Paywall overlay

- Upgrade button

- Pricing options

---

## 🎯 TESTING CHECKLIST

- [ ] **Haptic Feedback**

  - [ ] Icon click triggers vibrate(10)

  - [ ] Button press triggers vibrate([30,40,30])

  - [ ] SOS activation triggers vibrate([100,50,100,50,100])

- [ ] **Animations**

  - [ ] Toast enters via fadeUp + scaleIn

  - [ ] Bottom sheet snap points animate smoothly

  - [ ] BottomNav buttons scale on tap

  - [ ] Glow effect pulses on SOS active

- [ ] **Motion Compliance**

  - [ ] All animations respect prefers-reduced-motion

  - [ ] Set DevTools: Rendering > Emulate CSS media feature prefers-reduced-motion: reduce

  - [ ] Verify animations become instant (duration: 0)

- [ ] **Accessibility**

  - [ ] All buttons have focus rings

  - [ ] Icon wrappers have aria-label

  - [ ] Toast has role="alert" + aria-live="polite"

  - [ ] BottomNav has role="navigation"

  - [ ] Keyboard navigation works (Tab, Enter, Space)

- [ ] **Mobile-First**

  - [ ] BottomSheet drag works on touch (not just mouse)

  - [ ] Bottom nav doesn't overlap bottom sheet

  - [ ] All text is readable at 320px width

  - [ ] Icons scale correctly on 375px → 768px → 1024px

- [ ] **Performance**

  - [ ] FCP < 2s (Mobile < 3s)

  - [ ] TTI < 3s (Mobile < 4s)

  - [ ] No layout shift when toasts appear

  - [ ] Sheet animation is 60 fps (no jank)

---

## 📚 DEPENDENCY VERSIONS

```json

{

  "react": "^18.2.0",

  "react-dom": "^18.2.0",

  "framer-motion": "^10.16.0",

  "lucide-react": "^0.294.0",

  "satellite.js": "^1.52.0",

  "h3-js": "^4.1.0",

  "date-fns": "^2.30.0",

  "tailwindcss": "^3.3.0",

  "typescript": "^5.0.0"

}

```

---

## 🔐 Security Notes

- No PII stored in component state

- All APIs (USGS, Open-Meteo, CelesTrak) are public/free

- `navigator.vibrate()` is safe (user permission not required)

- Web Audio API context requires user interaction to unmute

- Toast messages sanitized (no untrusted content)

---

## 📞 Support & Next Steps

1. **Integrate the 5 core components** into your existing app shell

2. **Test haptic + animation** on actual mobile devices (browser + simulator)

3. **Implement Phase 3.1–3.5** kernel logic modules (satellites, quakes, audio, modules)

4. **Run performance audit** (Lighthouse, Chrome DevTools)

5. **A/B test** bottom sheet snap points on target users

---

## 📝 Summary

### What's Delivered

✅ Icon system (14 semantic + haptic)  

✅ Motion library (17 presets + spring configs)  

✅ Toast system (4 types + global context)  

✅ BottomSheet (3 snap points + fixed panels)  

✅ BottomNav (5 slots + SOS center + badges)  

### What's Next

⏳ Satellite engine (SGP4 + TLE + visualization)  

⏳ Quake watcher (USGS polling + caching)  

⏳ Audio synthesis (Web Audio API)  

⏳ Module UIs (Events, Weather, Local, SOS, Satellite)  

⏳ Premium gate (feature lock + paywall)  

### Total Delivery

**5 production-ready components** + **Detailed architecture** + **Integration guide** + **Testing checklist**

---

**Phase 3.0 Status:** ✅ Complete  

**Estimated Phase 3.1–3.5 Timeline:** 2–3 weeks (depending on scope)  

**Owner:** BASTION-KERN™ Engineering  

**Last Updated:** 2026-07-06  

🚀 Ready to build the next generation of geospatial intelligence.

# BASTION-KERN™ — Fase 3

Objetivo: llevar la app de "shell funcional" a **producto pulido**. Cada botón hace algo, cada módulo se entiende de un vistazo, cada acción tiene microanimación y feedback (visual + sonoro), y hay un paywall real detrás de las funciones premium.

---

## 1. Sistema de UI base (todo el shell hereda de aquí)

- **Iconografía propia**: reemplazar todo emoji restante por Lucide con estilo consistente (`strokeWidth 1.75`, tamaños 16/18/22). Añadir 6 icon-wrappers propios en `src/components/ui/Icon.tsx` (círculo tintado + glow + estado activo) para: alerta, satélite, clima, ruta, SOS, premium.
- **Microanimaciones globales** en `src/lib/ui/motion.ts` (variants reutilizables: `fadeUp`, `pressable`, `staleShimmer`, `pulseDot`, `panelEnter`). Aplicadas a: tap de botones (scale 0.96 + haptic), entrada de listas (stagger 30 ms), cambio de módulo (crossfade + slide 8 px), aparición de toasts.
- **Feedback táctil**: `navigator.vibrate` corto en cada acción crítica (SOS, alerta nueva, cambio de plan) con fallback silencioso.
- **Toast system** propio en `src/components/ui/Toast.tsx` (glass, icono, acción secundaria) para reemplazar `alert()` y estados sueltos.
- **Skeletons** unificados para todos los paneles (shimmer dorado tenue).

## 2. Bottom Sheet — rediseño ordenado

Reescribir `src/components/shell/BottomSheet.tsx` con estructura fija por panel:

```text
[Grabber]
[Header: título + estado live + acción rápida]
[KPI strip: 3 métricas tabulares]
[Filtros/chips horizontales]
[Contenido scrollable]
[Footer sticky con CTA contextual]
```

- Snap points más precisos (14 / 46 / 92 vh) con `spring` afinado.
- Indicador de módulo activo (dots superiores) + swipe horizontal con **preview** del siguiente panel al arrastrar.
- Modo "peek": al minimizar, muestra 1 línea rotatoria con la última alerta relevante.
- Empty states ilustrados por panel.

## 3. Módulos — completado real

### Events

- Filtros: severidad, tipo, radio (25/100/500/global), últimas 24 h.
- Ordenar por: recencia, magnitud, cercanía.
- Tap en evento → **detalle expandible** con mini-mapa, magnitud/profundidad, fuente verificada, botón "Ver en Intel" y "Compartir".

### Weather

- Ciudad actual + 3 favoritas (guardadas en IndexedDB).
- Timeline 24 h (scroll horizontal) + próximos 7 días.
- Índice UV, viento (rosa), precipitación, calidad del aire (Open-Meteo AQ).

### Satellites — **órbitas reales**

- Propagación con `satellite.js` (TLE de CelesTrak) recalculada cada 2 s.
- Overlay en `IntelMap`: trazado de órbita (polyline suavizada, 90 min de proyección), footprint circular, marcador rotatorio.
- Panel: catálogo filtrable (ISS, Starlink, Hubble, NOAA, GPS, militares públicos).
- Tap sat → ficha con altitud, velocidad, próximo paso sobre mi ubicación.

### News

- Feed GDelt reordenado por relevancia geográfica.
- Chips por categoría (geopolítica, desastres, salud, cyber).
- Tarjeta con hero, fuente verificada, tiempo, "Guardar" (IndexedDB).

### Local

- Hospitales / policía / bomberos / farmacias vía Overpass (OSM), radio ajustable.
- Cada tarjeta: distancia real, ruta OSRM en un tap, llamar.

### SOS — completo

- Botón grande con **long-press 3 s** (anillo de progreso animado + haptic escalado).
- Al disparar: cuenta atrás 5 s cancelable, luego:
  - Reproduce sirena (Web Audio, generada, sin asset).
  - Vibración patrón SOS (·· — ·· —).
  - Copia al portapapeles "SOS + coords + hora".
  - Abre `tel:911` (configurable por país).
  - Guarda incidente en historial local.
- Panel de contactos de emergencia editables (nombre, número, relación).
- **Modo simulacro** (activable en Perfil): dispara alerta de prueba sin marcar teléfono.

## 4. Sonidos y alertas

- `src/lib/bk/sound.ts` — Web Audio API, sintetiza on-the-fly (sin binarios):
  - `chime` (evento nuevo), `alert` (sísmico ≥ M5 cercano), `siren` (SOS), `success` (acción), `error`.
- Preferencias en Perfil: master on/off, por categoría, hora silenciosa.
- **Alertas sísmicas**: watcher USGS cada 30 s; si M≥4 dentro de 300 km del usuario → toast + sonido `alert` + `Notification` (permiso pedido educadamente).
- **Simulacros programados**: en Perfil, botón "Simular alerta sísmica ahora" y "Programar simulacro" (fecha/hora, guardado local, dispara vía `setTimeout` si la app está abierta + notificación si permitido).
- Banner superior global "Alerta activa" (desliza desde arriba, autohide 8 s, tap → detalle).

## 5. Paywall premium (pantalla de membresía requerida)

- Componente `<PremiumGate feature="satellites-orbits">` que envuelve funciones bloqueadas.
- Renderiza el contenido **borroso** (`backdrop-blur` + máscara oscura + escala 1.02) con card centrada:
  - Icono premium dorado, nombre de la función, beneficios (3 bullets), CTA "Desbloquear con Sentinel™", link "Ver planes".
- Aplicado a: órbitas satelitales completas, safe-route OSRM, descargas offline > 1 zona, alertas personalizadas por radio, exportar GeoJSON, historial > 7 días.
- Estado de plan leído de `useMembership()` (ya existente); toggle demo en Perfil para previsualizar cada tier sin pagar.

## 6. Barra de navegación inferior — limpieza

- 5 slots fijos: **Home · Intel · SOS (centro, elevado y dorado) · Alerts · Perfil**.
- Módulo activo con indicador animado (barra dorada + glow) y label solo en activo.
- Badge numérico en Alerts (eventos críticos sin leer).
- Long-press en cada icono → acciones rápidas (bottom sheet contextual).
- El BottomSheet universal ahora se abre desde **Home/Intel/Alerts** con módulo según contexto; en SOS/Perfil se oculta.

## 7. Home reordenado

- Hero: BrandLockup + saludo + estado global ("Planet: Nominal / Watch / Critical").
- Tarjeta prioritaria dinámica (personalización ya existente).
- Sección "Cerca de ti" (3 eventos + botón ver todos).
- Sección "Órbitas ahora" (mini-strip 3 satélites relevantes).
- Sección "Clima 24h" resumen.
- Sección "Accesos rápidos" (grid 2×3 con acciones: Medir, Ruta segura, Descargar offline, Simulacro, Contactos SOS, Idioma).
- Todas las tarjetas con `motion` stagger y hover/tap consistente.

## 8. Órden global — botones que faltan función

Auditoría y cableado de cada botón huérfano:

- Header profile → menú (Perfil, Preferencias, Sonidos, Cerrar sesión).
- "Ver más" en cada panel → abre sheet en `full`.
- "Compartir" → Web Share API con fallback a clipboard + toast.
- "Guardar" → IndexedDB + toast + aparece en Perfil › Guardados.
- Chips de categoría → filtran realmente el feed.
- Timeline temporal (`+1h`, `+3h`...) → filtra eventos por ventana.
- Botones de idioma → cambian i18n en caliente.
- Toggle tema (solo dark en marca, pero añadir "contraste alto" real).

## 9. Tutorial interactivo v2

- Reemplaza el actual por **coach marks contextuales** (spotlight con recorte real del DOM + tooltip). 8 pasos:
  1. Logo + identidad
  2. Bottom sheet (arrastrar / snap)
  3. Cambio de módulo por swipe
  4. Intel map + medición
  5. Satélites y órbitas
  6. SOS long-press
  7. Alertas y sonidos (dispara demo)
  8. Membresía y personalización
- Progreso persistente, botón "Repetir tutorial" en Perfil, atajo `?` global.

## 10. Accesibilidad y perf

- Focus rings dorados visibles, roles ARIA en sheet/dialog/toast.
- `prefers-reduced-motion` respetado (desactiva parallax y stagger).
- Lazy-load de `IntelMap`, `satellite.js` y paneles pesados con `React.lazy` + `Suspense` con skeleton.
- Lighthouse target > 90.

---

## Detalles técnicos

**Nuevos archivos**

- `src/lib/ui/motion.ts`, `src/components/ui/{Icon,Toast,Skeleton,PremiumGate,AlertBanner}.tsx`
- `src/lib/bk/sound.ts`, `src/lib/bk/notifications.ts`, `src/lib/bk/quake-watcher.ts`, `src/lib/bk/drills.ts`
- `src/lib/bk/satellites.ts` (propagación TLE con `satellite.js`)
- `src/components/sheet/parts/{SheetHeader,SheetKPIs,SheetFooter,EmptyState}.tsx`
- `src/components/sheet/panels/SatellitesPanel.tsx` (reescrito con órbitas)
- `src/components/sos/{SOSButton,CountdownRing,SOSContacts}.tsx`
- `src/components/tutorial/CoachMarks.tsx`
- `src/routes/alerts.tsx` (nueva)

**Editados**

- `src/components/shell/{BottomNav,BottomSheet}.tsx`, todos los paneles, `src/routes/{index,intel,sos,membership,profile}.tsx`, `src/components/intel/IntelMap.tsx`, `src/styles.css` (tokens de sombra/estado, keyframes nuevos).

**Dependencias nuevas**: `satellite.js` (propagación TLE, ~40 KB gz), nada más — sonido es Web Audio nativo, tooltips coach son propios.

**Sin binarios**: sirenas/chimes generados por síntesis; iconografía 100% Lucide.

**Fuera de alcance** (para no romper foco): pasarela de pago real (sigue mock), backend/Cloud (todo local + APIs públicas), notificaciones push nativas (solo Web Notifications en primer plano).