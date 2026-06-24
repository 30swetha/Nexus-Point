import React from 'react';
import { StyleSheet, View, ScrollView, Pressable, useColorScheme, FlatList } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAppStore } from '@/store/use-app-store';
import { Spacing } from '@/constants/theme';

const INDUSTRY_UPDATES = {
  Nursing: [
    {
      id: 'n-feed-1',
      title: 'Voice-to-Text Nurse Charting Speeds Critical Patient Care',
      summary: 'Clinical studies show integration of natural language processing reduces charting fatigue by 14% on average.',
      time: '2 hours ago',
    },
    {
      id: 'n-feed-2',
      title: 'Global Nurse Safety Standards updated by WHO',
      summary: 'New guidelines focus on mandatory maximum consecutive shift lengths and staffing ratio enforcements.',
      time: '1 day ago',
    },
  ],
  Sports: [
    {
      id: 's-feed-1',
      title: 'Continuous Lactate Sensors Gain Ground in Elite Running Protocols',
      summary: 'Coaches implement real-time lactate feedback loops to dynamically program threshold zones during track runs.',
      time: '3 hours ago',
    },
    {
      id: 's-feed-2',
      title: 'Metabolic Cost Analysis of Carbon-Plated Running Shoes',
      summary: 'New research quantifies joint mechanical loading shifts in athletes using carbon-plated footwear.',
      time: '1 day ago',
    },
  ],
  Technology: [
    {
      id: 't-feed-1',
      title: 'Anthropic Launches Claude 3.5 Sonnet: Setting New AI Benchmarks',
      summary: 'The new model outperforms in coding tasks, graduate-level reasoning, and agentic workflows.',
      time: '1 hour ago',
    },
    {
      id: 't-feed-2',
      title: 'Neuromorphic Micro-Chips Achieve Real-Time Spatial Inference at 8W',
      summary: 'Robotics teams successfully deploy spiking neural network chips for local collision-avoidance.',
      time: '12 hours ago',
    },
  ],
  MBA: [
    {
      id: 'm-feed-1',
      title: 'Fed Signals Potential Rates Cut as Inflation Measures Cool',
      summary: 'Venture capital partners anticipate a boost in late-stage funding volumes over the next two quarters.',
      time: '4 hours ago',
    },
    {
      id: 'm-feed-2',
      title: 'SaaS Unit Economics shift towards Customer Acquisition Cost (CAC) Payback',
      summary: 'Investors prioritize paths to profitability over raw revenue growth in corporate valuations.',
      time: '2 days ago',
    },
  ],
};

const PROF_THEMES = {
  Nursing: { color: '#EC4899', icon: '🩺' },
  Sports: { color: '#10B981', icon: '🏃' },
  Technology: { color: '#06B6D4', icon: '💻' },
  MBA: { color: '#F59E0B', icon: '📈' },
};

export default function HomeDashboard() {
  const router = useRouter();
  const scheme = useColorScheme();
  
  const user = useAppStore((state) => state.user);
  const bookmarks = useAppStore((state) => state.bookmarks);
  const rsvps = useAppStore((state) => state.rsvps);
  const logout = useAppStore((state) => state.logout);

  const handleLogout = () => {
    logout();
    router.replace('/(auth)/splash');
  };

  const username = user?.name || 'Professional';
  const profession = user?.profession || 'Technology';
  const profTheme = PROF_THEMES[profession];
  const isDark = scheme === 'dark';

  const feed = INDUSTRY_UPDATES[profession] || [];

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#0B0E17' : '#F5F7FF' }]}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          {/* Header Row */}
          <View style={styles.header}>
            <View>
              <ThemedText style={styles.welcomeText} type="subtitle">
                Hello, {username}!
              </ThemedText>
              <ThemedText style={styles.dateText} type="small" themeColor="textSecondary">
                Welcome back to your workspace.
              </ThemedText>
            </View>
            <Pressable style={styles.logoutButton} onPress={handleLogout}>
              <SymbolView name="power" tintColor="#EF4444" size={18} />
            </Pressable>
          </View>

          {/* Profession Badge Card */}
          <ThemedView type="backgroundElement" style={styles.professionCard}>
            <View style={[styles.profIconContainer, { backgroundColor: profTheme.color }]}>
              <ThemedText style={styles.profEmoji}>{profTheme.icon}</ThemedText>
            </View>
            <View style={styles.profDetails}>
              <ThemedText type="smallBold" style={styles.profLabel} themeColor="textSecondary">
                ACTIVE DOMAIN
              </ThemedText>
              <ThemedText type="smallBold" style={[styles.profName, { color: profTheme.color }]}>
                {profession}
              </ThemedText>
            </View>
            <Pressable
              style={styles.changeDomainButton}
              onPress={() => router.push('/(auth)/profession')}
            >
              <SymbolView name="arrow.triangle.2.circlepath" tintColor={profTheme.color} size={15} />
            </Pressable>
          </ThemedView>

          {/* Stats Row */}
          <View style={styles.statsRow}>
            <ThemedView type="backgroundElement" style={styles.statBox}>
              <SymbolView name="bookmark.fill" tintColor="#F59E0B" size={20} />
              <ThemedText type="title" style={styles.statCount}>
                {bookmarks.length}
              </ThemedText>
              <ThemedText type="code" style={styles.statLabel} themeColor="textSecondary">
                Bookmarked
              </ThemedText>
            </ThemedView>

            <ThemedView type="backgroundElement" style={styles.statBox}>
              <SymbolView name="calendar" tintColor="#10B981" size={20} />
              <ThemedText type="title" style={styles.statCount}>
                {rsvps.length}
              </ThemedText>
              <ThemedText type="code" style={styles.statLabel} themeColor="textSecondary">
                RSVPs Confirmed
              </ThemedText>
            </ThemedView>
          </View>

          {/* Industry News Feed */}
          <View style={styles.sectionHeader}>
            <ThemedText type="smallBold" style={styles.sectionTitle}>
              Domain Briefing
            </ThemedText>
            <View style={[styles.titleDot, { backgroundColor: profTheme.color }]} />
          </View>

          <View style={styles.feedContainer}>
            {feed.map((item) => (
              <ThemedView key={item.id} type="backgroundElement" style={styles.feedCard}>
                <View style={styles.feedHeader}>
                  <ThemedText type="code" style={styles.feedTime} themeColor="textSecondary">
                    {item.time}
                  </ThemedText>
                  <SymbolView name="newspaper" tintColor={profTheme.color} size={12} />
                </View>
                <ThemedText type="smallBold" style={styles.feedTitle}>
                  {item.title}
                </ThemedText>
                <ThemedText type="small" style={styles.feedSummary} themeColor="textSecondary">
                  {item.summary}
                </ThemedText>
              </ThemedView>
            ))}
          </View>

          {/* Bookmarks Section */}
          <View style={styles.sectionHeader}>
            <ThemedText type="smallBold" style={styles.sectionTitle}>
              Saved Papers
            </ThemedText>
            <View style={[styles.titleDot, { backgroundColor: '#F59E0B' }]} />
          </View>

          {bookmarks.length === 0 ? (
            <ThemedView type="backgroundElement" style={styles.emptyBookmarks}>
              <SymbolView name="bookmark" tintColor={isDark ? '#475569' : '#CBD5E1'} size={24} />
              <ThemedText type="small" style={styles.emptyText} themeColor="textSecondary">
                Your bookmarks are empty. Search & save papers in the Papers tab to access them offline.
              </ThemedText>
            </ThemedView>
          ) : (
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={bookmarks}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.bookmarksList}
              renderItem={({ item }) => (
                <Pressable onPress={() => router.push('/(tabs)/papers')}>
                  <ThemedView type="backgroundSelected" style={styles.bookmarkCard}>
                    <ThemedText type="code" style={styles.bookmarkJournal} themeColor="textSecondary" numberOfLines={1}>
                      {item.journal || 'Academic Article'}
                    </ThemedText>
                    <ThemedText type="smallBold" style={styles.bookmarkTitle} numberOfLines={2}>
                      {item.title}
                    </ThemedText>
                    <ThemedText type="small" style={styles.bookmarkAuthor} themeColor="textSecondary" numberOfLines={1}>
                      {item.authors}
                    </ThemedText>
                  </ThemedView>
                </Pressable>
              )}
            />
          )}

          <View style={{ height: 100 }} />
        </ScrollView>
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
  scrollContent: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.four,
  },
  welcomeText: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 26,
    lineHeight: 32,
  },
  dateText: {
    fontFamily: 'Sora_400Regular',
    marginTop: 2,
  },
  logoutButton: {
    padding: Spacing.two,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.15)',
  },
  professionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.three,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    marginBottom: Spacing.four,
  },
  profIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profEmoji: {
    fontSize: 20,
    lineHeight: 28,
  },
  profDetails: {
    flex: 1,
    marginLeft: Spacing.three,
  },
  profLabel: {
    fontSize: 10,
    letterSpacing: 0.5,
  },
  profName: {
    fontSize: 16,
    fontFamily: 'SpaceGrotesk_700Bold',
    marginTop: 1,
  },
  changeDomainButton: {
    padding: Spacing.two,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.three,
    marginBottom: Spacing.four,
  },
  statBox: {
    flex: 1,
    borderRadius: 14,
    padding: Spacing.four,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    gap: Spacing.one,
  },
  statCount: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 28,
    lineHeight: 34,
  },
  statLabel: {
    fontSize: 11,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    marginTop: Spacing.three,
    marginBottom: Spacing.three,
  },
  sectionTitle: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 18,
  },
  titleDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  feedContainer: {
    gap: Spacing.three,
    marginBottom: Spacing.four,
  },
  feedCard: {
    borderRadius: 12,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    gap: Spacing.one,
  },
  feedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  feedTime: {
    fontSize: 10,
  },
  feedTitle: {
    fontSize: 14,
    lineHeight: 18,
    marginTop: 2,
  },
  feedSummary: {
    fontSize: 13,
    lineHeight: 18,
  },
  emptyBookmarks: {
    borderRadius: 12,
    padding: Spacing.four,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    borderStyle: 'dashed',
    gap: Spacing.two,
  },
  emptyText: {
    textAlign: 'center',
    lineHeight: 18,
    fontSize: 12,
  },
  bookmarksList: {
    gap: Spacing.three,
    paddingBottom: Spacing.two,
  },
  bookmarkCard: {
    width: 220,
    height: 120,
    borderRadius: 12,
    padding: Spacing.three,
    justifyContent: 'space-between',
  },
  bookmarkJournal: {
    fontSize: 9,
  },
  bookmarkTitle: {
    fontSize: 13,
    lineHeight: 18,
  },
  bookmarkAuthor: {
    fontSize: 11,
  },
});
