import React from 'react';
import { Heart, MessageCircle, Users, Zap } from 'lucide-react';
import { VideoCapture } from '../components/features/VideoCapture';
import { TranslationDisplay } from '../components/features/TranslationDisplay';
import { TranslationHistory } from '../components/features/TranslationHistory';

export const GeneralDashboard: React.FC = () => {
  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-gray-900">Welcome to SignScribe</h1>
        <p className="text-lg text-gray-600 mt-2">Breaking communication barriers, one sign at a time</p>
      </div>

      {/* Feature Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6 text-center">
          <Zap className="h-8 w-8 text-blue-600 mx-auto mb-3" />
          <h3 className="font-semibold text-gray-900">Real-time Translation</h3>
          <p className="text-sm text-gray-600 mt-1">Instant sign language to text conversion</p>
        </div>
        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-6 text-center">
          <MessageCircle className="h-8 w-8 text-green-600 mx-auto mb-3" />
          <h3 className="font-semibold text-gray-900">Multiple Languages</h3>
          <p className="text-sm text-gray-600 mt-1">Support for Hindi, Kannada, and English</p>
        </div>
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-6 text-center">
          <Users className="h-8 w-8 text-purple-600 mx-auto mb-3" />
          <h3 className="font-semibold text-gray-900">Community Driven</h3>
          <p className="text-sm text-gray-600 mt-1">Built with and for the deaf community</p>
        </div>
        <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-6 text-center">
          <Heart className="h-8 w-8 text-orange-600 mx-auto mb-3" />
          <h3 className="font-semibold text-gray-900">Accessibility First</h3>
          <p className="text-sm text-gray-600 mt-1">Designed for everyone, everywhere</p>
        </div>
      </div>

      {/* Main Translation Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column - Video Capture */}
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-lg">
            <div className="px-6 py-4 border-b">
              <h2 className="text-lg font-semibold text-gray-900">Start Translating</h2>
              <p className="text-sm text-gray-600">Position yourself in front of the camera and start signing</p>
            </div>
            <div className="p-6">
              <VideoCapture />
            </div>
          </div>

          {/* Quick Tips */}
          <div className="bg-blue-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-blue-900 mb-3">Quick Tips</h3>
            <ul className="space-y-2 text-sm text-blue-800">
              <li>• Ensure good lighting for better accuracy</li>
              <li>• Position yourself clearly in frame</li>
              <li>• Sign at a comfortable, natural pace</li>
              <li>• Use the supported sign languages for best results</li>
            </ul>
          </div>
        </div>
        
        {/* Right Column - Translation & History */}
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-lg">
            <div className="px-6 py-4 border-b">
              <h2 className="text-lg font-semibold text-gray-900">Live Translation</h2>
            </div>
            <div className="p-6">
              <TranslationDisplay />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-lg">
            <div className="px-6 py-4 border-b">
              <h2 className="text-lg font-semibold text-gray-900">Translation History</h2>
            </div>
            <div className="p-6">
              <TranslationHistory />
            </div>
          </div>
        </div>
      </div>

      {/* Call to Action */}
      <div className="mt-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg p-8 text-center text-white">
        <h2 className="text-2xl font-bold mb-4">Ready to Get Started?</h2>
        <p className="text-lg opacity-90 mb-6">Join thousands of users breaking communication barriers every day</p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button className="px-6 py-3 bg-white text-blue-600 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
            Learn More
          </button>
          <button className="px-6 py-3 bg-blue-700 text-white rounded-lg font-semibold hover:bg-blue-800 transition-colors">
            Contact Support
          </button>
        </div>
      </div>
    </main>
  );
};