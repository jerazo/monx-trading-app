import React, { useState, useEffect } from 'react';
import { View, Text, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api } from '../api';
import { useAuth } from '../auth/AuthContext';
import * as WebBrowser from 'expo-web-browser';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as AuthSession from 'expo-auth-session';
import Constants from 'expo-constants';
import { Colors } from '../design/colors';
import { Typography } from '../design/typography';
import { Spacing } from '../design/spacing';
import { HIG } from '../design';
import { Button } from '../components/Button';
import { TextInput } from '../components/TextInput';
import { tw } from '../tw';

WebBrowser.maybeCompleteAuthSession();

export default function AccountScreen() {
  const { token, setToken } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [appleAvailable, setAppleAvailable] = useState(false);

  useEffect(() => {
    AppleAuthentication.isAvailableAsync().then(setAppleAvailable).catch(() => setAppleAvailable(false));
  }, []);

  const submit = async () => {
    try {
      if (mode === 'register') {
        const res = await api.post('/auth/register', { email, password, name });
        setToken(res.data.token);
        Alert.alert('Registered');
      } else {
        const res = await api.post('/auth/login', { email, password });
        setToken(res.data.token);
        Alert.alert('Logged in');
      }
    } catch (e: any) {
      Alert.alert('Error', e.message);
    }
  };

  const googleLogin = async () => {
    try {
      const clientId = String(Constants.expoConfig?.extra?.googleClientId || '');
      if (!clientId) throw new Error('Missing googleClientId in app.json extra');
      const redirectUri = AuthSession.makeRedirectUri();
      const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?response_type=id_token&client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=openid%20email%20profile&nonce=${Date.now()}`;
      const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUri);
      if (result.type !== 'success' || !result.url) return;
      const fragment = result.url.split('#')[1] || '';
      const fragmentParams = new URLSearchParams(fragment);
      const idToken = fragmentParams.get('id_token');
      if (!idToken) return;
      const res = await api.post('/auth/sso', { provider: 'GOOGLE', idToken });
      setToken(res.data.token);
    } catch (e: any) {
      Alert.alert('Google Login Error', e.message);
    }
  };

  const appleLogin = async () => {
    try {
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });
      if (!credential.identityToken) return;
      const res = await api.post('/auth/sso', {
        provider: 'APPLE',
        idToken: credential.identityToken,
        name: credential.fullName ? `${credential.fullName.givenName ?? ''} ${credential.fullName.familyName ?? ''}`.trim() : undefined,
        email: credential.email ?? undefined,
      });
      setToken(res.data.token);
    } catch (e: any) {
      if ((e as any).code === 'ERR_REQUEST_CANCELED') return;
      Alert.alert('Apple Login Error', (e as Error).message);
    }
  };

  const fbLogin = async () => {
    Alert.alert('Facebook', 'Configure Facebook OAuth and pass idToken to backend.');
  };
  const xLogin = async () => {
    Alert.alert('X', 'Configure X OAuth and pass idToken to backend.');
  };

  if (token) {
    return (
      <SafeAreaView style={HIG.containers.screen}>
        <ScrollView style={tw`flex-1`} contentInsetAdjustmentBehavior="automatic">
          <View style={tw`p-4`}>
            <Text style={[HIG.text.title, tw`mb-6`]}>Account</Text>
            
            <View style={[HIG.containers.card, tw`mb-6`]}>
              <Text style={[HIG.text.headline, tw`mb-2`]}>Welcome back!</Text>
              <Text style={[HIG.text.secondary, tw`mb-4`]}>You are successfully logged in.</Text>
              <Text numberOfLines={1} style={[HIG.text.caption, tw`mb-4`]}>
                Token: {token.slice(0, 20)}...
              </Text>
              <Button 
                title="Sign Out" 
                onPress={() => setToken(undefined)} 
                variant="destructive"
                fullWidth
              />
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={HIG.containers.screen}>
      <ScrollView style={tw`flex-1`} contentInsetAdjustmentBehavior="automatic">
        <View style={tw`p-4`}>
          <Text style={[HIG.text.title, tw`mb-6`]}>Welcome</Text>

          {/* Mode Toggle */}
          <View style={[tw`flex-row mb-6`, { gap: Spacing.sm }]}>
            <Button
              title="Sign In"
              onPress={() => setMode('login')}
              variant={mode === 'login' ? 'primary' : 'secondary'}
              size="medium"
            />
            <Button
              title="Sign Up"
              onPress={() => setMode('register')}
              variant={mode === 'register' ? 'primary' : 'secondary'}
              size="medium"
            />
          </View>

          {/* Form Section */}
          <View style={[HIG.containers.card, tw`mb-6`]}>
            {mode === 'register' && (
              <View style={tw`mb-4`}>
                <TextInput
                  label="Full Name"
                  placeholder="Enter your full name"
                  value={name}
                  onChangeText={setName}
                  autoCapitalize="words"
                  textContentType="name"
                />
              </View>
            )}

            <View style={tw`mb-4`}>
              <TextInput
                label="Email"
                placeholder="Enter your email"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                textContentType="emailAddress"
                autoComplete="email"
              />
            </View>

            <View style={tw`mb-6`}>
              <TextInput
                label="Password"
                placeholder="Enter your password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                textContentType="password"
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
              />
            </View>

            <Button
              title={mode === 'register' ? 'Create Account' : 'Sign In'}
              onPress={submit}
              fullWidth
            />
          </View>

          {/* SSO Section */}
          <View style={tw`mb-6`}>
            <Text style={[HIG.text.headline, tw`text-center mb-4`]}>Or continue with</Text>
            
            <View style={[tw`gap-3`]}>
              <Button
                title="Continue with Google"
                onPress={googleLogin}
                variant="secondary"
                fullWidth
              />
              
              {appleAvailable && (
                <AppleAuthentication.AppleAuthenticationButton
                  buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
                  buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
                  cornerRadius={Spacing.radius.md}
                  style={{ width: '100%', height: Spacing.button.minHeight }}
                  onPress={appleLogin}
                />
              )}
              
              <View style={[tw`flex-row gap-3`]}>
                <Button
                  title="Facebook"
                  onPress={fbLogin}
                  variant="secondary"
                  fullWidth
                />
                <Button
                  title="X"
                  onPress={xLogin}
                  variant="secondary"
                  fullWidth
                />
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
