"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface AiInterviewModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AiInterviewModal({
  isOpen,
  onClose,
}: AiInterviewModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl w-full h-[80vh]">
        <DialogHeader>
          <DialogTitle>AI Interview Practice</DialogTitle>
        </DialogHeader>
        <div className="flex-1 h-[calc(80vh-60px)]">
          <iframe
            src="http://localhost:3001"
            className="w-full h-full border-0"
            title="AI Interview Dashboard"
          ></iframe>
        </div>
      </DialogContent>
    </Dialog>
  );
}
