# Mapa 3D interactivo · Historia del Ecuador

Carpeta independiente ubicada en `public/assets/mapa-3d/` al mismo nivel que `mediateca/` y `galeria/`.

## Estructura

```text
public/assets/mapa-3d/
├── index.html       # Punto de entrada embebido en la pestaña Línea de tiempo y mapa
├── manifest.json    # Catálogo estructurado de bundles, láminas y colecciones de Firestore
├── README.md        # Esta documentación
└── assets/          # Bundles compilados (JS/CSS) y 12 láminas de sitios 3D
```

## Rutas e integración

- **URL pública:** `/assets/mapa-3d/index.html`
- **API de catálogo:** `GET /api/mapa-3d/manifest`
- **API de HTML guardado:** `GET/POST/DELETE /api/map3d-saved`
- **Análisis de escena 3D:** `POST /api/scene3d/analyze`
- **Colecciones Firestore:** `map3dScenes`, `timelineMapMeta`, `map3dMedia`
