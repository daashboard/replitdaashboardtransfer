import { AlertTriangle } from 'lucide-react';

export const FourSquareDiagram = () => {
  return (
    <div className="my-6 md:my-8 p-3 md:p-4 border border-border bg-card rounded-lg">
      <h4 className="text-base md:text-lg font-semibold mb-3 md:mb-4 text-center flex items-center justify-center gap-2">
        <AlertTriangle className="h-4 w-4 md:h-5 md:w-5 text-destructive" />
        The Four-Square Worksheet
      </h4>
      <p className="text-xs md:text-sm text-muted-foreground text-center mb-3 md:mb-4">This is what dealers use to confuse you</p>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-1 max-w-md mx-auto">
        <div className="bg-destructive/10 border-2 border-destructive/30 p-3 md:p-4 rounded-lg sm:rounded-none sm:rounded-tl-lg">
          <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Top Left</p>
          <p className="font-semibold text-sm md:text-base">Car Price</p>
          <p className="text-xs text-muted-foreground mt-1">Started high, "negotiated" down</p>
        </div>
        <div className="bg-destructive/10 border-2 border-destructive/30 p-3 md:p-4 rounded-lg sm:rounded-none sm:rounded-tr-lg">
          <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Top Right</p>
          <p className="font-semibold text-sm md:text-base">Down Payment</p>
          <p className="text-xs text-muted-foreground mt-1">Pushed higher to mask price</p>
        </div>
        <div className="bg-destructive/10 border-2 border-destructive/30 p-3 md:p-4 rounded-lg sm:rounded-none sm:rounded-bl-lg">
          <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Bottom Left</p>
          <p className="font-semibold text-sm md:text-base">Trade-In Value</p>
          <p className="text-xs text-muted-foreground mt-1">Lowballed to hide profit</p>
        </div>
        <div className="bg-destructive/10 border-2 border-destructive/30 p-3 md:p-4 rounded-lg sm:rounded-none sm:rounded-br-lg">
          <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Bottom Right</p>
          <p className="font-semibold text-sm md:text-base">Monthly Payment</p>
          <p className="text-xs text-muted-foreground mt-1">What they want you to focus on</p>
        </div>
      </div>
      
      <div className="mt-3 md:mt-4 p-2 md:p-3 bg-primary/10 rounded-lg">
        <p className="text-xs md:text-sm font-medium text-center">🎯 Your Defense: Negotiate each item separately, never together!</p>
      </div>
      
      <div className="mt-3 md:mt-4 text-xs text-muted-foreground">
        <p className="font-medium mb-2">What's hidden:</p>
        <ul className="space-y-1 list-disc list-inside">
          <li>The actual interest rate (APR)</li>
          <li>Loan term length</li>
          <li>Full breakdown of fees</li>
        </ul>
      </div>
    </div>
  );
};
