import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { LLMProvider } from './src/context/LLMContext';
import { ChatScreen } from './src/screens/ChatScreen';

export default function App() {
  return (
    <LLMProvider>
      <ChatScreen />
      <StatusBar style="auto" />
    </LLMProvider>
  );
}