import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

interface DepreciationChartProps {
  initialValue: number;
}

export const DepreciationChart = ({ initialValue }: DepreciationChartProps) => {
  const data = [
    { year: 0, value: initialValue, label: 'Purchase' },
    { year: 1, value: initialValue * 0.82, label: 'Year 1 (-18%)' },
    { year: 2, value: initialValue * 0.69, label: 'Year 2' },
    { year: 3, value: initialValue * 0.58, label: 'Year 3' },
    { year: 4, value: initialValue * 0.49, label: 'Year 4' },
    { year: 5, value: initialValue * 0.42, label: 'Year 5 (-58%)' },
  ];

  return (
    <div className="my-6 md:my-8 p-3 md:p-4 border border-border bg-card rounded-lg">
      <h4 className="text-base md:text-lg font-semibold mb-3 md:mb-4 text-center">Vehicle Depreciation Over Time</h4>
      <p className="text-xs md:text-sm text-muted-foreground text-center mb-3 md:mb-4">Starting value: ${initialValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
      <ResponsiveContainer width="100%" height={250} className="md:!h-[300px]">
        <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
          <XAxis 
            dataKey="year" 
            label={{ value: 'Years Owned', position: 'insideBottom', offset: -5 }}
            className="text-muted-foreground"
          />
          <YAxis 
            tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
            className="text-muted-foreground"
          />
          <Tooltip 
            formatter={(value: number) => [`$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 'Value']}
            labelFormatter={(label) => `Year ${label}`}
          />
          <ReferenceLine y={initialValue * 0.5} stroke="hsl(var(--destructive))" strokeDasharray="5 5" label="50% Value" />
          <Line 
            type="monotone" 
            dataKey="value" 
            stroke="hsl(var(--primary))" 
            strokeWidth={3}
            dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
      <p className="text-xs text-muted-foreground text-center mt-2">Average depreciation curve. Actual values vary by make/model.</p>
    </div>
  );
};
