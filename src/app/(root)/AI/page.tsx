"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import InterviewCard from "@/components/InterviewCard";
import LoaderUI from "@/components/LoaderUI";

const techStacks = [
  "react",
  "typescript",
  "javascript",
  "nextjs",
  "nodejs",
  "python",
  "java",
  "angular",
  "vue",
  "express",
  "postgresql",
  "mongodb",
  "aws",
  "docker",
];

const CreateAiInterview = () => {
  const router = useRouter();
  const { user } = useUser();
  const createInterview = useMutation(api.aiInterviews.createAiInterview);
  const interviews = useQuery(api.aiInterviews.getMyAiInterviews);

  const [formData, setFormData] = useState({
    role: "",
    level: "",
    type: "technical",
    techstack: [] as string[],
    amount: 5,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      // First create the interview in current app
      const interview = await createInterview({
        role: formData.role,
        level: formData.level,
        type: formData.type,
        techstack: formData.techstack,
        amount: formData.amount,
      });

      // Store the form data and interview ID in localStorage
      localStorage.setItem(
        "aiInterviewConfig",
        JSON.stringify({
          id: interview,
          role: formData.role,
          level: formData.level,
          type: formData.type,
          techstack: formData.techstack,
          amount: formData.amount,
        })
      );

      // Redirect to AI Mock Interviews application
      window.location.href = "http://localhost:3001/interview";
    } catch (error) {
      console.error("Error starting interview:", error);
    }
  };

  return (
    <div className="container mx-auto py-10">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h2 className="text-2xl font-bold mb-2">AI Interviewer</h2>
          <p className="text-muted-foreground mb-6">
            Practice realistic interviews with AI
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block mb-2">Job Role</label>
              <Input
                required
                placeholder="e.g., Frontend Developer"
                value={formData.role}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, role: e.target.value }))
                }
              />
            </div>

            <div>
              <label className="block mb-2">Experience Level</label>
              <Select
                value={formData.level}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, level: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select experience level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="junior">Junior</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="senior">Senior</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block mb-2">Interview Type</label>
              <Select
                value={formData.type}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, type: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select interview type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="technical">Technical</SelectItem>
                  <SelectItem value="behavioral">Behavioral</SelectItem>
                  <SelectItem value="mixed">Mixed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block mb-2">Tech Stack</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {techStacks.map((tech) => (
                  <div
                    key={tech}
                    className={
                      "p-2 border rounded cursor-pointer text-center " +
                      (formData.techstack.includes(tech)
                        ? "border-primary bg-primary/10"
                        : "")
                    }
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        techstack: prev.techstack.includes(tech)
                          ? prev.techstack.filter((t) => t !== tech)
                          : [...prev.techstack, tech],
                      }))
                    }
                  >
                    {tech}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="block mb-2">Number of Questions</label>
              <Input
                type="number"
                min={3}
                max={10}
                value={formData.amount}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    amount: parseInt(e.target.value),
                  }))
                }
              />
            </div>

            <Button type="submit" className="w-full">
              Start AI Interview
            </Button>
          </form>
        </div>

        <div>
          <h2 className="text-2xl font-bold mb-6">
            Previous Practice Sessions
          </h2>

          {interviews === undefined ? (
            <LoaderUI />
          ) : interviews?.length === 0 ? (
            <p className="text-center text-muted-foreground mt-8">
              No practice sessions yet. Start one to improve your interviewing
              skills!
            </p>
          ) : (
            <div className="space-y-4">
              {interviews.map((interview) => (
                <InterviewCard key={interview._id} interview={interview} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreateAiInterview;
