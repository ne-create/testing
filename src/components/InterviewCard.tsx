"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { BrainCircuit, Calendar } from "lucide-react";
import { Doc } from "../../convex/_generated/dataModel";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Badge } from "./ui/badge";

interface InterviewCardProps {
  interview: Doc<"aiInterviews">;
}

function InterviewCard({ interview }: InterviewCardProps) {
  const router = useRouter();
  const formattedDate = format(
    new Date(interview.createdAt),
    "EEEE, MMMM d · h:mm a"
  );

  return (
    <Card
      className="cursor-pointer hover:shadow-md transition-shadow"
      onClick={() => router.push(`/AI/${interview._id}`)}
    >
      <CardHeader className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            {formattedDate}
          </div>

          <Badge
            variant={interview.status === "pending" ? "secondary" : "default"}
          >
            {interview.status === "pending" ? "In Progress" : "Completed"}
          </Badge>
        </div>

        <CardTitle>
          <div className="flex items-center gap-2">
            <BrainCircuit className="h-5 w-5" />
            <span className="capitalize">{interview.role} Interview</span>
          </div>
        </CardTitle>

        <div className="flex flex-wrap gap-2">
          <Badge variant="outline" className="capitalize">
            {interview.level}
          </Badge>
          <Badge variant="outline" className="capitalize">
            {interview.type}
          </Badge>
        </div>

        <div className="flex flex-wrap gap-2">
          {interview.techstack.map((tech) => (
            <Badge key={tech} variant="secondary">
              {tech}
            </Badge>
          ))}
        </div>
      </CardHeader>

      <CardContent>
        <p className="text-sm text-muted-foreground">
          {interview.status === "pending"
            ? "Click to continue your interview"
            : "Click to view feedback"}
        </p>
      </CardContent>
    </Card>
  );
}

export default InterviewCard;
