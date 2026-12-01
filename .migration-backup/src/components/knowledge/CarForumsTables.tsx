import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageSquare, Search, AlertTriangle, FileText, CheckCircle, Users, ShieldCheck, DollarSign, Circle } from "lucide-react";

export const ReviewsVsForumsTable = () => {
  const data = [
    { 
      aspect: "Time with the vehicle", 
      reviews: "Days or weeks", 
      forums: "Months or years"
    },
    { 
      aspect: "What they focus on", 
      reviews: "How it drives, new features, initial quality", 
      forums: "What breaks, what it costs, what's annoying long-term"
    },
    { 
      aspect: "Potential bias", 
      reviews: "Need manufacturer access, ad revenue", 
      forums: "Negativity bias (angry people post more)"
    },
    { 
      aspect: "Best for", 
      reviews: "First impressions, spec comparisons", 
      forums: "Long-term reliability, real costs, hidden problems"
    },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-primary" />
          Professional Reviews vs. Owner Forums
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold w-40">What You Get</TableHead>
              <TableHead className="font-semibold text-amber-600 dark:text-amber-400">Professional Reviews</TableHead>
              <TableHead className="font-semibold text-emerald-600 dark:text-emerald-400">Owner Forums</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{row.aspect}</TableCell>
                <TableCell className="text-sm">{row.reviews}</TableCell>
                <TableCell className="text-sm">{row.forums}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const TSBvsRecallTable = () => {
  const data = [
    { 
      aspect: "Issue Type", 
      recall: "Safety issue", 
      tsb: "Performance or quality issue"
    },
    { 
      aspect: "Cost to You", 
      recall: "Always free", 
      tsb: "May or may not be free"
    },
    { 
      aspect: "Coverage", 
      recall: "Applies to all affected vehicles", 
      tsb: "Dealership discretion"
    },
    { 
      aspect: "Manufacturer Stance", 
      recall: "Legally required to fix", 
      tsb: "Internal acknowledgment of issue"
    },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <FileText className="h-5 w-5 text-chart-2" />
          TSBs vs. Recalls: Know the Difference
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold w-36"></TableHead>
              <TableHead className="font-semibold text-destructive">Recall</TableHead>
              <TableHead className="font-semibold text-primary">TSB (Technical Service Bulletin)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{row.aspect}</TableCell>
                <TableCell className="text-sm">{row.recall}</TableCell>
                <TableCell className="text-sm">{row.tsb}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p className="text-sm text-muted-foreground mt-3 px-1">
          <strong className="text-foreground">The power move:</strong> Walk into the dealership with a TSB number from forums—you're not just another customer complaining, you're someone who knows the manufacturer has documented the exact problem.
        </p>
      </CardContent>
    </Card>
  );
};

export const SearchOperatorsTable = () => {
  const data = [
    { 
      operator: "site:forumurl.com", 
      description: "Only search that specific website", 
      example: "site:ih8mud.com \"starter problems\""
    },
    { 
      operator: "\"exact phrase\"", 
      description: "Find that exact phrase (crucial for error codes)", 
      example: "\"P0420 catalyst efficiency\""
    },
    { 
      operator: "intitle:", 
      description: "Find pages with that word in the title", 
      example: "intitle:tutorial \"transmission fluid change\""
    },
    { 
      operator: "-word", 
      description: "Exclude a word from results", 
      example: "\"engine failure\" -recall -news"
    },
    { 
      operator: "*", 
      description: "Wildcard for unknown words", 
      example: "\"dealership * overcharge\""
    },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Search className="h-5 w-5 text-chart-4" />
          Google Search Operator Cheat Sheet
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Operator</TableHead>
              <TableHead className="font-semibold hidden sm:table-cell">What It Does</TableHead>
              <TableHead className="font-semibold">Example</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-mono text-sm text-primary font-bold">{row.operator}</TableCell>
                <TableCell className="text-sm text-muted-foreground hidden sm:table-cell">{row.description}</TableCell>
                <TableCell className="font-mono text-xs">{row.example}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const CommonProblemsSearchTable = () => {
  const data = [
    { 
      experience: "Engine makes weird noise", 
      basicSearch: "[model] belt squeal\" or \"chirping noise engine", 
      advancedSearch: "[model] accessory drive TSB\" or \"serpentine belt revision"
    },
    { 
      experience: "Transmission shifts rough", 
      basicSearch: "transmission clunk\" or \"harsh shift 2nd to 3rd", 
      advancedSearch: "[model] transmission software update\" or \"valve body TSB"
    },
    { 
      experience: "Driver assistance is annoying", 
      basicSearch: "lane keep assist disconnect\" or \"adaptive cruise beeping", 
      advancedSearch: "driver assistance sensitivity settings\" or \"software revision"
    },
    { 
      experience: "Check engine light", 
      basicSearch: "[model] P0420\" (use actual code)", 
      advancedSearch: "[model] catalyst efficiency TSB"
    },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          Common Problems: What to Search For
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">What You're Experiencing</TableHead>
              <TableHead className="font-semibold">Basic Search Terms</TableHead>
              <TableHead className="font-semibold hidden md:table-cell">Advanced/Technical Terms</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium text-sm">{row.experience}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{row.basicSearch}</TableCell>
                <TableCell className="text-sm text-muted-foreground hidden md:table-cell">{row.advancedSearch}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const SystemicProblemSignsTable = () => {
  const data = [
    { 
      indicator: "Multiple reports", 
      description: "At least 5-10 different users reporting the identical problem",
      isGood: true
    },
    { 
      indicator: "Specific details", 
      description: "People mentioning the same part numbers, error codes, or symptoms",
      isGood: true
    },
    { 
      indicator: "Different years/locations", 
      description: "Happening to 2019 models in California AND 2021 models in New York",
      isGood: true
    },
    { 
      indicator: "Technical language", 
      description: "Posts that reference diagnostic procedures or repair steps",
      isGood: true
    },
    { 
      indicator: "Single angry post", 
      description: "One person complaining without technical details or follow-up",
      isGood: false
    },
    { 
      indicator: "Vague complaints", 
      description: "\"Car sucks\" with no specifics—not actionable information",
      isGood: false
    },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-chart-1" />
          Spotting Real Systemic Problems vs. Noise
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Indicator</TableHead>
              <TableHead className="font-semibold">What It Means</TableHead>
              <TableHead className="font-semibold text-center w-24">Reliable?</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{row.indicator}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{row.description}</TableCell>
                <TableCell className="text-center">
                  {row.isGood ? (
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">✓ Yes</span>
                  ) : (
                    <span className="text-destructive font-bold">✗ No</span>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const DealershipTacticsTable = () => {
  const data = [
    { 
      tactic: "The \"Recommended Service\" Upsell", 
      description: "You come in for an oil change, they find six other things you \"should probably fix\"",
      defense: "Ask what's actually in the manufacturer maintenance schedule"
    },
    { 
      tactic: "The Diagnostic Fee Trap", 
      description: "$150-200 just to tell you what's wrong, then repair on top",
      defense: "Ask if fee applies toward repair cost—many do"
    },
    { 
      tactic: "Parts Markup", 
      description: "Charging 3-4x what the part actually costs",
      defense: "Forum members post actual parts costs—know before you go"
    },
    { 
      tactic: "Pre-emptive Replacement", 
      description: "\"Your battery might fail soon\" = we want to charge you $200",
      defense: "Test the part yourself or get a second opinion"
    },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <DollarSign className="h-5 w-5 text-destructive" />
          Common Dealership Tactics (And Your Defense)
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Tactic</TableHead>
              <TableHead className="font-semibold hidden sm:table-cell">How It Works</TableHead>
              <TableHead className="font-semibold text-emerald-600 dark:text-emerald-400">Your Defense</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{row.tactic}</TableCell>
                <TableCell className="text-sm text-muted-foreground hidden sm:table-cell">{row.description}</TableCell>
                <TableCell className="text-sm text-emerald-600 dark:text-emerald-400">{row.defense}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const ForumQualitySignsTable = () => {
  const data = [
    { 
      sign: "Active and current", 
      description: "Recent posts, not ghost towns",
      isGood: true
    },
    { 
      sign: "Technical depth", 
      description: "Detailed repair guides, part numbers, diagnostic procedures",
      isGood: true
    },
    { 
      sign: "Helpful culture", 
      description: "People answering questions patiently, not attacking newbies",
      isGood: true
    },
    { 
      sign: "Expert participation", 
      description: "Engineers or service techs participating occasionally",
      isGood: true
    },
    { 
      sign: "Toxic gatekeeping", 
      description: "\"Use the search function, idiot\" as the response to every question",
      isGood: false
    },
    { 
      sign: "Overconfident amateurs", 
      description: "People stating opinions as facts with no sources",
      isGood: false
    },
    { 
      sign: "Too much brand loyalty", 
      description: "Every criticism gets shouted down—fanboy echo chamber",
      isGood: false
    },
  ];

  return (
    <Card className="my-6 border border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Users className="h-5 w-5 text-chart-3" />
          How to Spot a Quality Forum
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Sign</TableHead>
              <TableHead className="font-semibold hidden sm:table-cell">What It Means</TableHead>
              <TableHead className="font-semibold text-center w-24">Good Sign?</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{row.sign}</TableCell>
                <TableCell className="text-sm text-muted-foreground hidden sm:table-cell">{row.description}</TableCell>
                <TableCell className="text-center">
                  {row.isGood ? (
                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400">Good</span>
                  ) : (
                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-destructive/10 text-destructive">Red Flag</span>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export const ForumResearchChecklist = () => {
  const items = [
    "Find a model-specific forum (Google \"[your car] owner forum\")",
    "Use site: operator to search within forums (site:forumname.com \"your issue\")",
    "Look for patterns—5-10+ reports of the same problem = systemic issue",
    "Search for TSB numbers related to common problems",
    "Check what things actually cost (members post real invoices)",
    "Read \"buyer's remorse\" threads for lifestyle mismatch warnings",
    "Note specific part numbers and error codes mentioned",
    "Evaluate forum quality—helpful culture vs. toxic gatekeeping",
    "Remember: negativity bias means problems are overrepresented",
    "Consider scope: 100 complaints vs. 500,000 vehicles sold = 0.02%",
    "Document TSB numbers to use at the dealership",
    "Use forums to know what repairs should actually cost",
  ];

  return (
    <Card className="my-6 border border-border bg-secondary/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <CheckCircle className="h-5 w-5 text-primary" />
          Forum Research Checklist
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <ul className="space-y-3">
          {items.map((item, index) => (
            <li key={index} className="flex items-start gap-3">
              <Circle className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
              <span className="text-sm leading-relaxed">{item}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
};
