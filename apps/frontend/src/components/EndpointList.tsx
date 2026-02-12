import { useState } from 'react';
import { Accordion } from '@ark-ui/react';
import { Tag, type TagVariant } from './Tag';
import { Toggle } from './Toggle';

type EndpointItem = {
  title: string;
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
    case 'GET': return 'success';
    case 'POST': return 'warning';
    case 'PUT': return 'info';
    case 'PATCH': return 'violet';
    case 'DELETE': return 'danger';
    default: return 'default';
  }
};

export function EndpointList({ items, onToggle }: EndpointListProps) {
  const [enabledMap, setEnabledMap] = useState<Record<string, boolean>>(
    () => Object.fromEntries(items.map((item) => [item.title, item.enabled]))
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
        <Accordion.Item className="bg-gray-900" key={item.title} value={item.title}>
          <Accordion.ItemTrigger className="w-full flex items-center justify-between px-4 py-3 text-white hover:bg-gray-800 transition-colors cursor-pointer">
            <div className="flex items-center gap-4">
              <Toggle checked={item.enabled} onChange={(e) => handleToggle(e, item.title)} />
              <Tag variant={getTagVariant(item.method)}>{item.method}</Tag>
              <div className="flex flex-col text-left">
                <h3 className="font-semibold text-foreground text-sm">{item.title}</h3>
                <p className="text-xs tex-muted-foreground mt-0 5">{item.path}</p>
              </div>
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
