"use server"

import { currentUser } from "@clerk/nextjs/server"
import { StreamClient } from "@stream-io/node-sdk";


export const streamTokenProvider = async() => {
    const user = await currentUser()

    if(!user) throw new Error("User not authenticated")
            
    const streamClient = new StreamClient(
        process.env.NEXT_PUBLIC_STREAM_API_KEY!,
        process.env.STREAM_SECRET_KEY!
    );
  
    // Add expiration time and issued at time with buffer to prevent clock skew issues
    const expirationTime = Math.floor(Date.now() / 1000) + 60 * 60; // 1 hour from now
    const issuedAt = Math.floor(Date.now() / 1000) - 60; // 60 seconds in the past
    
    const token = streamClient.generateUserToken({
        user_id: user.id,
        exp: expirationTime,
        iat: issuedAt
    });
 
    return token;
};