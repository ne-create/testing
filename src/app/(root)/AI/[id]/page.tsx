"use client";

import Link from "next/link";
import { format } from "date-fns";
import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { redirect } from "next/navigation";
import { api } from "../../../../../convex/_generated/api";
import { Id } from "../../../../../convex/_generated/dataModel";
import { BrainCircuit, Calendar } from "lucide-react";
import AiAgent from "@/components/AiAgent";
import LoaderUI from "@/components/LoaderUI";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface PageProps {
  params: {
    id: Id<"aiInterviews">;
  };
}

const AiInterviewPage = ({ params: { id } }: PageProps) => {
  const { user } = useUser();
  const interview = useQuery(api.aiInterviews.getAiInterviewById, { id });

  if (!interview) return <LoaderUI />;
  if (!user) redirect("/sign-in");

  return (
    <div className="container mx-auto py-10">
      <div className="flex flex-col space-y-4 mb-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold capitalize flex items-center gap-2">
            <BrainCircuit className="h-6 w-6" />
            {interview.role} Interview
          </h1>
          <Badge
            variant={interview.status === "pending" ? "secondary" : "default"}
          >
            {interview.status === "pending" ? "In Progress" : "Completed"}
          </Badge>
        </div>

        <div className="flex flex-wrap gap-2">
          <Badge variant="outline" className="capitalize">
            {interview.level}
          </Badge>
          <Badge variant="outline" className="capitalize">
            {interview.type}
          </Badge>
          {interview.techstack.map((tech) => (
            <Badge key={tech} variant="secondary">
              {tech}
            </Badge>
          ))}
        </div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="h-4 w-4" />
          {format(new Date(interview.createdAt), "EEEE, MMMM d · h:mm a")}
        </div>
      </div>

      {interview.status === "completed" ? (
        <div className="bg-muted/50 rounded-lg p-6 text-center">
          <h2 className="text-xl font-semibold mb-4">Interview Completed</h2>
          <Button asChild>
            <Link href={`/AI/${id}/feedback`}>View Feedback</Link>
          </Button>
        </div>
      ) : (
        <AiAgent
          userName={
            user?.firstName ??
            user?.lastName ??
            user?.emailAddresses[0]?.emailAddress ??
            "User"
          }
          interviewId={id}
          type="interview"
          questions={interview.questions}
        />
      )}
    </div>
  );
};

export default AiInterviewPage;
