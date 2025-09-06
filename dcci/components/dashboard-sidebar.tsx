"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface SidebarProps {
  user?: {
    name?: string;
    email?: string;
  };
}

export function DashboardSidebar({ user }: SidebarProps) {
  const pathname = usePathname();
  
  const navigation = [
    { name: "Home", href: "/dashboard", icon: "🏠" },
    { name: "Reports", href: "/dashboard/reports", icon: "📊" },
    { name: "Logs", href: "/dashboard/logs", icon: "📋" },
    { name: "Settings", href: "/dashboard/settings", icon: "⚙️" },
  ];

  return (
    <div className="w-64 bg-gray-800 border-r border-blue-500 min-h-screen">
      {/* Logo/Header */}
      <div className="p-4 border-b border-gray-700">
        <div className="w-8 h-8 bg-red-500 rounded mb-2"></div>
        <h2 className="text-white font-semibold">DCCI Dashboard</h2>
      </div>

      {/* Navigation */}
      <nav className="mt-4">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center px-4 py-3 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-gray-700 text-white border-r-2 border-blue-500"
                  : "text-gray-300 hover:bg-gray-700 hover:text-white"
              }`}
            >
              <span className="mr-3 text-lg">{item.icon}</span>
              {item.name}
            </Link>
          );
        })}
      </nav>

    </div>
  );
}
