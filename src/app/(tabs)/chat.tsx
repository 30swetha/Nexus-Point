import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  View,
  TextInput,
  FlatList,
  Pressable,
  useColorScheme,
  Keyboard,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { ChatBubble } from '@/components/ui/chat-bubble';
import { useAppStore, ChatMessage } from '@/store/use-app-store';
import { askClaude, getProfessionSuggestions } from '@/lib/anthropic';
import { Spacing } from '@/constants/theme';

export default function ChatScreen() {
  const scheme = useColorScheme();
  
  const user = useAppStore((state) => state.user);
  const chatMessages = useAppStore((state) => state.chatMessages);
  const addChatMessage = useAppStore((state) => state.addChatMessage);
  const clearChat = useAppStore((state) => state.clearChat);

  const profession = user?.profession || 'Technology';
  const suggestionList = getProfessionSuggestions(profession);

  const [inputText, setInputText] = useState('');
  const [aiTyping, setAiTyping] = useState(false);

  const flatListRef = useRef<FlatList>(null);

  // Scroll to bottom when messages load or change
  useEffect(() => {
    if (chatMessages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [chatMessages.length, aiTyping]);

  const handleSendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed) return;

    setInputText('');
    Keyboard.dismiss();

    // 1. Add User Message
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}-user`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    };
    addChatMessage(userMsg);

    // 2. Start Typing indicator
    setAiTyping(true);

    try {
      // 3. Call Anthropic REST/Mock Client
      const aiReply = await askClaude(profession, chatMessages, trimmed);

      // 4. Add Assistant Message
      const assistantMsg: ChatMessage = {
        id: `msg-${Date.now()}-ai`,
        role: 'assistant',
        content: aiReply,
        timestamp: new Date().toISOString(),
      };
      addChatMessage(assistantMsg);
    } catch (e) {
      const errorMsg: ChatMessage = {
        id: `msg-${Date.now()}-err`,
        role: 'assistant',
        content: '⚠️ NexusAI was unable to compile a response. Please check your connection and try again.',
        timestamp: new Date().toISOString(),
      };
      addChatMessage(errorMsg);
    } finally {
      setAiTyping(false);
    }
  };

  const isDark = scheme === 'dark';
  const inputBgColor = isDark ? '#1E293B' : '#FFFFFF';

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#0B0E17' : '#F5F7FF' }]}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        {/* Header Row */}
        <View style={styles.header}>
          <View>
            <ThemedText style={styles.title} type="subtitle">
              NexusAI Chat
            </ThemedText>
            <ThemedText style={styles.subtitle} type="small" themeColor="textSecondary">
              Your context-aware {profession} assistant.
            </ThemedText>
          </View>
          {chatMessages.length > 0 && (
            <Pressable
              style={({ pressed }) => [
                styles.clearButton,
                { borderColor: 'rgba(239, 68, 68, 0.15)' },
                pressed && styles.pressed,
              ]}
              onPress={clearChat}
            >
              <SymbolView name="trash" tintColor="#EF4444" size={16} />
            </Pressable>
          )}
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
          style={styles.keyboardView}
        >
          {/* Messages List */}
          <FlatList
            ref={flatListRef}
            data={chatMessages}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <ChatBubble message={item} />}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <View style={styles.emptyHeader}>
                  <ThemedText style={styles.aiBadge}>🤖</ThemedText>
                  <ThemedText type="smallBold" style={styles.welcomeTitle}>
                    Ask Claude about {profession}
                  </ThemedText>
                  <ThemedText type="small" style={styles.welcomeText} themeColor="textSecondary">
                    Hello! I have set my specialized reasoning guidelines to match your selected domain focus. Type your question or choose a starter query below:
                  </ThemedText>
                </View>

                {/* Suggestions List */}
                <View style={styles.suggestionsContainer}>
                  {suggestionList.map((suggestion, idx) => (
                    <Pressable
                      key={idx}
                      style={({ pressed }) => [
                        styles.suggestionChip,
                        { backgroundColor: isDark ? '#1E293B' : '#E2E8F0' },
                        pressed && styles.pressed,
                      ]}
                      onPress={() => handleSendMessage(suggestion)}
                    >
                      <SymbolView name="sparkles" tintColor="#6366F1" size={12} />
                      <ThemedText type="small" style={styles.suggestionText}>
                        {suggestion}
                      </ThemedText>
                    </Pressable>
                  ))}
                </View>
              </View>
            }
            ListFooterComponent={
              aiTyping ? (
                <View style={styles.typingContainer}>
                  <ThemedView type="backgroundSelected" style={styles.typingAvatar}>
                    <ThemedText style={{ fontSize: 13 }}>🤖</ThemedText>
                  </ThemedView>
                  <ThemedView type="backgroundSelected" style={styles.typingBubble}>
                    <ActivityIndicator size="small" color="#6366F1" />
                  </ThemedView>
                </View>
              ) : null
            }
          />

          {/* Message Input Bar */}
          <View style={[styles.inputRow, { borderTopColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)' }]}>
            <View style={[styles.inputContainer, { backgroundColor: inputBgColor }]}>
              <TextInput
                style={[styles.input, { color: isDark ? '#FFFFFF' : '#000000' }]}
                placeholder={`Ask about ${profession}...`}
                placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                value={inputText}
                onChangeText={setInputText}
                onSubmitEditing={() => handleSendMessage(inputText)}
                multiline
                maxLength={400}
              />
              <Pressable
                style={({ pressed }) => [
                  styles.sendButton,
                  { backgroundColor: inputText.trim() ? '#6366F1' : 'transparent' },
                  pressed && styles.pressed,
                ]}
                onPress={() => handleSendMessage(inputText)}
                disabled={!inputText.trim() || aiTyping}
              >
                <SymbolView
                  name="arrow.up.circle.fill"
                  tintColor={inputText.trim() ? '#FFFFFF' : isDark ? '#475569' : '#CBD5E1'}
                  size={26}
                />
              </Pressable>
            </View>
          </View>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    marginBottom: Spacing.two,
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
  clearButton: {
    padding: Spacing.two,
    borderRadius: 8,
    borderWidth: 1,
  },
  listContent: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.four,
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: Spacing.five,
  },
  emptyHeader: {
    alignItems: 'center',
    gap: Spacing.two,
    marginBottom: Spacing.four,
  },
  aiBadge: {
    fontSize: 44,
    lineHeight: 56,
  },
  welcomeTitle: {
    fontSize: 18,
    fontFamily: 'SpaceGrotesk_700Bold',
    textAlign: 'center',
  },
  welcomeText: {
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    paddingHorizontal: Spacing.three,
  },
  suggestionsContainer: {
    gap: Spacing.two + 2,
    marginTop: Spacing.three,
  },
  suggestionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.three - 2,
    paddingHorizontal: Spacing.three,
    borderRadius: 10,
  },
  suggestionText: {
    flex: 1,
    lineHeight: 18,
    fontSize: 12,
  },
  typingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    marginVertical: Spacing.one,
  },
  typingAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  typingBubble: {
    borderRadius: 16,
    borderBottomLeftRadius: 2,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    justifyContent: 'center',
    alignItems: 'center',
  },
  inputRow: {
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
    borderTopWidth: 1,
    paddingBottom: Platform.OS === 'ios' ? 12 : Spacing.four,
  },
  inputContainer: {
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: Spacing.three,
    paddingRight: Spacing.one,
    paddingVertical: Spacing.one,
  },
  input: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Sora_400Regular',
    maxHeight: 80,
    paddingVertical: 6,
  },
  sendButton: {
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 18,
    width: 36,
    height: 36,
  },
  pressed: {
    opacity: 0.8,
  },
});
