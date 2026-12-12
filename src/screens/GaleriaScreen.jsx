import { useEffect, useRef, useState } from 'react';
import { Alert, Animated, FlatList, Image, Linking, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Aparecer from '../components/Aparecer';
import Aviso from '../components/Aviso';
import Boton from '../components/Boton';
import Toque from '../components/Toque';
import { IconoGaleria } from '../components/Iconos';
import { useBiblioteca } from '../context/BibliotecaContext';
import { useElegirImagenes } from '../hooks/useElegirImagenes';
import { useNavegacion } from '../navegacion';
import { borde, colores, comun, fuentes, sombra } from '../theme';

const ORIGEN = { carrete: '🖼️ Carrete', camara: '📸 Cámara', procesador: '✨ Editada' };

// Visor a pantalla completa: la foto "salta" desde pequeña con un muelle.
function Visor({ imagen, onCerrar, onEditar, onBorrar }) {
  const progreso = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!imagen) return;
    progreso.setValue(0);
    Animated.spring(progreso, { toValue: 1, friction: 6, tension: 80, useNativeDriver: true }).start();
  }, [imagen?.id]);

  function cerrar() {
    Animated.timing(progreso, { toValue: 0, duration: 140, useNativeDriver: true }).start(onCerrar);
  }

  if (!imagen) return null;
  const escala = progreso.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] });
  const giro = progreso.interpolate({ inputRange: [0, 1], outputRange: ['-12deg', '0deg'] });

  return (
    <Modal transparent visible animationType="none" onRequestClose={cerrar}>
      <Pressable style={styles.velo} onPress={cerrar}>
        <Animated.View style={[styles.velo, StyleSheet.absoluteFill, { opacity: progreso, backgroundColor: 'rgba(43,27,61,0.75)' }]} />
        <Animated.View style={[styles.visor, { opacity: progreso, transform: [{ scale: escala }, { rotate: giro }] }]}>
          {/* Pressable vacío: un toque dentro de la tarjeta no debe cerrarla */}
          <Pressable style={{ gap: 12 }}>
            <Image source={{ uri: imagen.uri }} style={styles.visorImagen} resizeMode="contain" />
            <Text style={comun.subtitulo}>
              {imagen.width} × {imagen.height} px{imagen.kb != null ? ` · ${imagen.kb} KB` : ''}
            </Text>
            <Text style={comun.apagado}>
              {ORIGEN[imagen.origen] ?? imagen.origen} · {new Date(imagen.fecha).toLocaleString()}
            </Text>
            <View style={comun.fila}>
              <Boton texto="Editar" emoji="✨" color={colores.verde} onPress={() => onEditar(imagen)} />
              <Boton texto="Borrar" emoji="🗑️" color={colores.rojo} onPress={() => onBorrar(imagen)} />
              <Boton secundario texto="Cerrar" onPress={cerrar} />
            </View>
          </Pressable>
        </Animated.View>
      </Pressable>
    </Modal>
  );
}

export default function GaleriaScreen() {
  const { ir } = useNavegacion();
  const { imagenes, cargada, borrar } = useBiblioteca();
  const { mensaje, irAjustes, ocupado, elegirDeCarrete, hacerFoto } = useElegirImagenes();
  const [abierta, setAbierta] = useState(null);

  function confirmarBorrado(imagen) {
    Alert.alert('¿Borrar la imagen?', 'Se eliminará de la galería de la app (no de tu carrete).', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Borrar',
        style: 'destructive',
        onPress: () => {
          setAbierta(null);
          borrar(imagen.id);
        },
      },
    ]);
  }

  const cabecera = (
    <View style={{ gap: 14, marginBottom: 14 }}>
      <View style={comun.fila}>
        <Boton texto="Subir" emoji="➕" color={colores.rosa} onPress={elegirDeCarrete} disabled={ocupado} />
        <Boton texto="Foto" emoji="📸" color={colores.amarillo} onPress={hacerFoto} disabled={ocupado} />
      </View>
      <Aviso texto={mensaje === 'Ninguna imagen seleccionada' ? '' : mensaje} />
      {irAjustes ? <Boton secundario texto="Abrir Ajustes" emoji="⚙️" onPress={() => Linking.openSettings()} /> : null}
      {imagenes.length > 0 ? (
        <Text style={comun.apagado}>
          {imagenes.length} {imagenes.length === 1 ? 'imagen' : 'imágenes'} · toca una para verla
        </Text>
      ) : null}
    </View>
  );

  const vacia = cargada ? (
    <Aparecer style={styles.vacia}>
      <IconoGaleria size={120} />
      <Text style={comun.subtitulo}>¡Tu galería está vacía!</Text>
      <Text style={[comun.apagado, { textAlign: 'center' }]}>
        Sube fotos aquí o desde el Selector. Solo verás lo que tú añadas.
      </Text>
      <Boton texto="Ir al Selector" emoji="📷" onPress={() => ir('selector')} />
    </Aparecer>
  ) : null;

  return (
    <View style={comun.pantalla}>
      <FlatList
        data={imagenes}
        keyExtractor={(i) => i.id}
        numColumns={3}
        contentContainerStyle={comun.contenido}
        columnWrapperStyle={{ gap: 12 }}
        ListHeaderComponent={cabecera}
        ListEmptyComponent={vacia}
        renderItem={({ item, index }) => (
          <Aparecer retraso={Math.min(index, 11) * 45} style={styles.celda}>
            <Toque onPress={() => setAbierta(item)} hundir={0.85} style={styles.miniatura}>
              <View style={styles.recorte}>
                <Image source={{ uri: item.uri }} style={styles.imagen} />
              </View>
              {item.origen === 'procesador' ? <Text style={styles.chapa}>✨</Text> : null}
            </Toque>
          </Aparecer>
        )}
      />
      <Visor
        imagen={abierta}
        onCerrar={() => setAbierta(null)}
        onEditar={(imagen) => {
          setAbierta(null);
          ir('procesador', { id: imagen.id });
        }}
        onBorrar={confirmarBorrado}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  celda: { width: '30.5%' },
  miniatura: { borderRadius: 18, backgroundColor: colores.tarjeta, ...borde, ...sombra(3, 4) },
  recorte: { borderRadius: 15, overflow: 'hidden' },
  imagen: { width: '100%', aspectRatio: 1 },
  chapa: { position: 'absolute', top: 4, right: 6, fontSize: 18 },
  vacia: { alignItems: 'center', gap: 10, paddingVertical: 24 },
  velo: { flex: 1, justifyContent: 'center', padding: 18 },
  visor: {
    backgroundColor: colores.fondo,
    borderRadius: 28,
    padding: 14,
    ...borde,
    ...sombra(6, 8),
  },
  visorImagen: { width: '100%', height: 360, borderRadius: 18, backgroundColor: colores.suave },
});
