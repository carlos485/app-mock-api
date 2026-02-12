type ToggleVariant = 'blue' | 'green' | 'red' | 'yellow' | 'violet' | 'orange';

type ToggleProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  variant?: ToggleVariant;
  onClick?: (e: React.MouseEvent) => void;
};

const variantClasses: Record<ToggleVariant, string> = {
  blue:   'bg-blue-600',
  green:  'bg-green-600',
  red:    'bg-red-600',
  yellow: 'bg-yellow-500',
  violet: 'bg-violet-600',
  orange: 'bg-orange-500',
};

export function Toggle({ checked, onChange, variant = 'blue', onClick }: ToggleProps) {
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onClick?.(e);
    onChange(!checked);
  };

  return (
    <span
      role="switch"
      aria-checked={checked}
      onClick={handleClick}
      className={`relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent transition-colors cursor-pointer ${checked ? variantClasses[variant] : 'bg-gray-700'}`}
    >
      <span className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-4' : 'translate-x-0'}`} />
    </span>
  );
}
