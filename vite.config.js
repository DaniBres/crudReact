import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "/crudReact/", // Cambiá "crud-productos" por el nombre exacto de tu repositorio en GitHub
});
