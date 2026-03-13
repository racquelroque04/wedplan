import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  Truck,
  DollarSign,
  CalendarClock,
  Globe,
  Heart,
  Check,
  ArrowRight,
} from "lucide-react";

const features = [
  {
    icon: Users,
    title: "Guest Management",
    description:
      "Track RSVPs, meal preferences, seating arrangements, and plus-ones all in one place.",
  },
  {
    icon: Truck,
    title: "Supplier Tracking",
    description:
      "Keep tabs on every vendor — contracts, payments, contacts, and deadlines organized effortlessly.",
  },
  {
    icon: DollarSign,
    title: "Budget Planning",
    description:
      "Set your total budget, allocate by category, and watch spending in real time so there are no surprises.",
  },
  {
    icon: CalendarClock,
    title: "Timeline & Checklist",
    description:
      "A month-by-month planning timeline that keeps you on track from engagement to the big day.",
  },
  {
    icon: Globe,
    title: "Public RSVP Page",
    description:
      "Share a beautiful, branded RSVP link with your guests — no login required for them.",
  },
];

const freePlan = [
  "Up to 30 guests",
  "Basic budget tracker",
  "Wedding checklist",
  "1 public RSVP page",
];

const premiumPlan = [
  "Unlimited guests",
  "Full budget & expense tracking",
  "Supplier management",
  "Custom RSVP page with themes",
  "Timeline & reminders",
  "Priority support",
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-warm-50 text-warm-900">
      {/* Nav */}
      <header className="border-b border-warm-200">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/" className="flex items-center gap-2">
            <Heart className="size-6 text-accent-600" fill="currentColor" />
            <span className="font-serif text-xl font-bold tracking-tight">
              WedPlan
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" render={<Link to="/login" />}>
              Log in
            </Button>
            <Button size="sm" render={<Link to="/signup" />}>
              Sign Up Free
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-4xl px-6 pb-20 pt-24 text-center">
        <Badge variant="secondary" className="mb-6">
          Plan your perfect day
        </Badge>
        <h1 className="font-serif text-5xl font-bold leading-tight tracking-tight md:text-6xl">
          Wedding planning,
          <br />
          <span className="text-accent-600">without the stress</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-warm-500">
          WedPlan brings your guest list, budget, suppliers, and timeline into
          one calm, beautiful workspace. So you can focus on what matters — each
          other.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Button size="lg" render={<Link to="/signup" />}>
            Sign Up Free
            <ArrowRight data-icon="inline-end" className="size-4" />
          </Button>
          <Button variant="outline" size="lg" render={<Link to="#features" />}>
            Learn More
          </Button>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-t border-warm-200 bg-white py-20">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-center font-serif text-3xl font-bold tracking-tight md:text-4xl">
            Everything you need, nothing you don't
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-center text-warm-500">
            Five focused tools designed for real couples planning real weddings.
          </p>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <Card key={feature.title} className="border-warm-200">
                <CardHeader className="flex flex-row items-start gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent-400/15">
                    <feature.icon className="size-5 text-accent-600" />
                  </div>
                  <CardTitle className="font-serif text-lg">
                    {feature.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-warm-500">
                  {feature.description}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="border-t border-warm-200 py-20">
        <div className="mx-auto max-w-4xl px-6">
          <h2 className="text-center font-serif text-3xl font-bold tracking-tight md:text-4xl">
            Simple, transparent pricing
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-center text-warm-500">
            Start free. Upgrade once when you're ready — no subscriptions, no
            recurring fees.
          </p>

          <div className="mt-14 grid gap-6 md:grid-cols-2">
            {/* Free */}
            <Card className="border-warm-200">
              <CardHeader>
                <CardTitle className="font-serif text-xl">Free</CardTitle>
                <p className="mt-2 text-3xl font-bold">
                  $0
                  <span className="text-base font-normal text-warm-500">
                    {" "}
                    / forever
                  </span>
                </p>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {freePlan.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm">
                      <Check className="mt-0.5 size-4 shrink-0 text-sage-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  variant="outline"
                  className="mt-8 w-full"
                  render={<Link to="/signup" />}
                >
                  Get Started
                </Button>
              </CardContent>
            </Card>

            {/* Premium */}
            <Card className="relative border-accent-600/30 shadow-lg">
              <div className="absolute -top-3 right-4">
                <Badge>Most Popular</Badge>
              </div>
              <CardHeader>
                <CardTitle className="font-serif text-xl">Premium</CardTitle>
                <p className="mt-2 text-3xl font-bold">
                  $59
                  <span className="text-base font-normal text-warm-500">
                    {" "}
                    one-time
                  </span>
                </p>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {premiumPlan.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm">
                      <Check className="mt-0.5 size-4 shrink-0 text-accent-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  className="mt-8 w-full"
                  render={<Link to="/signup?plan=premium" />}
                >
                  Get Premium
                  <ArrowRight data-icon="inline-end" className="size-4" />
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-warm-200 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-6 text-center">
          <div className="flex items-center gap-2">
            <Heart className="size-4 text-accent-600" fill="currentColor" />
            <span className="font-serif font-semibold">WedPlan</span>
          </div>
          <p className="text-sm text-warm-500">
            Made with love for couples everywhere.
          </p>
        </div>
      </footer>
    </div>
  );
}
