import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { useSEO } from "@/hooks/useSEO";

const PrivacyPolicy = () => {
  useSEO({
    title: "Privacy Policy | Average Auto Shopper",
    description: "Our privacy policy explains how we protect your data. We don't sell your information to dealers or third parties.",
    canonical: "https://savvy-car-shopper.lovable.app/privacy-policy",
  });

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-12 sm:py-16 max-w-3xl">
        <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-2">Privacy Policy</h1>
        <p className="text-muted-foreground mb-10">Last Updated: April 2026</p>

        <p className="text-lg text-foreground/90 mb-8 leading-relaxed">
          We're here to help you buy a car, not sell your data.
        </p>
        <p className="text-muted-foreground mb-10 leading-relaxed">
          Most automotive websites make money by selling your "lead" information to hungry dealerships. Average Auto Shopper does things differently. We believe you should be able to organize your car search without looking over your shoulder for sales calls.
        </p>

        <section className="mb-10">
          <h2 className="text-xl font-semibold text-foreground mb-3">1. Our "Privacy First" Philosophy</h2>
          <p className="text-muted-foreground leading-relaxed">
            We collect as little information as possible to provide you with a functional experience. Our goal is to be a private workspace for your car search, not a data broker.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-xl font-semibold text-foreground mb-3">2. What We (Don't) Collect</h2>
          <ul className="space-y-4 text-muted-foreground leading-relaxed">
            <li>
              <span className="font-semibold text-foreground">Your Personal Identity:</span> We only collect what is necessary to create your account (such as an email address).
            </li>
            <li>
              <span className="font-semibold text-foreground">Dealer Communications:</span> When you use daashboard to analyze OTD scenarios or chat with daash, that data stays within your private dashboard.
            </li>
            <li>
              <span className="font-semibold text-foreground">Minimal Tracking:</span> We use basic analytics to ensure the site works correctly, but we do not track your movement across the rest of the web.
            </li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-xl font-semibold text-foreground mb-3">3. The "No-Sharing" Guarantee</h2>
          <ul className="space-y-3 text-muted-foreground leading-relaxed list-disc list-inside">
            <li>We do not share, sell, or rent your personal information to car dealers, insurance companies, or any third-party marketers.</li>
            <li>You can save OTD scenarios and analyze dealer math in total privacy.</li>
            <li>The dealers you are researching will never know you are using our tools unless you choose to show them your dashboard.</li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-xl font-semibold text-foreground mb-3">4. Security of Your Data</h2>
          <p className="text-muted-foreground leading-relaxed">
            We use industry-standard encryption to protect your saved scenarios and account details. Your car-buying journey is your business; we just provide the dashboard to help you manage it.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-xl font-semibold text-foreground mb-3">5. Your Control</h2>
          <p className="text-muted-foreground leading-relaxed">
            You have the right to access, export, or delete your data at any time. If you decide to close your daashboard account, your information is wiped from our active databases.
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default PrivacyPolicy;
