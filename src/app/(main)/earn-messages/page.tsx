
"use client";

import * as React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { ArrowLeft, Clapperboard, Coins, Gift } from "lucide-react";
import { useRouter } from "next/navigation";
import { useToast } from '@/hooks/use-toast';

const AD_REWARD = 10;
const AD_COOLDOWN_MINUTES = 30;
const MAX_ADS_PER_DAY = 5;
const AD_LINK = 'https://linkpays.in/Pavhe';

export default function EarnMessagesPage() {
    const router = useRouter();
    const { toast } = useToast();
    
    const [messagesLeft, setMessagesLeft] = React.useState(0);
    const [adCooldown, setAdCooldown] = React.useState(false);
    const [adsWatchedToday, setAdsWatchedToday] = React.useState(0);
    const [isGuest, setIsGuest] = React.useState(false);

    const updateAndNotifyMessageCount = (newCount: number) => {
        setMessagesLeft(newCount);
        if (localStorage.getItem('crushai-guest-messages') !== null) {
            localStorage.setItem('crushai-guest-messages', newCount.toString());
        }
        window.dispatchEvent(new CustomEvent('messageCountUpdated'));
    };
    
    const checkAdStatus = () => {
        const adStats = JSON.parse(localStorage.getItem('crushai-ad-stats') || '{}');
        const today = new Date().toISOString().split('T')[0];

        if (adStats.date === today) {
            setAdsWatchedToday(adStats.count || 0);
        } else {
            setAdsWatchedToday(0);
        }

        const lastAdTime = localStorage.getItem('crushai-last-ad-time');
        if (lastAdTime) {
            const minutesPassed = (Date.now() - parseInt(lastAdTime, 10)) / (1000 * 60);
            if (minutesPassed < AD_COOLDOWN_MINUTES) {
                setAdCooldown(true);
                setTimeout(() => setAdCooldown(false), (AD_COOLDOWN_MINUTES - minutesPassed) * 60 * 1000);
            } else {
                setAdCooldown(false);
            }
        }
    };
    
     React.useEffect(() => {
        const guest = localStorage.getItem('crushai-guest-messages') !== null;
        setIsGuest(guest);
        if (guest) {
            setMessagesLeft(parseInt(localStorage.getItem('crushai-guest-messages') || '0', 10));
        }
        checkAdStatus();
    }, []);

    const handleWatchAd = () => {
        window.open(AD_LINK, '_blank');
        setTimeout(() => {
            const newCount = (parseInt(localStorage.getItem('crushai-guest-messages') || '0', 10)) + AD_REWARD;
            updateAndNotifyMessageCount(newCount);

            const today = new Date().toISOString().split('T')[0];
            const newAdsWatched = adsWatchedToday + 1;
            localStorage.setItem('crushai-ad-stats', JSON.stringify({ date: today, count: newAdsWatched }));
            setAdsWatchedToday(newAdsWatched);
            
            localStorage.setItem('crushai-last-ad-time', Date.now().toString());
            setAdCooldown(true);
            setTimeout(() => setAdCooldown(false), AD_COOLDOWN_MINUTES * 60 * 1000);

            toast({
                title: "Reward Granted!",
                description: `You've received ${AD_REWARD} extra messages!`,
            });
        }, 5000);
    };

    const canWatchAd = !adCooldown && adsWatchedToday < MAX_ADS_PER_DAY;
    
    return (
        <div className="max-w-2xl mx-auto py-8">
             <div className="relative text-center mb-12">
                <Button variant="ghost" size="icon" className="absolute left-0 top-1/2 -translate-y-1/2" onClick={() => router.back()}>
                    <ArrowLeft className="h-6 w-6" />
                </Button>
                <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl">
                    Earn Messages
                </h1>
                <p className="mt-4 text-lg text-muted-foreground">
                    Get more messages by watching a short ad.
                </p>
            </div>
            
            <Card className="shadow-lg">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Gift /> Get Free Message Credits</CardTitle>
                    <CardDescription>Watch a quick ad to top up your message balance and keep the conversation going.</CardDescription>
                </CardHeader>
                <CardContent className="text-center">
                    <div className="p-8 bg-secondary/50 rounded-lg flex flex-col items-center gap-4">
                        <p className="text-xl font-semibold text-secondary-foreground">You will receive</p>
                        <p className="text-6xl font-bold text-primary flex items-center gap-2">
                           <Coins className="w-12 h-12" /> {AD_REWARD}
                        </p>
                        <p className="text-xl font-semibold text-secondary-foreground">messages</p>
                    </div>
                </CardContent>
                <CardFooter className="flex flex-col gap-4">
                     <Button onClick={handleWatchAd} disabled={!canWatchAd} className="w-full">
                        <Clapperboard className="mr-2 h-4 w-4" />
                        {adCooldown ? 'On Cooldown' : `Watch Ad for ${AD_REWARD} credits`}
                     </Button>
                     <div className="text-xs text-muted-foreground text-center">
                        {adsWatchedToday >= MAX_ADS_PER_DAY ? "You've reached your daily ad limit." : `You can watch ${MAX_ADS_PER_DAY - adsWatchedToday} more ads today.`}
                    </div>
                </CardFooter>
            </Card>
        </div>
    )
}
