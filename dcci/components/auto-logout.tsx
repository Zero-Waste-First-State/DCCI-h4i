"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

interface AutoLogoutProps {
  timeoutMinutes?: number;
  onLogout?: () => void;
}

export function AutoLogout({ timeoutMinutes = 30, onLogout }: AutoLogoutProps) {
  const router = useRouter();
  const supabase = createClient();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastActivityRef = useRef<number>(Date.now());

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
    // Reset timeout on user activity
    const handleActivity = () => {
      resetTimeout();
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

    // Handle beforeunload (browser/tab close)
    const handleBeforeUnload = () => {
      // Send logout request via sendBeacon for reliability
      const data = JSON.stringify({ logout: true });
      navigator.sendBeacon("/api/auth/logout", data);
    };

    // Add event listeners for user activity
    const events = [
      "mousedown",
      "mousemove",
      "keypress",
      "scroll",
      "touchstart",
      "click"
    ];

    events.forEach(event => {
      document.addEventListener(event, handleActivity, true);
    });

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("beforeunload", handleBeforeUnload);

    // Initial timeout setup
    resetTimeout();

    // Cleanup
    return () => {
      events.forEach(event => {
        document.removeEventListener(event, handleActivity, true);
      });
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("beforeunload", handleBeforeUnload);
      
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [timeoutMinutes, router, supabase, onLogout]);

  return null; // This component doesn't render anything
}
