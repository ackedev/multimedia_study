import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { ImagenProvider } from './src/context/ImagenContext';
import ImagenesScreen from './src/screens/ImagenesScreen';
import ProcesarScreen from './src/screens/ProcesarScreen';
import AudioScreen from './src/screens/AudioScreen';
import VideoScreen from './src/screens/VideoScreen';
import { colores } from './src/theme';

const Tab = createBottomTabNavigator();

const ICONOS = {
  Imágenes: 'images',
  Procesar: 'construct',
  Audio: 'mic',
  Vídeo: 'videocam',
};

export default function App() {
  return (
    <ImagenProvider>
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            tabBarActiveTintColor: colores.principal,
            tabBarIcon: ({ color, size }) => <Ionicons name={ICONOS[route.name]} size={size} color={color} />,
          })}
        >
          <Tab.Screen name="Imágenes" component={ImagenesScreen} />
          <Tab.Screen name="Procesar" component={ProcesarScreen} />
          <Tab.Screen name="Audio" component={AudioScreen} />
          <Tab.Screen name="Vídeo" component={VideoScreen} />
        </Tab.Navigator>
        <StatusBar style="auto" />
      </NavigationContainer>
    </ImagenProvider>
  );
}
