import { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { borrarArchivo, guardarCopia, midaEnKB, uriEnDocumentos } from '../utils/archivos';

// Biblioteca de imágenes PROPIA de la app.
// - El fichero se copia a la carpeta de documentos (la caché la puede vaciar iOS cuando quiera).
// - En AsyncStorage guardamos solo los datos + el NOMBRE del fichero, no la ruta completa:
//   en iOS la ruta del contenedor de la app cambia al reinstalar/actualizar.
const CLAVE = 'bibliotecaImagenes';
const BibliotecaContext = createContext(null);

export function BibliotecaProvider({ children }) {
  const [imagenes, setImagenes] = useState([]);
  const [cargada, setCargada] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(CLAVE)
      .then((bruto) => {
        const lista = bruto ? JSON.parse(bruto) : [];
        // Reconstruimos la uri y descartamos las que ya no existen en disco.
        setImagenes(lista.map((i) => ({ ...i, uri: uriEnDocumentos(i.nombre) })).filter((i) => i.uri));
      })
      .catch(() => {})
      .finally(() => setCargada(true));
  }, []);

  useEffect(() => {
    if (!cargada) return;
    const sinUri = imagenes.map(({ uri, ...resto }) => resto);
    AsyncStorage.setItem(CLAVE, JSON.stringify(sinUri)).catch(() => {});
  }, [imagenes, cargada]);

  // Copia los assets (de ImagePicker o del procesador) y los añade al principio.
  async function anadir(assets, origen) {
    const nuevas = [];
    for (const [i, asset] of assets.entries()) {
      const uri = await guardarCopia(asset.uri, 'img');
      nuevas.push({
        id: `${Date.now()}-${i}`,
        nombre: uri.split('/').pop(),
        uri,
        width: asset.width,
        height: asset.height,
        mimeType: asset.mimeType ?? null,
        kb: midaEnKB(uri),
        origen,
        fecha: new Date().toISOString(),
      });
    }
    setImagenes((previas) => [...nuevas, ...previas]);
    return nuevas;
  }

  function borrar(id) {
    const imagen = imagenes.find((i) => i.id === id);
    if (imagen) borrarArchivo(imagen.uri);
    setImagenes((previas) => previas.filter((i) => i.id !== id));
  }

  return (
    <BibliotecaContext.Provider value={{ imagenes, cargada, anadir, borrar }}>{children}</BibliotecaContext.Provider>
  );
}

export function useBiblioteca() {
  return useContext(BibliotecaContext);
}
