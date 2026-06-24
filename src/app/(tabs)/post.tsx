import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  TextInput,
  ScrollView,
  Pressable,
  useColorScheme,
  KeyboardAvoidingView,
  Platform,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Toast } from '@/components/ui/toast';
import { Confetti } from '@/components/ui/confetti';
import { useAppStore, Event } from '@/store/use-app-store';
import { Spacing } from '@/constants/theme';

type EventType = 'Workshop' | 'Conference' | 'Hackathon' | 'Webinar' | 'Meetup' | 'Summit';

export default function PostEventScreen() {
  const router = useRouter();
  const scheme = useColorScheme();
  
  const user = useAppStore((state) => state.user);
  const addEvent = useAppStore((state) => state.addEvent);
  
  const profession = user?.profession || 'Technology';

  // Form Fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [eventType, setEventType] = useState<EventType>('Workshop');
  const [imageUri, setImageUri] = useState<string | null>(null);
  
  // Geolocation states
  const [lat, setLat] = useState<number | undefined>(undefined);
  const [lng, setLng] = useState<number | undefined>(undefined);
  const [resolvingLocation, setResolvingLocation] = useState(false);

  // UI state
  const [loading, setLoading] = useState(false);
  const [confettiActive, setConfettiActive] = useState(false);
  
  // Toast State
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setToastVisible(true);
  };

  // Select header image using Expo ImagePicker
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Camera roll permissions are required to upload event images.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setImageUri(result.assets[0].uri);
    }
  };

  // Get current device GPS coordinates for mapping
  const resolveCurrentCoords = async () => {
    setResolvingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'GPS access is required to pin coordinates.');
        setResolvingLocation(false);
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      setLat(position.coords.latitude);
      setLng(position.coords.longitude);
      
      // Attempt geocoding to prefill city location
      const geocode = await Location.reverseGeocodeAsync({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });
      if (geocode && geocode.length > 0) {
        const place = geocode[0];
        const formattedLoc = `${place.city || place.subregion || ''}, ${place.region || place.country || ''}`;
        setLocation(formattedLoc);
      }
      
      showToast('Pinned current location coords');
    } catch (e) {
      console.log('Error resolving coordinates:', e);
      // Fallback mocks
      setLat(37.77);
      setLng(-122.41);
      setLocation('San Francisco, CA (Simulated)');
      showToast('Pinned coordinates (Simulated)');
    } finally {
      setResolvingLocation(false);
    }
  };

  const handlePublish = async () => {
    if (!title || !description || !location) {
      Alert.alert('Incomplete Form', 'Please fill in the title, description, and location.');
      return;
    }

    setLoading(true);

    // Create event object
    const newEvent: Event = {
      id: `e-user-${Date.now()}`,
      title,
      description,
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // defaults to 7 days out
      location,
      type: eventType,
      imageUrl: imageUri || undefined,
      profession,
      postedBy: user?.name || 'Anonymous User',
      attendeesCount: 1, // Posted user automatically attending
      lat,
      lng,
    };

    // Simulate database write
    await new Promise((resolve) => setTimeout(resolve, 800));

    // Save to Zustand
    addEvent(newEvent);

    setLoading(false);
    showToast('🎉 Event Published Successfully!');
    setConfettiActive(true);

    // Wait for confetti animation to play before routing
    setTimeout(() => {
      // Clear forms
      setTitle('');
      setDescription('');
      setLocation('');
      setImageUri(null);
      setLat(undefined);
      setLng(undefined);
      setConfettiActive(false);

      // Redirect back to Events feed
      router.replace('/(tabs)/events');
    }, 2800);
  };

  const isDark = scheme === 'dark';
  const inputBgColor = isDark ? '#1E293B' : '#FFFFFF';
  const borderDefaultColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#0B0E17' : '#F5F7FF' }]}>
      <Toast visible={toastVisible} message={toastMsg} onDismiss={() => setToastVisible(false)} />
      <Confetti active={confettiActive} />

      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardView}
        >
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            {/* Header */}
            <View style={styles.header}>
              <ThemedText style={styles.title} type="subtitle">
                Publish Event
              </ThemedText>
              <ThemedText style={styles.subtitle} type="small" themeColor="textSecondary">
                Organize a meetup or workshop for the {profession} group.
              </ThemedText>
            </View>

            {/* Form */}
            <View style={styles.form}>
              
              {/* Event Graphic Picker */}
              <Pressable
                style={({ pressed }) => [
                  styles.imagePicker,
                  {
                    backgroundColor: inputBgColor,
                    borderColor: borderDefaultColor,
                  },
                  pressed && styles.pressed,
                ]}
                onPress={pickImage}
              >
                {imageUri ? (
                  <Image source={{ uri: imageUri }} style={styles.selectedImage} />
                ) : (
                  <View style={styles.imagePickerPlaceholder}>
                    <SymbolView name="photo" tintColor="#6366F1" size={26} />
                    <ThemedText type="smallBold" themeColor="textSecondary">
                      Add Event Banner Graphic
                    </ThemedText>
                  </View>
                )}
              </Pressable>

              {/* Title Field */}
              <View style={styles.inputGroup}>
                <ThemedText style={styles.label} type="smallBold" themeColor="textSecondary">
                  Event Title
                </ThemedText>
                <TextInput
                  style={[styles.input, { backgroundColor: inputBgColor, borderColor: borderDefaultColor, color: isDark ? '#FFFFFF' : '#000000' }]}
                  placeholder="e.g. AI-driven medical charts workshop"
                  placeholderTextColor={isDark ? '#4B5563' : '#9CA3AF'}
                  value={title}
                  onChangeText={setTitle}
                />
              </View>

              {/* Description Field */}
              <View style={styles.inputGroup}>
                <ThemedText style={styles.label} type="smallBold" themeColor="textSecondary">
                  Description
                </ThemedText>
                <TextInput
                  style={[
                    styles.input,
                    styles.textArea,
                    { backgroundColor: inputBgColor, borderColor: borderDefaultColor, color: isDark ? '#FFFFFF' : '#000000' },
                  ]}
                  placeholder="Detail what subjects will be discussed, prerequisites, etc."
                  placeholderTextColor={isDark ? '#4B5563' : '#9CA3AF'}
                  value={description}
                  onChangeText={setDescription}
                  multiline
                  numberOfLines={4}
                />
              </View>

              {/* Location Input and GPS Sync */}
              <View style={styles.inputGroup}>
                <ThemedText style={styles.label} type="smallBold" themeColor="textSecondary">
                  Venue / Location
                </ThemedText>
                <View style={styles.locationRow}>
                  <TextInput
                    style={[
                      styles.input,
                      styles.locationInput,
                      { backgroundColor: inputBgColor, borderColor: borderDefaultColor, color: isDark ? '#FFFFFF' : '#000000' },
                    ]}
                    placeholder="e.g. MIT Hall, Boston or Zoom"
                    placeholderTextColor={isDark ? '#4B5563' : '#9CA3AF'}
                    value={location}
                    onChangeText={setLocation}
                  />
                  <Pressable
                    style={({ pressed }) => [
                      styles.gpsButton,
                      { backgroundColor: isDark ? '#1E293B' : '#E2E8F0' },
                      pressed && styles.pressed,
                    ]}
                    onPress={resolveCurrentCoords}
                    disabled={resolvingLocation}
                  >
                    {resolvingLocation ? (
                      <ActivityIndicator size="small" color="#6366F1" />
                    ) : (
                      <SymbolView name="location" tintColor="#6366F1" size={16} />
                    )}
                  </Pressable>
                </View>
                {lat && lng && (
                  <ThemedText type="code" style={styles.coordinatesText} themeColor="textSecondary">
                    Pinned: ({lat.toFixed(4)}, {lng.toFixed(4)})
                  </ThemedText>
                )}
              </View>

              {/* Event Type Grid Select */}
              <View style={styles.inputGroup}>
                <ThemedText style={styles.label} type="smallBold" themeColor="textSecondary">
                  Event Category
                </ThemedText>
                <View style={styles.categoryGrid}>
                  {(['Workshop', 'Conference', 'Hackathon', 'Webinar', 'Meetup', 'Summit'] as EventType[]).map((type) => (
                    <Pressable
                      key={type}
                      style={[
                        styles.categoryChip,
                        {
                          backgroundColor: eventType === type ? '#6366F1' : inputBgColor,
                          borderColor: borderDefaultColor,
                        },
                      ]}
                      onPress={() => setEventType(type)}
                    >
                      <ThemedText
                        type="code"
                        style={[
                          styles.categoryChipText,
                          eventType === type && { color: '#FFFFFF' },
                        ]}
                      >
                        {type}
                      </ThemedText>
                    </Pressable>
                  ))}
                </View>
              </View>

              {/* Submit Button */}
              <Pressable
                style={({ pressed }) => [
                  styles.publishButton,
                  { backgroundColor: '#6366F1' },
                  pressed && styles.pressed,
                ]}
                onPress={handlePublish}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <ThemedText style={styles.publishText} type="smallBold">
                    Publish Event
                  </ThemedText>
                )}
              </Pressable>

            </View>
            <View style={{ height: 100 }} />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },
  safeArea: {
    flex: 1,
    width: '100%',
    maxWidth: 600,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
  },
  header: {
    marginBottom: Spacing.four,
    gap: Spacing.one,
  },
  title: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 26,
    lineHeight: 32,
  },
  subtitle: {
    fontFamily: 'Sora_400Regular',
    marginTop: 2,
  },
  form: {
    gap: Spacing.three,
  },
  imagePicker: {
    height: 160,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  imagePickerPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.two,
  },
  selectedImage: {
    width: '100%',
    height: '100%',
  },
  inputGroup: {
    gap: Spacing.one,
  },
  label: {
    fontSize: 12,
    fontFamily: 'Sora_600SemiBold',
  },
  input: {
    height: 48,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    fontFamily: 'Sora_400Regular',
    fontSize: 14,
  },
  textArea: {
    height: 100,
    paddingVertical: Spacing.two,
    textAlignVertical: 'top',
  },
  locationRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  locationInput: {
    flex: 1,
  },
  gpsButton: {
    width: 48,
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  coordinatesText: {
    fontSize: 10,
    marginTop: 2,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
    marginTop: 2,
  },
  categoryChip: {
    paddingVertical: Spacing.one + 2,
    paddingHorizontal: Spacing.three,
    borderRadius: 6,
    borderWidth: 1,
  },
  categoryChipText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  publishButton: {
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.four,
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  publishText: {
    color: '#FFFFFF',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 15,
  },
  pressed: {
    opacity: 0.8,
  },
});
