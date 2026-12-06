import React from 'react';

export const Button = React.forwardRef(({ as: Component = 'button', children, variant = 'primary', className = '', ...props }, ref) => {
  const base = 'inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none';
  const variants = {
    primary: 'bg-emerald-600 text-white hover:bg-emerald-700 focus-visible:ring-emerald-500',
    secondary: 'bg-white border border-emerald-600 text-emerald-600 hover:bg-emerald-50 focus-visible:ring-emerald-500',
  }[variant];
  const classes = `${base} ${variants} ${className}`;
  return (
    <Component ref={ref} className={classes} {...props}>
      {children}
    </Component>
  );
});

Button.displayName = 'Button';
