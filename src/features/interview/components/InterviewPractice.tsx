"use client"

import type React from "react"
import { useRef, useState, useEffect } from "react"
import { Card, CardContent } from "@components/ui/card"
import { Button } from "@components/ui/button"
import { toast } from "sonner"
import InterviewControls from "./InterviewControls"
import InterviewSetup from "./InterviewSetup"
import InterviewSummary from "./InterviewSummary"
import type { RecordingState, InterviewQuestion, EmotionDataPoint, InterviewSession, DifficultyLevel, FaceExpressions, DominantEmotion } from "@/types"
import recordingService from "@interview/services/recordingService"
import { detectFace, drawFaceDetections, loadModels } from "@interview/services/faceDetectionService"
import {
  generateInterviewQuestions,
  generateQuestionFeedback,
  generateOverallFeedback,
  transcribeAudio,
} from "@services/aiService"
import EmotionDisplay from "./EmotionDisplay"
import FeedbackDisplay from "./FeedbackDisplay"
import LiveTranscription from "./LiveTranscription"
import { Separator } from "@components/ui/separator"
import { saveInterviewSession } from "@interview/services/interviewHistoryService"
import { useAuth } from "@/core/contexts/legacy/AuthContext"

export const InterviewPractice: React.FC = () => {
  const { currentUser: user } = useAuth() // Get current user
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const videoPlaybackRef = useRef<HTMLVideoElement>(null)
  const faceDetectionRef = useRef<number | null>(null)

  // State
  const [recordingState, setRecordingState] = useState<RecordingState>("idle")
  const [recordingUrl, setRecordingUrl] = useState<string | null>(null)
  const [hasMediaPermissions, setHasMediaPermissions] = useState(false)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [questions, setQuestions] = useState<InterviewQuestion[]>([])
  const [emotionData, setEmotionData] = useState<EmotionDataPoint[]>([])
  const [currentQuestionEmotionData, setCurrentQuestionEmotionData] = useState<EmotionDataPoint[]>([])
  const [jobDomain, setJobDomain] = useState<string | null>(null)
  const [isProcessingFeedback, setIsProcessingFeedback] = useState(false)
  const [sessionData, setSessionData] = useState<InterviewSession | null>(null)
  const [currentTranscript, setCurrentTranscript] = useState<string>("")
  const [cameraInitialized, setCameraInitialized] = useState(false)
  const [isFaceDetectionRunning, setIsFaceDetectionRunning] = useState(false)
  const [showSummary, setShowSummary] = useState(false)
  const [isSavingToHistory, setIsSavingToHistory] = useState(false)
  const [recordingBlob, setRecordingBlob] = useState<Blob | null>(null)

  // Load face-api models on component mount
  useEffect(() => {
    const initFaceModels = async () => {
      try {
        await loadModels()
        console.log("Face-api models loaded successfully")
      } catch (error) {
        console.error("Failed to load face-api models:", error)
        toast.error("Failed to load facial analysis models. Some features may not work properly.")
      }
    }

    initFaceModels()

    // Clean up on unmount
    return () => {
      if (faceDetectionRef.current) {
        cancelAnimationFrame(faceDetectionRef.current)
        faceDetectionRef.current = null
      }
      recordingService.closeMediaStream()
      if (recordingUrl) URL.revokeObjectURL(recordingUrl)
    }
  }, [])

  // Set up recording service face processor when face models are loaded
  useEffect(() => {
    recordingService.setFaceApiProcessor(detectFace)
  }, [])

  // Start face detection loop when camera is initialized
  useEffect(() => {
    if (cameraInitialized && canvasRef.current && videoRef.current) {
      startFaceDetectionLoop()
    }
  }, [cameraInitialized])

  // Function to start the face detection loop
  const startFaceDetectionLoop = () => {
    if (!videoRef.current || !canvasRef.current) return

    // Clear any existing animation frame
    if (faceDetectionRef.current) {
      cancelAnimationFrame(faceDetectionRef.current)
      faceDetectionRef.current = null
    }

    setIsFaceDetectionRunning(true)
    console.log("Starting face detection loop")

    const detectFaceLoop = async () => {
      if (videoRef.current && canvasRef.current) {
        try {
          // Check if video is ready and has dimensions
          if (videoRef.current.readyState >= 2 && videoRef.current.videoWidth > 0 && videoRef.current.videoHeight > 0) {
            const detection = await detectFace(videoRef.current)

            // Only try to draw if we have a valid video element with dimensions
            if (videoRef.current && videoRef.current.videoWidth > 0) {
              drawFaceDetections(canvasRef.current, videoRef.current, detection)
            }

            // Always update emotion data when we have a detection, regardless of recording state
            if (detection && detection.expressions) {
              const timestamp = Date.now()
              const emotionDataPoint: EmotionDataPoint = {
                timestamp,
                expressions: detection.expressions,
                dominantEmotion: Object.entries(detection.expressions).reduce(
                  (max, [emotion, value]) => (value > max.value ? { emotion, value } : max),
                  { emotion: "neutral" as keyof FaceExpressions, value: 0 },
                ).emotion as DominantEmotion,
                confidence: Math.max(...Object.values(detection.expressions)),
                audioLevel: 0, // No audio when not recording
              }

              // Always update current question emotion data
              setCurrentQuestionEmotionData((prev) => [...prev, emotionDataPoint])
            }
          }
        } catch (error) {
          console.error("Error in face detection loop:", error)
          // Don't stop the loop on error, just continue
        }
      }

      // Continue the loop only if we haven't been unmounted
      if (videoRef.current && canvasRef.current) {
        faceDetectionRef.current = requestAnimationFrame(detectFaceLoop)
      }
    }

    // Start the loop
    faceDetectionRef.current = requestAnimationFrame(detectFaceLoop)
  }

  // Start a new interview session with the selected job domain
  const handleStartInterview = async (
    selectedDomain: string,
    options: {
      customJobRole?: string
      technologies?: string
      questionCount: number
      difficultyLevel: DifficultyLevel
    },
  ) => {
    try {
      setJobDomain(selectedDomain)
      setRecordingState("idle")
      setEmotionData([])
      setCurrentQuestionEmotionData([])
      setRecordingUrl(null)
      setCurrentQuestionIndex(0)
      setSessionData(null)
      setCurrentTranscript("")
      setCameraInitialized(false)
      setIsFaceDetectionRunning(false)

      const jobTitle = options.customJobRole ? `${options.customJobRole} (${selectedDomain})` : selectedDomain

      const techInfo = options.technologies ? ` with ${options.technologies}` : ""

      toast.info(`Setting up ${jobTitle}${techInfo} interview questions...`)

      // Generate questions for the selected domain with the specified options
      const generatedQuestions = await generateInterviewQuestions(selectedDomain, {
        customJobRole: options.customJobRole,
        technologies: options.technologies,
        count: options.questionCount,
        difficultyLevel: options.difficultyLevel,
      })

      setQuestions(generatedQuestions)

      // Create a new session
      setSessionData({
        id: `session-${Date.now()}`,
        startTime: new Date(),
        jobDomain: selectedDomain,
        questions: generatedQuestions,
        emotionData: [],
      })

      toast.success(`Interview ready! ${generatedQuestions.length} questions prepared.`)
    } catch (error) {
      console.error("Failed to start interview:", error)
      toast.error("Failed to set up interview questions. Please try again.")
    }
  }

  // Set up media (camera and microphone)
  const handleSetupMedia = async () => {
    if (!videoRef.current) return

    try {
      toast.info("Requesting camera and microphone access...")

      // Request permissions with higher quality audio settings
      await recordingService.requestMediaPermissions(videoRef.current)

      // Ensure video plays
      videoRef.current.muted = true
      try {
        await videoRef.current.play()
        console.log("Video playback started successfully")
      } catch (error) {
        console.error("Failed to start video playback:", error)
        // Try again after a short delay
        setTimeout(async () => {
          if (videoRef.current) {
            try {
              await videoRef.current.play()
              console.log("Video playback started on retry")
            } catch (retryError) {
              console.error("Failed to start video playback on retry:", retryError)
            }
          }
        }, 500)
      }

      setHasMediaPermissions(true)
      setCameraInitialized(true)
      setRecordingState("preparing")

      toast.success("Camera and microphone ready!")
    } catch (error) {
      console.error("Media setup error:", error)
      toast.error("Failed to access camera or microphone. Please check your permissions.")
    }
  }

  // Start recording
  const handleStartRecording = async () => {
    try {
      if (!videoRef.current) return

      // Check if camera is stopped (no srcObject or inactive stream)
      const stream = videoRef.current.srcObject as MediaStream | null
      const cameraIsStopped = !stream || !stream.active || stream.getTracks().length === 0

      // If camera is stopped, restart it
      if (cameraIsStopped) {
        console.log("Camera/Microphone is stopped, restarting...")
        toast.info("Restarting camera and microphone...")
        
        try {
          await recordingService.resumeCamera(videoRef.current)
          setCameraInitialized(true)
          
          // Wait a bit for camera to stabilize
          await new Promise(resolve => setTimeout(resolve, 500))
          
          // Restart face detection
          startFaceDetectionLoop()
          
          toast.success("Camera and microphone ready!")
          console.log("Camera and microphone restarted successfully")
        } catch (error) {
          console.error("Failed to restart camera/microphone:", error)
          toast.error("Failed to restart camera and microphone. Please setup media again.")
          return
        }
      }

      // Ensure video is playing before starting recording
      if (videoRef.current.paused) {
        console.log("Video is paused before recording, playing now...")
        try {
          await videoRef.current.play()
          console.log("Video playback started successfully")
        } catch (error) {
          console.error("Failed to play video before recording:", error)
          toast.error("Failed to start video. Please try again.")
          return
        }
      }

      // Reset transcript and emotion data for this question
      setCurrentTranscript("")
      setCurrentQuestionEmotionData([])

      // Track question start time
      const updatedQuestions = [...questions]
      updatedQuestions[currentQuestionIndex] = {
        ...updatedQuestions[currentQuestionIndex],
        startTime: Date.now(), // Use actual timestamp for question start
        liveTranscript: "", // Reset live transcript
      }
      setQuestions(updatedQuestions)

      setRecordingState("recording")
      toast.info("Recording started. Answer the question clearly.")

      // Start the recording with our service
      await recordingService.startRecording({
        video: true,
        audio: true,
        onDataAvailable: (blob) => {
          if (recordingUrl) URL.revokeObjectURL(recordingUrl)
          const url = URL.createObjectURL(blob)
          setRecordingUrl(url)
          setRecordingBlob(blob) // Store the blob for later use
        },
        onEmotionUpdate: (data) => {
          setEmotionData((prevData) => [...prevData, data])
          setCurrentQuestionEmotionData((prevData) => [...prevData, data])
        },
        onTranscription: (text) => {
          console.log("Received transcription update:", text.length)
          setCurrentTranscript(text)

          // Also update the question's live transcript
          const updatedQuestions = [...questions]
          updatedQuestions[currentQuestionIndex] = {
            ...updatedQuestions[currentQuestionIndex],
            liveTranscript: text,
          }
          setQuestions(updatedQuestions)
        },
        onError: (error) => {
          console.error("Recording error:", error)
          toast.error("Recording error occurred. Please try again.")
          setRecordingState("preparing")
        },
      })
    } catch (error) {
      console.error("Failed to start recording:", error)
      toast.error("Failed to start recording. Please try again.")
      setRecordingState("preparing")
    }
  }

  // Pause recording
  const handlePauseRecording = () => {
    recordingService.pauseRecording()
    setRecordingState("paused")
    toast.info("Recording paused.")
  }

  // Resume recording
  const handleResumeRecording = () => {
    recordingService.resumeRecording()
    setRecordingState("recording")
    toast.info("Recording resumed.")
  }

  // Stop recording and process feedback
  const handleStopRecording = async () => {
    try {
      setRecordingState("processing")
      toast.info("Stopping recording and processing your answer...")

      // Stop recording and stop the camera & microphone (pass true to stop media)
      const recordingBlob = await recordingService.stopRecording(true)
      if (!recordingBlob) {
        throw new Error("Failed to get recording data")
      }

      // Stop face detection since camera is stopped
      if (faceDetectionRef.current) {
        cancelAnimationFrame(faceDetectionRef.current)
        faceDetectionRef.current = null
        setIsFaceDetectionRunning(false)
      }

      toast.success("Recording stopped. Camera and microphone turned off.")

      // Create a URL for this question's recording
      const questionRecordingUrl = URL.createObjectURL(recordingBlob)

      // Get the final transcript
      const finalTranscript = currentTranscript

      // Update the current question's end time, transcript, and recording URL
      const updatedQuestions = [...questions]
      updatedQuestions[currentQuestionIndex] = {
        ...updatedQuestions[currentQuestionIndex],
        endTime: Date.now(), // Current time as end time
        answer: finalTranscript, // Save the final transcript as the answer
        recordingUrl: questionRecordingUrl, // Save the recording URL for this question
      }
      setQuestions(updatedQuestions)

      setIsProcessingFeedback(true)

      // We'll use the transcribed text directly instead of processing the audio again
      const transcription = finalTranscript || (await transcribeAudio(recordingBlob))

      // Get emotion data for this question's time range
      const questionStartTime = updatedQuestions[currentQuestionIndex].startTime || 0
      const questionEndTime = updatedQuestions[currentQuestionIndex].endTime || Date.now()

      const questionEmotionData = emotionData.filter(
        (data) => data.timestamp >= questionStartTime && data.timestamp <= questionEndTime,
      )

      // Generate feedback for this question
      const feedback = await generateQuestionFeedback(
        updatedQuestions[currentQuestionIndex].questionText,
        transcription,
        questionEmotionData,
      )

      // Update question with answer and feedback
      updatedQuestions[currentQuestionIndex] = {
        ...updatedQuestions[currentQuestionIndex],
        answer: transcription,
        feedback,
      }

      setQuestions(updatedQuestions)
      setIsProcessingFeedback(false)
      setRecordingState("reviewing")

      // Don't restart face detection since camera is now stopped
      // User will need to start recording again which will restart the camera

      // If this is the last question, generate overall feedback
      if (currentQuestionIndex === questions.length - 1) {
        setIsProcessingFeedback(true)
        toast.info("Generating comprehensive feedback on your interview...")

        const overallFeedback = await generateOverallFeedback(jobDomain || "General", updatedQuestions, emotionData)

        const finalSessionData = {
          ...sessionData,
          questions: updatedQuestions,
          emotionData,
          endTime: new Date(),
          overallFeedback,
        }

        setSessionData(finalSessionData as InterviewSession)
        setIsProcessingFeedback(false)
        toast.success("Interview complete! Review your performance and save to history.")
      } else {
        toast.success("Answer recorded! Continue to the next question.")
      }
    } catch (error) {
      console.error("Error stopping recording:", error)
      toast.error("Error processing your answer. Please try again.")
      setRecordingState("preparing")
      setIsProcessingFeedback(false)
    }
  }

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      console.log(`Moving to next question: ${currentQuestionIndex + 1}`)

      // Stop any existing face detection loop
      if (faceDetectionRef.current) {
        cancelAnimationFrame(faceDetectionRef.current)
        faceDetectionRef.current = null
        setIsFaceDetectionRunning(false)
      }

      // Move to next question
      setCurrentQuestionIndex(currentQuestionIndex + 1)
      setCurrentTranscript("") // Clear transcript for the next question
      setCurrentQuestionEmotionData([]) // Clear emotion data for the next question

      // Update state if reviewing
      if (recordingState === "reviewing") {
        setRecordingState("preparing")
      }

      // Ensure we're in the right state for the next question
      if (hasMediaPermissions && !["recording", "paused"].includes(recordingState)) {
        setRecordingState("preparing")
      }

      // Ensure video element still has the stream and is playing
      if (videoRef.current) {
        console.log("Video element state:", {
          srcObject: videoRef.current.srcObject ? "exists" : "null",
          readyState: videoRef.current.readyState,
          paused: videoRef.current.paused,
          videoWidth: videoRef.current.videoWidth,
          videoHeight: videoRef.current.videoHeight,
        })

        // Check if stream exists and is active
        const stream = videoRef.current.srcObject as MediaStream | null
        const streamActive = stream && stream.active && stream.getTracks().every((track) => track.readyState === "live")

        if (!streamActive) {
          console.log("Video stream lost, reconnecting...")
          // Re-request media permissions to ensure the camera is active
          recordingService
            .requestMediaPermissions(videoRef.current)
            .then(() => {
              console.log("Camera reconnected successfully")
              setCameraInitialized(true)

              // Ensure video plays
              if (videoRef.current) {
                videoRef.current.muted = true
                videoRef.current
                  .play()
                  .then(() => {
                    console.log("Video playback started")
                    // Wait for video to be ready before starting face detection
                    const checkVideoReady = () => {
                      if (videoRef.current && videoRef.current.readyState >= 2 && videoRef.current.videoWidth > 0) {
                        console.log("Video ready, starting face detection")
                        startFaceDetectionLoop()
                      } else {
                        console.log("Video not ready yet, waiting...")
                        setTimeout(checkVideoReady, 100)
                      }
                    }
                    setTimeout(checkVideoReady, 200)
                  })
                  .catch((error) => {
                    console.error("Failed to play video:", error)
                  })
              }
            })
            .catch((error) => {
              console.error("Failed to reconnect camera:", error)
              toast.error("Camera connection lost. Please refresh the page.")
            })
        } else {
          console.log("Video stream active, ensuring video playback")
          // Stream is still active, ensure video is playing
          videoRef.current.muted = true

          // Force video to play if paused
          if (videoRef.current.paused) {
            console.log("Video is paused, resuming playback...")
            videoRef.current
              .play()
              .then(() => {
                console.log("Video playback resumed")
              })
              .catch((error) => {
                console.error("Failed to resume video playback:", error)
              })
          }

          // Restart face detection
          const checkVideoReady = () => {
            if (videoRef.current && videoRef.current.readyState >= 2 && videoRef.current.videoWidth > 0) {
              console.log("Video ready, starting face detection")
              startFaceDetectionLoop()
            } else {
              console.log("Video not ready yet, waiting...")
              setTimeout(checkVideoReady, 100)
            }
          }
          setTimeout(checkVideoReady, 200)
        }
      }
    }
  }

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      // Stop any existing face detection loop
      if (faceDetectionRef.current) {
        cancelAnimationFrame(faceDetectionRef.current)
        faceDetectionRef.current = null
      }

      setCurrentQuestionIndex(currentQuestionIndex - 1)

      // If we have a transcript for this question, show it
      const previousTranscript = questions[currentQuestionIndex - 1].answer || ""
      setCurrentTranscript(previousTranscript)

      // Keep camera on but update state
      if (hasMediaPermissions && !["recording", "paused"].includes(recordingState)) {
        setRecordingState("reviewing")
      }

      // Make sure the video element is properly connected to the stream
      if (videoRef.current && videoRef.current.srcObject === null && hasMediaPermissions) {
        // Re-request media permissions to ensure the camera is active
        recordingService
          .requestMediaPermissions(videoRef.current)
          .then(() => {
            console.log("Camera reconnected successfully")
            // Restart face detection with a delay to ensure video is ready
            setTimeout(() => {
              startFaceDetectionLoop()
            }, 500)
          })
          .catch((error) => {
            console.error("Failed to reconnect camera:", error)
            toast.error("Camera connection lost. Please refresh the page.")
          })
      } else {
        // Restart face detection with a longer delay to ensure video is ready
        setTimeout(() => {
          startFaceDetectionLoop()
        }, 500)
      }
    }
  }

  // Reset interview
  const handleResetInterview = () => {
    setRecordingState("idle")
    setCurrentQuestionIndex(0)
    setQuestions([])
    setEmotionData([])
    setCurrentQuestionEmotionData([])
    setJobDomain(null)
    setSessionData(null)
    setCurrentTranscript("")
    setHasMediaPermissions(false)
    setCameraInitialized(false)
    setShowSummary(false)
    setRecordingBlob(null)
    recordingService.closeMediaStream()
    if (recordingUrl) URL.revokeObjectURL(recordingUrl)
    setRecordingUrl(null)
  }

  // End interview and show summary
  const handleEndInterview = async () => {
    try {
      // If currently recording, stop it first
      if (recordingState === "recording" || recordingState === "paused") {
        await handleStopRecording()
      }

      // Generate overall feedback if not already generated
      if (!sessionData?.overallFeedback) {
        setIsProcessingFeedback(true)
        toast.info("Generating comprehensive feedback on your interview...")

        const overallFeedback = await generateOverallFeedback(jobDomain || "General", questions, emotionData)

        const finalSessionData = {
          ...sessionData,
          id: sessionData?.id || `session-${Date.now()}`,
          startTime: sessionData?.startTime || new Date(),
          endTime: new Date(),
          jobDomain: jobDomain || "General",
          questions,
          emotionData,
          overallFeedback,
        }

        setSessionData(finalSessionData as InterviewSession)
        setIsProcessingFeedback(false)
      }

      // Store recording blob if available
      if (recordingUrl) {
        const response = await fetch(recordingUrl)
        const blob = await response.blob()
        setRecordingBlob(blob)
      }

      // Show summary modal
      setShowSummary(true)
      toast.success("Interview ended! Review your comprehensive summary below.")
    } catch (error) {
      console.error("Error ending interview:", error)
      toast.error("Failed to end interview. Please try again.")
    }
  }

  // Save interview to history
  const handleSaveToHistory = async () => {
    if (!user || !sessionData) {
      toast.error("Cannot save interview. User not authenticated or session data missing.")
      return
    }

    try {
      setIsSavingToHistory(true)
      toast.info("Saving your interview to history...")

      // Ensure session has an end time
      const finalSession = {
        ...sessionData,
        endTime: sessionData.endTime || new Date(),
      }

      // Save to Firebase with video
      const sessionId = await saveInterviewSession(
        finalSession as InterviewSession,
        user.uid,
        "video",
        recordingBlob || undefined,
      )

      toast.success("Interview saved to history successfully!")
      setIsSavingToHistory(false)

      // Close summary and reset
      setTimeout(() => {
        setShowSummary(false)
        handleResetInterview()
      }, 1000)
    } catch (error) {
      console.error("Error saving to history:", error)
      toast.error("Failed to save interview to history")
      setIsSavingToHistory(false)
    }
  }

  // Reset interview (moved the original code here)
  const handleResetInterviewOld = () => {
    // Stop face detection loop
    if (faceDetectionRef.current) {
      cancelAnimationFrame(faceDetectionRef.current)
      faceDetectionRef.current = null
    }

    // Now we fully close the media stream when resetting the interview
    recordingService.closeMediaStream()
    if (recordingUrl) URL.revokeObjectURL(recordingUrl)

    setJobDomain(null)
    setRecordingState("idle")
    setEmotionData([])
    setCurrentQuestionEmotionData([])
    setRecordingUrl(null)
    setCurrentQuestionIndex(0)
    setQuestions([])
    setHasMediaPermissions(false)
    setCameraInitialized(false)
    setSessionData(null)
    setIsFaceDetectionRunning(false)
  }

  // If no job domain is selected yet, show the setup screen
  if (!jobDomain) {
    return <InterviewSetup onStart={handleStartInterview} isLoading={false} />
  }

  // Determine if we have completed questions with feedback
  const hasCompletedQuestions = questions.some((q) => q.feedback)

  // Determine if we have overall feedback
  const hasOverallFeedback = sessionData?.overallFeedback !== undefined

  return (
    <div className="container max-w-5xl mx-auto p-4 space-y-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-blue-600 to-purple-600 dark:from-purple-400 dark:via-blue-400 dark:to-purple-400">
          {jobDomain} Interview Practice
        </h1>
      </div>

      {/* Current question */}
      <Card className="bg-white dark:bg-gray-900 shadow-lg border-2 border-gray-200 dark:border-gray-800">
        <CardContent className="p-6">
          <h2 className="text-xl font-semibold mb-3 text-purple-600 dark:text-purple-400">
            Question {currentQuestionIndex + 1} of {questions.length}:
          </h2>
          <p className="text-lg text-gray-900 dark:text-gray-100 leading-relaxed">
            {questions[currentQuestionIndex]?.questionText || "Loading question..."}
          </p>
        </CardContent>
      </Card>

      {/* Interview content */}
      <div className="w-full mt-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left side: Video and controls */}
            <div className="lg:col-span-7 space-y-4">
              {/* Video feed */}
              <div className="relative aspect-video bg-gray-900 rounded-lg overflow-hidden shadow-xl border-2 border-gray-700">
                {recordingState === "reviewing" && recordingUrl ? (
                  <video ref={videoPlaybackRef} src={recordingUrl} controls className="w-full h-full" autoPlay />
                ) : (
                  <>
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted={recordingState !== "recording"} // Only muted when not recording
                      className="w-full h-full object-cover"
                    />
                    <canvas ref={canvasRef} className="face-overlay absolute top-0 left-0 w-full h-full" />

                    {/* Face detection status indicator */}
                    {isFaceDetectionRunning && (
                      <div className="absolute bottom-4 left-4 flex items-center space-x-2 bg-black/70 backdrop-blur-sm text-white px-4 py-2 rounded-full border border-green-500/30">
                        <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                        <span className="text-xs font-medium">Face Detection Active</span>
                      </div>
                    )}
                  </>
                )}

                {/* Recording indicator */}
                {recordingState === "recording" && (
                  <div className="absolute top-4 right-4 flex items-center space-x-2 bg-red-500/90 backdrop-blur-sm text-white px-4 py-2 rounded-full shadow-lg">
                    <div className="h-3 w-3 rounded-full bg-white animate-pulse" />
                    <span className="text-sm font-semibold">RECORDING</span>
                  </div>
                )}
              </div>

              {/* Live transcription - show only during recording or reviewing */}
              {(recordingState === "recording" || recordingState === "paused" || recordingState === "reviewing") && (
                <LiveTranscription text={currentTranscript} isActive={recordingState === "recording"} />
              )}

              {/* Controls */}
              <InterviewControls
                recordingState={recordingState}
                onStartRecording={handleStartRecording}
                onPauseRecording={handlePauseRecording}
                onResumeRecording={handleResumeRecording}
                onStopRecording={handleStopRecording}
                onSetupMedia={handleSetupMedia}
                onEndInterview={handleEndInterview}
                hasMediaStream={hasMediaPermissions}
                currentQuestion={currentQuestionIndex}
                totalQuestions={questions.length}
                onNextQuestion={handleNextQuestion}
                onPreviousQuestion={handlePreviousQuestion}
                showEndInterview={
                  questions.length > 0 && 
                  questions.some(q => q.answer && q.feedback) && 
                  recordingState !== "recording"
                }
              />
            </div>

            {/* Right side: Emotions and feedback */}
            <div className="lg:col-span-5 space-y-4">
              {/* Emotion chart */}
              <Card className="bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-800 shadow-lg">
                <CardContent className="p-4">
                  <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Emotional Analysis</h3>
                  <div className="flex justify-center">
                    <div className="w-full max-w-[750px] px-4 pb-6">
                      <EmotionDisplay
                        emotionData={
                          recordingState === "recording" || recordingState === "paused"
                            ? currentQuestionEmotionData
                            : emotionData
                        }
                        height={320} // Slightly more vertical space
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Current question feedback */}
              {questions[currentQuestionIndex]?.feedback && (
                <FeedbackDisplay
                  feedback={questions[currentQuestionIndex].feedback!}
                  isQuestionFeedback={true}
                />
              )}

              {/* Processing indicator */}
              {isProcessingFeedback && (
                <div className="p-4 border-2 border-purple-200 dark:border-purple-800 rounded-lg bg-purple-50 dark:bg-purple-900/20 text-center">
                  <p className="text-gray-900 dark:text-gray-100 font-medium">Processing your answer and generating feedback...</p>
                  <div className="mt-3 w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-purple-600 to-blue-600 animate-pulse w-full"></div>
                  </div>
                </div>
              )}
            </div>


        </div>
      </div>

      {/* Interview Summary Modal */}
      {showSummary && sessionData && (
        <InterviewSummary
          session={sessionData}
          videoUrl={recordingUrl || undefined}
          totalEmotionData={emotionData}
          onClose={() => setShowSummary(false)}
          onSaveToHistory={handleSaveToHistory}
          isSaving={isSavingToHistory}
        />
      )}
    </div>
  )
}

export default InterviewPractice
