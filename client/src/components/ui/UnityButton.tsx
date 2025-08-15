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
          background: 'linear-gradient(135deg, #48CAE4, #023E8A)',
          borderColor: '#ffffff',
          color: '#ffffff',
          boxShadow: '0 6px 20px rgba(72, 202, 228, 0.4)'
        };
      case 'warning':
        return {
          background: 'linear-gradient(135deg, #FFB347, #FF8C42)',
          borderColor: '#ffffff',
          color: '#ffffff',
          boxShadow: '0 6px 20px rgba(255, 179, 71, 0.4)'
        };
      case 'danger':
        return {
          background: 'linear-gradient(135deg, #FF6B6B, #EE5A24)',
          borderColor: '#ffffff',
          color: '#ffffff',
          boxShadow: '0 6px 20px rgba(255, 107, 107, 0.4)'
        };
      case 'secondary':
        return {
          background: 'linear-gradient(135deg, #A8E6CF, #88D8A3)',
          borderColor: '#ffffff',
          color: '#ffffff',
          boxShadow: '0 6px 20px rgba(168, 230, 207, 0.4)'
        };
      default: // primary
        return {
          background: 'linear-gradient(135deg, #667EEA, #764BA2)',
          borderColor: '#ffffff',
          color: '#ffffff',
          boxShadow: '0 6px 20px rgba(102, 126, 234, 0.4)'
        };
    }
  };

  const getSizeStyle = () => {
    switch (size) {
      case 'sm':
        return {
          padding: '12px 24px',
          fontSize: '14px',
          borderRadius: '20px'
        };
      case 'lg':
        return {
          padding: '20px 40px',
          fontSize: '20px',
          borderRadius: '25px'
        };
      default: // md
        return {
          padding: '16px 32px',
          fontSize: '16px',
          borderRadius: '22px'
        };
    }
  };

  const baseStyle = {
    border: '3px solid',
    fontWeight: '800',
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    textShadow: '0 2px 4px rgba(0,0,0,0.3)',
    letterSpacing: '0.5px',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    cursor: 'pointer',
    position: 'relative' as const,
    outline: 'none',
    borderStyle: 'solid',
    textTransform: 'uppercase' as const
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
        e.currentTarget.style.transform = 'translateY(2px) scale(0.98)';
        e.currentTarget.style.boxShadow = combinedStyle.boxShadow?.replace('0 4px 12px', '0 2px 6px') || '0 2px 6px rgba(0,0,0,0.3)';
        props.onMouseDown?.(e);
      }}
      onMouseUp={(e) => {
        e.currentTarget.style.transform = 'translateY(0) scale(1)';
        e.currentTarget.style.boxShadow = combinedStyle.boxShadow || '0 4px 12px rgba(0,0,0,0.3)';
        props.onMouseUp?.(e);
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0) scale(1)';
        e.currentTarget.style.boxShadow = combinedStyle.boxShadow || '0 4px 12px rgba(0,0,0,0.3)';
        props.onMouseLeave?.(e);
      }}
    >
      {children}
    </button>
  );
};

export default UnityButton;