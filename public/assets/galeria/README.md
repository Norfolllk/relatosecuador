# Galería editorial 16:9 · Archivo Origen

Carpeta independiente ubicada en `public/assets/galeria/` al mismo nivel que `mediateca/` y `mapa-3d/`.

## Estructura

```text
public/assets/galeria/
├── index.html            # Punto de entrada embebido en la pestaña Galería
├── manifest.json         # Catálogo estructurado de bundles, colecciones e imágenes
├── README.md             # Esta documentación
├── assets/               # Bundles compilados (JS/CSS)
└── src/assets/images/    # Colección de ilustraciones horizontales 16:9
```

## Rutas e integración

- **URL pública:** `/assets/galeria/index.html`
- **API de catálogo:** `GET /api/galeria/manifest`
- **Colección Firestore:** `galleryItems`
