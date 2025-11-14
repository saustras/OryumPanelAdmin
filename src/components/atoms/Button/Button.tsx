import { motion } from 'framer-motion';
import { type ReactNode, type ComponentPropsWithoutRef } from 'react';
import { clsx } from 'clsx';

type BaseButtonProps = Omit<
  ComponentPropsWithoutRef<'button'>,
  'type' | 'onDrag' | 'onDragEnd' | 'onDragStart'
>;

export interface ButtonProps extends BaseButtonProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  fullWidth?: boolean;
  icon?: ReactNode;
  iconPosition?: 'left' | 'right';
  children: ReactNode;
  type?: 'button' | 'submit' | 'reset';
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  icon,
  iconPosition = 'left',
  children,
  className,
  type = 'button',
  onClick,
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;

  const MotionButton = motion.button;

  return (
    <MotionButton
      whileHover={isDisabled ? undefined : { scale: 1.02 }}
      whileTap={isDisabled ? undefined : { scale: 0.98 }}
      transition={{ duration: 0.2 }}
      className={clsx(
        'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200',
        'focus:outline-none focus:ring-2 focus:ring-offset-2',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        getVariantClasses(variant),
        getSizeClasses(size),
        fullWidth && 'w-full',
        className
      )}
      disabled={isDisabled}
      onClick={onClick}
      type={type}
      {...(rest as any)}
    >
      {loading && (
        <svg
          className={clsx('animate-spin', size === 'sm' ? 'h-4 w-4' : 'h-5 w-5', children && 'mr-2')}
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      )}
      {icon && !loading && iconPosition === 'left' && (
        <span className={clsx(children && 'mr-2')}>{icon}</span>
      )}
      {children && <span>{children}</span>}
      {icon && !loading && iconPosition === 'right' && (
        <span className={clsx(children && 'ml-2')}>{icon}</span>
      )}
    </MotionButton>
  );
}

function getVariantClasses(variant: ButtonProps['variant']): string {
  const variants = {
    primary:
      'bg-primary-500 hover:bg-primary-600 active:bg-primary-700 text-white focus:ring-primary-500',
    secondary:
      'bg-neutral-800 hover:bg-neutral-900 active:bg-neutral-900 text-white focus:ring-neutral-600',
    outline:
      'border-2 border-primary-500 text-primary-500 hover:bg-primary-50 active:bg-primary-100 focus:ring-primary-500',
    ghost:
      'text-neutral-800 hover:bg-neutral-100 active:bg-neutral-200 focus:ring-neutral-400',
    danger:
      'bg-error-500 hover:bg-error-600 active:bg-error-700 text-white focus:ring-error-500',
  };
  return variants[variant || 'primary'];
}

function getSizeClasses(size: ButtonProps['size']): string {
  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };
  return sizes[size || 'md'];
}
