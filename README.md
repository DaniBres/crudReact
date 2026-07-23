# CRUD Productos (React)

## Requisitos
- Node.js instalado (versión 18 o superior). Descárgalo de https://nodejs.org si no lo tienes.

## Pasos para correrlo

1. Abre una terminal dentro de esta carpeta (`crud-react-app`).
2. Instala las dependencias:
   ```
   npm install
   ```
3. Inicia el servidor de desarrollo:
   ```
   npm run dev
   ```
4. Abre en el navegador la URL que te muestre la terminal (normalmente `http://localhost:5173`).

Eso es todo: Vite recarga la página automáticamente cada vez que guardas un cambio.

## Estructura del proyecto

```
crud-react-app/
├── index.html            # HTML raíz, solo tiene un <div id="root">
├── package.json          # Lista de dependencias y scripts (npm install / npm run dev)
├── postcss.config.js     # Necesario para que funcione Tailwind
├── tailwind.config.js    # Configuración de Tailwind (estilos)
├── vite.config.js        # Configuración del bundler (Vite)
└── src/
    ├── main.jsx           # Punto de entrada: monta <App /> dentro del <div id="root">
    ├── App.jsx            # Componente raíz, solo renderiza <CrudProductos />
    ├── CrudProductos.jsx  # Tu tabla CRUD (equivalente al script del HTML original)
    └── index.css          # Directivas de Tailwind
```

## Si tu API da error de CORS

Si al abrir la página ves errores de red en la consola del navegador, es porque el backend en C# (`pruebaapi.somee.com`) no permite peticiones desde `http://localhost:5173`. Hay que habilitar CORS en el backend para ese origen (o para `*` en desarrollo).
