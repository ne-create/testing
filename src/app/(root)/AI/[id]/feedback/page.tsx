"use client";

import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "../../../../../../convex/_generated/api";
import { redirect } from "next/navigation";
import { Id } from "../../../../../../convex/_generated/dataModel";

import dayjs from "dayjs";
import LoaderUI from "@/components/LoaderUI";

interface PageProps {
  params: {
    id: Id<"aiInterviews">;
  };
}

const FeedbackPage = ({ params: { id } }: PageProps) => {
  const { user } = useUser();
  const interview = useQuery(api.aiInterviews.getAiInterviewById, { id });
  const feedback = useQuery(api.aiInterviews.getAiInterviewFeedback, {
    interviewId: id,
  });

  if (!interview || !feedback) return <LoaderUI />;
  if (!user) redirect("/sign-in");

  return (
    <section className="container mx-auto py-10 space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-semibold">
          Feedback on {interview.role} Interview
        </h1>
      </div>

      <div className="flex justify-center gap-5">
        <div className="flex items-center gap-2">
          <div className="size-6 text-yellow-400">⭐</div>
          <p>
            Overall Impression:{" "}
            <span className="text-primary font-bold">
              {feedback.totalScore}
            </span>
            /100
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="size-6">📅</div>
          <p>{dayjs(feedback.createdAt).format("MMM D, YYYY h:mm A")}</p>
        </div>
      </div>

      <hr />

      <p className="text-lg">{feedback.finalAssessment}</p>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Category Scores */}
        <div className="space-y-6">
          <h2 className="text-2xl font-semibold">Interview Breakdown</h2>
          {feedback.categoryScores.map((category) => (
            <div key={category.name} className="space-y-2">
              <div className="flex justify-between">
                <h3>{category.name}</h3>
                <p className="font-medium">{category.score}/100</p>
              </div>
              <p className="text-muted-foreground">{category.comment}</p>
            </div>
          ))}
        </div>

        {/* Strengths and Areas for Improvement */}
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-semibold mb-4">Key Strengths</h2>
            <ul className="list-disc pl-5 space-y-2">
              {feedback.strengths.map((strength, i) => (
                <li key={i}>{strength}</li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-2xl font-semibold mb-4">
              Areas for Improvement
            </h2>
            <ul className="list-disc pl-5 space-y-2">
              {feedback.areasForImprovement.map((area, i) => (
                <li key={i}>{area}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeedbackPage;
