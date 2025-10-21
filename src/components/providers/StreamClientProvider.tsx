"use client";

import { useUser } from "@clerk/nextjs";
import { StreamVideo, StreamVideoClient } from "@stream-io/video-react-sdk";
import { ReactNode, useEffect, useState } from "react";
import LoaderUI from "../LoaderUI";
import { streamTokenProvider } from "@/actions/stream.actions";




const StreamVideoProvider = ({ children }: { children: ReactNode }) => {
    const [streamVideoClient, setStreamVideoClient] = useState<StreamVideoClient>();
    const { user, isLoaded } = useUser();

    useEffect(() => {
        if (!isLoaded || !user) return;

        // Add a small delay to ensure Clerk session is fully established
        const initializeClient = async () => {
            try {
                const client = new StreamVideoClient({
                    apiKey: process.env.NEXT_PUBLIC_STREAM_API_KEY!,
                    user: {
                        id: user.id,
                        name: `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.id,
                        image: user.imageUrl,
                    },
                    tokenProvider: streamTokenProvider,
                });

                setStreamVideoClient(client);
            } catch (error) {
                console.error("Failed to initialize Stream client:", error);
            }
        };

        // Small delay to prevent timing issues
        const timeoutId = setTimeout(initializeClient, 100);
        
        return () => clearTimeout(timeoutId);
    }, [user, isLoaded]);

    if(!streamVideoClient) return <LoaderUI />;
  
    return (
        <StreamVideo client={streamVideoClient}>
            {children}
        </StreamVideo>
    )
};

export default StreamVideoProvider;