# Check List Tracto Camión - App offline/online

App web instalable (PWA). Funciona sin señal: guarda en el equipo y sincroniza con Firebase cuando vuelve la conexión.

## Archivos

- `index.html`, `app.js`: la aplicación.
- `sw.js`, `manifest.json`, `icon.svg`: funcionamiento sin señal e instalación en el celular.
- `firebase-config.js`: configuración de SU proyecto de Firebase.
- `firestore.rules`: reglas de seguridad de la base de datos.

## 1. Crear el proyecto de Firebase (una vez)

1. Entre a https://console.firebase.google.com y cree un proyecto.
2. **Authentication > Sign-in method:** habilite *Correo electrónico/contraseña*.
3. **Authentication > Users:** cree una cuenta por cada conductor o supervisor.
4. **Firestore Database:** créela en modo producción, en la región más cercana (southamerica-east1).
5. **Firestore > Reglas:** pegue el contenido de `firestore.rules` y publique.
6. **Configuración del proyecto > Tus apps:** registre una app web y copie el objeto `firebaseConfig` dentro de `firebase-config.js`.

## 2. Publicar en GitHub Pages

1. Cree un repositorio en GitHub (puede ser privado si su plan lo permite).
2. Suba todos los archivos de esta carpeta a la raíz del repositorio.
3. **Settings > Pages:** en *Source* elija *Deploy from a branch*, rama `main`, carpeta `/ (root)`.
4. Espere un minuto. La URL será `https://SU-USUARIO.github.io/NOMBRE-REPO/`.

GitHub Pages sirve HTTPS, que es obligatorio para el funcionamiento sin señal.

## 3. Instalar en el celular

- **Android (Chrome):** abra la URL, menú ⋮ > *Instalar aplicación*.
- **iPhone (Safari):** abra la URL, botón compartir > *Agregar a pantalla de inicio*.

Ingrese con su cuenta una vez con señal. Después, la app abre y funciona sin conexión.

## Cómo funciona sin señal

- Los checklists se guardan en el equipo al instante.
- Aparecen como **Pendiente** en el historial hasta que se sincronizan.
- Al recuperar señal, se suben automáticamente. No hay que hacer nada.

## Antes de usarla en terreno

- Pruebe guardar un registro con el celular en modo avión y luego con señal. Verifique que aparezca en la nube.
- Confirme con la contratista las reglas de NO OPERAR de la lista de ítems de `app.js`.
- Las fotos de fichas de mantención no están incluidas en esta versión.
