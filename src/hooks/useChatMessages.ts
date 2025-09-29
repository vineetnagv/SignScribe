import { useState } from 'react';
import { sanitizeChatMessage, checkRateLimit } from '../utils/validation';

interface Message {
  id: string;
  text: string;
  sender: 'local' | 'remote';
  timestamp: Date;
}

export const useChatMessages = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');

  const sendMessage = () => {
    const trimmed = newMessage.trim();
    if (!trimmed) return;

    // Rate limiting - max 10 messages per minute
    if (!checkRateLimit('chat-messages', 10, 60000)) {
      alert('Too many messages sent. Please wait before sending another message.');
      return;
    }

    // Sanitize the message
    const sanitizedMessage = sanitizeChatMessage(trimmed);
    if (!sanitizedMessage) {
      alert('Message contains invalid content and cannot be sent.');
      return;
    }

    const message: Message = {
      id: Date.now().toString(),
      text: sanitizedMessage,
      sender: 'local',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, message]);
    setNewMessage('');

    // Simulate translation
    setTimeout(() => {
      const translatedMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: `[Translation] ${sanitizedMessage}`,
        sender: 'remote',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, translatedMessage]);
    }, 1000);
  };

  return {
    messages,
    newMessage,
    setNewMessage,
    sendMessage,
  };
};