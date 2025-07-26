import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

export default function Logo({ size = 100, showText = true }) {
  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {/* Logo image */}
      <Image 
        source={require('../assets/images/logo.png')}
        style={[styles.logoImage, { width: size, height: size }]}
        resizeMode="contain"
      />
      
      {/* App name */}
      {showText && (
        <Text style={[styles.appName, { fontSize: size * 0.15 }]}>
          Reciper
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImage: {
    borderRadius: 50,
  },
  appName: {
    marginTop: 10,
    fontWeight: '600',
    color: '#2D3748',
    fontFamily: 'Poppins-SemiBold',
  },
}); 