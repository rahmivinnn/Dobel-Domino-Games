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
          background: '#059669',
          borderColor: '#047857',
          color: '#ffffff'
        };
      case 'warning':
        return {
          background: '#f59e0b',
          borderColor: '#d97706',
          color: '#ffffff'
        };
      case 'danger':
        return {
          background: '#dc2626',
          borderColor: '#b91c1c',
          color: '#ffffff'
        };
      case 'secondary':
        return {
          background: '#4b5563',
          borderColor: '#374151',
          color: '#ffffff'
        };
      default: // primary
        return {
          background: '#2563eb',
          borderColor: '#1d4ed8',
          color: '#ffffff'
        };
    }
  };

  const getSizeStyle = () => {
    switch (size) {
      case 'sm':
        return {
          padding: '8px 16px',
          fontSize: '14px',
          borderRadius: '4px'
        };
      case 'lg':
        return {
          padding: '16px 32px',
          fontSize: '20px',
          borderRadius: '6px'
        };
      default: // md
        return {
          padding: '12px 24px',
          fontSize: '16px',
          borderRadius: '4px'
        };
    }
  };

  const baseStyle = {
    border: '1px solid',
    fontWeight: '500',
    fontFamily: 'Segoe UI, Roboto, Arial, sans-serif',
    textShadow: 'none',
    boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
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