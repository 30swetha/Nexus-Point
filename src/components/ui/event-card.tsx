import React from 'react';
import { StyleSheet, Pressable, View, Alert, Platform, useColorScheme, Linking } from 'react-native';
import { SymbolView } from 'expo-symbols';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
} from 'react-native-reanimated';

import { ThemedText } from '../themed-text';
import { ThemedView } from '../themed-view';
import { Event } from '@/store/use-app-store';
import { Spacing } from '@/constants/theme';

interface EventCardProps {
  event: Event;
  isRSVPd: boolean;
  onToggleRSVP: () => void;
  onShowToast: (msg: string, type: 'success' | 'error') => void;
}

export function EventCard({ event, isRSVPd, onToggleRSVP, onShowToast }: EventCardProps) {
  const scheme = useColorScheme();
  const scale = useSharedValue(1);

  // Animated scale bounce for RSVP press
  const rsvpAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  const handleRSVP = () => {
    scale.value = withSequence(
      withSpring(1.2, { damping: 5, stiffness: 200 }),
      withSpring(1, { damping: 10, stiffness: 100 })
    );
    onToggleRSVP();
    onShowToast(
      isRSVPd ? 'RSVP Cancelled' : `RSVP Confirmed for ${event.title}!`,
      'success'
    );
  };

  const addToCalendar = async () => {
    const eventStartDate = new Date(event.date);
    const eventEndDate = new Date(eventStartDate.getTime() + 60 * 60 * 1000); // 1 hour duration

    // Format date as YYYYMMDDTHHmmSSZ in UTC
    const formatCalDate = (date: Date) => {
      return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    };

    const startStr = formatCalDate(eventStartDate);
    const endStr = formatCalDate(eventEndDate);

    // Prefilled Google Calendar link that works on iOS, Android, and Web
    const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE` +
      `&text=${encodeURIComponent(event.title)}` +
      `&dates=${startStr}/${endStr}` +
      `&details=${encodeURIComponent(event.description)}` +
      `&location=${encodeURIComponent(event.location)}`;

    try {
      await Linking.openURL(googleCalendarUrl);
      onShowToast('Opening Calendar...', 'success');
    } catch (error) {
      console.log('Error opening calendar link:', error);
      Alert.alert('Calendar Error', 'Could not open Google Calendar on this device.');
    }
  };

  // Format Date beautifully
  const formatEventDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (e) {
      return dateStr;
    }
  };

  const actualAttendees = event.attendeesCount + (isRSVPd ? 1 : 0);

  return (
    <ThemedView type="backgroundElement" style={styles.card}>
      <View style={styles.badgeRow}>
        <View style={[styles.typeBadge, { backgroundColor: '#6366F1' }]}>
          <ThemedText style={styles.badgeText} type="code">
            {event.type}
          </ThemedText>
        </View>
        <ThemedText type="code" style={styles.attendeeCount} themeColor="textSecondary">
          👥 {actualAttendees} attending
        </ThemedText>
      </View>

      <ThemedText type="smallBold" style={styles.title}>
        {event.title}
      </ThemedText>

      <ThemedText style={styles.date} type="small" themeColor="textSecondary">
        📅 {formatEventDate(event.date)}
      </ThemedText>

      <ThemedText style={styles.location} type="small" themeColor="textSecondary">
        📍 {event.location}
      </ThemedText>

      <ThemedText style={styles.description} type="small">
        {event.description}
      </ThemedText>

      <View style={styles.footer}>
        <Animated.View style={rsvpAnimatedStyle}>
          <Pressable
            style={({ pressed }) => [
              styles.rsvpButton,
              isRSVPd ? styles.rsvpActive : { backgroundColor: '#6366F1' },
              pressed && styles.pressed,
            ]}
            onPress={handleRSVP}
          >
            <SymbolView
              name={isRSVPd ? 'checkmark.circle.fill' : 'plus.circle'}
              tintColor="#FFFFFF"
              size={14}
            />
            <ThemedText type="smallBold" style={styles.rsvpButtonText}>
              {isRSVPd ? 'RSVP\'d' : 'RSVP'}
            </ThemedText>
          </Pressable>
        </Animated.View>

        <Pressable
          style={({ pressed }) => [
            styles.calendarButton,
            { borderColor: scheme === 'dark' ? '#2E3135' : '#E0E1E6' },
            pressed && styles.pressed,
          ]}
          onPress={addToCalendar}
        >
          <SymbolView name="calendar.badge.plus" tintColor="#6366F1" size={14} />
          <ThemedText type="smallBold" style={styles.calendarButtonText}>
            Add to Cal
          </ThemedText>
        </Pressable>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    padding: Spacing.four,
    marginBottom: Spacing.three,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    gap: Spacing.two,
  },
  badgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  typeBadge: {
    paddingVertical: 2,
    paddingHorizontal: Spacing.two,
    borderRadius: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: 'bold',
  },
  attendeeCount: {
    fontSize: 12,
  },
  title: {
    fontSize: 18,
    lineHeight: 22,
    marginTop: Spacing.one,
  },
  date: {
    fontSize: 13,
  },
  location: {
    fontSize: 13,
  },
  description: {
    lineHeight: 20,
    marginVertical: Spacing.one,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.two,
  },
  rsvpButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingVertical: Spacing.two - 2,
    paddingHorizontal: Spacing.four,
    borderRadius: 8,
  },
  rsvpActive: {
    backgroundColor: '#10B981', // emerald success
  },
  rsvpButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
  },
  calendarButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingVertical: Spacing.two - 2,
    paddingHorizontal: Spacing.three,
    borderRadius: 8,
    borderWidth: 1,
  },
  calendarButtonText: {
    fontSize: 12,
  },
  pressed: {
    opacity: 0.7,
  },
});
