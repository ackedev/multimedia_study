import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import Boton from '../components/Boton';
import Aviso from '../components/Aviso';
import Opciones from '../components/Opciones';
import FadeScale from '../components/FadeScale';
import { useImagen } from '../context/ImagenContext';
import { midaEnKB } from '../utils/archivos';
import { colores, comun } from '../theme';

const ANCHOS = [1600, 800, 400].map((a) => ({ valor: a, etiqueta: String(a) }));
const FORMATOS = [
  { valor: SaveFormat.JPEG, etiqueta: 'JPEG' },
  { valor: SaveFormat.WEBP, etiqueta: 'WebP' },
  { valor: SaveFormat.PNG, etiqueta: 'PNG' },
];
const CALIDADES = [0.4, 0.6, 0.8].map((c) => ({ valor: c, etiqueta: String(c) }));

const COMBOS_LAB = [
  { format: SaveFormat.JPEG, compress: 0.8, nombre: 'JPEG 0.8' },
  { format: SaveFormat.JPEG, compress: 0.4, nombre: 'JPEG 0.4' },
  { format: SaveFormat.WEBP, compress: 0.6, nombre: 'WebP 0.6' },
];

export default function ProcesarScreen() {
  const { original } = useImagen();
  const [actual, setActual] = useState(null);
  const [ancho, setAncho] = useState(800);
  const [formato, setFormato] = useState(SaveFormat.JPEG);
  const [calidad, setCalidad] = useState(0.8);
  const [laboratorio, setLaboratorio] = useState([]);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setActual(original ? { ...original, kb: midaEnKB(original.uri) } : null);
    setLaboratorio([]);
    setError('');
  }, [original?.uri]);

  if (!original || !actual) {
    return (
      <View style={[comun.pantalla, comun.contenido]}>
        <Text style={comun.titulo}>Procesar</Text>
        <Aviso tipo="info" texto='Primero elige una imagen en la pestaña "Imágenes".' />
      </View>
    );
  }
  
  // Cada passa es fa sobre la "imatge anterior" -> Canvis s'han d'encadenar
  async function aplicar(paso) {
    if (procesando) return;
    setProcesando(true);
    setError('');
    try {
      const contexto = ImageManipulator.manipulate(actual.uri);
      paso(contexto);
      const imagen = await contexto.renderAsync();
      const compress = formato === SaveFormat.PNG ? 1 : calidad;
      const desada = await imagen.saveAsync({ format: formato, compress });
      setActual({ ...desada, kb: midaEnKB(desada.uri) });
    } catch (e) {
      setError(`No se ha podido procesar: ${e.message}`);
    } finally {
      setProcesando(false);
    }
  }

  function redimensionar() {
    if (ancho > actual.width) {
      setError(`La imagen mide ${actual.width} px de ancho: elige un ancho menor.`);
      return;
    }
    aplicar((c) => c.resize({ width: ancho }));
  }

  function recortarCuadrado() {
    const lado = Math.min(actual.width, actual.height);
    aplicar((c) =>
      c.crop({
        originX: Math.floor((actual.width - lado) / 2),
        originY: Math.floor((actual.height - lado) / 2),
        width: lado,
        height: lado,
      })
    );
  }

  async function ejecutarLaboratorio() {
    if (procesando) return;
    setProcesando(true);
    setError('');
    const filas = [];
    try {
      for (const { valor: w } of ANCHOS) {
        if (w > original.width) {
          filas.push({ id: `${w}-omitida`, texto: `${w} px · omitida (la original mide ${original.width} px)` });
          continue;
        }
        for (const combo of COMBOS_LAB) {
          const contexto = ImageManipulator.manipulate(original.uri);
          contexto.resize({ width: w });
          const imagen = await contexto.renderAsync();
          const desada = await imagen.saveAsync({ format: combo.format, compress: combo.compress });
          filas.push({
            id: `${w}-${combo.nombre}`,
            texto: `${w} px · ${combo.nombre} · ${desada.width}×${desada.height} · ${midaEnKB(desada.uri) ?? '?'} KB`,
          });
        }
      }
    } catch (e) {
      setError(`Falló el laboratorio: ${e.message}`);
    } finally {
      setLaboratorio(filas);
      setProcesando(false);
    }
  }

  const kbOriginal = midaEnKB(original.uri);

  return (
    <ScrollView style={comun.pantalla} contentContainerStyle={comun.contenido}>
      <Text style={comun.titulo}>Procesar</Text>

      <FadeScale disparador={actual.uri} nombre="imagen procesada" style={comun.tarjeta}>
        <Image source={{ uri: actual.uri }} style={styles.imagen} resizeMode="contain" />
        <Text style={comun.texto}>
          {actual.width} × {actual.height} px{actual.kb != null ? ` · ${actual.kb} KB` : ''}
        </Text>
        <Text style={comun.apagado}>
          Original: {original.width}×{original.height}{kbOriginal != null ? ` · ${kbOriginal} KB` : ''}
        </Text>
      </FadeScale>

      <View style={comun.tarjeta}>
        <Opciones titulo="Ancho (px)" valor={ancho} onChange={setAncho} opciones={ANCHOS} disabled={procesando} />
        <Opciones titulo="Formato" valor={formato} onChange={setFormato} opciones={FORMATOS} disabled={procesando} />
        <Opciones titulo="Calidad (no aplica a PNG)" valor={calidad} onChange={setCalidad} opciones={CALIDADES}
          disabled={procesando || formato === SaveFormat.PNG} />
        <View style={comun.fila}>
          <Boton texto="Redimensionar" onPress={redimensionar} disabled={procesando} />
          <Boton secundario texto="Recortar cuadrado" onPress={recortarCuadrado} disabled={procesando} />
        </View>
        <View style={comun.fila}>
          <Boton secundario texto="Rotar 90°" onPress={() => aplicar((c) => c.rotate(90))} disabled={procesando} />
          <Boton secundario texto="Espejo" onPress={() => aplicar((c) => c.flip('horizontal'))} disabled={procesando} />
          <Boton secundario texto="Restablecer" onPress={() => setActual({ ...original, kb: kbOriginal })} disabled={procesando} />
        </View>
      </View>

      {procesando ? <ActivityIndicator color={colores.principal} /> : null}
      <Aviso texto={error} />

      <View style={comun.tarjeta}>
        <Text style={comun.subtitulo}>Laboratorio de formatos</Text>
        <Text style={comun.apagado}>1600/800/400 px × JPEG 0.8, JPEG 0.4 y WebP 0.6, partiendo de la original.</Text>
        <Boton texto="Ejecutar laboratorio" onPress={ejecutarLaboratorio} disabled={procesando} />
        {laboratorio.map((fila) => (
          <Text key={fila.id} style={styles.filaLab}>{fila.texto}</Text>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  imagen: { width: '100%', height: 260, borderRadius: 8, backgroundColor: colores.suave },
  filaLab: { fontSize: 13, color: colores.texto },
});
