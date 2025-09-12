import React from 'react';

interface SignScribeLogoProps {
  className?: string;
  width?: number;
  height?: number;
}

export const SignScribeLogo: React.FC<SignScribeLogoProps> = ({ 
  className = '', 
  width = 48, 
  height = 48 
}) => {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 48 48"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        {/* Indian Flag Gradient */}
        <linearGradient id="indianFlag" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FF9933" />
          <stop offset="33%" stopColor="#FFFFFF" />
          <stop offset="33%" stopColor="#138808" />
          <stop offset="66%" stopColor="#138808" />
          <stop offset="66%" stopColor="#000080" />
          <stop offset="100%" stopColor="#000080" />
        </linearGradient>
        
        {/* Microphone Gradient */}
        <linearGradient id="micGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4F46E5" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
        
        {/* Hand Gradient */}
        <linearGradient id="handGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#EF4444" />
        </linearGradient>
      </defs>
      
      {/* Background Circle with Indian Flag Colors */}
      <circle cx="24" cy="24" r="22" fill="url(#indianFlag)" opacity="0.1" />
      
      {/* Main Hand Sign */}
      <g transform="translate(8, 10)">
        {/* Palm */}
        <path
          d="M16 6c-1.5 0-3 1-3 2.5v8c0 2-1.5 3.5-3.5 3.5S6 18.5 6 16.5V12c0-1.5-1.5-3-3-3s-3 1.5-3 3v8c0 6 4.5 10 10.5 10S21 26 21 20V8.5C21 7 19.5 6 16 6z"
          fill="url(#handGradient)"
          opacity="0.8"
        />
        
        {/* Fingers */}
        <ellipse cx="5" cy="8" rx="1.5" ry="3" fill="url(#handGradient)" />
        <ellipse cx="9" cy="6" rx="1.5" ry="4" fill="url(#handGradient)" />
        <ellipse cx="13" cy="6.5" rx="1.5" ry="3.5" fill="url(#handGradient)" />
        <ellipse cx="17" cy="8" rx="1.5" ry="3" fill="url(#handGradient)" />
      </g>
      
      {/* Microphone */}
      <g transform="translate(28, 8)">
        {/* Microphone body */}
        <rect x="0" y="4" width="6" height="10" rx="3" fill="url(#micGradient)" />
        
        {/* Microphone grille */}
        <line x1="1" y1="6" x2="5" y2="6" stroke="white" strokeWidth="0.5" opacity="0.7" />
        <line x1="1" y1="8" x2="5" y2="8" stroke="white" strokeWidth="0.5" opacity="0.7" />
        <line x1="1" y1="10" x2="5" y2="10" stroke="white" strokeWidth="0.5" opacity="0.7" />
        <line x1="1" y1="12" x2="5" y2="12" stroke="white" strokeWidth="0.5" opacity="0.7" />
        
        {/* Microphone stand */}
        <line x1="3" y1="14" x2="3" y2="18" stroke="url(#micGradient)" strokeWidth="2" />
        <ellipse cx="3" cy="18" rx="3" ry="1" fill="url(#micGradient)" opacity="0.6" />
        
        {/* Sound waves */}
        <path
          d="M8 7 C10 7 12 8 12 9 C12 10 10 11 8 11"
          stroke="url(#micGradient)"
          strokeWidth="1"
          fill="none"
          opacity="0.5"
        />
        <path
          d="M8 6 C11 6 14 7.5 14 9 C14 10.5 11 12 8 12"
          stroke="url(#micGradient)"
          strokeWidth="1"
          fill="none"
          opacity="0.3"
        />
      </g>
      
      {/* Hindi Character (देव for "Deva" - divine/god) */}
      <text
        x="12"
        y="42"
        fontSize="8"
        fill="#138808"
        fontFamily="serif"
        textAnchor="middle"
        opacity="0.8"
      >
        देव
      </text>
      
      {/* Kannada Character (ಕನ್ನಡ) */}
      <text
        x="36"
        y="42"
        fontSize="8"
        fill="#FF9933"
        fontFamily="serif"
        textAnchor="middle"
        opacity="0.8"
      >
        ಕನ್
      </text>
      
      {/* Connection Lines */}
      <path
        d="M18 18 Q24 20 30 18"
        stroke="#4F46E5"
        strokeWidth="2"
        fill="none"
        opacity="0.3"
        strokeDasharray="2,2"
      />
      
      {/* Small decorative elements */}
      <circle cx="6" cy="6" r="1" fill="#FF9933" opacity="0.6" />
      <circle cx="42" cy="6" r="1" fill="#138808" opacity="0.6" />
      <circle cx="6" cy="42" r="1" fill="#000080" opacity="0.6" />
      <circle cx="42" cy="42" r="1" fill="#EF4444" opacity="0.6" />
    </svg>
  );
};