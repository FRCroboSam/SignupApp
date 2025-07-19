import { useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import * as SystemUI from 'expo-system-ui';
import React, { useCallback, useEffect, useRef } from 'react';
import {
  Animated,
  Dimensions,
  ImageBackground,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

SplashScreen.preventAutoHideAsync(); // <--- ⛔ Prevent splash from auto-hiding

export default function HomeScreen() {
  const router = useRouter();
  const { height: screenHeight } = Dimensions.get('window');

  const logoOpacity = useRef(new Animated.Value(0)).current;
  const buttonOpacity = useRef(new Animated.Value(0)).current;

  const prepareApp = useCallback(async () => {
    await SystemUI.setBackgroundColorAsync('#000000'); // Set nav/status bar
    // You can add any async loading here too if needed
    await SplashScreen.hideAsync(); // ✅ Hide only when ready
  }, []);

  useEffect(() => {
    prepareApp();

    Animated.timing(logoOpacity, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();

    Animated.timing(buttonOpacity, {
      toValue: 1,
      duration: 500,
      delay: 100,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <ImageBackground
      source={require('@/assets/images/background.jpg')}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={styles.container}>
        <Animated.Image
          source={require('@/assets/images/logo.png')}
          style={{
            position: 'absolute',
            top: (screenHeight / 2) - 200 - 50,
            width: '200%',
            height: 400,
            alignSelf: 'center',
            opacity: logoOpacity,
          }}
          resizeMode="contain"
        />

        <Animated.View style={[styles.signupButtonContainer, { opacity: buttonOpacity }]}>
          <TouchableOpacity
            style={styles.signupButton}
            onPress={() => {
              router.push('/signup');
            }}
          >
            <Text style={styles.signupButtonText}>Sign Up</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1 },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  signupButtonContainer: {
    position: 'absolute',
    bottom: 100,
  },
  signupButton: {
    backgroundColor: '#1E90FF',
    paddingVertical: 14,
    paddingHorizontal: 60,
    borderRadius: 30,
  },
  signupButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
});
