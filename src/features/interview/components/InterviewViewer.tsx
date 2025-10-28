import React, { useEffect, useState } from "react"
import { Button } from "@components/ui/button"
import { toast } from "sonner"
import { getInterviewSession, type SavedInterviewSession } from "@interview/services/interviewHistoryService"
import InterviewSummary from "./InterviewSummary"
import { Loader2 } from "lucide-react"

interface InterviewViewerProps {
  userId: string
  sessionId: string
  onClose: () => void
}

export const InterviewViewer: React.FC<InterviewViewerProps> = ({ userId, sessionId, onClose }) => {
  const [session, setSession] = useState<SavedInterviewSession | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadSession()
  }, [sessionId, userId])

  const loadSession = async () => {
    try {
      setIsLoading(true)
      const sessionData = await getInterviewSession(userId, sessionId)
      if (sessionData) {
        setSession(sessionData)
      } else {
        toast.error("Interview session not found")
        onClose()
      }
    } catch (error) {
      console.error("Error loading interview session:", error)
      toast.error("Failed to load interview session")
      onClose()
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center">
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-12 shadow-2xl">
          <Loader2 className="h-12 w-12 animate-spin text-purple-600 mx-auto mb-4" />
          <p className="text-gray-900 dark:text-white font-semibold">Loading interview...</p>
        </div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  return (
    <InterviewSummary
      session={session}
      videoUrl={session.videoUrl}
      totalEmotionData={session.emotionData || []}
      onClose={onClose}
      onSaveToHistory={() => {
        toast.info("This interview is already saved in your history")
      }}
      isSaving={false}
    />
  )
}

export default InterviewViewer
