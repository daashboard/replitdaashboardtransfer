import { Circle } from 'lucide-react';

interface ChecklistItem {
  id: string;
  text: string;
  subItems?: string[];
}

interface ChecklistProps {
  title: string;
  items: ChecklistItem[];
  description?: string;
}

export const Checklist = ({ title, items, description }: ChecklistProps) => {
  return (
    <div className="my-6 md:my-8 border border-border rounded-lg overflow-hidden bg-card">
      <div className="p-3 md:p-4 bg-secondary">
        <h4 className="text-base md:text-lg font-semibold">{title}</h4>
        {description && <p className="text-xs md:text-sm text-muted-foreground mt-1">{description}</p>}
      </div>

      <div className="p-3 md:p-4 space-y-2 md:space-y-3">
        {items.map((item) => (
          <div key={item.id}>
            <div className="flex items-start gap-2 md:gap-3 p-1.5 md:p-2">
              <div className="mt-0.5 flex-shrink-0 text-muted-foreground">
                <Circle className="h-3.5 w-3.5 md:h-4 md:w-4" />
              </div>
              <span className="text-xs md:text-sm leading-relaxed">
                {item.text}
              </span>
            </div>
            {item.subItems && (
              <ul className="ml-7 md:ml-10 mt-1 space-y-1">
                {item.subItems.map((subItem, idx) => (
                  <li key={idx} className="text-xs text-muted-foreground list-disc list-inside">
                    {subItem}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
