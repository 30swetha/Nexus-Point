import React, { useState } from 'react';
import { StyleSheet, Pressable, View, ActivityIndicator, Linking, useColorScheme } from 'react-native';
import { SymbolView } from 'expo-symbols';

import { ThemedText } from '../themed-text';
import { ThemedView } from '../themed-view';
import { Paper } from '@/store/use-app-store';
import { generatePaperSummary } from '@/lib/anthropic';
import { Spacing } from '@/constants/theme';

interface PaperCardProps {
  paper: Paper;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  profession: 'Nursing' | 'Sports' | 'Technology' | 'MBA';
}

export function PaperCard({ paper, isBookmarked, onToggleBookmark, profession }: PaperCardProps) {
  const scheme = useColorScheme();
  const [summary, setSummary] = useState<string | null>(paper.aiSummary || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAISummary = async () => {
    if (summary) {
      setSummary(null); // Toggle collapse if already fetched
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await generatePaperSummary(profession, paper.title, paper.summary);
      setSummary(res);
    } catch (e) {
      setError('Could not fetch AI summary. Check connection.');
    } finally {
      setLoading(false);
    }
  };

  const openOriginalUrl = () => {
    Linking.openURL(paper.url).catch(() => {
      console.log('Cannot open URL:', paper.url);
    });
  };

  return (
    <ThemedView type="backgroundElement" style={styles.card}>
      <View style={styles.header}>
        <ThemedText style={styles.journal} type="code" themeColor="textSecondary">
          {paper.journal || 'Research Paper'} • {paper.published}
        </ThemedText>
        <Pressable hitSlop={12} onPress={onToggleBookmark}>
          <SymbolView
            name={isBookmarked ? 'bookmark.fill' : 'bookmark'}
            tintColor={isBookmarked ? '#F59E0B' : '#8E9BB4'}
            size={18}
          />
        </Pressable>
      </View>

      <ThemedText type="smallBold" style={styles.title}>
        {paper.title}
      </ThemedText>

      <ThemedText style={styles.authors} type="small" themeColor="textSecondary">
        {paper.authors}
      </ThemedText>

      <ThemedText style={styles.abstract} type="small" numberOfLines={3}>
        {paper.summary}
      </ThemedText>

      {summary && (
        <ThemedView type="backgroundSelected" style={styles.summaryContainer}>
          <ThemedText type="smallBold" style={styles.summaryHeader}>
            ✦ Claude AI Insight
          </ThemedText>
          <ThemedText type="small" style={styles.summaryBody}>
            {summary}
          </ThemedText>
        </ThemedView>
      )}

      {error && (
        <ThemedText type="code" style={styles.errorText}>
          {error}
        </ThemedText>
      )}

      <View style={styles.actions}>
        <Pressable
          style={({ pressed }) => [
            styles.actionButton,
            { backgroundColor: scheme === 'dark' ? '#2E3135' : '#E0E1E6' },
            pressed && styles.pressed,
          ]}
          onPress={fetchAISummary}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#6366F1" />
          ) : (
            <>
              <SymbolView name="sparkles" tintColor="#6366F1" size={13} />
              <ThemedText type="smallBold" style={styles.buttonText} themeColor="text">
                {summary ? 'Hide Summary' : 'Ask Claude'}
              </ThemedText>
            </>
          )}
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.actionButton,
            { backgroundColor: 'transparent' },
            pressed && styles.pressed,
          ]}
          onPress={openOriginalUrl}
        >
          <SymbolView name="link" tintColor="#6366F1" size={13} />
          <ThemedText type="smallBold" style={styles.buttonText} themeColor="text">
            Source Link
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  journal: {
    fontSize: 11,
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 17,
    lineHeight: 22,
    marginTop: Spacing.one,
  },
  authors: {
    fontSize: 13,
    fontStyle: 'italic',
  },
  abstract: {
    lineHeight: 20,
    marginTop: Spacing.one,
  },
  summaryContainer: {
    borderRadius: 10,
    padding: Spacing.three,
    marginTop: Spacing.two,
    borderLeftWidth: 3,
    borderLeftColor: '#6366F1',
    gap: Spacing.one,
  },
  summaryHeader: {
    color: '#6366F1',
    fontSize: 13,
  },
  summaryBody: {
    lineHeight: 20,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 11,
    marginTop: Spacing.one,
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginTop: Spacing.two,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingVertical: Spacing.two - 2,
    paddingHorizontal: Spacing.three,
    borderRadius: 8,
  },
  buttonText: {
    fontSize: 12,
  },
  pressed: {
    opacity: 0.7,
  },
});
