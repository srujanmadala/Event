import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function App() {
  console.log('App is rendering...');
  
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Hello! App is working!</Text>
      <Text style={styles.subtext}>If you see this, the app loaded successfully.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#5C6BC0',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  text: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtext: {
    fontSize: 16,
    color: 'white',
    textAlign: 'center',
  },
});
