import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import Aparecer from '../components/Aparecer';
import Aviso from '../components/Aviso';
import Boton from '../components/Boton';
import Opciones from '../components/Opciones';
import Toque from '../components/Toque';
import { IconoProcesador } from '../components/Iconos';
import { useBiblioteca } from '../context/BibliotecaContext';
import { useNavegacion } from '../navegacion';
import { compartir, guardarEnFotos } from '../utils/descargar';
import { midaEnKB } from '../utils/archivos';
import { colores, comun, fuentes, sombra } from '../theme';

const PANELES = [
  { valor: 'girar', etiqueta: '🔄 Girar' },
  { valor: 'recortar', etiqueta: '✂️ Recortar' },
  { valor: 'tamano', etiqueta: '📏 Tamaño' },
  { valor: 'exportar', etiqueta: '💾 Exportar' },
];
const FORMATOS = [
  { valor: SaveFormat.JPEG, etiqueta: 'JPEG', mime: 'image/jpeg' },
  { valor: SaveFormat.PNG, etiqueta: 'PNG', mime: 'image/png' },
  { valor: SaveFormat.WEBP, etiqueta: 'WebP', mime: 'image/webp' },
];
const CALIDADES = [0.3, 0.5, 0.7, 0.9, 1].map((c) => ({ valor: c, etiqueta: String(c) }));
const PROPORCIONES = [
  { nombre: '1:1', r: 1 },
  { nombre: '4:3', r: 4 / 3 },
  { nombre: '3:4', r: 3 / 4 },
  { nombre: '16:9', r: 16 / 9 },
  { nombre: '9:16', r: 9 / 16 },
];
const ANCHOS = [2048, 1280, 800, 400];

// Recorte centrado con la proporción `r` (ancho / alto) que quepa en w×h.
function rectCentrado(w, h, r, factor = 1) {
  let ancho = w * factor;
  let alto = ancho / r;
  if (alto > h * factor) {
    alto = h * factor;
    ancho = alto * r;
  }
  ancho = Math.floor(ancho);
  alto = Math.floor(alto);
  return { originX: Math.floor((w - ancho) / 2), originY: Math.floor((h - alto) / 2), width: ancho, height: alto };
}

function describir(op) {
  switch (op.tipo) {
    case 'rotar':
      return `↻ ${op.grados}°`;
    case 'voltear':
      return op.eje === 'horizontal' ? '↔ espejo' : '↕ volteo';
    case 'recortar':
      return `✂️ ${op.nombre}`;
    case 'redimensionar':
      return `📏 ${op.width}px`;
    default:
      return op.tipo;
  }
}

function SelectorImagen({ imagenes, actualId, onElegir }) {
  return (
    <FlatList
      horizontal
      data={imagenes}
      keyExtractor={(i) => i.id}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 10, paddingVertical: 6, paddingRight: 8 }}
      renderItem={({ item, index }) => (
        <Aparecer retraso={index * 40}>
          <Toque
            onPress={() => onElegir(item.id)}
            hundir={0.85}
            style={[styles.mini, item.id === actualId && styles.miniActiva]}
          >
            <Image source={{ uri: item.uri }} style={[styles.miniImagen, { borderRadius: 12 }]} />
          </Toque>
        </Aparecer>
      )}
    />
  );
}

export default function ProcesarScreen({ params }) {
  const { ir } = useNavegacion();
  const { imagenes, anadir } = useBiblioteca();
  const [idElegida, setIdElegida] = useState(params?.id ?? null);
  const [eligiendo, setEligiendo] = useState(!params?.id);
  const [ops, setOps] = useState([]); // historial de operaciones (edición NO destructiva)
  const [vista, setVista] = useState(null);
  const [panel, setPanel] = useState('girar');
  const [formato, setFormato] = useState(SaveFormat.JPEG);
  const [calidad, setCalidad] = useState(0.9);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');
  const turno = useRef(0);

  const original = imagenes.find((i) => i.id === idElegida) ?? null;

  // Cada vez que cambian las operaciones o el formato, se vuelve a generar la imagen
  // DESDE LA ORIGINAL aplicando toda la lista. Ventajas: deshacer es quitar el último
  // elemento y la calidad no se degrada al encadenar pasos (solo se comprime una vez).
  useEffect(() => {
    if (!original) {
      setVista(null);
      return;
    }
    const miTurno = ++turno.current;
    (async () => {
      setProcesando(true);
      setError('');
      try {
        const contexto = ImageManipulator.manipulate(original.uri);
        for (const op of ops) {
          if (op.tipo === 'rotar') contexto.rotate(op.grados);
          if (op.tipo === 'voltear') contexto.flip(op.eje);
          if (op.tipo === 'recortar') contexto.crop(op.rect);
          if (op.tipo === 'redimensionar') contexto.resize({ width: op.width });
        }
        const imagen = await contexto.renderAsync();
        const compress = formato === SaveFormat.PNG ? 1 : calidad;
        const guardada = await imagen.saveAsync({ format: formato, compress });
        // Si mientras tanto se pidió otra versión, ignoramos esta (llegó tarde).
        if (miTurno === turno.current) setVista({ ...guardada, kb: midaEnKB(guardada.uri) });
      } catch (e) {
        if (miTurno === turno.current) setError(`No se ha podido procesar: ${e.message}`);
      } finally {
        if (miTurno === turno.current) setProcesando(false);
      }
    })();
  }, [original?.id, ops, formato, calidad]);

  function elegir(id) {
    setIdElegida(id);
    setOps([]);
    setEligiendo(false);
    setExito('');
  }

  function agregar(op) {
    if (procesando || !vista) return;
    setExito('');
    setOps((previas) => [...previas, op]);
  }

  function recortar(nombre, r, factor) {
    agregar({ tipo: 'recortar', nombre, rect: rectCentrado(vista.width, vista.height, r ?? vista.width / vista.height, factor) });
  }

  function redimensionar(width) {
    if (width >= vista.width) {
      setError(`La imagen ya mide ${vista.width} px de ancho: no se puede agrandar sin perder calidad.`);
      return;
    }
    agregar({ tipo: 'redimensionar', width });
  }

  async function accion(tarea, mensajeOk) {
    if (!vista || procesando) return;
    setError('');
    setExito('');
    try {
      await tarea();
      if (mensajeOk) setExito(mensajeOk);
    } catch (e) {
      setError(e.message);
    }
  }

  const infoFormato = FORMATOS.find((f) => f.valor === formato);

  if (imagenes.length === 0) {
    return (
      <ScrollView style={comun.pantalla} contentContainerStyle={comun.contenido}>
        <Aparecer style={styles.vacia}>
          <IconoProcesador size={120} />
          <Text style={comun.subtitulo}>No hay nada que editar… ¡todavía!</Text>
          <Text style={[comun.apagado, { textAlign: 'center' }]}>
            El procesador trabaja con las imágenes de tu galería de la app.
          </Text>
          <Boton texto="Ir al Selector" emoji="📷" onPress={() => ir('selector')} />
        </Aparecer>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={comun.pantalla} contentContainerStyle={comun.contenido}>
      {eligiendo || !original ? (
        <Aparecer style={comun.tarjeta}>
          <Text style={comun.subtitulo}>🖼️ Elige una imagen de tu galería</Text>
          <SelectorImagen imagenes={imagenes} actualId={idElegida} onElegir={elegir} />
        </Aparecer>
      ) : null}

      {original ? (
        <>
          <View style={[comun.tarjeta, styles.lienzo]}>
            {vista ? (
              <Aparecer disparador={vista.uri} giro={false} nombre="imagen procesada">
                <Image source={{ uri: vista.uri }} style={styles.imagen} resizeMode="contain" />
              </Aparecer>
            ) : (
              <View style={styles.imagen} />
            )}
            {procesando ? (
              <View style={styles.cargando}>
                <ActivityIndicator size="large" color={colores.morado} />
              </View>
            ) : null}
            <Text style={comun.texto}>
              {vista ? `${vista.width} × ${vista.height} px` : '…'}
              {vista?.kb != null ? ` · ${vista.kb} KB · ${infoFormato.etiqueta}` : ''}
            </Text>
            <Text style={comun.apagado}>
              Original: {original.width}×{original.height}
              {original.kb != null ? ` · ${original.kb} KB` : ''}
            </Text>
            {ops.length ? (
              <View style={styles.historial}>
                {ops.map((op, i) => (
                  <Aparecer key={i} style={styles.paso}>
                    <Text style={styles.pasoTexto}>{describir(op)}</Text>
                  </Aparecer>
                ))}
              </View>
            ) : null}
            <View style={comun.fila}>
              <Boton secundario texto="Deshacer" emoji="↩️" onPress={() => setOps((p) => p.slice(0, -1))} disabled={!ops.length || procesando} />
              <Boton secundario texto="Reiniciar" emoji="🧹" onPress={() => setOps([])} disabled={!ops.length || procesando} />
              <Boton secundario texto="Cambiar" emoji="🔁" onPress={() => setEligiendo((v) => !v)} />
            </View>
          </View>

          <Opciones valor={panel} onChange={setPanel} opciones={PANELES} color={colores.verde} />

          <Aparecer disparador={panel} giro={false} style={comun.tarjeta}>
            {/* Los avisos van dentro del panel para que se vean sin hacer scroll */}
            <Aviso texto={error} />
            <Aviso tipo="info" texto={exito} />
            {panel === 'girar' ? (
              <View style={comun.fila}>
                <Boton texto="90° izq." emoji="↩️" color={colores.azul} onPress={() => agregar({ tipo: 'rotar', grados: -90 })} disabled={procesando} />
                <Boton texto="90° der." emoji="↪️" color={colores.azul} onPress={() => agregar({ tipo: 'rotar', grados: 90 })} disabled={procesando} />
                <Boton texto="180°" emoji="🙃" color={colores.azul} onPress={() => agregar({ tipo: 'rotar', grados: 180 })} disabled={procesando} />
                <Boton texto="Espejo" emoji="↔️" color={colores.rosa} onPress={() => agregar({ tipo: 'voltear', eje: 'horizontal' })} disabled={procesando} />
                <Boton texto="Voltear" emoji="↕️" color={colores.rosa} onPress={() => agregar({ tipo: 'voltear', eje: 'vertical' })} disabled={procesando} />
              </View>
            ) : null}

            {panel === 'recortar' ? (
              <>
                <Text style={comun.apagado}>Recorte centrado sobre la imagen actual.</Text>
                <View style={comun.fila}>
                  {PROPORCIONES.map((p) => (
                    <Boton key={p.nombre} texto={p.nombre} color={colores.amarillo} onPress={() => recortar(p.nombre, p.r)} disabled={procesando} />
                  ))}
                  <Boton texto="Acercar 20%" emoji="🔍" color={colores.naranja} onPress={() => recortar('zoom', null, 0.8)} disabled={procesando} />
                </View>
              </>
            ) : null}

            {panel === 'tamano' ? (
              <>
                <Text style={comun.apagado}>Nuevo ancho (el alto se ajusta solo).</Text>
                <View style={comun.fila}>
                  {ANCHOS.map((w) => (
                    <Boton key={w} texto={`${w}px`} color={colores.azul} onPress={() => redimensionar(w)} disabled={procesando || !vista || w >= vista.width} />
                  ))}
                  <Boton texto="La mitad" emoji="½" color={colores.morado} onPress={() => redimensionar(Math.round(vista.width / 2))} disabled={procesando || !vista || vista.width < 2} />
                </View>
              </>
            ) : null}

            {panel === 'exportar' ? (
              <>
                <Opciones titulo="Formato" valor={formato} onChange={setFormato} opciones={FORMATOS} disabled={procesando} />
                <Opciones
                  titulo="Calidad (no aplica a PNG)"
                  valor={calidad}
                  onChange={setCalidad}
                  opciones={CALIDADES}
                  disabled={procesando || formato === SaveFormat.PNG}
                />
                {formato === SaveFormat.WEBP ? (
                  <Aviso tipo="info" texto="Fotos de iOS no siempre acepta WebP: si falla, usa Compartir → Guardar en Archivos." />
                ) : null}
                <View style={comun.fila}>
                  <Boton
                    grande
                    texto="Descargar a Fotos"
                    emoji="⬇️"
                    color={colores.verde}
                    onPress={() => accion(() => guardarEnFotos(vista.uri), '¡Guardada en Fotos! 🎉')}
                    disabled={procesando || !vista}
                  />
                  <Boton
                    texto="Compartir / Archivos"
                    emoji="📤"
                    color={colores.azul}
                    onPress={() => accion(() => compartir(vista.uri, infoFormato.mime))}
                    disabled={procesando || !vista}
                  />
                  <Boton
                    texto="Guardar en mi galería"
                    emoji="🖼️"
                    color={colores.rosa}
                    onPress={() =>
                      accion(
                        () => anadir([{ ...vista, mimeType: infoFormato.mime }], 'procesador'),
                        '¡Añadida a tu galería de la app! 🖼️'
                      )
                    }
                    disabled={procesando || !vista}
                  />
                </View>
              </>
            ) : null}
          </Aparecer>
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  lienzo: { backgroundColor: colores.tarjeta },
  imagen: { width: '100%', height: 300, borderRadius: 14, backgroundColor: colores.suave },
  cargando: {
    position: 'absolute',
    top: 14,
    left: 14,
    right: 14,
    height: 300,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,244,220,0.6)',
    borderRadius: 14,
  },
  historial: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  paso: { backgroundColor: colores.suave, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3, borderWidth: 2, borderColor: colores.tinta },
  pasoTexto: { fontSize: 12, fontFamily: fuentes.fuerte, color: colores.tinta },
  mini: { borderRadius: 16, borderWidth: 3, borderColor: colores.tinta, backgroundColor: colores.tarjeta },
  miniActiva: { borderColor: colores.verde, borderWidth: 4, ...sombra(3, 4) },
  miniImagen: { width: 78, height: 78 },
  vacia: { alignItems: 'center', gap: 10, paddingVertical: 24 },
});
