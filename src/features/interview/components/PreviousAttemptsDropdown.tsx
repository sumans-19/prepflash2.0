"use client"

import React, { useState, useEffect } from "react"
import { Button } from "@components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuGroup,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "@components/ui/dropdown-menu"
import { Badge } from "@components/ui/badge"
import { History, Video, Mic, MessageSquare, Calendar, Clock, TrendingUp, TrendingDown, Minus } from "lucide-react"
import { getRecentInterviews, type InterviewMode } from "@interview/services/interviewHistoryService"
import { toast } from "sonner"

interface PreviousAttemptsProps {
  userId: string
  onSelectInterview?: (sessionId: string) => void
  className?: string
}

export const PreviousAttemptsDropdown: React.FC<PreviousAttemptsProps> = ({
  userId,
  onSelectInterview,
  className = "",
}) => {
  const [recentInterviews, setRecentInterviews] = useState<
    Array<{
      id: string
      mode: InterviewMode
      jobDomain: string
      overallScore: number
      createdAt: Date
      duration: number
      completedQuestions: number
    }>
  >([])
  const [isLoading, setIsLoading] = useState(false)
  const [filter, setFilter] = useState<InterviewMode | "all">("all")

  useEffect(() => {
    loadRecentInterviews()
  }, [userId])

  const loadRecentInterviews = async () => {
    try {
      setIsLoading(true)
      const interviews = await getRecentInterviews(userId, 10)
      setRecentInterviews(interviews)
    } catch (error) {
      console.error("Error loading recent interviews:", error)
      toast.error("Failed to load interview history")
    } finally {
      setIsLoading(false)
    }
  }

  const filteredInterviews = filter === "all" ? recentInterviews : recentInterviews.filter((i) => i.mode === filter)

  const getModeIcon = (mode: InterviewMode) => {
    switch (mode) {
      case "video":
        return <Video className="h-4 w-4" />
      case "voice":
        return <Mic className="h-4 w-4" />
      case "chat":
        return <MessageSquare className="h-4 w-4" />
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600 dark:text-green-400"
    if (score >= 60) return "text-blue-600 dark:text-blue-400"
    if (score >= 40) return "text-amber-600 dark:text-amber-400"
    return "text-red-600 dark:text-red-400"
  }

  const getScoreBadgeVariant = (score: number): "default" | "secondary" | "destructive" | "outline" => {
    if (score >= 80) return "default"
    if (score >= 60) return "secondary"
    if (score >= 40) return "outline"
    return "destructive"
  }

  const formatDate = (date: Date) => {
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMins / 60)
    const diffDays = Math.floor(diffHours / 24)

    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`

    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
  }

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const handleInterviewClick = (sessionId: string) => {
    if (onSelectInterview) {
      onSelectInterview(sessionId)
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={`relative ${className} border-2 hover:bg-purple-50 dark:hover:bg-purple-900/20 hover:text-purple-600 dark:hover:text-purple-400 hover:border-purple-300 dark:hover:border-purple-700`}
        >
          <History className="h-4 w-4 mr-2" />
          Previous Attempts
          {recentInterviews.length > 0 && (
            <Badge variant="secondary" className="ml-2 px-1.5 py-0 text-xs">
              {recentInterviews.length}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[380px] bg-white dark:bg-gray-900 border-2">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span className="text-base font-semibold">Interview History</span>
          {!isLoading && recentInterviews.length > 0 && (
            <Badge variant="outline" className="text-xs">
              {recentInterviews.length} recent
            </Badge>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        {/* Filter submenu */}
        <DropdownMenuGroup>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <span className="flex items-center">
                {filter === "all" ? "All Modes" : filter === "video" ? "Video" : filter === "voice" ? "Voice" : "Chat"}
              </span>
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem onClick={() => setFilter("all")}>
                <span className="flex items-center">
                  All Modes
                  {filter === "all" && <Badge className="ml-2">✓</Badge>}
                </span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilter("video")}>
                <Video className="h-4 w-4 mr-2" />
                Video Mode
                {filter === "video" && <Badge className="ml-2">✓</Badge>}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilter("voice")}>
                <Mic className="h-4 w-4 mr-2" />
                Voice Mode
                {filter === "voice" && <Badge className="ml-2">✓</Badge>}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilter("chat")}>
                <MessageSquare className="h-4 w-4 mr-2" />
                Chat Mode
                {filter === "chat" && <Badge className="ml-2">✓</Badge>}
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        {/* Interview list */}
        <div className="max-h-[400px] overflow-y-auto">
          {isLoading ? (
            <div className="p-4 text-center text-sm text-gray-500">Loading...</div>
          ) : filteredInterviews.length === 0 ? (
            <div className="p-4 text-center">
              <p className="text-sm text-gray-500 dark:text-gray-400">No interviews found</p>
              {filter !== "all" && (
                <Button variant="link" size="sm" onClick={() => setFilter("all")} className="mt-2">
                  Clear filter
                </Button>
              )}
            </div>
          ) : (
            filteredInterviews.map((interview) => (
              <DropdownMenuItem
                key={interview.id}
                className="p-3 cursor-pointer hover:bg-purple-50 dark:hover:bg-purple-900/20 focus:bg-purple-50 dark:focus:bg-purple-900/20"
                onClick={() => handleInterviewClick(interview.id)}
              >
                <div className="flex flex-col space-y-2 w-full">
                  {/* Top row: Mode icon, domain, score */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="p-1.5 rounded bg-gray-100 dark:bg-gray-800">{getModeIcon(interview.mode)}</div>
                      <span className="font-medium text-sm text-gray-900 dark:text-white">{interview.jobDomain}</span>
                    </div>
                    <Badge variant={getScoreBadgeVariant(interview.overallScore)} className="text-xs">
                      {interview.overallScore}%
                    </Badge>
                  </div>

                  {/* Bottom row: Date, duration, questions */}
                  <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                    <div className="flex items-center space-x-3">
                      <span className="flex items-center">
                        <Calendar className="h-3 w-3 mr-1" />
                        {formatDate(interview.createdAt)}
                      </span>
                      <span className="flex items-center">
                        <Clock className="h-3 w-3 mr-1" />
                        {formatDuration(interview.duration)}
                      </span>
                    </div>
                    <span className="text-xs">
                      {interview.completedQuestions} question{interview.completedQuestions !== 1 ? "s" : ""}
                    </span>
                  </div>
                </div>
              </DropdownMenuItem>
            ))
          )}
        </div>

        {filteredInterviews.length > 0 && (
          <>
            <DropdownMenuSeparator />
            <div className="p-2">
              <Button
                variant="outline"
                size="sm"
                className="w-full text-xs"
                onClick={() => {
                  // Navigate to full history page
                  window.location.href = "/interview/history"
                }}
              >
                View All History
              </Button>
            </div>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default PreviousAttemptsDropdown
