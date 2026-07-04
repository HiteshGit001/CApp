import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { addMessage, updateAssistantMessage } from '../../redux/chatsSlice';

const ANTHROPIC_API_KEY = 'YOUR_ANTHROPIC_API_KEY'; // Replace with actual API key

const AskAi = () => {
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();
  const chats = useSelector(state => state.chats.history);
  const flatListRef = useRef(null);

  // Auto-scroll to end on new messages or updates
  useEffect(() => {
    if (flatListRef.current) {
      setTimeout(() => {
        flatListRef.current.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [chats]);

  const handleSend = async () => {
    if (!inputText.trim()) return;

    const userText = inputText.trim();
    setInputText('');
    setIsLoading(true);

    const userMsgId = 'user-' + Date.now();
    const assistantMsgId = 'assistant-' + Date.now();

    // 1. Add User Message
    dispatch(
      addMessage({
        id: userMsgId,
        role: 'user',
        text: userText,
        timestamp: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      })
    );

    // 2. Add Empty Assistant Message
    dispatch(
      addMessage({
        id: assistantMsgId,
        role: 'assistant',
        text: '',
        timestamp: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      })
    );

    try {
      if (ANTHROPIC_API_KEY && ANTHROPIC_API_KEY !== 'YOUR_ANTHROPIC_API_KEY') {
        const messages = [...chats, { role: 'user', text: userText }];
        await streamFromAnthropic(messages, assistantMsgId);
      } else {
        await simulateStreaming(userText, assistantMsgId);
      }
    } catch (error) {
      console.error(error);
      dispatch(
        updateAssistantMessage({
          id: assistantMsgId,
          textChunk:
            '\n[Error: Failed to stream from Anthropic. Please verify your API Key.]',
        })
      );
    } finally {
      setIsLoading(false);
    }
  };

  const streamFromAnthropic = (messages, assistantMsgId) => {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', 'https://api.anthropic.com/v1/messages');
      xhr.setRequestHeader('content-type', 'application/json');
      xhr.setRequestHeader('x-api-key', ANTHROPIC_API_KEY);
      xhr.setRequestHeader('anthropic-version', '2023-06-01');
      xhr.setRequestHeader(
        'anthropic-danger-externally-labeled-api-keys',
        'true'
      );

      const requestBody = JSON.stringify({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 1024,
        messages: messages.map(msg => ({
          role: msg.role,
          content: msg.text,
        })),
        stream: true,
      });

      let lastIndex = 0;
      let buffer = '';

      xhr.onreadystatechange = () => {
        if (xhr.readyState === 3 || xhr.readyState === 4) {
          const responseText = xhr.responseText;
          const chunk = responseText.slice(lastIndex);
          lastIndex = responseText.length;

          buffer += chunk;
          let lineEndIndex;
          while ((lineEndIndex = buffer.indexOf('\n')) !== -1) {
            const line = buffer.slice(0, lineEndIndex).trim();
            buffer = buffer.slice(lineEndIndex + 1);

            if (line.startsWith('data: ')) {
              const dataStr = line.slice(6).trim();
              if (dataStr === '[DONE]') continue;
              try {
                const parsed = JSON.parse(dataStr);
                if (
                  parsed.type === 'content_block_delta' &&
                  parsed.delta?.text
                ) {
                  dispatch(
                    updateAssistantMessage({
                      id: assistantMsgId,
                      textChunk: parsed.delta.text,
                    })
                  );
                }
              } catch (e) {
                // Ignore incomplete JSON chunks
              }
            }
          }
        }

        if (xhr.readyState === 4) {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve();
          } else {
            reject(new Error(`Failed with status ${xhr.status}`));
          }
        }
      };

      xhr.onerror = err => reject(err);
      xhr.send(requestBody);
    });
  };

  const simulateStreaming = (userInput, assistantMsgId) => {
    return new Promise(resolve => {
      const responses = [
        'Hello! I am your AI assistant powered by Anthropic. I can answer your questions about your travels and itineraries.',
        'That sounds like a great plan! Let me help you optimize your trip itinerary to get the most out of your travel bundle.',
        'Sure, I can help you with details, pricing, flight schedules, and included activities for any travel package.',
      ];

      const responseText = `${
        responses[Math.floor(Math.random() * responses.length)]
      } (Note: Set your Anthropic API Key in AskAi.jsx to enable real-time Claude responses.)`;
      const words = responseText.split(' ');
      let i = 0;

      const interval = setInterval(() => {
        if (i < words.length) {
          const chunk = (i === 0 ? '' : ' ') + words[i];
          dispatch(
            updateAssistantMessage({ id: assistantMsgId, textChunk: chunk })
          );
          i++;
        } else {
          clearInterval(interval);
          resolve();
        }
      }, 60);
    });
  };

  const renderItem = ({ item }) => {
    const isUser = item.role === 'user';
    return (
      <View
        style={[
          styles.messageRow,
          isUser ? styles.userRow : styles.assistantRow,
        ]}
      >
        <View
          style={[
            styles.bubble,
            isUser ? styles.userBubble : styles.assistantBubble,
          ]}
        >
          <Text
            style={[
              styles.messageText,
              isUser ? styles.userText : styles.assistantText,
            ]}
          >
            {item.text || (isLoading && !isUser ? '...' : '')}
          </Text>
          <Text style={styles.timestampText}>{item.timestamp}</Text>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <FlatList
        ref={flatListRef}
        data={chats}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>🤖 AI Assistant Ready</Text>
            <Text style={styles.emptySubtitle}>
              Ask about travel packages, activities, or general questions.
            </Text>
          </View>
        }
      />

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Ask me anything..."
          placeholderTextColor="#94A3B8"
          value={inputText}
          onChangeText={setInputText}
          multiline
        />
        <TouchableOpacity
          style={[
            styles.sendButton,
            !inputText.trim() && styles.sendButtonDisabled,
          ]}
          onPress={handleSend}
          disabled={!inputText.trim()}
        >
          {isLoading && inputText.trim() === '' ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.sendButtonText}>Send</Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  listContent: {
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  messageRow: {
    flexDirection: 'row',
    marginBottom: 16,
    width: '100%',
  },
  userRow: {
    justifyContent: 'flex-end',
  },
  assistantRow: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 16,
  },
  userBubble: {
    backgroundColor: '#6366F1',
    borderBottomRightRadius: 4,
  },
  assistantBubble: {
    backgroundColor: '#F1F5F9',
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
  },
  userText: {
    color: '#FFFFFF',
  },
  assistantText: {
    color: '#0F172A',
  },
  timestampText: {
    fontSize: 9,
    color: '#94A3B8',
    alignSelf: 'flex-end',
    marginTop: 4,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    backgroundColor: '#FFFFFF',
  },
  input: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    fontSize: 14,
    color: '#0F172A',
    maxHeight: 100,
  },
  sendButton: {
    backgroundColor: '#6366F1',
    marginLeft: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#C7D2FE',
  },
  sendButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    paddingHorizontal: 40,
    lineHeight: 18,
  },
});

export default AskAi;
