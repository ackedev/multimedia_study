import { File, Paths } from 'expo-file-system';

export function midaEnKB(uri) {
  try {
    const fichero = new File(uri);
    return fichero.exists && fichero.size != null ? Math.round(fichero.size / 1024) : null;
  } catch {
    return null;
  }
}

// Nombre seguro: los ficheros de "Archivos" pueden traer espacios, acentos o %20 en la uri.
function nombreSeguro(uri) {
  let nombre = uri.split('/').pop().split('?')[0];
  try {
    nombre = decodeURIComponent(nombre);
  } catch {
    // ya estaba decodificado
  }
  return nombre.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9._-]/g, '_');
}

export async function guardarCopia(uri, prefijo = 'archivo') {
  const nombre = nombreSeguro(uri);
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
