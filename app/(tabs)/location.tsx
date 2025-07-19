import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import React, { useState } from 'react';
import {
    Alert,
    Dimensions,
    Linking,
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';

const { width } = Dimensions.get('window');

export default function LocationPicker() {
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [address, setAddress] = useState<string | null>(null);

  const useCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission denied', 'Allow location to use this feature.');
        return;
      }

      const loc = await Location.getCurrentPositionAsync({});
      const coords = {
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      };
      setLocation(coords);

      // Reverse geocode to get city and region
      const [place] = await Location.reverseGeocodeAsync(coords);
      if (place) {
        const cityState = [place.city, place.region].filter(Boolean).join(', ');
        setAddress(cityState || 'Unknown location');
      } else {
        setAddress('Unknown location');
      }
    } catch (e) {
      Alert.alert('Error', 'Could not get location.');
    }
  };

  const openNativeMaps = () => {
    if (!location) {
      Alert.alert('Location not set', 'Please select or use your current location first.');
      return;
    }
    const url = Platform.select({
      ios: `maps://maps.apple.com/?ll=${location.latitude},${location.longitude}`,
      android: `geo:${location.latitude},${location.longitude}`,
    });
    Linking.openURL(url!);
  };

  return (
    <View style={styles.container}>
      {/* Label that updates after location is picked */}
      <Text style={styles.label}>{address || 'Location'}</Text>

      <MapView
        style={styles.map}
        region={
          location
            ? {
                latitude: location.latitude,
                longitude: location.longitude,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              }
            : {
                latitude: 37.78825,
                longitude: -122.4324,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              }
        }
      >
        {location && <Marker coordinate={location} />}
      </MapView>

      <View style={styles.buttons}>
        <TouchableOpacity style={styles.button} onPress={useCurrentLocation}>
          <Ionicons name="location-outline" size={20} color="#007AFF" />
          <Text style={styles.buttonText}>Use My Location</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={openNativeMaps}>
          <Ionicons name="map-outline" size={20} color="#007AFF" />
          <Text style={styles.buttonText}>Change Location</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 16, alignItems: 'center' },
  label: {
    fontWeight: '600',
    fontSize: 18,
    marginBottom: 8,
    color: '#007AFF',
  },
  map: {
    width: width * 0.8,
    height: 200,
    borderRadius: 8,
    backgroundColor: '#eee',
    alignSelf: 'center',
  },
  buttons: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 12,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: '#007AFF',
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginHorizontal: 6,
  },
  buttonText: {
    color: '#007AFF',
    marginLeft: 6,
    fontWeight: '600',
  },
});
