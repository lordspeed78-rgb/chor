"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Bot, User, Heart, Gift, Award, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import * as React from "react";

export function BottomNav() {
  const pathname = usePathname();
  const [isGuest, setIsGuest] = React.useState(false);

  React.useEffect(() => {
    const guestMessages = localStorage.getItem('crushai-guest-messages');
    setIsGuest(guestMessages !== null);
  }, []);

  const navItems = [
    { href: '/ai-girlfriend', label: 'Girlfriend', icon: Heart },
    { href: '/wingsman', label: 'Wingsman', icon: Bot },
    { href: '/lovecoach', label: 'LoveCoach', icon: Award },
    { href: '/reward', label: 'Reward', icon: Gift, guestOnly: true },
    { href: '/upgrade', label: 'Upgrade', icon: Star },
    { href: '/profile', label: 'Profile', icon: User },
  ];

  // Don't show on auth page
  if (pathname === '/auth' || pathname === '/') {
    return null;
  }

  const filteredNavItems = navItems.filter(item => !item.guestOnly || isGuest);

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-10 border-t bg-background/95 backdrop-blur-sm md:hidden">
      <div className={cn(
          "grid items-center justify-items-center gap-4 px-4 h-16",
          `grid-cols-${filteredNavItems.length}`
        )}>
        {filteredNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center gap-1 rounded-md p-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground',
                isActive && 'text-primary'
              )}
            >
              <Icon className="h-6 w-6" />
              <span className="text-xs">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
