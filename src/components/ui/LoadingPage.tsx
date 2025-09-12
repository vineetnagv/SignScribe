import React from 'react';
import { SignScribeLogo } from './SignScribeLogo';

export const LoadingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
      <div className="text-center">
        {/* Logo with pulse animation */}
        <div className="mb-8">
          <div className="relative">
            {/* Outer glow ring */}
            <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-400 to-purple-400 opacity-20 animate-ping" 
                 style={{ padding: '2rem' }}></div>
            
            {/* Logo container */}
            <div className="relative bg-white dark:bg-gray-800 rounded-full p-6 shadow-2xl border-4 border-white dark:border-gray-700">
              <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-full p-4">
                <SignScribeLogo width={64} height={64} className="text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Brand name with typing effect */}
        <div className="mb-6">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2 animate-fade-in">
            SignScribe
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 animate-fade-in-delay">
            Breaking Communication Barriers
          </p>
        </div>

        {/* Loading indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
            <div className="w-3 h-3 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
            <div className="w-3 h-3 bg-pink-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 animate-pulse">
            Loading your experience...
          </p>
        </div>

        {/* Progress bar */}
        <div className="w-64 mx-auto">
          <div className="bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-full animate-loading-bar"></div>
          </div>
        </div>

        {/* Taglines that rotate */}
        <div className="mt-8 h-6">
          <p className="text-xs text-gray-400 dark:text-gray-500 animate-fade-cycle">
            AI-powered sign language translation
          </p>
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes loading-bar {
          0% { width: 0%; transform: translateX(-100%); }
          50% { width: 100%; transform: translateX(0%); }
          100% { width: 100%; transform: translateX(100%); }
        }
        
        @keyframes fade-cycle {
          0%, 100% { opacity: 0; }
          50% { opacity: 1; }
        }
        
        .animate-fade-in {
          animation: fade-in 0.8s ease-out forwards;
        }
        
        .animate-fade-in-delay {
          animation: fade-in 0.8s ease-out 0.3s forwards;
          opacity: 0;
        }
        
        .animate-loading-bar {
          animation: loading-bar 2s ease-in-out infinite;
        }
        
        .animate-fade-cycle {
          animation: fade-cycle 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};