import React from 'react';
import { Heart, ArrowLeft, Mail } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { SignScribeLogo } from '../components/ui/SignScribeLogo';

export const About: React.FC = () => {
  const navigate = useNavigate();

  const teamMembers = [
    {
      name: 'Nikita Patil',
      role: 'Lead AI Researcher',
      email: 'nikipatil281@gmail.com',
      bio: 'GOATed',
    },
    {
      name: 'K. Ajitesh Reddy',
      role: 'Linguistics Expert',
      email: 'ajiteshkanumuru394@gmail.com',
      bio: 'GOATed',
    },
    {
      name: 'Vineet Nag V',
      role: 'Chill Guy',
      email: 'vineetnagv@gmail.com',
      bio: 'GOATed',
    },
  ];


  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>
          
          <div className="flex items-center space-x-4">
            <div className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900 dark:to-purple-900 rounded-lg p-3">
              <SignScribeLogo width={48} height={48} />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">About SignScribe</h1>
              <p className="text-lg text-gray-600 dark:text-gray-400">Breaking Communication Barriers</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-12">
        {/* Mission Statement */}
        <section>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">Our Mission</h2>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
            <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
              SignScribe is dedicated to empowering deaf and hard-of-hearing communities by providing 
              cutting-edge sign language translation technology that breaks down communication barriers 
              and fosters inclusive interactions.
            </p>
            <p className="text-gray-600 dark:text-gray-400">
              Our AI-powered platform enables real-time translation between sign languages and spoken/written 
              languages, making communication accessible to everyone, everywhere.
            </p>
          </div>
        </section>

        {/* How to Use the Platform */}
        <section>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">How to Use SignScribe</h2>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">👋</span>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">1. Sign Up & Setup</h3>
                <p className="text-gray-600 dark:text-gray-400">Create your account and configure your camera settings for optimal sign language recognition.</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">🎥</span>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">2. Start Recording</h3>
                <p className="text-gray-600 dark:text-gray-400">Position yourself in front of the camera and begin signing. Our AI will capture and process your gestures in real-time.</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">💬</span>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">3. Get Translation</h3>
                <p className="text-gray-600 dark:text-gray-400">Receive instant translations in your preferred language with audio playback and text-to-speech options.</p>
              </div>
            </div>
          </div>
        </section>

        {/* What SignScribe Does */}
        <section>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">What SignScribe Does</h2>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">🤖 AI-Powered Translation</h3>
                <ul className="space-y-2 text-gray-600 dark:text-gray-400">
                  <li>• Real-time sign language recognition</li>
                  <li>• Multi-language output support</li>
                  <li>• High accuracy gesture interpretation</li>
                  <li>• Context-aware translation</li>
                </ul>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">🌐 Accessibility Features</h3>
                <ul className="space-y-2 text-gray-600 dark:text-gray-400">
                  <li>• Screen reader optimization</li>
                  <li>• Adjustable font sizes</li>
                  <li>• High contrast modes</li>
                  <li>• Keyboard navigation support</li>
                </ul>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">🎯 User-Centric Design</h3>
                <ul className="space-y-2 text-gray-600 dark:text-gray-400">
                  <li>• Intuitive interface for all skill levels</li>
                  <li>• Customizable user preferences</li>
                  <li>• Multiple user type support</li>
                  <li>• Video chat integration</li>
                </ul>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">🔒 Privacy & Security</h3>
                <ul className="space-y-2 text-gray-600 dark:text-gray-400">
                  <li>• Local video processing</li>
                  <li>• End-to-end encryption</li>
                  <li>• No data storage on servers</li>
                  <li>• GDPR & CCPA compliant</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">How It Works</h2>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">1</div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">Computer Vision Processing</h3>
                  <p className="text-gray-600 dark:text-gray-400">Our advanced computer vision algorithms capture and analyze hand movements, facial expressions, and body language from your camera feed.</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="w-8 h-8 bg-green-500 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">2</div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">Machine Learning Recognition</h3>
                  <p className="text-gray-600 dark:text-gray-400">Trained neural networks identify specific signs, gestures, and their contextual meanings using deep learning models optimized for sign language recognition.</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="w-8 h-8 bg-purple-500 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">3</div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">Natural Language Processing</h3>
                  <p className="text-gray-600 dark:text-gray-400">The recognized signs are processed through NLP pipelines to construct coherent sentences and translate them into your chosen output language.</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="w-8 h-8 bg-orange-500 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">4</div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">Real-time Output</h3>
                  <p className="text-gray-600 dark:text-gray-400">Translations are delivered instantly with confidence scores, audio playback options, and the ability to save or share the converted text.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Team Section */}
        <section>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6 flex items-center space-x-2">
            <Heart className="h-6 w-6 text-red-500" />
            <span>Our Team</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {teamMembers.map((member, index) => (
              <div key={index} className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <div className="flex items-start space-x-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{member.name}</h3>
                    <p className="text-primary font-medium mb-2">{member.role}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{member.bio}</p>
                    <a
                      href={`mailto:${member.email}`}
                      className="flex items-center space-x-2 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 text-sm transition-colors"
                    >
                      <Mail className="h-4 w-4" />
                      <span>{member.email}</span>
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>


        {/* Acknowledgments */}
        <section>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">Acknowledgments</h2>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              SignScribe was built with the invaluable input and collaboration of the deaf and hard-of-hearing 
              community. We extend our deepest gratitude to:
            </p>
            <ul className="space-y-2 text-gray-600 dark:text-gray-400">
              <li>• Deaf community advocates and beta testers</li>
              <li>• Sign language interpreters and educators</li>
              <li>• Accessibility consultants and UX researchers</li>
              <li>• Open source contributors and supporters</li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
};