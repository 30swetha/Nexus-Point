import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  TextInput,
  FlatList,
  Pressable,
  useColorScheme,
  Keyboard,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { PaperCard } from '@/components/ui/paper-card';
import { SkeletonCard } from '@/components/ui/skeleton-card';
import { Toast } from '@/components/ui/toast';
import { useAppStore, Paper } from '@/store/use-app-store';
import { searchAcademicPapers } from '@/lib/academic-api';
import { Spacing } from '@/constants/theme';

export default function ResearchPapersScreen() {
  const scheme = useColorScheme();
  const user = useAppStore((state) => state.user);
  const bookmarks = useAppStore((state) => state.bookmarks);
  const toggleBookmark = useAppStore((state) => state.toggleBookmark);
  const isBookmarked = useAppStore((state) => state.isBookmarked);

  const profession = user?.profession || 'Technology';

  const [query, setQuery] = useState('');
  const [papers, setPapers] = useState<Paper[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'all' | 'bookmarks'>('all');

  // Toast State
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('success');

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToastMsg(msg);
    setToastType(type);
    setToastVisible(true);
  };

  const loadPapers = async (searchVal: string) => {
    setLoading(true);
    try {
      const res = await searchAcademicPapers(profession, searchVal);
      setPapers(res);
    } catch (e) {
      showToast('Error loading papers', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Load initial papers on mount
  useEffect(() => {
    loadPapers('');
  }, [profession]);

  const handleSearchSubmit = () => {
    Keyboard.dismiss();
    loadPapers(query);
  };

  const handleClearSearch = () => {
    setQuery('');
    loadPapers('');
  };

  const handleToggleBookmark = (paper: Paper) => {
    const isSaved = isBookmarked(paper.id);
    toggleBookmark(paper);
    showToast(
      isSaved ? 'Removed from saved bookmarks' : 'Saved paper offline',
      'success'
    );
  };

  const isDark = scheme === 'dark';
  const inputBgColor = isDark ? '#1E293B' : '#FFFFFF';

  // Filter papers list based on tab
  const displayedPapers = activeFilter === 'bookmarks' ? bookmarks : papers;

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#0B0E17' : '#F5F7FF' }]}>
      <Toast
        visible={toastVisible}
        message={toastMsg}
        type={toastType}
        onDismiss={() => setToastVisible(false)}
      />

      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <ThemedText style={styles.title} type="subtitle">
            Research Hub
          </ThemedText>
          <ThemedText style={styles.subtitle} type="small" themeColor="textSecondary">
            Explore peer-reviewed articles matching {profession}.
          </ThemedText>
        </View>

        {/* Search Bar */}
        <View style={styles.searchRow}>
          <View style={[styles.searchContainer, { backgroundColor: inputBgColor }]}>
            <SymbolView name="magnifyingglass" tintColor={isDark ? '#64748B' : '#94A3B8'} size={16} />
            <TextInput
              style={[styles.searchInput, { color: isDark ? '#FFFFFF' : '#000000' }]}
              placeholder={`Search ${profession} research...`}
              placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
              value={query}
              onChangeText={setQuery}
              onSubmitEditing={handleSearchSubmit}
              returnKeyType="search"
            />
            {query.length > 0 && (
              <Pressable onPress={handleClearSearch} hitSlop={8}>
                <SymbolView name="xmark.circle.fill" tintColor={isDark ? '#64748B' : '#94A3B8'} size={16} />
              </Pressable>
            )}
          </View>
          <Pressable
            style={({ pressed }) => [styles.searchButton, pressed && styles.pressed]}
            onPress={handleSearchSubmit}
          >
            <ThemedText type="smallBold" style={styles.searchButtonText}>
              Go
            </ThemedText>
          </Pressable>
        </View>

        {/* Filter Chips */}
        <View style={styles.chipsRow}>
          <Pressable
            style={[
              styles.chip,
              activeFilter === 'all'
                ? { backgroundColor: '#6366F1' }
                : { backgroundColor: isDark ? '#1E293B' : '#E2E8F0' },
            ]}
            onPress={() => setActiveFilter('all')}
          >
            <ThemedText
              type="code"
              style={[styles.chipText, activeFilter === 'all' && { color: '#FFFFFF' }]}
            >
              Latest Research
            </ThemedText>
          </Pressable>

          <Pressable
            style={[
              styles.chip,
              activeFilter === 'bookmarks'
                ? { backgroundColor: '#F59E0B' }
                : { backgroundColor: isDark ? '#1E293B' : '#E2E8F0' },
            ]}
            onPress={() => setActiveFilter('bookmarks')}
          >
            <ThemedText
              type="code"
              style={[styles.chipText, activeFilter === 'bookmarks' && { color: '#FFFFFF' }]}
            >
              Saved Offline ({bookmarks.length})
            </ThemedText>
          </Pressable>
        </View>

        {/* Papers Feed */}
        {loading ? (
          <FlatList
            data={[1, 2, 3]}
            keyExtractor={(item) => item.toString()}
            renderItem={() => <SkeletonCard />}
            contentContainerStyle={styles.listContent}
          />
        ) : (
          <FlatList
            data={displayedPapers}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <PaperCard
                paper={item}
                isBookmarked={isBookmarked(item.id)}
                onToggleBookmark={() => handleToggleBookmark(item)}
                profession={profession}
              />
            )}
            ListEmptyComponent={
              <ThemedView type="backgroundElement" style={styles.emptyContainer}>
                <SymbolView
                  name={activeFilter === 'bookmarks' ? 'bookmark' : 'doc.text'}
                  tintColor={isDark ? '#475569' : '#CBD5E1'}
                  size={32}
                />
                <ThemedText type="small" style={styles.emptyText} themeColor="textSecondary">
                  {activeFilter === 'bookmarks'
                    ? 'No bookmarked papers found. Tap the bookmark icon on any paper to save it offline.'
                    : 'No research articles found for this search. Try a different keyword.'}
                </ThemedText>
              </ThemedView>
            }
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        )}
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
  header: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    marginBottom: Spacing.three,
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
  searchRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.four,
    gap: Spacing.two,
    marginBottom: Spacing.three,
  },
  searchContainer: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    gap: Spacing.two,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Sora_400Regular',
    height: '100%',
    padding: 0,
  },
  searchButton: {
    backgroundColor: '#6366F1',
    width: 48,
    height: 44,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
  },
  chipsRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.four,
    gap: Spacing.two,
    marginBottom: Spacing.four,
  },
  chip: {
    paddingVertical: Spacing.one + 2,
    paddingHorizontal: Spacing.three,
    borderRadius: 16,
  },
  chipText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  listContent: {
    paddingHorizontal: Spacing.four,
    paddingBottom: 96,
  },
  emptyContainer: {
    borderRadius: 14,
    padding: Spacing.six,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    borderStyle: 'dashed',
    gap: Spacing.three,
    marginTop: Spacing.four,
  },
  emptyText: {
    textAlign: 'center',
    lineHeight: 20,
    fontSize: 13,
  },
  pressed: {
    opacity: 0.8,
  },
});
