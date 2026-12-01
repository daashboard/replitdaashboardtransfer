import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

interface BudgetPieChartProps {
  data: Array<{ name: string; value: number; color: string }>;
  title?: string;
}

export const BudgetPieChart = ({ data, title }: BudgetPieChartProps) => {
  return (
    <div className="my-6 md:my-8 p-3 md:p-4 border border-white/40 bg-white/30 backdrop-blur-xl rounded-lg shadow-[0_8px_32px_rgba(15,23,42,0.08)] dark:bg-slate-900/40 dark:border-slate-700/50 dark:shadow-[0_8px_32px_rgba(0,0,0,0.3)]">
      {title && <h4 className="text-base md:text-lg font-semibold mb-3 md:mb-4 text-center">{title}</h4>}
      <ResponsiveContainer width="100%" height={250} className="md:!h-[300px]">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
            outerRadius={100}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip formatter={(value: number) => `$${value}`} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};
