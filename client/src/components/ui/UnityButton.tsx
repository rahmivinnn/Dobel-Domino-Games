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
          background: 'linear-gradient(to bottom, #228B22 0%, #32CD32 50%, #228B22 100%)',
          borderColor: '#90EE90',
          color: '#F0FFF0'
        };
      case 'warning':
        return {
          background: 'linear-gradient(to bottom, #DAA520 0%, #FFD700 50%, #DAA520 100%)',
          borderColor: '#FFFF99',
          color: '#FFFAF0'
        };
      case 'danger':
        return {
          background: 'linear-gradient(to bottom, #DC143C 0%, #FF6347 50%, #DC143C 100%)',
          borderColor: '#FFB6C1',
          color: '#FFF0F5'
        };
      case 'secondary':
        return {
          background: 'linear-gradient(to bottom, #696969 0%, #808080 50%, #696969 100%)',
          borderColor: '#C0C0C0',
          color: '#F5F5F5'
        };
      default: // primary
        return {
          background: 'linear-gradient(to bottom, #8B4513 0%, #A0522D 50%, #8B4513 100%)',
          borderColor: '#CD853F',
          color: '#FFF8DC'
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
    border: '3px ridge',
    fontWeight: 'bold',
    textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
    boxShadow: '0 6px 12px rgba(0,0,0,0.4), inset 0 1px 2px rgba(255,255,255,0.2)',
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
        e.currentTarget.style.transform = 'translateY(2px)';
        e.currentTarget.style.boxShadow = '0 2px 6px rgba(0,0,0,0.4), inset 0 1px 2px rgba(255,255,255,0.2)';
        props.onMouseDown?.(e);
      }}
      onMouseUp={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 6px 12px rgba(0,0,0,0.4), inset 0 1px 2px rgba(255,255,255,0.2)';
        props.onMouseUp?.(e);
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 6px 12px rgba(0,0,0,0.4), inset 0 1px 2px rgba(255,255,255,0.2)';
        props.onMouseLeave?.(e);
      }}
    >
      {children}
    </button>
  );
};

export default UnityButton;