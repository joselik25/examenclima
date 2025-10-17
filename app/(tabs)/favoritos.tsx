import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

export default function FavoritosScreen() {
  const [favorites, setFavorites] = useState([]);

  const loadFavorites = async () => {
    try {
      const stored = await AsyncStorage.getItem('favorites');
      setFavorites(stored ? JSON.parse(stored) : []);
    } catch (err) {
      console.log('Error al cargar favoritos', err);
    }
  };

  const removeFavorite = async (cityName: string) => {
  Alert.alert('Eliminar', `¿Deseas eliminar ${cityName} de favoritos?`, [
    { text: 'Cancelar', style: 'cancel' },
    {
      text: 'Eliminar',
      style: 'destructive',
      onPress: async () => {
        const updated = favorites.filter((c: string) => c !== cityName);
        setFavorites(updated);
        await AsyncStorage.setItem('favorites', JSON.stringify(updated));
      },
    },
  ]);
};


  useEffect(() => {
    loadFavorites();
  }, []);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>⭐ Favoritos</Text>
      {favorites.length === 0 ? (
        <Text style={styles.empty}>No hay ciudades favoritas.</Text>
      ) : (
        favorites.map((city) => (
          <View key={city} style={styles.card}>
            <Text style={styles.city}>{city}</Text>
            <TouchableOpacity onPress={() => removeFavorite(city)}>
              <Ionicons name="trash" size={24} color="red" />
            </TouchableOpacity>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  empty: { fontSize: 16, color: '#555', textAlign: 'center', marginTop: 50 },
  card: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  city: { fontSize: 18, fontWeight: 'bold' },
});
