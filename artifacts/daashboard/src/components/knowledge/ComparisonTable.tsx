import { Check, X, Minus } from 'lucide-react';

interface ComparisonItem {
  feature: string;
  leasing: boolean | 'partial';
  buying: boolean | 'partial';
}

const comparisonData: ComparisonItem[] = [
  { feature: 'Lower monthly payments', leasing: true, buying: false },
  { feature: 'Build equity/ownership', leasing: false, buying: true },
  { feature: 'No mileage restrictions', leasing: false, buying: true },
  { feature: 'Can modify vehicle', leasing: false, buying: true },
  { feature: 'Always drive new car', leasing: true, buying: false },
  { feature: 'Warranty coverage', leasing: true, buying: 'partial' },
  { feature: 'Lower upfront costs', leasing: true, buying: false },
  { feature: 'Long-term savings', leasing: false, buying: true },
  { feature: 'Flexibility to sell anytime', leasing: false, buying: true },
  { feature: 'No wear-and-tear fees', leasing: false, buying: true },
];

const getIcon = (value: boolean | 'partial') => {
  if (value === true) return <Check className="h-5 w-5 text-green-500" />;
  if (value === false) return <X className="h-5 w-5 text-red-500" />;
  return <Minus className="h-5 w-5 text-yellow-500" />;
};

export const LeaseVsBuyComparison = () => {
  return (
    <div className="my-6 md:my-8 border border-border rounded-lg overflow-hidden">
      <h4 className="text-base md:text-lg font-semibold p-3 md:p-4 bg-secondary text-center">Lease vs. Buy Comparison</h4>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-muted">
              <th className="px-4 py-3 text-left font-medium">Feature</th>
              <th className="px-4 py-3 text-center font-medium">Leasing</th>
              <th className="px-4 py-3 text-center font-medium">Buying</th>
            </tr>
          </thead>
          <tbody>
            {comparisonData.map((item, index) => (
              <tr key={index} className={index % 2 === 0 ? 'bg-background' : 'bg-muted/30'}>
                <td className="px-4 py-3 text-sm">{item.feature}</td>
                <td className="px-4 py-3 text-center">{getIcon(item.leasing)}</td>
                <td className="px-4 py-3 text-center">{getIcon(item.buying)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
