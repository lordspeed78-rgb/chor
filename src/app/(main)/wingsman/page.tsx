
"use client";

import * as React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Bot, Sparkles, Wand2, Languages, Clapperboard } from "lucide-react";
import { useRouter } from "next/navigation";
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { wingsman, WingsmanInput } from '@/ai/flows/wingsman-flow';
import { useToast } from '@/hooks/use-toast';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';

const AD_REWARD = 10;
const AD_COOLDOWN_MINUTES = 30;
const MAX_ADS_PER_DAY = 5;
const AD_LINK = 'https://linkpays.in/Pavhe';

export default function WingsmanPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [style, setStyle] = React.useState<WingsmanInput['style']>("pickup-line");
    const [context, setContext] = React.useState("");
    const [language, setLanguage] = React.useState<WingsmanInput['language']>('English');
    const [suggestion, setSuggestion] = React.useState("");
    const [isLoading, setIsLoading] = React.useState(false);
    const [messagesLeft, setMessagesLeft] = React.useState(100);
    const [adCooldown, setAdCooldown] = React.useState(false);
    const [adsWatchedToday, setAdsWatchedToday] = React.useState(0);

    const updateAndNotifyMessageCount = (newCount: number) => {
        setMessagesLeft(newCount);
        if (localStorage.getItem('crushai-guest-messages') !== null) {
            localStorage.setItem('crushai-guest-messages', newCount.toString());
        }
        window.dispatchEvent(new CustomEvent('messageCountUpdated'));
    };

    React.useEffect(() => {
        const guestMessages = localStorage.getItem('crushai-guest-messages');
        if (guestMessages !== null) {
            setMessagesLeft(parseInt(guestMessages, 10));
        }
        checkAdStatus();
    }, []);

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
                description: `You can now generate ${AD_REWARD} more suggestions!`,
            });
        }, 5000);
    };

    const handleGenerate = async () => {
        const isGuest = localStorage.getItem('crushai-guest-messages') !== null;
        if (isGuest && messagesLeft <= 0) {
             toast({
                variant: 'destructive',
                title: 'Out of Messages!',
                description: 'Watch an ad or upgrade to generate more suggestions.',
            });
            return;
        }

        setIsLoading(true);
        setSuggestion("");

        if (isGuest) {
            const newCount = messagesLeft - 1;
            updateAndNotifyMessageCount(newCount);
        }

        try {
            const response = await wingsman({ style, context, language });
            setSuggestion(response.suggestion);
        } catch (error) {
            toast({
                variant: 'destructive',
                title: 'Uh oh! Something went wrong.',
                description: 'There was a problem getting a suggestion. Please try again.',
            });
             if (isGuest) {
                updateAndNotifyMessageCount(messagesLeft);
            }
        } finally {
            setIsLoading(false);
        }
    }
    
    const canWatchAd = !adCooldown && adsWatchedToday < MAX_ADS_PER_DAY;

    return (
        <div className="max-w-4xl mx-auto py-8">
            <div className="relative text-center mb-12">
                <Button variant="ghost" size="icon" className="absolute left-0 top-1/2 -translate-y-1/2" onClick={() => router.back()}>
                    <ArrowLeft className="h-6 w-6" />
                </Button>
                <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl">
                    Wingsman AI
                </h1>
                <p className="mt-4 text-lg text-muted-foreground">
                    Your trusty sidekick for smooth talking.
                </p>
            </div>

            <Card className="shadow-lg">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Bot /> AI Suggestion Engine</CardTitle>
                    <CardDescription>Tell the AI what you need help with.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                             <label htmlFor="style-select" className="font-medium text-sm">What kind of message do you want?</label>
                            <Select value={style} onValueChange={(value) => setStyle(value as WingsmanInput['style'])}>
                                <SelectTrigger id="style-select">
                                    <SelectValue placeholder="Select a style" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="pickup-line">Pickup Line</SelectItem>
                                    <SelectItem value="flirty-reply">Flirty Reply</SelectItem>
                                    <SelectItem value="conversation-starter">Conversation Starter</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                         <div className="space-y-2">
                            <label htmlFor="context-input" className="font-medium text-sm">Paste their last message (optional)</label>
                            <Textarea 
                                id="context-input"
                                placeholder="e.g., 'What are you doing this weekend?'"
                                value={context}
                                onChange={(e) => setContext(e.target.value)}
                            />
                        </div>
                    </div>
                     <div className="flex items-center justify-between">
                        <div className="space-y-2">
                            <label className="font-medium text-sm flex items-center gap-2"><Languages/>Language</label>
                            <RadioGroup
                                value={language}
                                onValueChange={(value: any) => setLanguage(value)}
                                className="flex items-center"
                            >
                                <div className="flex items-center space-x-2">
                                <RadioGroupItem value="English" id="lang-en" />
                                <Label htmlFor="lang-en">English</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                <RadioGroupItem value="Hinglish" id="lang-hi" />
                                <Label htmlFor="lang-hi">Hinglish</Label>
                                </div>
                            </RadioGroup>
                        </div>
                         {localStorage.getItem('crushai-guest-messages') !== null && (
                             <Button variant="outline" size="sm" onClick={handleWatchAd} disabled={!canWatchAd}>
                                <Clapperboard className="mr-2 h-4 w-4" />
                                {adCooldown ? 'On Cooldown' : `Watch Ad for ${AD_REWARD} credits`}
                             </Button>
                        )}
                    </div>
                    
                    <Button onClick={handleGenerate} disabled={isLoading} className="w-full">
                        {isLoading ? (
                            <><Wand2 className="mr-2 h-4 w-4 animate-spin"/> Generating...</>
                        ) : (
                            <><Sparkles className="mr-2 h-4 w-4"/> Generate Suggestion ({messagesLeft} left)</>
                        )}
                    </Button>

                    {suggestion && (
                        <div className="pt-4">
                             <label className="font-medium text-sm">Here's a suggestion:</label>
                            <div className="mt-2 p-4 rounded-md border bg-secondary/50 text-secondary-foreground animate-in fade-in">
                                {suggestion}
                            </div>
                        </div>
                    )}
                     <div className="text-xs text-muted-foreground text-center">
                        {adsWatchedToday >= MAX_ADS_PER_DAY ? "You've reached your daily ad limit." : `You can watch ${MAX_ADS_PER_DAY - adsWatchedToday} more ads today.`}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
