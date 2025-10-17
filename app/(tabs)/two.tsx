import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
export default function InfoScreen() {
 return (
 <ScrollView style={styles.container}>
 <View style={styles.card}>
 <Text style={styles.title}>🌤️ App del Clima</Text>
 <Text style={styles.description}>
 Aplicación desarrollada con React Native y Expo que muestra
 el clima actual basado en tu ubicación geográfica.
 </Text>

 <Text style={styles.sectionTitle}>Características</Text>
 <Text style={styles.feature}>• Clima en tiempo real</Text>
 <Text style={styles.feature}>• Geolocalización automática</Text>
 <Text style={styles.feature}>• Interfaz moderna y responsive</Text>

 <Text style={styles.feature}>• Actualización con pull-to-refresh
</Text>

 <Text style={styles.sectionTitle}>Tecnologías</Text>
 <Text style={styles.tech}>React Native, Expo, OpenWeatherMap API
</Text>
 </View>
 </ScrollView>
 );
}
const styles = StyleSheet.create({
 container: { flex: 1, backgroundColor: '#f5f5f5' },
 card: {
 backgroundColor: 'white',
 margin: 20,
 padding: 20,
 borderRadius: 10,
 shadowColor: '#000',
 shadowOffset: { width: 0, height: 2 },
 shadowOpacity: 0.1,
 shadowRadius: 4,
 elevation: 3
 },
 title: { fontSize: 24, fontWeight: 'bold', marginBottom: 15 },
 description: { fontSize: 16, lineHeight: 24, marginBottom: 20 },
 sectionTitle: { fontSize: 18, fontWeight: 'bold', marginTop: 15, marginBottom: 10 },

 feature: { fontSize: 16, marginBottom: 5 },
 tech: { fontSize: 16, fontStyle: 'italic' }
});