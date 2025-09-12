
"use client";

import * as React from 'react';
import { aiPersonaChat, AIPersonaChatInput } from '@/ai/flows/ai-persona-chat';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Send, Mic, Heart, Bot, Languages, Clapperboard } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { MessageBubble } from '@/components/message-bubble';
import type { Message } from '@/lib/types';
import { useRouter } from 'next/navigation';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';

const initialMessages: Message[] = [
    { id: '1', text: "Hey! I'm so excited to chat with you! What's on your mind? 😊", sender: 'ai' },
];

const AD_REWARD = 10;
const AD_COOLDOWN_MINUTES = 30;
const MAX_ADS_PER_DAY = 5;
const AD_LINK = 'https://linkpays.in/Pavhe';


export default function AIGirlfriendPage() {
    const [messages, setMessages] = React.useState<Message[]>(initialMessages);
    const [input, setInput] = React.useState('');
    const [isLoading, setIsLoading] = React.useState(false);
    const [messagesLeft, setMessagesLeft] = React.useState(100);
    const [showUpgradeModal, setShowUpgradeModal] = React.useState(false);
    const [language, setLanguage] = React.useState<AIPersonaChatInput['language']>('English');
    const [adCooldown, setAdCooldown] = React.useState(false);
    const [adsWatchedToday, setAdsWatchedToday] = React.useState(0);
    const { toast } = useToast();
    const router = useRouter();
    const scrollViewportRef = React.useRef<HTMLDivElement>(null);

    const updateAndNotifyMessageCount = (newCount: number) => {
        setMessagesLeft(newCount);
        if (localStorage.getItem('crushai-guest-messages') !== null) {
            localStorage.setItem('crushai-guest-messages', newCount.toString());
        }
        // Dispatch a custom event to notify the layout
        window.dispatchEvent(new CustomEvent('messageCountUpdated'));
    };

    React.useEffect(() => {
        const isGuest = localStorage.getItem('crushai-guest-messages') !== null;
        if (isGuest) {
            setMessagesLeft(parseInt(localStorage.getItem('crushai-guest-messages') || '0', 10));
        } else {
            // Logged in user, maybe fetch from a service later
            setMessagesLeft(100); 
        }
        checkAdStatus();
    }, []);

    const checkAdStatus = () => {
        // In a real app, user activity (ads watched, cooldown) would be stored in Firestore,
        // associated with the authenticated user's ID.
        // For guest mode, we use localStorage as a simulation.
        
        // Check ads watched today
        const adStats = JSON.parse(localStorage.getItem('crushai-ad-stats') || '{}');
        const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

        if (adStats.date === today) {
            setAdsWatchedToday(adStats.count || 0);
        } else {
            setAdsWatchedToday(0); // Reset for a new day
        }

        // Check cooldown
        const lastAdTime = localStorage.getItem('crushai-last-ad-time');
        if (lastAdTime) {
            const minutesPassed = (Date.now() - parseInt(lastAdTime, 10)) / (1000 * 60);
            if (minutesPassed < AD_COOLDOWN_MINUTES) {
                setAdCooldown(true);
                // Set a timer to re-enable the button when the cooldown ends
                setTimeout(() => setAdCooldown(false), (AD_COOLDOWN_MINUTES - minutesPassed) * 60 * 1000);
            } else {
                setAdCooldown(false);
            }
        }
    };

    const handleWatchAd = () => {
        // 1. Generate a unique token for this ad watch attempt.
        //    In a real backend, you'd create a token in Firestore/your database,
        //    link it to the user ID, and pass it in the URL.
        const adToken = `token_${Date.now()}_${Math.random()}`; // SIMULATED TOKEN
        
        // 2. The user is redirected to the ad link.
        //    A real implementation would use a short link (e.g., Firebase Dynamic Links)
        //    that includes the user ID and the unique token as query parameters.
        //    e.g., https://yourapp.page.link/ad?uid=USER_ID&token=AD_TOKEN
        //    This link would first redirect to your validation server/function.
        window.open(AD_LINK, '_blank');

        // 3. Validation (Simulated)
        //    The ad network (LinkPays) would ideally call a server-side webhook you provide
        //    upon completion. This webhook receives the user ID and token.
        //    Your backend function then:
        //    a. Validates the token against the one stored in Firestore.
        //    b. Marks the token as "used" to prevent replay attacks.
        //    c. Checks for cooldowns and daily limits from the user's data.
        //    d. If all checks pass, it updates the user's message count in Firestore.

        // 4. Grant Reward (Client-side simulation)
        //    Since we don't have a backend webhook, we'll optimistically grant the reward
        //    on the client-side after a short delay to simulate the user watching the ad.
        
        setTimeout(() => {
            const newCount = messagesLeft + AD_REWARD;
            updateAndNotifyMessageCount(newCount);

            // Update ad stats in localStorage (simulating Firestore update)
            const today = new Date().toISOString().split('T')[0];
            const newAdsWatched = adsWatchedToday + 1;
            localStorage.setItem('crushai-ad-stats', JSON.stringify({ date: today, count: newAdsWatched }));
            setAdsWatchedToday(newAdsWatched);
            
            // Set cooldown
            localStorage.setItem('crushai-last-ad-time', Date.now().toString());
            setAdCooldown(true);
            setTimeout(() => setAdCooldown(false), AD_COOLDOWN_MINUTES * 60 * 1000);

            toast({
                title: "Reward Granted!",
                description: `You've received ${AD_REWARD} extra messages!`,
            });
        }, 5000); // Simulate a 5-second ad watch
    };


    React.useEffect(() => {
        if (scrollViewportRef.current) {
            scrollViewportRef.current.scrollTo({
                top: scrollViewportRef.current.scrollHeight,
                behavior: 'smooth',
            });
        }
    }, [messages, isLoading]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const isGuest = localStorage.getItem('crushai-guest-messages') !== null;
        if (isGuest && messagesLeft <= 0) {
            setShowUpgradeModal(true);
            return;
        }

        const newUserMessage: Message = { id: Date.now().toString(), text: input, sender: 'user' };
        setMessages(prev => [...prev, newUserMessage]);
        const currentInput = input;
        setInput('');
        setIsLoading(true);

        if (isGuest) {
            const newCount = messagesLeft - 1;
            updateAndNotifyMessageCount(newCount);
        }

        try {
            const persona = (localStorage.getItem('crushai-persona') || 'Cute') as AIPersonaChatInput['persona'];
            const aiResponse = await aiPersonaChat({ message: currentInput, persona, language });
            const newAiMessage: Message = { id: (Date.now() + 1).toString(), text: aiResponse.response, sender: 'ai' };
            setMessages(prev => [...prev, newAiMessage]);
        } catch (error) {
            console.error(error);
            toast({
                variant: 'destructive',
                title: 'Uh oh! Something went wrong.',
                description: 'There was a problem getting a response. Please try again.',
            });
            // Revert message count if AI call fails for guest
            if (isGuest) {
                // We don't add back the message because it was already deducted.
                // The user can try sending again.
                // This prevents users from "gaming" the system if the AI fails.
                 updateAndNotifyMessageCount(messagesLeft - 1);
            }
             // Also remove the user message that failed to send
            setMessages(prev => prev.slice(0, prev.length -1));
        } finally {
            setIsLoading(false);
        }
    };
    
    const canWatchAd = !adCooldown && adsWatchedToday < MAX_ADS_PER_DAY;

    return (
        <div className="flex flex-col h-full bg-card rounded-xl shadow-md">
            <ScrollArea className="flex-1" viewportRef={scrollViewportRef}>
                <div className="p-6 space-y-6">
                    {messages.map((msg) => <MessageBubble key={msg.id} message={msg} />)}
                    {isLoading && (
                        <div className="flex items-end gap-2 justify-start">
                             <Avatar className="h-8 w-8">
                                <AvatarImage src="https://picsum.photos/seed/ai-gf/100/100" data-ai-hint="cute anime robot" />
                                <AvatarFallback><Bot/></AvatarFallback>
                            </Avatar>
                            <div className="flex items-center space-x-1 rounded-2xl px-4 py-3 bg-secondary text-secondary-foreground rounded-bl-none shadow-sm">
                                <span className="h-2 w-2 bg-muted-foreground rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                                <span className="h-2 w-2 bg-muted-foreground rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                                <span className="h-2 w-2 bg-muted-foreground rounded-full animate-bounce"></span>
                            </div>
                        </div>
                    )}
                </div>
            </ScrollArea>
            <div className="p-4 border-t bg-background/50 rounded-b-xl">
                 <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center">
                        <Languages className="w-5 h-5 mr-2 text-muted-foreground" />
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
                <form onSubmit={handleSendMessage} className="relative">
                    <Textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Say something nice..."
                        className="pr-24 min-h-[52px] resize-none"
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSendMessage(e);
                            }
                        }}
                        disabled={isLoading}
                    />
                    <div className="absolute top-1/2 right-3 -translate-y-1/2 flex items-center gap-1">
                        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground" type="button"><Mic className="h-5 w-5"/></Button>
                        <Button type="submit" size="icon" disabled={isLoading || !input.trim()}>
                            <Send className="h-5 w-5"/>
                        </Button>
                    </div>
                </form>
                 <div className="text-xs text-muted-foreground mt-2">
                    {adsWatchedToday >= MAX_ADS_PER_DAY ? "You've reached your daily ad limit." : `You can watch ${MAX_ADS_PER_DAY - adsWatchedToday} more ads today.`}
                </div>
            </div>
            <AlertDialog open={showUpgradeModal} onOpenChange={setShowUpgradeModal}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2">Unlock Unlimited Crush Time <Heart className="text-primary fill-primary"/></AlertDialogTitle>
                    <AlertDialogDescription>
                        You've run out of free messages. Watch an ad for more messages or upgrade your plan to keep the conversation going!
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <Button variant="outline" onClick={() => setShowUpgradeModal(false)}>Maybe Later</Button>
                    <AlertDialogAction onClick={() => router.push('/upgrade')}>Upgrade Now</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
