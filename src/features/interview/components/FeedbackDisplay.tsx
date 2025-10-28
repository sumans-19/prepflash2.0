import type React from "react"
import type { FeedbackData, QuestionFeedback } from "@/types"
import { Card, CardContent } from "@components/ui/card"
import { Progress } from "@components/ui/progress"
import { Separator } from "@components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@components/ui/tabs"

interface FeedbackDisplayProps {
  feedback: FeedbackData | QuestionFeedback
  isQuestionFeedback?: boolean
  transcript?: string
}

const FeedbackDisplay: React.FC<FeedbackDisplayProps> = ({ feedback, isQuestionFeedback = false, transcript }) => {
  // Handle both overall feedback and question feedback
  const contentScore = isQuestionFeedback
    ? (feedback as QuestionFeedback).contentScore
    : (feedback as FeedbackData).overallScore

  const emotionalScore = isQuestionFeedback
    ? (feedback as QuestionFeedback).emotionalScore
    : (feedback as FeedbackData).overallScore

  const contentFeedback = isQuestionFeedback
    ? (feedback as QuestionFeedback).contentFeedback
    : (feedback as FeedbackData).contentAnalysis

  const emotionalFeedback = isQuestionFeedback
    ? (feedback as QuestionFeedback).emotionalFeedback
    : (feedback as FeedbackData).emotionalAnalysis

  const voiceAnalysis = isQuestionFeedback
    ? (feedback as QuestionFeedback).voiceAnalysis
    : (feedback as FeedbackData).voiceAnalysis

  const paceScore = isQuestionFeedback ? (feedback as QuestionFeedback).paceScore : undefined
  const clarityScore = isQuestionFeedback ? (feedback as QuestionFeedback).clarityScore : undefined

  const strengths = isQuestionFeedback ? (feedback as QuestionFeedback).strengths : (feedback as FeedbackData).strengths

  const improvements = isQuestionFeedback
    ? (feedback as QuestionFeedback).improvements
    : (feedback as FeedbackData).improvements

  const recommendations = isQuestionFeedback ? null : (feedback as FeedbackData).recommendations
  const summary = isQuestionFeedback ? null : (feedback as FeedbackData).summary

  // Debug logging
  console.log("FeedbackDisplay Debug:", {
    isQuestionFeedback,
    contentFeedback: contentFeedback?.substring(0, 50) + "...",
    emotionalFeedback: emotionalFeedback?.substring(0, 50) + "...",
    voiceAnalysis: voiceAnalysis?.substring(0, 50) + "...",
    hasContentFeedback: !!contentFeedback,
    hasEmotionalFeedback: !!emotionalFeedback,
    hasVoiceAnalysis: !!voiceAnalysis
  })

  // Helper function to get color based on score
  const getScoreColor = (score: number) => {
    if (score >= 80) return "bg-green-500"
    if (score >= 60) return "bg-yellow-500"
    return "bg-red-500"
  }

  return (
    <Card className="w-full">
      <CardContent className="p-4 space-y-4">
        {/* Summary */}
        {summary && (
          <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <p className="text-sm text-gray-700 dark:text-gray-300">{summary}</p>
          </div>
        )}

        {/* Feedback tabs for detailed analysis */}
        <Tabs defaultValue="scores" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="scores">Scores</TabsTrigger>
            <TabsTrigger value="analysis">Analysis</TabsTrigger>
            <TabsTrigger value="actionable">Action Items</TabsTrigger>
          </TabsList>

          <TabsContent value="scores" className="space-y-3 mt-3">
            <div className="space-y-2">
              <div className="flex justify-between text-sm font-medium">
                <span>Content Quality</span>
                <span>{contentScore}%</span>
              </div>
              <Progress value={contentScore} className={getScoreColor(contentScore)} />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm font-medium">
                <span>Emotional Presentation</span>
                <span>{emotionalScore}%</span>
              </div>
              <Progress value={emotionalScore} className={getScoreColor(emotionalScore)} />
            </div>

            {paceScore !== undefined && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm font-medium">
                  <span>Speaking Pace</span>
                  <span>{paceScore}%</span>
                </div>
                <Progress value={paceScore} className={getScoreColor(paceScore)} />
              </div>
            )}

            {clarityScore !== undefined && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm font-medium">
                  <span>Speaking Clarity</span>
                  <span>{clarityScore}%</span>
                </div>
                <Progress value={clarityScore} className={getScoreColor(clarityScore)} />
              </div>
            )}
          </TabsContent>

          <TabsContent value="analysis" className="space-y-3 mt-3">
            <div>
              <h3 className="text-sm font-semibold mb-2">Content Analysis</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 whitespace-pre-line">
                {contentFeedback || "Content analysis is being generated..."}
              </p>
            </div>

            <Separator />

            <div>
              <h3 className="text-sm font-semibold mb-2">Emotional Analysis</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 whitespace-pre-line">
                {emotionalFeedback || "Emotional analysis is being generated..."}
              </p>
            </div>

            <Separator />
            
            <div>
              <h3 className="text-sm font-semibold mb-2">Voice Analysis</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 whitespace-pre-line">
                {voiceAnalysis || "Voice analysis is being generated..."}
              </p>
            </div>
          </TabsContent>

          <TabsContent value="actionable" className="space-y-3 mt-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <h3 className="text-sm font-semibold mb-2 text-green-700 dark:text-green-300">✓ Strengths</h3>
                <ul className="space-y-1">
                  {strengths.map((strength, index) => (
                    <li key={index} className="text-xs text-gray-700 dark:text-gray-300">
                      • {strength}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                <h3 className="text-sm font-semibold mb-2 text-amber-700 dark:text-amber-300">⚡ Improvements</h3>
                <ul className="space-y-1">
                  {improvements.map((improvement, index) => (
                    <li key={index} className="text-xs text-gray-700 dark:text-gray-300">
                      • {improvement}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {recommendations && (
              <>
                <Separator />
                <div>
                  <h3 className="text-sm font-semibold mb-2">Recommendations</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{recommendations}</p>
                </div>
              </>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}

export default FeedbackDisplay
