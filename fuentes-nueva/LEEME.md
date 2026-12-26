# Finanzas, versión nueva: archivos de trabajo

## Reglas

- La app actual (raíz del repositorio) no se toca. Todo va a `../nueva/`.
- No subas datos reales, copias JSON ni claves: este repositorio es público.
- Tras cambiar algo, sube el número de la caché en `monta.py` (`finanzas-3d-v…`).
- `../nueva/index.html` se genera. Cambia estos archivos, no ese.

## Cambiar textos, pantallas o estilo

1. Edita `capa.js` (portada, barra y pilas de monedas) o `capa.css` (aspecto). El motor de la app sale de `../index.html` y no se cambia.
2. `python3 monta.py`

## Cambiar los paisajes

1. `npm install` y `pip install pillow`. Hace falta Chrome (variable `CHROME` si no está en `/usr/bin/google-chrome`).
2. Edita `banco-y-casa.js` (banco, casa, huchas, monedas) o `paisajes.js` (la ciudad). Cada vista tiene su encuadre en `COMPF`: `s` es la posición horizontal en pantalla (0 a 1), luego la distancia y el tamaño.
3. Prueba rápida, a media resolución: `node dibuja.mjs prueba .5 sergio.pc,comunes.movil d,n1`
4. Final: `node dibuja.mjs dibujos 1 sergio.pc,comunes.pc,sergio.movil,comunes.movil,pila,pilaC d,n1`
5. `python3 empaqueta.py` y `python3 monta.py`

## Comprobar que sigue igual que la actual

`node compara.mjs` hace las mismas operaciones en las dos, con cifras inventadas y una nube simulada. Debe decir `IGUALES: true`. Antes, no pongas ninguna clave real.
