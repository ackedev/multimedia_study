import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import Boton from '../components/Boton';
import Aviso from '../components/Aviso';
import Opciones from '../components/Opciones';
import FadeScale from '../components/FadeScale';
import { useImagen } from '../context/ImagenContext';
import { midaEnKB } from '../utils/archivos';
import { colores, comun } from '../theme';

const ANCHOS = [
  { valor: 0, etiqueta: 'Sin cambiar' },
  { valor: 1600, etiqueta: '1600' },
  { valor: 800, etiqueta: '800' },
  { valor: 400, etiqueta: '400' },
];
const FORMATOS = [
  { valor: SaveFormat.JPEG, etiqueta: 'JPEG' },
  { valor: SaveFormat.WEBP, etiqueta: 'WebP' },
  { valor: SaveFormat.PNG, etiqueta: 'PNG' },
];
const CALIDADES = [0.4, 0.6, 0.8].map((c) => ({ valor: c, etiqueta: String(c) }));
const PROPORCIONES = [
  { valor: 'orig', etiqueta: 'Original' },
  { valor: '1:1', etiqueta: '1:1' },
  { valor: '4:5', etiqueta: '4:5' },
  { valor: '16:9', etiqueta: '16:9' },
];
const RATIO = { orig: null, '1:1': 1, '4:5': 4 / 5, '16:9': 16 / 9 };
const ALTO_MAX_VISTA = 320;

const ANCHOS_LAB = [1600, 800, 400];
const COMBOS_LAB = [
  { format: SaveFormat.JPEG, compress: 0.8, nombre: 'JPEG 0.8' },
  { format: SaveFormat.JPEG, compress: 0.4, nombre: 'JPEG 0.4' },
  { format: SaveFormat.WEBP, compress: 0.6, nombre: 'WebP 0.6' },
];

const AJUSTES_INICIALES = { rotacion: 0, espejo: false, proporcion: 'orig', ancho: 800, formato: SaveFormat.JPEG, calidad: 0.6 };

export default function ProcesarScreen() {
  const { original } = useImagen();
  const { width: anchoPantalla } = useWindowDimensions();
  const [ajustes, setAjustes] = useState(AJUSTES_INICIALES);
  const [resultado, setResultado] = useState(null);
  const [laboratorio, setLaboratorio] = useState([]);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setAjustes(AJUSTES_INICIALES);
    setResultado(null);
    setLaboratorio([]);
    setError('');
  }, [original?.uri]);

  if (!original) {
    return (
      <View style={[comun.pantalla, comun.contenido]}>
        <Text style={comun.titulo}>Procesar</Text>
        <Aviso tipo="info" texto='Primero elige una imagen en la pestaña "Imágenes".' />
      </View>
    );
  }

  const cambiar = (parte) => setAjustes((previos) => ({ ...previos, ...parte }));
  const girar = (grados) => cambiar({ rotacion: (ajustes.rotacion + grados + 360) % 360 });

  const girada = ajustes.rotacion % 180 !== 0;
  const anchoGirada = girada ? original.height : original.width;
  const altoGirada = girada ? original.width : original.height;
  const ratio = RATIO[ajustes.proporcion];
  let recorte = { w: anchoGirada, h: altoGirada };
  if (ratio) {
    recorte =
      anchoGirada / altoGirada > ratio
        ? { w: Math.round(altoGirada * ratio), h: altoGirada }
        : { w: anchoGirada, h: Math.round(anchoGirada / ratio) };
  }

  const maxAncho = anchoPantalla - 32 - 24;
  const escala = Math.min(maxAncho / recorte.w, ALTO_MAX_VISTA / recorte.h);
  const cajaW = recorte.w * escala;
  const cajaH = recorte.h * escala;
  const imgW = original.width * escala;
  const imgH = original.height * escala;

  const salidaW = ajustes.ancho || recorte.w;
  const salidaH = Math.round((recorte.h * salidaW) / recorte.w);
  const sinProceso = ajustes.rotacion === 0 && !ajustes.espejo && ajustes.proporcion === 'orig';

  async function exportar() {
    if (procesando) return;
    if (ajustes.ancho > recorte.w) {
      setError(`Tras recortar la imagen mide ${recorte.w} px de ancho: elige ${ajustes.ancho} px o menos, o "Sin cambiar".`);
      return;
    }
    setProcesando(true);
    setError('');
    try {
      // Mismo orden que la vista previa: espejo → rotar → recortar → redimensionar.
      const contexto = ImageManipulator.manipulate(original.uri);
      if (ajustes.espejo) contexto.flip('horizontal');
      if (ajustes.rotacion) contexto.rotate(ajustes.rotacion);
      if (ratio) {
        contexto.crop({
          originX: Math.floor((anchoGirada - recorte.w) / 2),
          originY: Math.floor((altoGirada - recorte.h) / 2),
          width: recorte.w,
          height: recorte.h,
        });
      }
      if (ajustes.ancho) contexto.resize({ width: ajustes.ancho });
      const imagen = await contexto.renderAsync();
      const compress = ajustes.formato === SaveFormat.PNG ? 1 : ajustes.calidad;
      const desada = await imagen.saveAsync({ format: ajustes.formato, compress });
      setResultado({ ...desada, kb: midaEnKB(desada.uri), format: ajustes.formato, compress });
    } catch (e) {
      setError(`No se ha podido exportar: ${e.message}`);
    } finally {
      setProcesando(false);
    }
  }

  async function ejecutarLaboratorio() {
    if (procesando) return;
    setProcesando(true);
    setError('');
    setLaboratorio([]);
    const filas = [];
    try {
      for (const w of ANCHOS_LAB) {
        if (w > original.width) {
          filas.push({ id: `${w}-omitida`, texto: `${w} px · omitida (la original mide ${original.width} px)`, omitida: true });
          continue;
        }
        for (const combo of COMBOS_LAB) {
          const ctx = ImageManipulator.manipulate(original.uri);
          ctx.resize({ width: w });
          const img = await ctx.renderAsync();
          const desada = await img.saveAsync({ format: combo.format, compress: combo.compress });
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

      <View style={[comun.tarjeta, { alignItems: 'center' }]}>
        <View style={[styles.caja, { width: cajaW, height: cajaH }]}>
          <Image
            source={{ uri: original.uri }}
            resizeMode="stretch"
            style={{
              position: 'absolute',
              width: imgW,
              height: imgH,
              left: (cajaW - imgW) / 2,
              top: (cajaH - imgH) / 2,
              transform: [{ rotate: `${ajustes.rotacion}deg` }, { scaleX: ajustes.espejo ? -1 : 1 }],
            }}
          />
        </View>
        <Text style={comun.apagado}>
          Original {original.width}×{original.height}{kbOriginal != null ? ` · ${kbOriginal} KB` : ''} → salida {salidaW}×{salidaH} px
        </Text>
      </View>

      <View style={comun.tarjeta}>
        <Text style={comun.subtitulo}>Editar (se ve al momento)</Text>
        <View style={comun.fila}>
          <Boton secundario texto="⟲ 90°" onPress={() => girar(-90)} disabled={procesando} />
          <Boton secundario texto="⟳ 90°" onPress={() => girar(90)} disabled={procesando} />
          <Boton secundario texto={ajustes.espejo ? 'Espejo: sí' : 'Espejo'} onPress={() => cambiar({ espejo: !ajustes.espejo })} disabled={procesando} />
        </View>
        <Opciones titulo="Recorte centrado" valor={ajustes.proporcion} onChange={(v) => cambiar({ proporcion: v })}
          opciones={PROPORCIONES} disabled={procesando} />
        {!sinProceso ? (
          <Boton secundario texto="Restablecer" onPress={() => cambiar({ rotacion: 0, espejo: false, proporcion: 'orig' })} disabled={procesando} />
        ) : null}
      </View>

      <View style={comun.tarjeta}>
        <Text style={comun.subtitulo}>Exportar</Text>
        <Opciones titulo="Ancho (px)" valor={ajustes.ancho} onChange={(v) => cambiar({ ancho: v })} opciones={ANCHOS} disabled={procesando} />
        <Opciones titulo="Formato" valor={ajustes.formato} onChange={(v) => cambiar({ formato: v })} opciones={FORMATOS} disabled={procesando} />
        <Opciones titulo="Calidad (no aplica a PNG)" valor={ajustes.calidad} onChange={(v) => cambiar({ calidad: v })}
          opciones={CALIDADES} disabled={procesando || ajustes.formato === SaveFormat.PNG} />
        <Boton texto="Aplicar y exportar" onPress={exportar} disabled={procesando} />
      </View>

      {procesando ? <ActivityIndicator color={colores.principal} /> : null}
      <Aviso texto={error} />

      {resultado ? (
        <FadeScale disparador={resultado.uri} duracion={300} nombre="imagen procesada (fade+escala)" style={comun.tarjeta}>
          <Image source={{ uri: resultado.uri }} style={styles.resultado} resizeMode="contain" />
          <Text style={comun.texto}>
            {resultado.width} × {resultado.height} px · {resultado.format}
            {resultado.format !== SaveFormat.PNG ? ` ${resultado.compress}` : ''}
            {resultado.kb != null ? ` · ${resultado.kb} KB` : ''}
          </Text>
        </FadeScale>
      ) : null}

      <View style={comun.tarjeta}>
        <Text style={comun.subtitulo}>Laboratorio de formatos</Text>
        <Text style={comun.apagado}>1600/800/400 px × JPEG 0.8, JPEG 0.4 y WebP 0.6, partiendo de la original.</Text>
        <Boton texto="Ejecutar laboratorio" onPress={ejecutarLaboratorio} disabled={procesando} />
        {laboratorio.map((fila) => (
          <Text key={fila.id} style={[styles.filaLab, fila.omitida && { color: colores.apagado }]}>{fila.texto}</Text>
        ))}
        {kbOriginal != null && laboratorio.length > 0 ? (
          <Text style={comun.apagado}>Original: {original.width}×{original.height} · {kbOriginal} KB</Text>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  caja: { overflow: 'hidden', borderRadius: 8, backgroundColor: colores.suave },
  resultado: { width: '100%', height: 260, borderRadius: 8, backgroundColor: colores.suave },
  filaLab: { fontSize: 13, color: colores.texto },
});
