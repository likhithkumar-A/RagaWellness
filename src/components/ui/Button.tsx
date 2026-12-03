import React, { ComponentProps } from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface ButtonProps extends ComponentProps<'button'> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  children?: React.ReactNode;
}

export function Button({ variant = 'primary', size = 'md', className, children, ...props }: ButtonProps) {
  const baseStyles = 'inline-flex items-center justify-center rounded-full font-medium transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variants = {
    primary: 'bg-[var(--color-rw-primary)] text-white hover:bg-[var(--color-rw-secondary)] hover:shadow-lg focus:ring-[var(--color-rw-primary)] active:scale-95',
    secondary: 'bg-[var(--color-rw-mint)] text-[var(--color-rw-dark)] hover:bg-[var(--color-rw-peach)] focus:ring-[var(--color-rw-secondary)] active:scale-95',
    outline: 'border-2 border-[var(--color-rw-primary)] text-[var(--color-rw-primary)] hover:bg-[var(--color-rw-mint-light)] focus:ring-[var(--color-rw-primary)] active:scale-95',
    ghost: 'text-[var(--color-rw-text-sec)] hover:bg-[var(--color-rw-mint)] hover:text-[var(--color-rw-dark)] active:scale-95'
  };

  const sizes = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg'
  };

  return (
    <button
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      {...props}
    >
      {children}
    </button>
  );
}
