"use client";

import { useStreamVideoClient } from "@stream-io/video-react-sdk";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";

const useMeetingActions = () => {
  const router = useRouter();
  const client = useStreamVideoClient();
  const [isCreating, setIsCreating] = useState(false);

  const createInstantMeeting = async () => {
    if (!client) {
      toast.error("Client not initialized. Please try again.");
      return;
    }

    if (isCreating) {
      toast.error("Meeting creation already in progress");
      return;
    }

    setIsCreating(true);

    try {
      const id = crypto.randomUUID();
      const call = client.call("default", id);

      const loadingToast = toast.loading("Creating meeting...");

      await call.getOrCreate({
        data: {
          starts_at: new Date().toISOString(),
          custom: {
            description: "Instant Meeting",
          },
        },
      });

      toast.dismiss(loadingToast);
      router.push(`/meeting/${call.id}`);
      toast.success("Meeting created successfully!");
    } catch (error) {
      console.error("Meeting creation error:", error);
      toast.error(
        "Failed to create meeting. Please check your connection and try again."
      );
    } finally {
      setIsCreating(false);
    }
  };

  const joinMeeting = (callId: string) => {
    if (!client) {
      toast.error("Failed to join meeting. Client not initialized.");
      return;
    }
    if (!callId) {
      toast.error("Invalid meeting ID");
      return;
    }
    router.push(`/meeting/${callId}`);
    toast.success("Joining meeting...");
  };

  return { createInstantMeeting, joinMeeting, isCreating };
};

export default useMeetingActions;
