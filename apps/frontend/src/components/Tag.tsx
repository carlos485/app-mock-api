export type TagVariant = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'violet';

type TagProps = {
  children: React.ReactNode;
  variant?: TagVariant;
  className?: string;
};

const variantClasses: Record<TagVariant, string> = {
  default: 'bg-gray-800 text-gray-300 border-gray-700',
  success: 'bg-green-950 text-green-400 border-green-800',
  warning: 'bg-yellow-950 text-yellow-400 border-yellow-800',
  danger: 'bg-red-950 text-red-400 border-red-800',
  info: 'bg-blue-950 text-blue-400 border-blue-800',
  violet: 'bg-violet-950 text-violet-400 border-violet-800',
};

export function Tag({ children, variant = 'default', className = '' }: TagProps) {
  return (
    <span className={`inline-flex items-center border px-2 py-0.5 rounded-md text-xs font-medium ${variantClasses[variant]} ${className}`}>
      {children}
    </span>
  );
}
