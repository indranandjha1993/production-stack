import { cn } from '../../utils'

const variants = {
  primary: 'bg-gradient-to-r from-cyan-500 to-purple-600 text-white hover:from-cyan-600 hover:to-purple-700',
  secondary: 'border-2 border-white/30 text-white hover:bg-white/10',
  ghost: 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
}

const sizes = {
  sm: 'px-4 py-2 text-sm',
  md: 'px-6 py-3 text-base',
  lg: 'px-8 py-4 text-lg'
}

export function Button({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  className = '', 
  ...props 
}) {
  return (
    <button
      className={cn(
        'font-semibold rounded-full transition-all duration-300 transform hover:scale-105',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}
