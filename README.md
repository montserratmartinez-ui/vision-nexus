# Saimon Vision · look & feel Nexus

Primera versión de mejora visual de **Saimon Vision**: misma estructura del
producto (barra de íconos, encabezado de 48 px y sus pantallas), vestida con el
sistema de diseño de **Saimon Nexus**.

Es una **maqueta**: sirve para aprobar dirección visual, no como especificación
para construir. Datos, folios, IDs de cámara y coordenadas son ficticios.

Instantánea: 2 de diciembre de 2026.

---

## Cómo verla

Abrir `index.html` con un servidor HTTP (los videos y fuentes no cargan bien con
`file://`).

- En VS Code / Cursor: extensión **Live Server** → clic derecho sobre
  `index.html` → *Open with Live Server*.
- Con Node: `npx serve .` y abrir la dirección que indique.

Requiere internet para la tipografía Poppins (Google Fonts).

## Pantallas

Cada una tiene su enlace directo:

| Pantalla | Enlace |
|---|---|
| Video wall (inicio) | `index.html#wall` |
| Resumen operativo | `index.html#resumen` |
| Centro de alarmas | `index.html#alarmas` |
| CAD | `index.html#cad` |
| Salud | `index.html#salud` |
| Mapa de sitio | `index.html#mapa` |
| Mapa de placas (LPR) | `index.html#placas` |

Los dos mapas usan MapLibre GL con teselas de OpenFreeMap, así que necesitan
internet. Las cámaras, placas y ubicaciones son ficticias.

El resto de las secciones de la barra muestra un aviso de «fuera de esta maqueta».
El botón de sol cambia entre tema oscuro y claro.

## Qué cambia respecto a Vision

- Tipografía **Poppins** y fondo de sala con degradado azul.
- Paneles de vidrio (transparencia + desenfoque + sombra).
- Botón primario con degradado azul (`#4f8cf8 → #2d68f8`).
- Píldoras de estado en mayúsculas y color semántico por tipo de dato.
- Widgets del muro con ícono de color; los que vienen de Nexus (mapa táctico,
  Vigía, indicadores, flota) llevan la marca *Nexus*.

## Estructura

```
vision-nexus/
├── index.html            Las siete pantallas (HTML semántico)
├── css/
│   ├── tokens.css        Tokens de Nexus: color, tipo, espacio. Se edita aquí primero
│   └── vision-nexus.css  Shell (Grid) y componentes (Flexbox) de esta maqueta
├── js/
│   ├── vision-nexus.js   Cambio de vista, tema, filtros y selección de alarma
│   └── vision-maps.js    Mapa de sitio y mapa de placas (MapLibre)
└── assets/               Logos, miniaturas y videos de demostración
```

Ningún color se escribe a mano en `vision-nexus.css`: todo sale de un token de
`tokens.css`. Los tokens propios de esta maqueta llevan prefijo `--vx-*`.
