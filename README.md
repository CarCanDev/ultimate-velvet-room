# Ultimate Velvet Room

**Ultimate Velvet Room** es una calculadora interactiva de fusiones de Personas para **Persona 3 Reload**, con soporte tanto para el **Juego Base** como para el DLC **Episode Aigis** (incluyendo reglas de retroceso por objetos clave / tope de Arcano). Desarrollada con React, Vite y Bootstrap, y configurada como Aplicación Web Progresiva (PWA).

## Características principales

- **Selector de modo (Juego Base / Episode Aigis)**: Alterna al instante entre los datos del juego base y los del DLC *Episode Aigis*, recargando el compendio y la tabla de fusiones correspondiente.
- **Calculadora de Fusiones**: Selecciona dos Personas del compendio mediante autocompletado e indica su nivel actual para calcular el resultado exacto de la fusión, tanto entre Arcanos distintos como dentro del mismo Arcano.
- **Regla de retroceso y Objetos Clave**: Identifica cuando el Persona resultante requiere un objeto especial o tope de Arcano y muestra automáticamente el Persona alternativo que entregará el juego si aún no posees ese requisito.
- **Aviso de Fusiones Especiales**: Indica cuándo el resultado pertenece a una receta fija de fusión especial.
- **Búsqueda Inversa por Arcano Objetivo**: Consulta todas las combinaciones de Arcanos posibles para obtener un Arcano específico.
- **Soporte PWA**: Instalable en dispositivos móviles y de escritorio mediante `vite-plugin-pwa` con actualización automática.

## Tecnologías utilizadas

- [React 19](https://react.dev/)
- [Vite 8](https://vite.dev/)
- [Bootstrap 5](https://getbootstrap.com/)
- [Vite PWA (`vite-plugin-pwa`)](https://vite-pwa-org.netlify.app/)
- [Oxlint](https://oxc.rs/docs/guide/usage/linter.html)

## Requisitos previos

- [Node.js](https://nodejs.org/) (v20.19+ o v22.12+ recomendado para Vite 8)
- npm

## Instalación y uso local

1. **Clonar el repositorio e instalar dependencias:**
   ```bash
   git clone https://github.com/CarCanDev/ultimate-velvet-room.git
   cd ultimate-velvet-room
   npm install
   ```

2. **Iniciar el servidor de desarrollo:**
   ```bash
   npm run dev
   ```

3. **Ejecutar el linter:**
   ```bash
   npm run lint
   ```

4. **Generar la compilación de producción:**
   ```bash
   npm run build
   ```

5. **Previsualizar la compilación de producción:**
   ```bash
   npm run preview
   ```

## Estructura del proyecto

```text
ultimate-velvet-room/
├── public/
│   ├── data/
│   │   └── p3r/
│   │       ├── base/                  # Datos del Juego Base
│   │       │   ├── demon-data.json    # Personas, niveles base, Arcanos y requisitos
│   │       │   ├── fusion-chart.json  # Matriz de combinaciones de Arcanos
│   │       │   ├── skill-data.json    # Datos de habilidades
│   │       │   └── special-recipes.json # Registro de fusiones especiales
│   │       └── dlc/                   # Datos de Episode Aigis (DLC)
│   │           ├── demon-data.json
│   │           ├── demon-unlocks.json
│   │           ├── fusion-chart.json
│   │           └── special-recipes.json
│   └── icons/                         # Íconos de la aplicación
├── src/
│   ├── App.jsx                        # Lógica de fusiones, búsqueda inversa e interfaz
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── index.html
├── vite.config.js                     # Configuración de Vite y VitePWA
└── package.json
```
