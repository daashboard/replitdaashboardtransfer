import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const data = [
  { tier: 'Superprime', range: '781-850', apr: 5.27, color: 'hsl(142, 76%, 36%)' },
  { tier: 'Prime', range: '661-780', apr: 6.78, color: 'hsl(142, 76%, 46%)' },
  { tier: 'Nonprime', range: '601-660', apr: 9.97, color: 'hsl(48, 96%, 53%)' },
  { tier: 'Subprime', range: '501-600', apr: 13.38, color: 'hsl(25, 95%, 53%)' },
  { tier: 'Deep Subprime', range: '300-500', apr: 15.97, color: 'hsl(0, 84%, 60%)' },
];

export const CreditScoreChart = () => {
  return (
    <div className="my-6 md:my-8 p-3 md:p-4 border border-border bg-card rounded-lg">
      <h4 className="text-base md:text-lg font-semibold mb-3 md:mb-4 text-center">Average Auto Loan APR by Credit Tier</h4>
      <ResponsiveContainer width="100%" height={250} className="md:!h-[300px]">
        <BarChart data={data} layout="vertical" margin={{ top: 5, right: 30, left: 80, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
          <XAxis type="number" domain={[0, 18]} tickFormatter={(value) => `${value}%`} />
          <YAxis dataKey="tier" type="category" width={90} className="text-xs" />
          <Tooltip 
            formatter={(value: number) => [`${value}% APR`, 'Interest Rate']}
            labelFormatter={(label) => `${label}`}
          />
          <Bar dataKey="apr" radius={[0, 4, 4, 0]}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <div className="mt-4 text-sm text-muted-foreground">
        <p className="font-medium">Target: 675+ credit score for Prime rates</p>
        <p className="text-xs mt-1">A 60-point improvement can save $2,700+ over a 5-year loan</p>
      </div>
    </div>
  );
};
