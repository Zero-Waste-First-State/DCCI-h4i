"use client";

import { useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

interface AutoLogoutProps {
  timeoutMinutes?: number;
  onLogout?: () => void;
}

export function AutoLogout({ timeoutMinutes = 30, onLogout }: AutoLogoutProps) {
  const router = useRouter();
  const pathname = usePathname();
  const supabase = createClient();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastActivityRef = useRef<number>(Date.now());

  // Check if current page is a task-specific table or dashboard page
  const isTaskTable = pathname.includes('/dashboard/') && 
    (pathname.includes('/adding-material') ||
     pathname.includes('/measurements') ||
     pathname.includes('/issues') ||
     pathname.includes('/moving-bins') ||
     pathname.includes('/finished-compost') ||
     pathname.includes('/browns-bin') ||
     pathname.includes('/contamination'));
  
  // Check if we're on any dashboard page (including main dashboard)
  const isDashboardPage = pathname.startsWith('/dashboard');

  const resetTimeout = () => {
    lastActivityRef.current = Date.now();
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(async () => {
      try {
        await supabase.auth.signOut();
        onLogout?.();
        router.push("/");
      } catch (error) {
        console.error("Auto-logout error:", error);
      }
    }, timeoutMinutes * 60 * 1000);
  };

  useEffect(() => {
    // For dashboard pages, be much more lenient with activity detection
    const handleActivity = () => {
      // For dashboard pages, reset timeout more frequently to prevent logout
      const timeThreshold = isDashboardPage ? 1 * 60 * 1000 : 5 * 60 * 1000; // 1 minute for dashboard, 5 minutes for others
      const timeSinceLastActivity = Date.now() - lastActivityRef.current;
      if (timeSinceLastActivity > timeThreshold) {
        resetTimeout();
      }
    };

    // Handle page visibility changes
    const handleVisibilityChange = () => {
      if (document.hidden) {
        // Page is hidden, start timeout
        resetTimeout();
      } else {
        // Page is visible, reset timeout
        resetTimeout();
      }
    };

    // Only handle beforeunload for actual browser close, not navigation
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      // Only logout if it's a real browser close (not navigation)
      if (event.type === 'beforeunload') {
        const data = JSON.stringify({ logout: true });
        navigator.sendBeacon("/api/auth/logout", data);
      }
    };

    // For dashboard pages, be more responsive to user activity
    const events = isDashboardPage ? [
      "click",
      "keydown",
      "scroll",
      "mousemove" // Add mousemove back for dashboard pages
    ] : [
      "click",
      "keydown",
      "scroll"
    ];

    events.forEach(event => {
      document.addEventListener(event, handleActivity, { passive: true });
    });

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("beforeunload", handleBeforeUnload);

    // Initial timeout setup
    resetTimeout();

    // Cleanup
    return () => {
      events.forEach(event => {
        document.removeEventListener(event, handleActivity);
      });
      
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("beforeunload", handleBeforeUnload);
      
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [timeoutMinutes, router, supabase, onLogout, isDashboardPage]);

  return null; // This component doesn't render anything
}
