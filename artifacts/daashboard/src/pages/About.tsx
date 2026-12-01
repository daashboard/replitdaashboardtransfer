import { AdaptiveLayout } from "@/components/layout/AdaptiveLayout";

const About = () => {
  return (
    <AdaptiveLayout>

      {/* Hero */}
      <section className="relative px-4 py-16 sm:py-24 overflow-hidden">
        <div className="absolute inset-0 gradient-mesh" />
        <div className="container mx-auto max-w-5xl relative z-10">
          <div className="text-center space-y-4">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight">
              The Guy Behind{" "}
              <span className="gradient-text">Average Auto Shopper</span>
            </h1>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="px-4 pb-20">
        <div className="container mx-auto max-w-4xl">
          <div className="space-y-4 text-center md:text-left mb-16">
            <p className="text-lg sm:text-xl text-foreground leading-relaxed">
              I'm <span className="font-semibold text-primary">Braxton</span>. I've spent over a decade in the auto industry—working for Japanese and German automakers in sales operations and even selling cars on the retail floor. I've seen how the game works from nearly every angle.
            </p>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Here's what I've learned: the system isn't broken. It's working exactly as designed—just not in the undereducated shopper's favor.
            </p>
          </div>

          {/* Sections */}
          <div className="space-y-14">
            <div className="space-y-4">
              <h2 className="text-2xl sm:text-3xl font-bold">
                Why This Web App <span className="gradient-text">Exists</span>
              </h2>
              <p className="text-muted-foreground text-lg leading-relaxed">
                You buy a car every 5–7 years. The person across the desk closes 20+ deals a month. That's not a fair fight.
              </p>
              <p className="text-muted-foreground text-lg leading-relaxed">
                Average Auto Shopper exists to even the odds by leveling the road ahead.
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="text-2xl sm:text-3xl font-bold">
                What We <span className="gradient-text">Do</span>
              </h2>
              <p className="text-muted-foreground text-lg leading-relaxed">
                We give you the tools to organize your car-shopping process—so when you drive away, you know you made a smart financial decision. We help you show up prepared, stay in control, and keep your money in your pocket.
              </p>
              <p className="text-muted-foreground text-lg leading-relaxed">
                You have power when you're not desperate. When your credit's solid. When you're pre-approved. When you know what you want and what you'll pay.
              </p>
              <p className="text-lg font-semibold text-primary">
                That's leverage. We help you use it.
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="text-2xl sm:text-3xl font-bold">
                How We <span className="gradient-text">Work</span>
              </h2>
              <p className="text-muted-foreground text-lg leading-relaxed">
                No fluff. No fake urgency. Just practical tools and an organized approach that makes sure nothing slips by you.
              </p>
              <p className="text-muted-foreground text-lg leading-relaxed">
                Organization creates clarity. Clarity creates confidence. Confidence gets you the deal you deserve.
              </p>
              <p className="text-muted-foreground text-lg leading-relaxed">
                Dealerships aren't going anywhere. Let's make sure you're ready when you walk through those doors to lock in your deal on your terms.
              </p>
            </div>

            {/* Signature */}
            <p className="text-xl font-semibold text-foreground pt-4">
              — Braxton
            </p>

            {/* Contact */}
            <div className="pt-10 mt-10 border-t border-border/50">
              <h2 className="text-2xl sm:text-3xl font-bold mb-4">
                Have a Question? <span className="gradient-text">Reach Out</span>
              </h2>
              <p className="text-muted-foreground text-lg leading-relaxed mb-3">
                This project is built by me, for people like you. If you have feedback, ideas, or just want to say hello, I read every email.
              </p>
              <a
                href="mailto:hello@daashboard.ai"
                className="inline-flex items-center gap-2 text-lg font-semibold text-primary hover:text-primary/80 transition-colors"
              >
                hello@daashboard.ai
              </a>
            </div>
          </div>
        </div>
      </section>

    </AdaptiveLayout>
  );
};

export default About;
