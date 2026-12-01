interface TimelineItem {
  milestone: string;
  description: string;
  highlight?: boolean;
}

interface TimelineChartProps {
  title: string;
  items: TimelineItem[];
}

export const TimelineChart = ({ title, items }: TimelineChartProps) => {
  return (
    <div className="my-6 md:my-8 p-3 md:p-4 border border-border bg-card rounded-lg">
      <h4 className="text-base md:text-lg font-semibold mb-4 md:mb-6 text-center">{title}</h4>
      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-3 md:left-4 top-0 bottom-0 w-0.5 bg-border" />
        
        <div className="space-y-4 md:space-y-6">
          {items.map((item, index) => (
            <div key={index} className="relative pl-8 md:pl-10">
              {/* Dot */}
              <div className={`absolute left-1.5 md:left-2.5 top-1.5 w-3 h-3 rounded-full border-2 ${
                item.highlight 
                  ? 'bg-primary border-primary' 
                  : 'bg-background border-muted-foreground'
              }`} />
              
              <div className={`p-2 md:p-3 rounded-lg ${item.highlight ? 'bg-primary/10 border border-primary/30' : 'bg-muted/50'}`}>
                <p className="font-semibold text-xs md:text-sm">{item.milestone}</p>
                <p className="text-xs text-muted-foreground mt-1">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
