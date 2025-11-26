import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { supabase } from '../utils/supabase';

export default function AuthScreen() {
  const [email, setEmail] = useState('demo@example.com');
  const [password, setPassword] = useState('demo123');

  async function signIn() {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) Alert.alert("Login error", error.message);
  }

  async function signUp() {
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) Alert.alert("Signup error", error.message);
    else Alert.alert("Check your email or create user manually.");
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login / Signup</Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        autoCapitalize="none"
        onChangeText={setEmail}
      />

      <TextInput
        style={styles.input}
        placeholder="Password"
        value={password}
        secureTextEntry
        onChangeText={setPassword}
      />

      <TouchableOpacity style={styles.btn} onPress={signIn}>
        <Text style={styles.btnText}>Login</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.btn, styles.btnSecondary]} onPress={signUp}>
        <Text style={styles.btnText}>Sign Up</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, marginTop: 50 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 20 },
  input: {
    borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 10, marginBottom: 10
  },
  btn: {
    backgroundColor: '#333', padding: 12, borderRadius: 8, marginTop: 10
  },
  btnSecondary: { backgroundColor: '#555' },
  btnText: { color: 'white', textAlign: 'center', fontWeight: 'bold' }
});
