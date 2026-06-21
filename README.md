# bird · Muévete libre. Llega lejos.

Plataforma de movilidad (estilo Uber) con un modelo distinto: **los conductores pagan una
suscripción de $130/mes y se quedan con el 100% de cada viaje** — bird no cobra comisión.

Prototipo navegable y hosteable, construido desde cero tomando como referencia la lógica de
dominio de proyectos OSS de ride-hailing (estados del viaje, matching, OTP, cálculo de tarifa).

## Stack
- **Vite + React + TypeScript**
- **TailwindCSS** (tema oscuro + verde de marca)
- **Framer Motion** (animaciones)
- **react-leaflet + OpenStreetMap/CARTO** (mapas gratis, sin API key)
- **Zustand** (estado global)

## Pantallas / rutas
| Ruta | Descripción |
|------|-------------|
| `/` | Landing premium con branding y propuesta de valor |
| `/app` | App del pasajero: destino → tarifas → buscando → conductor en camino → viaje → resumen |
| `/conductor` | Panel del conductor (gate de suscripción si no está activa) |
| `/conductor/suscripcion` | Paywall de membresía $130/mes |

## Cómo correr (requiere Node 18+; usar Node 20)

```bash
# con nvm
nvm use 20
npm install
npm run dev   # http://localhost:5173
```

> Nota: el entorno tiene Node 16 por defecto, que NO corre Vite 5.
> Usar Node 20 (`~/.nvm/versions/node/v20.19.6`).

## Lógica de dominio
- `src/lib/fare.ts` — cálculo de tarifa: `base + perKm*dist + perMin*dur` × surge, con piso por clase.
- `src/lib/store.ts` — máquina de estados del viaje y modelo de suscripción ($130).
- `src/lib/types.ts` — tipos (RideStatus: idle→searching→accepted→arrived→ongoing→completed).

## Pendiente / próximos pasos
- Backend real (auth, base de datos, pagos con Stripe para la suscripción).
- Geocoding real para búsqueda de direcciones (hoy lugares mock CDMX).
- Routing real (OSRM) en vez de curva bézier simulada.
- Matching en tiempo real (WebSocket) entre pasajero y conductor.
