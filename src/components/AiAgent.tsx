// Vapi Client Component
"use client";

import { useEffect, useState } from "react";
import Vapi from "@vapi-ai/web";
import { useUser } from "@clerk/nextjs";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";

interface AgentProps {
  userName: string;
  interviewId: Id<"aiInterviews">;
  type: "interview";
  questions: string[];
}

const Agent = ({ userName, interviewId, type, questions }: AgentProps) => {
  const { user } = useUser();
  const [transcript, setTranscript] = useState<
    Array<{ role: string; content: string }>
  >([]);
  const [isEnded, setIsEnded] = useState(false);

  const submitFeedback = useMutation(
    api.aiInterviews.submitAiInterviewFeedback
  );

  useEffect(() => {
    if (!user || !questions.length) return;

    const vapi = new Vapi(process.env.NEXT_PUBLIC_VAPI_WEB_TOKEN!);

    const VAPIID = process.env.NEXT_PUBLIC_VAPI_WORKFLOW_ID!;

    const startOptions: any = {
      user: {
        name: userName,
      },
      attach: "#vapi",
      assistant: {
        name: "Interviewer",
        transcriber: {
          provider: "deepgram",
          model: "nova-2",
          language: "en",
        },
        voice: {
          provider: "11labs",
          voiceId: "sarah",
          stability: 0.4,
          similarityBoost: 0.8,
          speed: 0.9,
          style: 0.5,
          useSpeakerBoost: true,
        },
      },
    };

    vapi.start(VAPIID, startOptions);

    vapi.onReady(() => {
      console.log("Vapi is ready");
    });

    // Keep track of conversation
    vapi.on("message", (message) => {
      setTranscript((prev) => [
        ...prev,
        { role: message.role, content: message.content },
      ]);
    });

    // Listen for interview end event
    vapi.on("end", async () => {
      setIsEnded(true);
      try {
        await submitFeedback({
          interviewId,
          transcript: [
            ...transcript,
            { role: "system", content: "Interview ended." },
          ],
        });
      } catch (error) {
        console.error("Error generating feedback:", error);
      }
    });

    return () => {
      vapi.stop();
    };
  }, [user, questions, userName, interviewId]);

  return (
    <div className="interview-container">
      <div id="vapi" className="interview-box" />
      {isEnded && (
        <div className="feedback-container">
          <p>Interview Complete! Your feedback is being generated...</p>
        </div>
      )}
    </div>
  );
};

export default Agent;
