import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TextInput,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  Switch,
  Dimensions,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker } from 'react-native-maps';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function WeatherScreen() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [theme, setTheme] = useState('light'); // 'light', 'dark', 'minimal'
  const [useCelsius, setUseCelsius] = useState(true);
  const [severeAlert, setSevereAlert] = useState(null);
  const [favorites, setFavorites] = useState([]);

  const API_KEY = 'a4dab8a2d32d094fbe9e440b6f09314c';

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    try {
      const saved = await AsyncStorage.getItem('@favorites');
      if (saved) setFavorites(JSON.parse(saved));
    } catch (err) {
      console.log('Error cargando favoritos', err);
    }
  };

  const saveFavorites = async (newFavorites) => {
    try {
      await AsyncStorage.setItem('@favorites', JSON.stringify(newFavorites));
      setFavorites(newFavorites);
    } catch (err) {
      console.log('Error guardando favoritos', err);
    }
  };

  const addToFavorites = () => {
    if (!city) return;
    if (favorites.includes(city)) {
      Alert.alert('Ya está en favoritos');
      return;
    }
    const newFav = [...favorites, city];
    saveFavorites(newFav);
    Alert.alert('Ciudad agregada a favoritos');
  };

  const removeFromFavorites = (cityToRemove) => {
    const newFav = favorites.filter((f) => f !== cityToRemove);
    saveFavorites(newFav);
  };

  const getWeatherByCity = async (searchCity) => {
    const targetCity = searchCity || city;
    if (!targetCity) {
      setError('Ingresa una ciudad válida');
      return;
    }

    setLoading(true);
    setError(null);
    setWeather(null);
    setSevereAlert(null);

    try {
      const units = useCelsius ? 'metric' : 'imperial';
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${targetCity}&appid=${API_KEY}&units=${units}&lang=es`
      );
      const data = await response.json();

      if (data.cod !== 200) {
        setError('Ciudad no encontrada');
        return;
      }

      setWeather(data);

      const severeTypes = ['Thunderstorm', 'Tornado', 'Squall', 'Extreme', 'Ash', 'Sand', 'Dust'];
      if (severeTypes.includes(data.weather[0].main)) {
        setSevereAlert(`⚠️ Alerta de clima severo: ${data.weather[0].description}`);
      }
    } catch (err) {
      setError('Error al obtener datos del clima');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    getWeatherByCity().finally(() => setRefreshing(false));
  };

  const getWeatherIcon = (weatherMain) => {
    const iconMap = {
      Clear: 'sunny',
      Clouds: 'cloudy',
      Rain: 'rainy',
      Snow: 'snow',
      Thunderstorm: 'thunderstorm',
      Drizzle: 'rainy-outline',
    };
    return iconMap[weatherMain] || 'partly-sunny';
  };

  // ⚠️ Definimos themeStyles
  const themeStyles =
    theme === 'dark' ? darkTheme : theme === 'minimal' ? minimalTheme : lightTheme;

  return (
    <ScrollView
      contentContainerStyle={[styles.container, themeStyles.container]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Tema */}
      <View style={[styles.switchContainer, { marginBottom: 10 }]}>
        <Text style={[styles.switchLabel, themeStyles.text]}>Tema:</Text>
        <View style={{ flexDirection: 'row' }}>
          <TouchableOpacity onPress={() => setTheme('light')}>
            <Text style={[styles.themeOption, theme === 'light' && styles.selectedTheme]}>
              Claro
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setTheme('dark')}>
            <Text style={[styles.themeOption, theme === 'dark' && styles.selectedTheme]}>
              Oscuro
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setTheme('minimal')}>
            <Text style={[styles.themeOption, theme === 'minimal' && styles.selectedTheme]}>
              Minimal
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Unidades */}
      <View style={[styles.switchContainer, { marginBottom: 20 }]}>
        <Text style={[styles.switchLabel, themeStyles.text]}>
          Unidades: {useCelsius ? '°C' : '°F'}
        </Text>
        <Switch value={useCelsius} onValueChange={setUseCelsius} trackColor={{ false: '#ccc', true: '#007AFF' }} />
      </View>

      {/* Búsqueda */}
      <Text style={[styles.title, themeStyles.text]}>🌍 Buscar Clima</Text>
      <TextInput
        style={[styles.input, themeStyles.input]}
        placeholder="Ej. Buenos Aires, Madrid, Tokyo..."
        placeholderTextColor={theme === 'dark' ? '#aaa' : '#555'}
        value={city}
        onChangeText={setCity}
      />
      <View style={{ flexDirection: 'row', width: '100%', justifyContent: 'space-between' }}>
        <TouchableOpacity style={styles.button} onPress={() => getWeatherByCity()}>
          <Text style={styles.buttonText}>Buscar</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, { backgroundColor: '#ff9500' }]} onPress={addToFavorites}>
          <Text style={styles.buttonText}>⭐ Favorito</Text>
        </TouchableOpacity>
      </View>

      {loading && (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={themeStyles.text}>Cargando clima...</Text>
        </View>
      )}

      {error && <Text style={[styles.errorText, themeStyles.text]}>{error}</Text>}

      {severeAlert && (
        <View style={styles.alertBox}>
          <Text style={styles.alertText}>{severeAlert}</Text>
        </View>
      )}

      {/* Resultados */}
      {weather && (
        <>
          <View style={styles.resultContainer}>
            <Ionicons name={getWeatherIcon(weather.weather[0].main)} size={80} color="#007AFF" />
            <Text style={[styles.city, themeStyles.text]}>{weather.name}</Text>
            <Text style={[styles.temperature, themeStyles.text]}>
              {Math.round(weather.main.temp)}°{useCelsius ? 'C' : 'F'}
            </Text>
            <Text style={[styles.description, themeStyles.text]}>{weather.weather[0].description}</Text>
            <Text style={themeStyles.text}>
              🌡️ Sensación: {Math.round(weather.main.feels_like)}°{useCelsius ? 'C' : 'F'}
            </Text>
            <Text style={themeStyles.text}>💧 Humedad: {weather.main.humidity}%</Text>
            <Text style={themeStyles.text}>
              💨 Viento: {weather.wind.speed} {useCelsius ? 'm/s' : 'mph'}
            </Text>
          </View>

          <MapView
            style={styles.map}
            initialRegion={{
              latitude: weather.coord.lat,
              longitude: weather.coord.lon,
              latitudeDelta: 0.05,
              longitudeDelta: 0.05,
            }}
          >
            <Marker
              coordinate={{ latitude: weather.coord.lat, longitude: weather.coord.lon }}
              title={weather.name}
              description={weather.weather[0].description}
            />
          </MapView>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, alignItems: 'center', minHeight: '100%' },
  centerContainer: { alignItems: 'center', marginTop: 20 },
  title: { fontSize: 22, fontWeight: 'bold', marginVertical: 20 },
  input: { width: '100%', borderWidth: 1, borderRadius: 8, padding: 10, marginBottom: 10 },
  button: { backgroundColor: '#007AFF', padding: 12, borderRadius: 8, width: '48%', alignItems: 'center', marginBottom: 20 },
  buttonText: { color: '#fff', fontWeight: 'bold' },
  city: { fontSize: 28, fontWeight: 'bold', marginTop: 10 },
  temperature: { fontSize: 48, fontWeight: 'bold', marginVertical: 10 },
  description: { fontSize: 20, marginBottom: 10, textTransform: 'capitalize' },
  errorText: { color: 'red', fontSize: 16, marginTop: 10, textAlign: 'center' },
  resultContainer: { alignItems: 'center', marginTop: 20 },
  switchContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%', marginBottom: 10 },
  switchLabel: { fontSize: 16, fontWeight: 'bold' },
  alertBox: { backgroundColor: '#ff3b30', padding: 12, borderRadius: 8, marginTop: 15, width: '100%' },
  alertText: { color: '#fff', fontWeight: 'bold', textAlign: 'center' },
  map: { width: Dimensions.get('window').width - 40, height: 250, borderRadius: 12, marginTop: 20 },
  themeOption: { marginHorizontal: 8, color: '#007AFF', fontWeight: 'bold' },
  selectedTheme: { textDecorationLine: 'underline' },
});

// 🌞 Tema Claro
const lightTheme = StyleSheet.create({
  container: { backgroundColor: '#f5f5f5' },
  input: { backgroundColor: '#fff', borderColor: '#007AFF', color: '#000' },
  text: { color: '#000' },
});

// 🌙 Tema Oscuro
const darkTheme = StyleSheet.create({
  container: { backgroundColor: '#1e1e1e' },
  input: { backgroundColor: '#333', borderColor: '#555', color: '#fff' },
  text: { color: '#fff' },
});

// 🧼 Tema Minimalista
const minimalTheme = StyleSheet.create({
  container: { backgroundColor: '#ffffff' },
  input: { backgroundColor: '#f0f0f0', borderColor: '#e0e0e0', color: '#333' },
  text: { color: '#333' },
});