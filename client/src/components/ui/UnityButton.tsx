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
          background: 'linear-gradient(to bottom, #065f46 0%, #059669 50%, #065f46 100%)',
          borderColor: '#10b981',
          color: '#ecfdf5'
        };
      case 'warning':
        return {
          background: 'linear-gradient(to bottom, #d97706 0%, #f59e0b 50%, #d97706 100%)',
          borderColor: '#fbbf24',
          color: '#fffbeb'
        };
      case 'danger':
        return {
          background: 'linear-gradient(to bottom, #dc2626 0%, #ef4444 50%, #dc2626 100%)',
          borderColor: '#f87171',
          color: '#fef2f2'
        };
      case 'secondary':
        return {
          background: 'linear-gradient(to bottom, #374151 0%, #4b5563 50%, #374151 100%)',
          borderColor: '#6b7280',
          color: '#f9fafb'
        };
      default: // primary
        return {
          background: 'linear-gradient(to bottom, #1e40af 0%, #2563eb 50%, #1e40af 100%)',
          borderColor: '#3b82f6',
          color: '#eff6ff'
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
    border: '2px solid',
    fontWeight: '600',
    fontFamily: 'Georgia, serif',
    textShadow: '1px 1px 3px rgba(0,0,0,0.7)',
    boxShadow: '0 4px 12px rgba(0,0,0,0.4), inset 0 1px 2px rgba(255,255,255,0.2)',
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