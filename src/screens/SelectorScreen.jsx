import { useState } from 'react';
import { ActivityIndicator, Image, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import Aparecer from '../components/Aparecer';
import Aviso from '../components/Aviso';
import Boton from '../components/Boton';
import Toque from '../components/Toque';
import { useElegirImagenes } from '../hooks/useElegirImagenes';
import { useNavegacion } from '../navegacion';
import { borde, colores, comun, fuentes, sombra } from '../theme';

const TEXTO_PERMISO = { granted: '✅ concedido', denied: '🚫 denegado', undetermined: '❔ sin pedir' };

function BotonGordo({ emoji, titulo, detalle, color, onPress, disabled }) {
  return (
    <Toque onPress={onPress} disabled={disabled} estiloExterior={{ flex: 1 }} style={[styles.gordo, { backgroundColor: color }]}>
      <Text style={styles.gordoEmoji}>{emoji}</Text>
      <Text style={styles.gordoTitulo}>{titulo}</Text>
      <Text style={styles.gordoDetalle}>{detalle}</Text>
    </Toque>
  );
}

export default function SelectorScreen() {
  const { ir } = useNavegacion();
  const { permisos, mensaje, irAjustes, ocupado, elegirDeCarrete, hacerFoto } = useElegirImagenes();
  const [recientes, setRecientes] = useState([]);

  async function lanzar(accion) {
    const nuevas = await accion();
    if (nuevas.length) setRecientes(nuevas);
  }

  return (
    <ScrollView style={comun.pantalla} contentContainerStyle={comun.contenido}>
      <Text style={comun.texto}>Elige fotos del móvil o haz una nueva. Se guardan dentro de la app.</Text>

      <View style={styles.fila}>
        <BotonGordo
          emoji="🖼️"
          titulo="Carrete"
          detalle={`Hasta 10 · ${TEXTO_PERMISO[permisos.galeria] ?? permisos.galeria}`}
          color={colores.rosa}
          onPress={() => lanzar(elegirDeCarrete)}
          disabled={ocupado}
        />
        <BotonGordo
          emoji="📸"
          titulo="Cámara"
          detalle={TEXTO_PERMISO[permisos.camara] ?? permisos.camara}
          color={colores.amarillo}
          onPress={() => lanzar(hacerFoto)}
          disabled={ocupado}
        />
      </View>

      {ocupado ? <ActivityIndicator size="large" color={colores.morado} /> : null}
      <Aviso texto={mensaje} tipo={mensaje === 'Ninguna imagen seleccionada' ? 'info' : 'error'} />
      {irAjustes ? <Boton secundario texto="Abrir Ajustes" emoji="⚙️" onPress={() => Linking.openSettings()} /> : null}

      {recientes.length > 0 ? (
        <Aparecer disparador={recientes[0].id} style={comun.tarjeta}>
          <Text style={comun.subtitulo}>
            🎉 ¡{recientes.length} {recientes.length === 1 ? 'imagen guardada' : 'imágenes guardadas'}!
          </Text>
          <View style={styles.miniaturas}>
            {recientes.map((imagen, i) => (
              <Aparecer key={imagen.id} retraso={120 + i * 70} style={styles.mini}>
                <Image source={{ uri: imagen.uri }} style={styles.miniImagen} />
                <Text style={styles.dato}>{imagen.width}×{imagen.height}</Text>
                <Text style={styles.dato}>
                  {((imagen.width * imagen.height) / 1_000_000).toFixed(1)} MP
                  {imagen.kb != null ? ` · ${imagen.kb} KB` : ''}
                </Text>
                <Text style={styles.dato}>{imagen.mimeType ?? 'tipo n/d'}</Text>
              </Aparecer>
            ))}
          </View>
          <View style={comun.fila}>
            <Boton texto="Ver galería" emoji="🖼️" color={colores.rosa} onPress={() => ir('galeria')} />
            <Boton texto="Editar" emoji="✨" color={colores.verde} onPress={() => ir('procesador', { id: recientes[0].id })} />
          </View>
        </Aparecer>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fila: { flexDirection: 'row', gap: 14 },
  gordo: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 22,
    paddingHorizontal: 8,
    borderRadius: 26,
    gap: 2,
    ...borde,
    ...sombra(5, 6),
  },
  gordoEmoji: { fontSize: 48 },
  gordoTitulo: { fontSize: 22, fontFamily: fuentes.titulo, color: colores.tinta },
  gordoDetalle: { fontSize: 12, fontFamily: fuentes.medio, color: colores.tinta, textAlign: 'center' },
  miniaturas: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  mini: { width: '30%', gap: 2 },
  miniImagen: { width: '100%', aspectRatio: 1, borderRadius: 14, borderWidth: 2.5, borderColor: colores.tinta },
  dato: { fontSize: 11, fontFamily: fuentes.medio, color: colores.apagado },
});
