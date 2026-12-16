# Claro Laraigo - Navidad

Extensión de Chrome (Manifest V3) que aplica un tema navideño en pixel art a `claro.laraigo.com`: nieve, luces, nieve acumulada y fuegos artificiales (clic en una zona vacía para lanzar uno). Solo cambia la apariencia: no lee ni modifica credenciales ni datos del formulario.

## Instalación

1. Descomprime el zip.
2. Abre `chrome://extensions` y activa **Modo de desarrollador**.
3. Pulsa **Cargar descomprimida** y elige la carpeta.

## Archivos

- `manifest.json`: permiso `storage` y dominio único `claro.laraigo.com`.
- `newyear-backdrop.js`: fondo animado en pixel art (basado en Clauthemes; solo uso personal).
- `content.js`: dibuja el fondo en un canvas y aplica las clases del tema.
- `theme.css`: estilos del login y decoración.
- `popup.html` / `popup.js`: interruptores de la extensión.
- `icons/`: logo de copo de nieve.
