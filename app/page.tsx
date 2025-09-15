import { DeployButton } from "@/components/deploy-button";
import { EnvVarWarning } from "@/components/env-var-warning";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { ConnectSupabaseSteps } from "@/components/tutorial/connect-supabase-steps";
import { ImpactStatistics } from "@/components/impact-statistics";
import { hasEnvVars } from "@/lib/utils";
import Link from "next/link";
import Image from "next/image";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center">
      {/* Top Divider Bar */}
      <div className="w-full h-2 bg-gradient-to-r from-green-100 via-green-200 to-green-100"></div>
      
      {/* Side Borders */}
      <div className="fixed left-0 top-0 w-4 h-full bg-gradient-to-b from-[#76583F] to-[#76583F]" style={{ zIndex: 10 }}></div>
      <div className="fixed right-0 top-0 w-4 h-full bg-gradient-to-b from-[#76583F] to-[#76583F]" style={{ zIndex: 10 }}></div>
      
       <div className="flex-1 w-full flex flex-col gap-20 items-center">
         {/* Navigation Container */}
         <div className="w-full max-w-6xl mx-auto p-4">
           <nav className="bg-gradient-to-r from-slate-50 to-gray-50 border-2 border-slate-200 rounded-2xl p-4 shadow-lg">
             <div className="flex justify-between items-center">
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
         </div>
         <div className="flex-1 flex flex-col gap-20 max-w-5xl p-5">
           {/* Hero Section with Watermelon Mascot */}
           <div className="flex flex-col items-center gap-8">
             {/* DCCI Header Box */}
             <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-2xl p-8 shadow-lg w-full max-w-4xl">
               <div className="flex items-center gap-6 justify-center">
                 <Image
                   src="/watermelon.jpg"
                   alt="Don't Worry Be Scrappy"
                   width={80}
                   height={80}
                   className="rounded-full shadow-md"
                 />
                 <div className="text-center">
                   <h1 className="text-4xl font-bold text-green-700 mb-2">
                     Delaware Community Composting Initiative
                   </h1>
                   <p className="text-lg text-green-600 font-medium">
                     Data Collection Home Page
                   </p>
                 </div>
               </div>
            </div>
          </div>
          
          <main className="flex-1 flex flex-col gap-6 px-4">
            {/* Impact Statistics Section */}
            <ImpactStatistics />
            
            {/* Get Started Section */}
            <div className="bg-gradient-to-br from-blue-50 to-teal-50 border-2 border-blue-200 rounded-2xl p-8 shadow-lg w-full max-w-3xl mx-auto">
              <div className="text-center mb-6">
                <h2 className="text-3xl font-bold text-blue-700 mb-3">Ready to Log Your Compost Data?</h2>
                <p className="text-lg text-blue-600 mb-2">Help us track composting efforts and make a positive impact</p>
                <p className="text-sm text-gray-600">Click below to start recording your composting activities</p>
              </div>
              
              <div className="flex justify-center">
                <Link
                  href="/compost-form"
                  className="inline-flex items-center gap-3 bg-gradient-to-r from-blue-500 to-teal-500 text-white px-8 py-4 rounded-xl font-bold text-xl shadow-lg hover:from-blue-600 hover:to-teal-600 transition-all duration-300 transform hover:scale-105 hover:shadow-xl"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Start Compost Records Form
                </Link>
              </div>
              
              <div className="mt-6 flex justify-center items-center gap-4 text-sm text-gray-500">
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Quick & Easy
                </div>
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Secure Data
                </div>
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Environmental Impact
                </div>
              </div>
            </div>
            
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
