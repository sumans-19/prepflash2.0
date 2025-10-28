import React, { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@components/ui/card"
import { Button } from "@components/ui/button"
import { Separator } from "@components/ui/separator"
import { Badge } from "@components/ui/badge"
import EmotionDisplay from "./EmotionDisplay"
import FeedbackDisplay from "./FeedbackDisplay"
import type { InterviewSession, EmotionDataPoint } from "@/types"
import { Award, Calendar, Clock, Target, Video, CheckCircle2, ChevronDown, ChevronUp } from "lucide-react"

interface InterviewSummaryProps {
  session: InterviewSession
  videoUrl?: string
  totalEmotionData: EmotionDataPoint[]
  onClose: () => void
  onSaveToHistory: () => void
  isSaving?: boolean
}

export const InterviewSummary: React.FC<InterviewSummaryProps> = ({
  session,
  videoUrl,
  totalEmotionData,
  onClose,
  onSaveToHistory,
  isSaving = false,
}) => {
  const [expandedQuestions, setExpandedQuestions] = useState<Set<string>>(new Set())

  // Calculate metrics
  const duration = session.endTime
    ? Math.round((session.endTime.getTime() - session.startTime.getTime()) / 1000)
    : 0
  const minutes = Math.floor(duration / 60)
  const seconds = duration % 60

  const completedQuestions = session.questions.filter((q) => q.answer && q.feedback).length
  const overallScore = session.overallFeedback?.overallScore || 0

  // Get score color
  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600 dark:text-green-400"
    if (score >= 60) return "text-yellow-600 dark:text-yellow-400"
    return "text-red-600 dark:text-red-400"
  }

  // Get score badge color
  const getScoreBadgeColor = (score: number) => {
    if (score >= 80) return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
    if (score >= 60) return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
    return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
  }

  const toggleQuestion = (questionId: string) => {
    const newExpanded = new Set(expandedQuestions)
    if (newExpanded.has(questionId)) {
      newExpanded.delete(questionId)
    } else {
      newExpanded.add(questionId)
    }
    setExpandedQuestions(newExpanded)
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-6xl bg-white dark:bg-gray-900 rounded-lg shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-gradient-to-r from-purple-600 to-blue-600 p-6 rounded-t-lg">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white mb-1">Interview Complete! 🎉</h2>
              <p className="text-purple-100">Great job! Here's your performance summary</p>
            </div>
            <Button
              variant="outline"
              onClick={onClose}
              className="bg-white text-purple-600 border-white hover:bg-purple-50 hover:border-purple-200 font-semibold transition-colors"
              disabled={isSaving}
            >
              Close
            </Button>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 bg-gray-50 dark:bg-gray-800/50">
          <Card>
            <CardContent className="p-4 text-center">
              <Award className={`mx-auto h-8 w-8 mb-2 ${getScoreColor(overallScore)}`} />
              <div className={`text-3xl font-bold mb-1 ${getScoreColor(overallScore)}`}>{overallScore}</div>
              <div className="text-xs text-gray-600 dark:text-gray-400">Overall Score</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <Clock className="mx-auto h-8 w-8 mb-2 text-blue-600 dark:text-blue-400" />
              <div className="text-3xl font-bold mb-1 text-gray-900 dark:text-white">
                {minutes}:{seconds.toString().padStart(2, "0")}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400">Duration</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <CheckCircle2 className="mx-auto h-8 w-8 mb-2 text-green-600 dark:text-green-400" />
              <div className="text-3xl font-bold mb-1 text-gray-900 dark:text-white">
                {completedQuestions}/{session.questions.length}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400">Answered</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <Target className="mx-auto h-8 w-8 mb-2 text-purple-600 dark:text-purple-400" />
              <div className="text-sm font-bold mb-1 text-gray-900 dark:text-white truncate">{session.jobDomain}</div>
              <div className="text-xs text-gray-600 dark:text-gray-400">Job Domain</div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="p-6 space-y-6">
          {/* Overall Feedback */}
          {session.overallFeedback && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Overall Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <FeedbackDisplay
                  feedback={{
                    overallScore: session.overallFeedback.overallScore,
                    summary: session.overallFeedback.summary,
                    contentAnalysis: session.overallFeedback.contentAnalysis,
                    emotionalAnalysis: session.overallFeedback.emotionalAnalysis,
                    voiceAnalysis: session.overallFeedback.voiceAnalysis,
                    strengths: session.overallFeedback.strengths,
                    improvements: session.overallFeedback.improvements,
                    recommendations: session.overallFeedback.recommendations,
                  }}
                />
              </CardContent>
            </Card>
          )}

          {/* Questions & Recordings */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Questions & Recordings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {session.questions.map((question, index) => {
                const isExpanded = expandedQuestions.has(question.id)
                return (
                  <div key={question.id} className="border rounded-lg overflow-hidden">
                    <button
                      onClick={() => toggleQuestion(question.id)}
                      className="w-full p-4 flex items-center justify-between bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    >
                      <div className="flex items-center gap-3 flex-1 text-left">
                        <Badge variant="outline" className="shrink-0">Q{index + 1}</Badge>
                        <span className="font-medium text-sm line-clamp-1">{question.questionText}</span>
                        {question.feedback && (
                          <Badge className={`ml-auto shrink-0 ${getScoreBadgeColor(question.feedback.overallScore)}`}>
                            {question.feedback.overallScore}/100
                          </Badge>
                        )}
                      </div>
                      {isExpanded ? <ChevronUp className="h-5 w-5 shrink-0 ml-2" /> : <ChevronDown className="h-5 w-5 shrink-0 ml-2" />}
                    </button>

                    {isExpanded && (
                      <div className="p-4 space-y-4 bg-white dark:bg-gray-900">
                        {/* Question Recording */}
                        {question.recordingUrl && (
                          <div>
                            <h4 className="font-semibold text-sm mb-2 flex items-center">
                              <Video className="h-4 w-4 mr-2" />
                              Your Response
                            </h4>
                            <video 
                              src={question.recordingUrl} 
                              controls 
                              className="w-full rounded-lg shadow-md max-h-64"
                              preload="metadata"
                            />
                          </div>
                        )}

                        <Separator />

                        {/* Question Text */}
                        <div>
                          <h4 className="font-semibold text-sm mb-2">Question:</h4>
                          <p className="text-sm text-gray-700 dark:text-gray-300">{question.questionText}</p>
                        </div>

                        {/* Answer */}
                        <div>
                          <h4 className="font-semibold text-sm mb-2">Your Answer:</h4>
                          <p className="text-sm text-gray-700 dark:text-gray-300">{question.answer || "No answer provided"}</p>
                        </div>

                        {/* Feedback */}
                        {question.feedback && (
                          <div>
                            <h4 className="font-semibold text-sm mb-2">Feedback:</h4>
                            <FeedbackDisplay
                              feedback={{
                                overallScore: question.feedback.overallScore,
                                strengths: question.feedback.strengths,
                                weaknesses: question.feedback.weaknesses,
                                improvements: question.feedback.improvements,
                                summary: question.feedback.summary,
                              }}
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
            </CardContent>
          </Card>

          {/* Emotional Analysis */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Emotional Analysis Throughout Interview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="w-full h-[400px] mb-4">
                <EmotionDisplay emotionData={totalEmotionData} height={400} showLegend={true} showAxis={true} />
              </div>
              <Separator className="my-4" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <h5 className="font-semibold text-blue-900 dark:text-blue-200 mb-2">Dominant Emotions</h5>
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    Track your emotional state throughout the interview
                  </p>
                </div>
                <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <h5 className="font-semibold text-green-900 dark:text-green-200 mb-2">Confidence Level</h5>
                  <p className="text-sm text-green-700 dark:text-green-300">
                    Monitor how your confidence evolved during responses
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Footer - Single Save Button */}
        <div className="sticky bottom-0 p-6 bg-gray-50 dark:bg-gray-800/50 border-t flex items-center justify-between rounded-b-lg">
          <div className="text-xs text-gray-500 dark:text-gray-400">
            {session.endTime?.toLocaleDateString()} • {session.endTime?.toLocaleTimeString()}
          </div>
          <Button
            onClick={onSaveToHistory}
            disabled={isSaving}
            className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
          >
            {isSaving ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Saving...
              </>
            ) : (
              <>
                <CheckCircle2 className="mr-2 h-4 w-4" />
                Save to History
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default InterviewSummary
