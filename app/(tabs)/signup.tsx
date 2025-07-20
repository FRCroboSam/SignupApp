import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import * as Location from 'expo-location';
import 'react-native-get-random-values';
import sanitizeHtml from 'sanitize-html';
import { v4 as uuidv4 } from 'uuid';
import { supabase } from './supabaseClient';

const clean = (s: string | null | undefined) =>
  s ? sanitizeHtml(s.trim(), { allowedTags: [], allowedAttributes: {} }) : null;

import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Easing,
  ImageBackground,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';

import PhoneInputComponent, { PhoneInputRef } from './phone_input';

function debounce<T extends (...args: any[]) => void>(func: T, wait: number) {
  let timeout: number;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export default function Signup() {
  const [step, setStep] = useState(0);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [age, setAge] = useState('');
  const [sport, setSport] = useState('');
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const ignoreNextSearchRef = useRef(false);
  const phoneInputRef = useRef<PhoneInputRef>(null);

  const [parentEmail, setParentEmail] = useState('');
  const [parentPhone, setParentPhone] = useState('');

  const formatAddressDisplay = (addressObj: any) => {
    const city = addressObj.city || addressObj.town || addressObj.village || addressObj.hamlet || '';
    const state = addressObj.state || addressObj.region || addressObj.administrativeArea || '';
    const country = addressObj.country || '';
    return [city, state, country].filter(Boolean).join(', ');
  };

  const debouncedSearch = useRef(
    debounce(async (text: string) => {
      if (text.length < 3) {
        setSearchResults([]);
        return;
      }
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(text)}&addressdetails=1&limit=5`
        );
        const data = await res.json();
        setSearchResults(data);
      } catch {
        setSearchResults([]);
      }
    }, 300)
  ).current;

  useEffect(() => {
    if (ignoreNextSearchRef.current) {
      ignoreNextSearchRef.current = false;
      return;
    }
    debouncedSearch(searchQuery);
  }, [searchQuery]);

  const onSelectSearchResult = (item: any) => {
    const lat = parseFloat(item.lat);
    const lon = parseFloat(item.lon);
    setLocation({ latitude: lat, longitude: lon });
    const formatted = formatAddressDisplay(item.address || {});
    setAddress(formatted || item.display_name || 'Unknown');
    ignoreNextSearchRef.current = true;
    setSearchQuery(formatted);
    setSearchResults([]);
  };

  const useCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return Alert.alert('Permission denied');
      const loc = await Location.getCurrentPositionAsync({});
      const coords = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
      setLocation(coords);
      const [place] = await Location.reverseGeocodeAsync(coords);
      const formatted = formatAddressDisplay(place);
      setAddress(formatted || 'Unknown');
      ignoreNextSearchRef.current = true;
      setSearchQuery(formatted);
    } catch {
      Alert.alert('Error fetching location');
    }
  };

  const handleNext = () => {
    if (step === 0) {
      if (!email || !/\S+@\S+\.\S+/.test(email)) return Alert.alert('Valid email required');
      if (!firstName || !lastName) return Alert.alert('Name required');
    }

    if (step === 1) {
      const isValidPhone = phoneInputRef.current?.isValidNumber();
      if (!isValidPhone) return Alert.alert('Valid phone number required');
      const number = phoneInputRef.current?.getNumber?.();
      if (number) setPhoneNumber(number);
    }

    if (step === 2) {
      const ageNumber = Number(age);
      if (!age || isNaN(ageNumber) || ageNumber <= 0) return Alert.alert('Valid age required');
      if (!sport) return Alert.alert('Sport required');
      if (ageNumber < 18) {
        if (!parentEmail || !/\S+@\S+\.\S+/.test(parentEmail)) return Alert.alert('Valid parent email required');
        if (!parentPhone || parentPhone.length < 5) return Alert.alert('Valid parent phone number required');
      }
    }

    setStep((prev) => prev + 1);
  };

  const handleBack = () => setStep((prev) => Math.max(0, prev - 1));

  const handleSubmit = async () => {
    if (!location) return Alert.alert('Please select your location');
    const ageNumber = Number(age);
    const dataToInsert = {
      email: clean(email),
      uuid: uuidv4(),
      first_name: clean(firstName),
      last_name: clean(lastName),
      phone_number: clean(phoneNumber),
      age: ageNumber || null,
      sport: clean(sport),
      address: clean(address),
      parent_email: ageNumber < 18 ? clean(parentEmail) : null,
      parent_phone: ageNumber < 18 ? clean(parentPhone) : null,
      // location: location ? `POINT(${location.longitude} ${location.latitude})` : null,
      created_at: new Date().toISOString(),
    };


    try {
      const { data, error } = await supabase.from('User_Signups').insert([dataToInsert]);
      console.log(data)
      if (error) {
        Alert.alert('Error', error.message);
        return;
      }
      setStep(4);
    } catch (err) {
      Alert.alert('Error', 'Failed to submit signup');
    }
  };

  // Animation setup
  const animation = useRef(new Animated.Value(0)).current;
  const buttonOpacity = useRef(new Animated.Value(0)).current;
  const [displayStep, setDisplayStep] = useState(step);
  const isInitialMount = useRef(true);

  useEffect(() => {
    if (isInitialMount.current) {
      animation.setValue(1);
      Animated.timing(animation, {
        toValue: 0,
        duration: 300,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start(() => {
        isInitialMount.current = false;
      });

      setDisplayStep(step);

      Animated.timing(buttonOpacity, {
        toValue: 1,
        duration: 300,
        delay: 400,
        useNativeDriver: true,
      }).start();

    } else {
      Animated.timing(animation, {
        toValue: 1,
        duration: 300,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start(() => {
        setDisplayStep(step);
        animation.setValue(1);

        setTimeout(() => {
          Animated.timing(animation, {
            toValue: 0,
            duration: 300,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }).start();
        }, 250);
      });

      Animated.sequence([
        Animated.timing(buttonOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(buttonOpacity, {
          toValue: 1,
          duration: 300,
          delay: 400,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [step]);

  const opacity = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0],
  });

  const translateX = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -50],
  });

  const renderStep = (currentStep = displayStep) => {
    switch (currentStep) {
      case 0:
        return (
          <>
            <Text style={styles.label}>First Name</Text>
            <TextInput
              style={styles.input}
              value={firstName}
              onChangeText={setFirstName}
              placeholder="Enter First Name"
              placeholderTextColor="#aaa"
            />
            <Text style={styles.label}>Last Name</Text>
            <TextInput
              style={styles.input}
              value={lastName}
              onChangeText={setLastName}
              placeholder="Enter Last Name"
              placeholderTextColor="#aaa"
            />
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="Enter Email"
              placeholderTextColor="#aaa"
            />
          </>
        );
      case 1:
        return (
          <>
            <Text style={styles.label}>Phone Number</Text>
            <PhoneInputComponent ref={phoneInputRef} onChangeFormattedText={setPhoneNumber} />
          </>
        );
      case 2:
        return (
          <>
            <Text style={styles.label}>Age</Text>
            <TextInput
              style={styles.input}
              value={age}
              onChangeText={setAge}
              keyboardType="numeric"
              placeholder="Enter Age"
              placeholderTextColor="#aaa"
            />
            <Text style={styles.label}>Sport</Text>
            <TextInput
              style={styles.input}
              value={sport}
              onChangeText={setSport}
              placeholder="Enter Sport"
              placeholderTextColor="#aaa"
            />
            {Number(age) < 18 && (
              <>
                <Text style={styles.label}>Parent Email</Text>
                <TextInput
                  style={styles.input}
                  value={parentEmail}
                  onChangeText={setParentEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholder="Enter Parent Email"
                  placeholderTextColor="#aaa"
                />
                <Text style={styles.label}>Parent Phone</Text>
                <TextInput
                  style={styles.input}
                  value={parentPhone}
                  onChangeText={setParentPhone}
                  keyboardType="phone-pad"
                  placeholder="Enter Parent Phone"
                  placeholderTextColor="#aaa"
                />
              </>
            )}
          </>
        );
      case 3:
        return (
          <>
            <TouchableOpacity onPress={useCurrentLocation} style={styles.button}>
              <Ionicons name="location-outline" size={20} color="#007AFF" />
              <Text style={styles.buttonText}>Use My Location</Text>
            </TouchableOpacity>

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
                      latitude: 37.7749,
                      longitude: -122.4194,
                      latitudeDelta: 10,
                      longitudeDelta: 10,
                    }
              }
            >
              {location && <Marker coordinate={location} />}
            </MapView>

            <Text style={styles.label}>Search Location</Text>
            <TextInput
              style={styles.input}
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Type location"
              placeholderTextColor="#aaa"
            />

            {searchResults.length > 0 && (
              <ScrollView style={styles.autocompleteContainer} keyboardShouldPersistTaps="always">
                {searchResults.map((item, index) => {
                  const formatted = formatAddressDisplay(item.address || {});
                  return (
                    <TouchableOpacity
                      key={item.place_id}
                      style={[
                        styles.autocompleteItem,
                        index !== searchResults.length - 1 && styles.autocompleteItemDivider,
                      ]}
                      onPress={() => {
                        Keyboard.dismiss();
                        requestAnimationFrame(() => {
                          onSelectSearchResult(item);
                        });
                      }}
                    >
                      <Text style={{ color: '#333' }}>{formatted || item.display_name}</Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}

            <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
              <Text style={styles.submitButtonText}>Submit</Text>
            </TouchableOpacity>
          </>
        );
      case 4:
        return (
          <View style={styles.thankYouContainer}>
            <Text style={[styles.label, styles.thankYouTitle]}>Thank you!</Text>
            <Text style={[styles.label, styles.thankYouMessage]}>
              Keep an eye out for updates in your email.
            </Text>
          </View>
        );
      default:
        return null;
    }
  };

  return (
    <ImageBackground
      source={require('../../assets/images/background.jpg')}
      style={{ flex: 1 }}
      resizeMode="cover"
    >
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="always">
          <View style={styles.spacer} />
          <Animated.View style={{ opacity, transform: [{ translateX }] }}>
            {renderStep()}
          </Animated.View>
          {step !== 4 && (
            <Animated.View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                marginTop: 24,
                opacity: buttonOpacity,
              }}
            >
              {step > 0 && (
                <TouchableOpacity onPress={handleBack} style={styles.button}>
                  <Text style={styles.buttonText}>Back</Text>
                </TouchableOpacity>
              )}
              {step < 3 && (
                <TouchableOpacity onPress={handleNext} style={styles.button}>
                  <Text style={styles.buttonText}>Next</Text>
                </TouchableOpacity>
              )}
            </Animated.View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 24,
    paddingVertical: 40,
    flexGrow: 1,
  },
  spacer: {
    height: Constants.statusBarHeight + 20,
  },
  label: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    color: '#fff',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    fontSize: 17,
    backgroundColor: '#fff',
    color: '#333',
    marginBottom: 18,
  },
  map: {
    marginTop: 12,
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginBottom: 12,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#007AFF',
    borderRadius: 25,
    backgroundColor: '#f0f8ff',
  },
  buttonText: {
    color: '#007AFF',
    fontWeight: '600',
    marginLeft: 6,
  },
  autocompleteContainer: {
    maxHeight: 200,
    marginTop: 4,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    backgroundColor: '#fff',
  },
  autocompleteItem: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#fff',
  },
  autocompleteItemDivider: {
    borderBottomColor: '#ddd',
    borderBottomWidth: 1,
  },
  submitButton: {
    marginTop: 24,
    padding: 14,
    backgroundColor: '#007AFF',
    borderRadius: 10,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  thankYouContainer: {
    alignItems: 'center',
    marginTop: 100,
    paddingHorizontal: 20,
  },
  thankYouTitle: {
    fontSize: 24,
    marginBottom: 20,
    textAlign: 'center',
  },
  thankYouMessage: {
    fontSize: 18,
    textAlign: 'center',
    color: '#fff',
  },
});
