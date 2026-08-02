import React, { useEffect, useRef } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Text,
  SafeAreaView,
} from 'react-native';
import { useLLM } from '../context/LLMContext';
import { ChatMessage } from '../components/ChatMessage';
import { ChatInput } from '../components/ChatInput';

export const ChatScreen: React.FC = () => {
  const { 
    messages, 
    isLoading, 
    isModelLoading, 
    progress, 
    initialize, 
    sendMessage, 
    stopGeneration 
  } = useLLM();
  
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    initialize();
  }, [initialize]);

  if (isModelLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading AI Model...</Text>
        <Text style={styles.progressText}>{Math.round(progress)}%</Text>
        <Text style={styles.subText}>First launch may take 1-2 minutes</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>Native LLM</Text>
        <View style={styles.statusIndicator}>
          <View style={[styles.dot, !isLoading && styles.dotReady]} />
          <Text style={styles.statusText}>
            {isLoading ? 'Generating...' : 'Ready'}
          </Text>
        </View>
      </View>

      <FlatList
        ref={flatListRef}
        data={messages.filter(m => m.role !== 'system')}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ChatMessage role={item.role} content={item.content} />
        )}
        contentContainerStyle={styles.messagesList}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
      />

      <ChatInput 
        onSend={sendMessage} 
        isLoading={isLoading} 
        onStop={stopGeneration}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  headerText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF9500',
    marginRight: 6,
  },
  dotReady: {
    backgroundColor: '#34C759',
  },
  statusText: {
    fontSize: 12,
    color: '#8E8E93',
  },
  messagesList: {
    paddingVertical: 12,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 18,
    fontWeight: '600',
  },
  progressText: {
    marginTop: 8,
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  subText: {
    marginTop: 8,
    fontSize: 14,
    color: '#8E8E93',
  },
});