import React from 'react';
import { 
  Users, 
  User,
  Globe, 
  Shield, 
  Zap, 
  Heart, 
  Award, 
  CheckCircle, 
  Star,
  MessageCircle,
  Camera,
  Languages
} from 'lucide-react';
import { SignScribeLogo } from '../ui/SignScribeLogo';
import { Waves } from '../ui/wave-background';

interface AuthMarketingPanelProps {
  isSignUp?: boolean;
}

export const AuthMarketingPanel: React.FC<AuthMarketingPanelProps> = ({ isSignUp = false }) => {
  const features = [
    {
      icon: Camera,
      title: 'Real-time Translation',
      description: 'AI-powered sign language to text translation in real-time'
    },
    {
      icon: Users,
      title: 'Built with Community',
      description: 'Designed in collaboration with the deaf and hard-of-hearing community'
    },
    {
      icon: Shield,
      title: 'Privacy First',
      description: 'Your video stays on your device. No data stored on our servers'
    },
    {
      icon: Globe,
      title: 'Multiple Languages',
      description: 'Support for ASL, ISL, and translation to 9+ spoken languages'
    },
    {
      icon: Zap,
      title: 'Lightning Fast',
      description: 'Get translations in under 2 seconds with 95%+ accuracy'
    },
    {
      icon: Heart,
      title: 'Accessible Design',
      description: 'Built for everyone with screen reader support and keyboard navigation'
    }
  ];

  const stats = [
    { number: '50K+', label: 'Active Users' },
    { number: '95%', label: 'Accuracy Rate' },
    { number: '1M+', label: 'Translations' },
    { number: '9+', label: 'Languages' }
  ];

  const testimonials = [
    {
      name: 'Sarah M.',
      role: 'Educator',
      text: 'SignScribe has transformed how I communicate with my deaf students.',
      rating: 5
    },
    {
      name: 'Alex K.',
      role: 'Community Member',
      text: 'Finally, technology that understands our needs and respects our privacy.',
      rating: 5
    }
  ];

  return (
    <div className="hidden lg:flex lg:w-3/5 relative overflow-hidden">
      {/* Base gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600"></div>
      
      {/* Wave Background with SignScribe colors */}
      <Waves 
        className="absolute inset-0" 
        backgroundColor="transparent"
        strokeColor="rgba(255, 255, 255, 0.15)"
        pointerSize={0.2}
      />
      
      {/* Subtle overlay for better text readability */}
      <div className="absolute inset-0 bg-black/20"></div>
      
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full -translate-y-24 translate-x-24 animate-pulse"></div>
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/3 rounded-full translate-y-16 -translate-x-16 animate-pulse"></div>
      
      <div className="relative z-10 flex flex-col justify-center p-12 text-white">
        {/* Logo and brand */}
        <div className="flex items-center space-x-4 mb-8">
          <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3">
            <SignScribeLogo width={40} height={40} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">SignScribe</h1>
            <p className="text-white/80 text-sm">Breaking Communication Barriers</p>
          </div>
        </div>

        {/* Main headline */}
        <div className="mb-12">
          <h2 className="text-4xl font-bold leading-tight mb-4">
            {isSignUp ? (
              <>
                Join thousands who are
                <br />
                <span className="text-yellow-300">bridging communication</span>
                <br />
                with AI-powered translation
              </>
            ) : (
              <>
                Welcome back to
                <br />
                <span className="text-yellow-300">seamless communication</span>
                <br />
                powered by AI
              </>
            )}
          </h2>
          <p className="text-white/90 text-lg">
            {isSignUp 
              ? 'Transform how you communicate with real-time sign language translation.'
              : 'Continue your journey toward barrier-free communication.'
            }
          </p>
        </div>

        {/* Key features */}
        <div className="mb-12">
          <h3 className="text-xl font-semibold mb-6 flex items-center space-x-2">
            <Award className="h-5 w-5 text-yellow-300" />
            <span>Why Choose SignScribe?</span>
          </h3>
          <div className="grid grid-cols-1 gap-6">
            {features.slice(0, 3).map((feature, index) => (
              <div key={index} className="flex items-start space-x-4">
                <div className="bg-white/20 backdrop-blur-sm rounded-lg p-2 mt-1">
                  <feature.icon className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h4 className="font-semibold text-white mb-1">{feature.title}</h4>
                  <p className="text-white/80 text-sm">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="mb-12">
          <div className="grid grid-cols-2 gap-6">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl font-bold text-yellow-300 mb-1">{stat.number}</div>
                <div className="text-white/80 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Testimonial */}
        {isSignUp && (
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6">
            <div className="flex items-center space-x-1 mb-3">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-yellow-300 text-yellow-300" />
              ))}
            </div>
            <blockquote className="text-white/90 mb-4 italic">
              "{testimonials[0].text}"
            </blockquote>
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                <User className="h-5 w-5 text-white" />
              </div>
              <div>
                <div className="text-white font-semibold text-sm">{testimonials[0].name}</div>
                <div className="text-white/70 text-xs">{testimonials[0].role}</div>
              </div>
            </div>
          </div>
        )}

        {/* Trust indicators */}
        <div className="mt-8 pt-8 border-t border-white/20">
          <div className="flex items-center justify-between text-sm text-white/70">
            <div className="flex items-center space-x-2">
              <Shield className="h-4 w-4" />
              <span>GDPR Compliant</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4" />
              <span>SOC2 Certified</span>
            </div>
            <div className="flex items-center space-x-2">
              <Heart className="h-4 w-4" />
              <span>Community Driven</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};