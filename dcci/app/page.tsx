import { DeployButton } from "@/components/deploy-button";
import { EnvVarWarning } from "@/components/env-var-warning";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { ConnectSupabaseSteps } from "@/components/tutorial/connect-supabase-steps";
import { hasEnvVars } from "@/lib/utils";
import Link from "next/link";
import Image from "next/image";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center">
      <div className="flex-1 w-full flex flex-col gap-20 items-center">
        <nav className="w-full flex justify-center border-b border-b-foreground/10 h-16">
          <div className="w-full max-w-5xl flex justify-between items-center p-3 px-5 text-sm">
            <div className="flex gap-5 items-center font-semibold">
              <Link href={"/"} className="flex items-center gap-3">
                <Image
                  src="/pfd-logo.jpg"
                  alt="DCCI Logo"
                  width={40}
                  height={40}
                  className="rounded-lg"
                />
                <span className="text-lg font-bold text-green-700">DCCI X Hack4Impact</span>
              </Link>
              <div className="flex items-center gap-2">
                <DeployButton />
              </div>
            </div>
            <div className="flex gap-4 items-center">
              <Link
                href="/dashboard"
                className="bg-green-600 text-white px-4 py-2 rounded font-semibold hover:bg-green-700 transition-colors"
              >
                Staff Login
              </Link>
              {!hasEnvVars && <EnvVarWarning />}
            </div>
          </div>
        </nav>
        <div className="flex-1 flex flex-col gap-20 max-w-5xl p-5">
          {/* Hero Section with Watermelon Mascot */}
          <div className="flex flex-col items-center gap-8">
            <div className="flex items-center gap-6">
              <Image
                src="/watermelon.jpg"
                alt="Don't Worry Be Scrappy"
                width={80}
                height={80}
                className="rounded-full"
              />
              <div className="text-center">
                <h1 className="text-4xl font-bold text-green-700 mb-2">
                  Delaware Community Composting Initiative
                </h1>
              </div>
            </div>
          </div>
          
          <main className="flex-1 flex flex-col gap-6 px-4">
            <h2 className="font-medium text-xl mb-4">Get Started</h2>
            <Link
              href="/compost-form"
              className="inline-block bg-earthyBlue text-white px-6 py-4 rounded-lg font-semibold mb-4 w-fit hover:bg-earthyBlue/90 transition-colors text-lg shadow-md"
            >
              Compost Records Form
            </Link>
            {!hasEnvVars && <ConnectSupabaseSteps />}
          </main>
        </div>

        <footer className="w-full flex items-center justify-center border-t mx-auto text-center text-xs gap-8 py-16">
          <p>
            Powered by{" "}
            <a
              href="https://supabase.com/?utm_source=create-next-app&utm_medium=template&utm_term=nextjs"
              target="_blank"
              className="font-bold hover:underline"
              rel="noreferrer noopener"
            >
              Supabase
            </a>
          </p>
          <ThemeSwitcher />
        </footer>
      </div>
    </main>
  );
}
