import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Bell,
  PhoneCall,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import ThemeToggle from "@/components/theme-toggle";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const stats = [
  {
    title: "Total customers",
    value: "1,248",
    change: "+12.5%",
    detail: "vs. last month",
    icon: Users,
  },
  {
    title: "Active leads",
    value: "324",
    change: "+8.2%",
    detail: "currently engaged",
    icon: Activity,
  },
  {
    title: "Contacted this week",
    value: "186",
    change: "+5.4%",
    detail: "meaningful touchpoints",
    icon: PhoneCall,
  },
];

const activity = [
  { name: "John Doe", action: "was contacted", time: "Just now", initials: "JD" },
  { name: "Sarah Wilson", action: "was added as a customer", time: "2 hours ago", initials: "SW" },
  { name: "Michael Brown", action: "moved to active", time: "Yesterday", initials: "MB" },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex min-h-screen max-w-[1600px]">
        <aside className="hidden w-72 shrink-0 border-r border-blue-950/10 bg-[#061b3a] p-5 text-blue-50 lg:block">
          <Link href="/" className="flex items-center gap-3 px-3 py-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-blue-400 text-lg font-bold text-blue-950 shadow-lg shadow-blue-950/30">C</span>
            <span>
              <span className="block text-lg font-semibold tracking-tight">Crest CRM</span>
              <span className="block text-xs text-blue-200">Customer intelligence</span>
            </span>
          </Link>

          <nav className="mt-10 space-y-1 text-sm">
            <Link href="/" className="flex items-center gap-3 rounded-xl bg-white/12 px-4 py-3 font-medium text-white shadow-sm ring-1 ring-white/10">
              <Activity className="size-4" /> Dashboard
            </Link>
            <Link href="/customers" className="flex items-center gap-3 rounded-xl px-4 py-3 text-blue-100 transition-colors hover:bg-white/8 hover:text-white">
              <Users className="size-4" /> Customers
            </Link>
          </nav>

          <div className="mt-auto rounded-2xl border border-white/10 bg-white/6 p-4">
            <p className="text-sm font-medium">Keep your pipeline moving</p>
            <p className="mt-1 text-xs leading-5 text-blue-200">Review your recent conversations and follow-ups today.</p>
            <Link href="/customers" className="mt-4 inline-flex text-xs font-semibold text-blue-200 hover:text-white">View customers <ArrowUpRight className="ml-1 size-3.5" /></Link>
          </div>
        </aside>

        <section className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 border-b border-border bg-background/90 px-5 py-4 backdrop-blur sm:px-8">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 lg:hidden">
                <span className="flex size-9 items-center justify-center rounded-xl bg-primary font-bold text-primary-foreground">C</span>
                <span className="font-semibold">Crest CRM</span>
              </div>
              <div className="hidden lg:block">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-primary">Overview</p>
                <h1 className="mt-1 text-xl font-semibold tracking-tight">Good morning, Admin</h1>
              </div>
              <div className="ml-auto flex items-center gap-3">
                <ThemeToggle />
                <Button variant="ghost" size="icon" className="rounded-full text-slate-600"><Bell className="size-4" /><span className="sr-only">Notifications</span></Button>
                <div className="hidden h-9 items-center gap-2 rounded-full border bg-card py-1 pl-1 pr-3 shadow-sm sm:flex">
                  <span className="flex size-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">A</span>
                  <span className="text-sm font-medium">Admin</span>
                </div>
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-7xl p-5 sm:p-8">
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-sm text-muted-foreground">Here is what is happening with your customer base.</p>
              </div>
              <Link href="/customers" className="inline-flex h-9 items-center rounded-xl bg-primary px-3 text-sm font-medium text-primary-foreground shadow-lg shadow-primary/20 transition-colors hover:bg-primary/80">Manage customers <ArrowUpRight className="ml-2 size-4" /></Link>
            </div>

            <section className="grid gap-4 md:grid-cols-3">
              {stats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <Card key={stat.title} className="border-blue-950/8 bg-card shadow-[0_8px_30px_rgb(15,44,83,0.06)]">
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between">
                        <CardDescription className="font-medium">{stat.title}</CardDescription>
                        <span className="flex size-9 items-center justify-center rounded-xl bg-blue-50 text-primary"><Icon className="size-4" /></span>
                      </div>
                      <CardTitle className="pt-3 text-3xl font-semibold tracking-tight">{stat.value}</CardTitle>
                    </CardHeader>
                    <CardContent className="flex items-center gap-2 text-xs"><span className="rounded-full bg-emerald-50 px-2 py-1 font-semibold text-emerald-700">{stat.change}</span><span className="text-muted-foreground">{stat.detail}</span></CardContent>
                  </Card>
                );
              })}
            </section>

            <section className="mt-6 grid gap-6 xl:grid-cols-[1.45fr_0.85fr]">
              <Card className="border-blue-950/8 bg-card shadow-[0_8px_30px_rgb(15,44,83,0.06)]">
                <CardHeader className="flex-row items-center justify-between">
                  <div><CardTitle>Recent activity</CardTitle><CardDescription className="mt-1">Latest customer events across your workspace</CardDescription></div>
                  <Link href="/customers" className="inline-flex h-7 items-center rounded-lg border border-border bg-background px-2.5 text-[0.8rem] font-medium transition-colors hover:bg-muted">View all</Link>
                </CardHeader>
                <CardContent className="space-y-1">
                  {activity.map((item) => (
                    <div key={item.name} className="flex items-center gap-3 rounded-xl px-2 py-3 transition-colors hover:bg-blue-50/70">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">{item.initials}</span>
                      <p className="min-w-0 flex-1 text-sm"><span className="font-semibold">{item.name}</span> <span className="text-muted-foreground">{item.action}</span></p>
                      <span className="text-xs text-muted-foreground">{item.time}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="overflow-hidden border-0 bg-primary text-primary-foreground shadow-[0_12px_36px_rgb(15,44,83,0.24)]">
                <CardHeader><CardDescription className="text-blue-200">Customer health</CardDescription><CardTitle className="text-3xl text-white">86%</CardTitle></CardHeader>
                <CardContent><p className="text-sm leading-6 text-blue-100">Your relationship score is trending up. Keep the momentum with your pending follow-ups.</p><div className="mt-5 h-2 overflow-hidden rounded-full bg-white/15"><div className="h-full w-[86%] rounded-full bg-blue-300" /></div><Link href="/customers" className="mt-6 inline-flex items-center text-sm font-semibold text-white hover:text-blue-200">Review customers <ArrowUpRight className="ml-2 size-4" /></Link></CardContent>
              </Card>
            </section>
          </div>
        </section>
      </div>
    </main>
  );
}
