import React, { createContext, useContext, useState, useCallback } from 'react';
import { initLlama, LlamaContext } from 'llama.rn';
import { modelManager } from '../services/ModelManager';

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
}

interface LLMContextType {
  context: LlamaContext | null;
  messages: Message[];
  isLoading: boolean;
  isModelLoading: boolean;
  progress: number;
  initialize: () => Promise<void>;
  sendMessage: (content: string) => Promise<void>;
  clearMessages: () => void;
  stopGeneration: () => void;
}

const LLMContext = createContext<LLMContextType | undefined>(undefined);

export const LLMProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [context, setContext] = useState<LlamaContext | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isModelLoading, setIsModelLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const initialize = useCallback(async () => {
    if (context) return;
    
    setIsModelLoading(true);
    setProgress(0);
    
    try {
      const modelPath = await modelManager.initialize();
      if (!modelPath) {
        throw new Error('Model not available');
      }

      setProgress(50);

      // Initialize llama.rn context
      const ctx = await initLlama({
        model: modelPath,
        use_mlock: true,
        n_ctx: 2048,
        n_batch: 512,
        n_threads: 4, // Adjust based on device cores
        n_gpu_layers: 0, // CPU only for compatibility
      });

      setContext(ctx);
      setProgress(100);
      
      // Add system message
      setMessages([{
        id: 'system-1',
        role: 'system',
        content: 'You are a helpful AI assistant running locally on this device.',
        timestamp: new Date(),
      }]);
      
    } catch (error) {
      console.error('Initialization error:', error);
      throw error;
    } finally {
      setIsModelLoading(false);
    }
  }, [context]);

  const sendMessage = useCallback(async (content: string) => {
    if (!context || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // Format for TinyLlama chat
      const prompt = `<|system|>
You are a helpful AI assistant.</s>
<|user|>
${content}</s>
<|assistant|>`;

      const response = await context.completion({
        prompt,
        n_predict: 256,
        temperature: 0.7,
        top_k: 40,
        top_p: 0.9,
        stop: ['</s>', '<|user|>', '<|assistant|>'],
      });

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.content.trim(),
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Generation error:', error);
    } finally {
      setIsLoading(false);
    }
  }, [context, isLoading]);

  const stopGeneration = useCallback(() => {
    if (context) {
      context.stopCompletion();
    }
    setIsLoading(false);
  }, [context]);

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  return (
    <LLMContext.Provider value={{
      context,
      messages,
      isLoading,
      isModelLoading,
      progress,
      initialize,
      sendMessage,
      clearMessages,
      stopGeneration,
    }}>
      {children}
    </LLMContext.Provider>
  );
};

export const useLLM = () => {
  const ctx = useContext(LLMContext);
  if (!ctx) throw new Error('useLLM must be used within LLMProvider');
  return ctx;
};