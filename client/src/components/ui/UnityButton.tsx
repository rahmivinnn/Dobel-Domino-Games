import React from 'react';

interface UnityButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

const UnityButton: React.FC<UnityButtonProps> = ({ 
  variant = 'primary', 
  size = 'md', 
  children, 
  className = '',
  ...props 
}) => {
  const getVariantStyle = () => {
    switch (variant) {
      case 'success':
        return {
          background: 'linear-gradient(to bottom, #1a5a1a 0%, #2d6e2d 50%, #1a5a1a 100%)',
          borderColor: '#4a654a',
          color: '#e8f0e8'
        };
      case 'warning':
        return {
          background: 'linear-gradient(to bottom, #8b6914 0%, #a67c1a 50%, #8b6914 100%)',
          borderColor: '#b8994d',
          color: '#f5f2e8'
        };
      case 'danger':
        return {
          background: 'linear-gradient(to bottom, #8b2538 0%, #a63142 50%, #8b2538 100%)',
          borderColor: '#c56b78',
          color: '#f0e8e8'
        };
      case 'secondary':
        return {
          background: 'linear-gradient(to bottom, #3a3a3a 0%, #4d4d4d 50%, #3a3a3a 100%)',
          borderColor: '#6b6b6b',
          color: '#e8e8e8'
        };
      default: // primary
        return {
          background: 'linear-gradient(to bottom, #2d2d2d 0%, #404040 50%, #2d2d2d 100%)',
          borderColor: '#5a5a5a',
          color: '#e8e8e8'
        };
    }
  };

  const getSizeStyle = () => {
    switch (size) {
      case 'sm':
        return {
          padding: '8px 16px',
          fontSize: '14px',
          borderRadius: '6px'
        };
      case 'lg':
        return {
          padding: '16px 32px',
          fontSize: '20px',
          borderRadius: '10px'
        };
      default: // md
        return {
          padding: '12px 24px',
          fontSize: '16px',
          borderRadius: '8px'
        };
    }
  };

  const baseStyle = {
    border: '1px solid',
    fontWeight: '600',
    textShadow: '1px 1px 2px rgba(0,0,0,0.5)',
    boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
    transition: 'all 0.2s ease',
    cursor: 'pointer',
    position: 'relative' as const,
    outline: 'none'
  };

  const combinedStyle = {
    ...baseStyle,
    ...getVariantStyle(),
    ...getSizeStyle()
  };

  return (
    <button
      {...props}
      className={`unity-button ${className}`}
      style={combinedStyle}
      onMouseDown={(e) => {
        e.currentTarget.style.transform = 'translateY(1px)';
        e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.4)';
        props.onMouseDown?.(e);
      }}
      onMouseUp={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 2px 6px rgba(0,0,0,0.3)';
        props.onMouseUp?.(e);
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 2px 6px rgba(0,0,0,0.3)';
        props.onMouseLeave?.(e);
      }}
    >
      {children}
    </button>
  );
};

export default UnityButton;