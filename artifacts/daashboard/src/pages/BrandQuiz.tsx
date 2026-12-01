import { useState, useCallback } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useSEO } from "@/hooks/useSEO";
import { ArrowRight, RotateCcw, Search, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

type Category = "explorer" | "innovator" | "pragmatist" | "luxuryist";

interface Answer {
  text: string;
  category: Category;
}

interface Question {
  question: string;
  answers: Answer[];
}

const questions: Question[] = [
  {
    question: "It's Saturday morning. Where are you?",
    answers: [
      { text: "At a trailhead, lacing up my boots", category: "explorer" },
      { text: "At a tech pop-up checking out new gadgets", category: "innovator" },
      { text: "Clearing an efficient to-do list at home", category: "pragmatist" },
      { text: "At a gallery opening or a slow brunch", category: "luxuryist" },
    ],
  },
  {
    question: "Your ideal car dashboard looks like…",
    answers: [
      { text: "Physical knobs I can use with gloves on", category: "explorer" },
      { text: "A massive, button-free immersive screen", category: "innovator" },
      { text: "Simple, high-contrast gauges — nothing fancy", category: "pragmatist" },
      { text: "Hidden tech behind premium wood or silk", category: "luxuryist" },
    ],
  },
  {
    question: "What's your ultimate status symbol?",
    answers: [
      { text: "A muddy exterior and a full passport", category: "explorer" },
      { text: "Being the first to own \"future\" tech", category: "innovator" },
      { text: "A high credit score and $0 debt", category: "pragmatist" },
      { text: "A perfectly tailored, unbranded outfit", category: "luxuryist" },
    ],
  },
  {
    question: "How do you feel about electric vehicles?",
    answers: [
      { text: "Only if it can survive a blizzard", category: "explorer" },
      { text: "The more \"software-defined\" the better", category: "innovator" },
      { text: "I prefer a reliable hybrid for now", category: "pragmatist" },
      { text: "I want silent, \"quiet luxury\" power", category: "luxuryist" },
    ],
  },
  {
    question: "Your biggest travel pet peeve?",
    answers: [
      { text: "Being stuck on paved roads", category: "explorer" },
      { text: "Laggy software or physical keys", category: "innovator" },
      { text: "High maintenance or \"needy\" sensors", category: "pragmatist" },
      { text: "A noisy cabin or unrefined ride", category: "luxuryist" },
    ],
  },
  {
    question: "Your dream vacation vibe?",
    answers: [
      { text: "Overlanding in a tent-topped rig", category: "explorer" },
      { text: "A \"Smart Hotel\" in a futuristic city", category: "innovator" },
      { text: "A favorite, reliable family spot", category: "pragmatist" },
      { text: "A secluded, architectural designer villa", category: "luxuryist" },
    ],
  },
  {
    question: "Pick the brand motto that speaks to you.",
    answers: [
      { text: "\"Built to get lost.\"", category: "explorer" },
      { text: "\"The future, delivered.\"", category: "innovator" },
      { text: "\"Reliability you can count on.\"", category: "pragmatist" },
      { text: "\"Modern excellence, quietly stated.\"", category: "luxuryist" },
    ],
  },
];

const categoryData: Record<Category, { name: string; brands: { name: string; why: string }[] }> = {
  explorer: {
    name: "The Explorer",
    brands: [
      { name: "Jeep", why: "Jeep matches your thirst for off-road freedom." },
      { name: "Subaru", why: "Subaru fuels your all-weather, go-anywhere spirit." },
      { name: "Rivian", why: "Rivian blends adventure-ready capability with electric innovation." },
      { name: "Ford", why: "Ford's Bronco and Raptor lineup was born for the trail." },
      { name: "Land Rover", why: "Land Rover delivers rugged luxury for global exploration." },
      { name: "GMC", why: "GMC's Hummer and AT4 series tackle any terrain with authority." },
    ],
  },
  innovator: {
    name: "The Innovator",
    brands: [
      { name: "Tesla", why: "Tesla puts bleeding-edge tech at the center of the driving experience." },
      { name: "Lucid", why: "Lucid delivers next-gen performance wrapped in futuristic design." },
      { name: "Audi", why: "Audi seamlessly fuses tech-forward engineering with refined design." },
      { name: "Cadillac", why: "Cadillac's Celestiq and IQ lineup redefines American electric luxury." },
      { name: "Hyundai", why: "Hyundai's Ioniq series proves innovation doesn't require a premium price." },
      { name: "Polestar", why: "Polestar is pure Scandinavian minimalism meets electric performance." },
    ],
  },
  pragmatist: {
    name: "The Pragmatist",
    brands: [
      { name: "Toyota", why: "Toyota delivers bulletproof reliability mile after mile." },
      { name: "Honda", why: "Honda balances practicality, fuel efficiency, and smart engineering." },
      { name: "Kia", why: "Kia packs surprising value and quality into every model." },
      { name: "Chevrolet", why: "Chevrolet offers trusted, no-nonsense transportation for every need." },
      { name: "Mazda", why: "Mazda proves practical cars can still be a joy to drive." },
      { name: "Nissan", why: "Nissan delivers straightforward, dependable vehicles at a fair price." },
    ],
  },
  luxuryist: {
    name: "The Luxuryist",
    brands: [
      { name: "Mercedes-Benz", why: "Mercedes-Benz defines refined elegance and effortless prestige." },
      { name: "Volvo", why: "Volvo offers understated Scandinavian luxury with world-class safety." },
      { name: "Genesis", why: "Genesis delivers premium craftsmanship that quietly outshines the establishment." },
      { name: "Lexus", why: "Lexus wraps meticulous quality in a serene, whisper-quiet cabin." },
      { name: "BMW", why: "BMW blends driver-focused performance with sophisticated luxury." },
      { name: "Porsche", why: "Porsche is the pinnacle of engineered excellence and timeless design." },
    ],
  },
};

const BrandQuiz = () => {
  useSEO({
    title: "Vehicle Brand Personality Quiz | Average Auto Shopper",
    description: "Discover which car brands match your personality. Take our 7-question quiz to find your automotive archetype and top brand matches.",
    canonical: "https://savvy-car-shopper.lovable.app/quiz",
  });

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [scores, setScores] = useState<Record<Category, number>>({
    explorer: 0, innovator: 0, pragmatist: 0, luxuryist: 0,
  });
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [phase, setPhase] = useState<"intro" | "quiz" | "results">("intro");
  const [slideDir, setSlideDir] = useState<"in" | "out">("in");

  const progress = ((currentQuestion + 1) / questions.length) * 100;

  const handleAnswer = useCallback((answerIndex: number) => {
    setSelectedAnswer(answerIndex);
    const category = questions[currentQuestion].answers[answerIndex].category;

    setTimeout(() => {
      setSlideDir("out");
      setTimeout(() => {
        setScores(prev => ({ ...prev, [category]: prev[category] + 1 }));
        if (currentQuestion < questions.length - 1) {
          setCurrentQuestion(prev => prev + 1);
        } else {
          // Calculate final scores with this last answer included
          const finalScores = { ...scores, [category]: scores[category] + 1 };
          setScores(finalScores);
          setPhase("results");
        }
        setSelectedAnswer(null);
        setSlideDir("in");
      }, 300);
    }, 400);
  }, [currentQuestion, scores]);

  const restart = () => {
    setCurrentQuestion(0);
    setScores({ explorer: 0, innovator: 0, pragmatist: 0, luxuryist: 0 });
    setSelectedAnswer(null);
    setPhase("intro");
    setSlideDir("in");
  };

  const getResults = () => {
    const sorted = (Object.entries(scores) as [Category, number][]).sort((a, b) => b[1] - a[1]);
    const topCategory = sorted[0][0];
    const secondCategory = sorted[1][0];

    const topBrands = categoryData[topCategory].brands;
    const secondBrands = categoryData[secondCategory].brands;

    return {
      archetype: categoryData[topCategory].name,
      matches: [topBrands[0], topBrands[1], secondBrands[0]],
    };
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-12 sm:py-16 max-w-2xl">
        {/* Intro */}
        {phase === "intro" && (
          <div className="text-center space-y-6 animate-fade-in">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-4">
              <Sparkles className="w-4 h-4" />
              7 Questions · 2 Minutes
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground leading-tight">
              Vehicle Brand <span className="gradient-text">Personality Matcher</span>
            </h1>
            <p className="text-muted-foreground text-lg max-w-lg mx-auto">
              Answer seven quick questions and we'll match you with the car brands that fit your lifestyle, values, and driving personality.
            </p>
            <Button size="lg" className="mt-4 text-base px-8" onClick={() => setPhase("quiz")}>
              Start the Quiz <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        )}

        {/* Quiz */}
        {phase === "quiz" && (
          <div>
            <div className="mb-8">
              <div className="flex justify-between items-center mb-2 text-sm text-muted-foreground">
                <span>Question {currentQuestion + 1} of {questions.length}</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>

            <div
              className={cn(
                "transition-all duration-300",
                slideDir === "in" ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-8"
              )}
            >
              <h2 className="text-xl sm:text-2xl font-semibold text-foreground mb-6">
                {questions[currentQuestion].question}
              </h2>
              <div className="grid gap-3">
                {questions[currentQuestion].answers.map((answer, i) => (
                  <button
                    key={i}
                    disabled={selectedAnswer !== null}
                    onClick={() => handleAnswer(i)}
                    className={cn(
                      "w-full text-left p-4 rounded-lg border transition-all duration-200",
                      "hover:border-primary/50 hover:bg-primary/5",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      selectedAnswer === i
                        ? "border-primary bg-primary/10 ring-1 ring-primary/30"
                        : "border-border bg-card",
                      selectedAnswer !== null && selectedAnswer !== i && "opacity-50"
                    )}
                  >
                    <span className="inline-flex items-center gap-3">
                      <span className="flex-shrink-0 w-7 h-7 rounded-md bg-secondary flex items-center justify-center text-xs font-semibold text-secondary-foreground">
                        {String.fromCharCode(65 + i)}
                      </span>
                      <span className="text-foreground/90">{answer.text}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Results */}
        {phase === "results" && (() => {
          const { archetype, matches } = getResults();
          return (
            <div className="space-y-8 animate-fade-in">
              <div className="text-center space-y-3">
                <p className="text-sm font-medium text-primary uppercase tracking-wider">Your Automotive Archetype</p>
                <h1 className="text-3xl sm:text-4xl font-bold text-foreground">
                  {archetype}
                </h1>
                <p className="text-muted-foreground max-w-md mx-auto">
                  Based on your answers, here are the three brands that best match your driving personality.
                </p>
              </div>

              <div className="grid gap-4">
                {matches.map((brand, i) => (
                  <Card key={brand.name} className="card-hover-glow">
                    <CardContent className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4">
                      <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold">
                        #{i + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-semibold text-foreground">{brand.name}</h3>
                        <p className="text-muted-foreground text-sm mt-0.5">{brand.why}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <div className="text-center pt-4">
                <Button variant="ghost" onClick={restart}>
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Restart Quiz
                </Button>
              </div>
            </div>
          );
        })()}
      </main>
      <Footer />
    </div>
  );
};

export default BrandQuiz;
