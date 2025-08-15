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
          background: 'linear-gradient(145deg, #10b981, #047857)',
          borderColor: '#065f46',
          color: '#ffffff',
          boxShadow: '0 4px 12px rgba(5, 150, 105, 0.4), inset 0 1px 2px rgba(255,255,255,0.2)'
        };
      case 'warning':
        return {
          background: 'linear-gradient(145deg, #f59e0b, #d97706)',
          borderColor: '#92400e',
          color: '#ffffff',
          boxShadow: '0 4px 12px rgba(245, 158, 11, 0.4), inset 0 1px 2px rgba(255,255,255,0.2)'
        };
      case 'danger':
        return {
          background: 'linear-gradient(145deg, #ef4444, #dc2626)',
          borderColor: '#991b1b',
          color: '#ffffff',
          boxShadow: '0 4px 12px rgba(239, 68, 68, 0.4), inset 0 1px 2px rgba(255,255,255,0.2)'
        };
      case 'secondary':
        return {
          background: 'linear-gradient(145deg, #8b5cf6, #7c3aed)',
          borderColor: '#5b21b6',
          color: '#ffffff',
          boxShadow: '0 4px 12px rgba(139, 92, 246, 0.4), inset 0 1px 2px rgba(255,255,255,0.2)'
        };
      default: // primary
        return {
          background: 'linear-gradient(145deg, #3b82f6, #2563eb)',
          borderColor: '#1d4ed8',
          color: '#ffffff',
          boxShadow: '0 4px 12px rgba(59, 130, 246, 0.4), inset 0 1px 2px rgba(255,255,255,0.2)'
        };
    }
  };

  const getSizeStyle = () => {
    switch (size) {
      case 'sm':
        return {
          padding: '10px 20px',
          fontSize: '14px',
          borderRadius: '8px'
        };
      case 'lg':
        return {
          padding: '18px 36px',
          fontSize: '20px',
          borderRadius: '12px'
        };
      default: // md
        return {
          padding: '14px 28px',
          fontSize: '16px',
          borderRadius: '10px'
        };
    }
  };

  const baseStyle = {
    border: '2px solid',
    fontWeight: '700',
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    textShadow: '0 1px 2px rgba(0,0,0,0.8)',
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