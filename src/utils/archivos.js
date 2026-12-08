import { File, Paths } from 'expo-file-system';

export function midaEnKB(uri) {
  try {
    const fichero = new File(uri);
    return fichero.exists && fichero.size != null ? Math.round(fichero.size / 1024) : null;
  } catch {
    return null;
  }
}

export async function guardarCopia(uri, prefijo = 'archivo') {
  const nombre = uri.split('/').pop();
  const destino = new File(Paths.document, `${prefijo}-${Date.now()}-${nombre}`);
  await new File(uri).copy(destino);
  return destino.uri;
}

export function uriEnDocumentos(nombre) {
  try {
    const fichero = new File(Paths.document, nombre);
    return fichero.exists ? fichero.uri : null;
  } catch {
    return null;
  }
}

export function borrarArchivo(uri) {
  try {
    const fichero = new File(uri);
    if (fichero.exists) fichero.delete();
  } catch {
  }
}

export function formatoTiempo(segundos) {
  const s = Math.max(0, Math.floor(segundos || 0));
  const min = Math.floor(s / 60);
  return `${min}:${String(s % 60).padStart(2, '0')}`;
}
