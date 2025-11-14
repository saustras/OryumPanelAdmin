import { clsx } from 'clsx';
import { type ImgHTMLAttributes } from 'react';

export interface AvatarProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'size'> {
  src?: string;
  alt?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  fallback?: string;
  online?: boolean;
  className?: string;
}

export function Avatar({
  src,
  alt = 'Avatar',
  size = 'md',
  fallback,
  online,
  className,
  ...rest
}: AvatarProps) {
  const initials = fallback || alt.slice(0, 2).toUpperCase();

  return (
    <div className={clsx('relative inline-block', className)}>
      {src ? (
        <img
          src={src}
          alt={alt}
          className={clsx(
            'rounded-full object-cover',
            getSizeClasses(size)
          )}
          {...rest}
        />
      ) : (
        <div
          className={clsx(
            'flex items-center justify-center rounded-full bg-primary-100 text-primary-700 font-semibold',
            getSizeClasses(size)
          )}
        >
          {initials}
        </div>
      )}

      {online !== undefined && (
        <span
          className={clsx(
            'absolute bottom-0 right-0 block rounded-full ring-2 ring-white',
            online ? 'bg-success-500' : 'bg-neutral-400',
            getOnlineDotSize(size)
          )}
        />
      )}
    </div>
  );
}

function getSizeClasses(size: AvatarProps['size']): string {
  const sizes = {
    xs: 'h-6 w-6 text-xs',
    sm: 'h-8 w-8 text-sm',
    md: 'h-10 w-10 text-base',
    lg: 'h-12 w-12 text-lg',
    xl: 'h-16 w-16 text-xl',
    '2xl': 'h-20 w-20 text-2xl',
  };
  return sizes[size || 'md'];
}

function getOnlineDotSize(size: AvatarProps['size']): string {
  const sizes = {
    xs: 'h-1.5 w-1.5',
    sm: 'h-2 w-2',
    md: 'h-2.5 w-2.5',
    lg: 'h-3 w-3',
    xl: 'h-4 w-4',
    '2xl': 'h-5 w-5',
  };
  return sizes[size || 'md'];
}
