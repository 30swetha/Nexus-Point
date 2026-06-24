import React from 'react';
import { StyleSheet, View, useColorScheme } from 'react-native';

import { ThemedText } from '../themed-text';
import { ThemedView } from '../themed-view';
import { ChatMessage } from '@/store/use-app-store';
import { Spacing } from '@/constants/theme';

interface ChatBubbleProps {
  message: ChatMessage;
}

export function ChatBubble({ message }: ChatBubbleProps) {
  const isUser = message.role === 'user';
  const scheme = useColorScheme();

  // Basic markdown rendering to handle bold, lists, and headers in AI responses
  const renderMessageContent = (text: string) => {
    const lines = text.split('\n');
    return lines.map((line, idx) => {
      // Check for markdown bullet points
      if (line.trim().startsWith('•') || line.trim().startsWith('-')) {
        const cleaned = line.replace(/^[•-]\s*/, '');
        return (
          <View key={idx} style={styles.bulletRow}>
            <ThemedText style={styles.bulletSymbol} themeColor={isUser ? 'text' : 'text'}>•</ThemedText>
            <ThemedText style={styles.bulletText} themeColor={isUser ? 'text' : 'text'}>
              {parseBoldText(cleaned)}
            </ThemedText>
          </View>
        );
      }

      // Check for markdown headers (e.g., **Title**)
      if (line.startsWith('**') && line.endsWith('**')) {
        return (
          <ThemedText key={idx} type="smallBold" style={styles.headerLine} themeColor={isUser ? 'text' : 'text'}>
            {line.replace(/\*\*/g, '')}
          </ThemedText>
        );
      }

      // Regular line (with potential inline bold marks)
      return (
        <ThemedText key={idx} type="small" style={styles.bodyLine} themeColor={isUser ? 'text' : 'text'}>
          {parseBoldText(line)}
        </ThemedText>
      );
    });
  };

  // Helper to split text by ** to parse inline bolding
  const parseBoldText = (text: string) => {
    const parts = text.split(/\*\*([\s\S]*?)\*\*/g);
    if (parts.length === 1) return text;

    return parts.map((part, index) => {
      // Every odd index in split matches the group inside **
      if (index % 2 === 1) {
        return (
          <ThemedText key={index} type="smallBold" style={{ fontWeight: 'bold' }}>
            {part}
          </ThemedText>
        );
      }
      return part;
    });
  };

  return (
    <View style={[styles.wrapper, isUser ? styles.userWrapper : styles.aiWrapper]}>
      {!isUser && (
        <ThemedView type="backgroundSelected" style={styles.avatar}>
          <ThemedText type="smallBold" style={styles.avatarText}>🤖</ThemedText>
        </ThemedView>
      )}
      <View
        style={[
          styles.bubble,
          isUser
            ? [styles.userBubble, { backgroundColor: '#6366F1' }]
            : [styles.aiBubble, { backgroundColor: scheme === 'dark' ? '#1E293B' : '#F1F5F9' }],
        ]}
      >
        {renderMessageContent(message.content)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    marginVertical: Spacing.one,
    alignItems: 'flex-end',
    gap: Spacing.two,
    maxWidth: '85%',
  },
  userWrapper: {
    alignSelf: 'flex-end',
  },
  aiWrapper: {
    alignSelf: 'flex-start',
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 14,
    lineHeight: 18,
  },
  bubble: {
    borderRadius: 16,
    paddingVertical: Spacing.two + 2,
    paddingHorizontal: Spacing.three,
  },
  userBubble: {
    borderBottomRightRadius: 2,
  },
  aiBubble: {
    borderBottomLeftRadius: 2,
  },
  bodyLine: {
    marginVertical: 1,
    lineHeight: 20,
  },
  headerLine: {
    marginTop: Spacing.two,
    marginBottom: Spacing.one,
    fontSize: 15,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginVertical: 2,
    paddingRight: Spacing.three,
  },
  bulletSymbol: {
    marginRight: Spacing.one,
    fontSize: 14,
    lineHeight: 18,
  },
  bulletText: {
    flex: 1,
    lineHeight: 20,
  },
});
