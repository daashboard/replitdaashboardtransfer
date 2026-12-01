import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Clock, Lock } from "lucide-react";
import logo from "@/assets/logo.png";
const LAUNCH_DATE = new Date("2026-02-01T00:00:00");
interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}
const ComingSoon = () => {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });
  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      const difference = LAUNCH_DATE.getTime() - now.getTime();
      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor(difference / (1000 * 60 * 60) % 24),
          minutes: Math.floor(difference / 1000 / 60 % 60),
          seconds: Math.floor(difference / 1000 % 60)
        });
      }
    };
    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, []);
  return <div className="min-h-screen bg-background halftone-dots-lg flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-4xl text-center space-y-12">
        <img src={logo} alt="Average Auto Shopper" className="h-40 md:h-52 mx-auto" />
        
        <div className="space-y-4">
          <h1 className="text-3xl md:text-5xl font-bold text-foreground">Something Special is Coming</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto md:text-lg">We're building the ultimate auto shopping companion to level the road ahead.</p>
        </div>

        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full">
            <Clock className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-primary">Launching February 1, 2026</span>
          </div>
          
          <div className="grid grid-cols-3 gap-4 md:gap-8 max-w-lg mx-auto">
            <div className="bg-card border border-border rounded-2xl p-4 md:p-6 shadow-sm">
              <div className="text-4xl md:text-6xl font-bold text-primary">
                {timeLeft.days}
              </div>
              <div className="text-sm md:text-base text-muted-foreground mt-2">
                Days
              </div>
            </div>
            <div className="bg-card border border-border rounded-2xl p-4 md:p-6 shadow-sm">
              <div className="text-4xl md:text-6xl font-bold text-primary">
                {timeLeft.hours.toString().padStart(2, "0")}
              </div>
              <div className="text-sm md:text-base text-muted-foreground mt-2">
                Hours
              </div>
            </div>
            <div className="bg-card border border-border rounded-2xl p-4 md:p-6 shadow-sm">
              <div className="text-4xl md:text-6xl font-bold text-primary">
                {timeLeft.minutes.toString().padStart(2, "0")}
              </div>
              <div className="text-sm md:text-base text-muted-foreground mt-2">
                Minutes
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Follow us for updates
          </p>
          <a href="https://www.tiktok.com/@averageautoshopper" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-4 py-2 bg-card border border-border rounded-full hover:bg-accent transition-colors">
            <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
              <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
            </svg>
            <span className="text-sm font-medium">@averageautoshopper</span>
          </a>
        </div>

        <div className="pt-8 border-t border-border">
          <Link to="/home" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <Lock className="h-4 w-4" />
            <span>Preview Access</span>
          </Link>
        </div>
      </div>
    </div>;
};
export default ComingSoon;