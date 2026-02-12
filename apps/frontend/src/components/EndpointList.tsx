import { useState } from 'react';
import { Accordion } from '@ark-ui/react';
import { Tag, type TagVariant } from './Tag';

type EndpointItem = {
  value: string;
  enabled: boolean;
  content: string;
  method: string;
  path: string;
};

type EndpointListProps = {
  items: EndpointItem[];
  onToggle?: (value: string, enabled: boolean) => void;
};

const getTagVariant = (method: string): TagVariant => {
  switch (method) {
    case 'GET':    return 'success';
    case 'POST':   return 'warning';
    case 'PUT':    return 'info';
    case 'PATCH':  return 'violet';
    case 'DELETE': return 'danger';
    default:       return 'default';
  }
};

export function EndpointList({ items, onToggle }: EndpointListProps) {
  const [enabledMap, setEnabledMap] = useState<Record<string, boolean>>(
    () => Object.fromEntries(items.map((item) => [item.value, item.enabled]))
  );

  const handleToggle = (e: React.MouseEvent, value: string) => {
    e.stopPropagation();
    const next = !enabledMap[value];
    setEnabledMap((prev) => ({ ...prev, [value]: next }));
    onToggle?.(value, next);
  };

  return (
    <Accordion.Root className="w-full divide-y divide-gray-800 border border-gray-800 rounded-xl overflow-hidden">
      {items.map((item) => (
        <Accordion.Item className="bg-gray-900" key={item.value} value={item.value}>
          <Accordion.ItemTrigger className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-white hover:bg-gray-800 transition-colors cursor-pointer">
            <div className="flex items-center gap-2">
              <span
                role="switch"
                aria-checked={enabledMap[item.value]}
                onClick={(e) => handleToggle(e, item.value)}
                className={`relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent transition-colors cursor-pointer ${enabledMap[item.value] ? 'bg-blue-600' : 'bg-gray-700'}`}
              >
                <span className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${enabledMap[item.value] ? 'translate-x-4' : 'translate-x-0'}`} />
              </span>
              <Tag variant={getTagVariant(item.method)}>{item.method}</Tag>
              <span>{item.path}</span>
            </div>
            <Accordion.ItemIndicator className="flex items-center gap-3 text-gray-400 transition-transform duration-200 data-[state=open]:rotate-180">
              <ChevronDownIcon />
            </Accordion.ItemIndicator>
          </Accordion.ItemTrigger>
          <Accordion.ItemContent className="overflow-hidden">
            <div className="px-4 py-3 text-sm text-gray-400">{item.content}</div>
          </Accordion.ItemContent>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}

function ChevronDownIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}
