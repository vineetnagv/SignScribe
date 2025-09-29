import React from 'react';
import { MessageCircle } from 'lucide-react';
import { sanitizeChatMessage } from '../../../utils/validation';

interface Message {
  id: string;
  text: string;
  sender: 'local' | 'remote';
  timestamp: Date;
}

interface ChatPanelProps {
  messages: Message[];
  newMessage: string;
  setNewMessage: (value: string) => void;
  onSendMessage: () => void;
}

export const ChatPanel: React.FC<ChatPanelProps> = ({
  messages,
  newMessage,
  setNewMessage,
  onSendMessage,
}) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
      <div className="bg-gray-100 dark:bg-gray-700 px-4 py-3 border-b border-gray-200 dark:border-gray-600">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center space-x-2">
          <MessageCircle className="h-4 w-4" />
          <span>Chat & Translations</span>
        </h3>
      </div>

      <div className="h-64 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 text-center text-sm">
            Messages and translations will appear here
          </p>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.sender === 'local' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-xs px-3 py-2 rounded-lg text-sm ${
                message.sender === 'local'
                  ? 'bg-blue-600 text-white'
                  : message.text.startsWith('[Translation]')
                  ? 'bg-purple-100 dark:bg-purple-900 text-purple-900 dark:text-purple-100'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-100'
              }`}>
                {message.text}
              </div>
            </div>
          ))
        )}
      </div>

      <div className="border-t border-gray-200 dark:border-gray-600 p-4">
        <div className="flex space-x-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => {
              const sanitized = sanitizeChatMessage(e.target.value);
              setNewMessage(sanitized);
            }}
            onKeyPress={(e) => e.key === 'Enter' && onSendMessage()}
            maxLength={500}
            className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Type a message..."
          />
          <button
            onClick={onSendMessage}
            disabled={!newMessage.trim()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
};