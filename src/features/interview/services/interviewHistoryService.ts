import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  Timestamp,
  updateDoc,
} from "firebase/firestore"
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage"
import { db, storage } from "@/lib/firebase"
import type { InterviewSession, InterviewQuestion, EmotionDataPoint, FeedbackData } from "@/types"

export type InterviewMode = "video" | "voice" | "chat"

export interface SavedInterviewSession extends InterviewSession {
  userId: string
  mode: InterviewMode
  videoUrl?: string
  createdAt: Date
  updatedAt: Date
  overallScore: number
  duration: number // in seconds
  completedQuestions: number
}

export interface InterviewHistoryFilters {
  mode?: InterviewMode
  jobDomain?: string
  dateFrom?: Date
  dateTo?: Date
  minScore?: number
  maxScore?: number
}

/**
 * Saves a complete interview session to Firebase
 * @param session Interview session data
 * @param userId User ID
 * @param mode Interview mode
 * @param videoBlob Optional video recording blob (deprecated - use question recordings)
 * @returns Saved session ID
 */
export async function saveInterviewSession(
  session: InterviewSession,
  userId: string,
  mode: InterviewMode,
  videoBlob?: Blob,
): Promise<string> {
  try {
    console.log("Saving interview session for user:", userId)

    let videoUrl: string | undefined
    const isDevelopment = import.meta.env.DEV

    // Upload main video to Firebase Storage if provided (for backward compatibility)
    // Skip upload in development to avoid CORS issues
    if (videoBlob && mode === "video" && !isDevelopment) {
      const videoRef = ref(storage, `interviews/${userId}/${session.id}/recording.webm`)
      const metadata = {
        contentType: 'video/webm',
        cacheControl: 'public, max-age=31536000',
      }
      await uploadBytes(videoRef, videoBlob, metadata)
      videoUrl = await getDownloadURL(videoRef)
      console.log("Main video uploaded successfully:", videoUrl)
    }

    // Upload individual question recordings to Firebase Storage
    const questionsWithUrls = await Promise.all(
      session.questions.map(async (question, index) => {
        if (question.recordingUrl && question.recordingUrl.startsWith("blob:") && !isDevelopment) {
          try {
            // Fetch the blob from the blob URL
            const response = await fetch(question.recordingUrl)
            const blob = await response.blob()

            // Upload to Firebase Storage with proper metadata
            const questionVideoRef = ref(storage, `interviews/${userId}/${session.id}/question_${index + 1}.webm`)
            const metadata = {
              contentType: 'video/webm',
              cacheControl: 'public, max-age=31536000',
            }
            await uploadBytes(questionVideoRef, blob, metadata)
            const firebaseUrl = await getDownloadURL(questionVideoRef)

            console.log(`Question ${index + 1} video uploaded successfully`)

            return {
              ...question,
              recordingUrl: firebaseUrl,
            }
          } catch (error) {
            console.error(`Error uploading question ${index + 1} video:`, error)
            // Keep the original blob URL as fallback
            return question
          }
        }
        return question
      }),
    )

    // Calculate duration
    const duration = session.endTime
      ? Math.round((session.endTime.getTime() - session.startTime.getTime()) / 1000)
      : 0

    // Calculate completed questions
    const completedQuestions = questionsWithUrls.filter((q) => q.answer && q.feedback).length

    // Calculate overall score
    const overallScore = session.overallFeedback?.overallScore || 0

    // Prepare session data for Firestore (exclude emotion data and undefined fields)
    const sessionData: any = {
      id: session.id,
      startTime: session.startTime,
      endTime: session.endTime,
      jobDomain: session.jobDomain,
      questions: questionsWithUrls,
      overallFeedback: session.overallFeedback,
      userId,
      mode,
      overallScore,
      duration,
      completedQuestions,
      createdAt: session.startTime,
      updatedAt: new Date(),
    }

    // Only add videoUrl if it exists
    if (videoUrl) {
      sessionData.videoUrl = videoUrl
    }

    // Save to Firestore
    const sessionsRef = collection(db, "users", userId, "interviews")
    const docRef = await addDoc(sessionsRef, {
      ...sessionData,
      startTime: Timestamp.fromDate(session.startTime),
      endTime: session.endTime ? Timestamp.fromDate(session.endTime) : null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })

    console.log("Interview session saved with ID:", docRef.id)
    return docRef.id
  } catch (error) {
    console.error("Error saving interview session:", error)
    throw new Error("Failed to save interview session")
  }
}

/**
 * Retrieves a specific interview session
 * @param userId User ID
 * @param sessionId Session ID
 * @returns Interview session data
 */
export async function getInterviewSession(userId: string, sessionId: string): Promise<SavedInterviewSession | null> {
  try {
    const sessionRef = doc(db, "users", userId, "interviews", sessionId)
    const sessionSnap = await getDoc(sessionRef)

    if (!sessionSnap.exists()) {
      console.log("Interview session not found:", sessionId)
      return null
    }

    const data = sessionSnap.data()

    return {
      ...data,
      id: sessionSnap.id,
      startTime: data.startTime?.toDate() || new Date(),
      endTime: data.endTime?.toDate() || undefined,
      createdAt: data.createdAt?.toDate() || new Date(),
      updatedAt: data.updatedAt?.toDate() || new Date(),
    } as SavedInterviewSession
  } catch (error) {
    console.error("Error getting interview session:", error)
    throw new Error("Failed to retrieve interview session")
  }
}

/**
 * Retrieves all interview sessions for a user with optional filters
 * @param userId User ID
 * @param filters Optional filters
 * @param limitCount Maximum number of results
 * @returns Array of interview sessions
 */
export async function getUserInterviewHistory(
  userId: string,
  filters?: InterviewHistoryFilters,
  limitCount: number = 50,
): Promise<SavedInterviewSession[]> {
  try {
    const sessionsRef = collection(db, "users", userId, "interviews")
    let q = query(sessionsRef, orderBy("createdAt", "desc"), limit(limitCount))

    // Apply filters if provided
    if (filters?.mode) {
      q = query(sessionsRef, where("mode", "==", filters.mode), orderBy("createdAt", "desc"), limit(limitCount))
    }

    if (filters?.jobDomain) {
      q = query(
        sessionsRef,
        where("jobDomain", "==", filters.jobDomain),
        orderBy("createdAt", "desc"),
        limit(limitCount),
      )
    }

    const querySnapshot = await getDocs(q)
    const sessions: SavedInterviewSession[] = []

    querySnapshot.forEach((doc) => {
      const data = doc.data()

      // Apply client-side filters
      if (filters?.minScore && data.overallScore < filters.minScore) return
      if (filters?.maxScore && data.overallScore > filters.maxScore) return

      if (filters?.dateFrom && data.createdAt?.toDate() < filters.dateFrom) return
      if (filters?.dateTo && data.createdAt?.toDate() > filters.dateTo) return

      sessions.push({
        ...data,
        id: doc.id,
        startTime: data.startTime?.toDate() || new Date(),
        endTime: data.endTime?.toDate() || undefined,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
      } as SavedInterviewSession)
    })

    return sessions
  } catch (error) {
    console.error("Error getting interview history:", error)
    throw new Error("Failed to retrieve interview history")
  }
}

/**
 * Gets recent interviews summary for quick display
 * @param userId User ID
 * @param count Number of recent interviews to fetch
 * @returns Array of interview summaries
 */
export async function getRecentInterviews(
  userId: string,
  count: number = 5,
): Promise<
  Array<{
    id: string
    mode: InterviewMode
    jobDomain: string
    overallScore: number
    createdAt: Date
    duration: number
    completedQuestions: number
  }>
> {
  try {
    const sessionsRef = collection(db, "users", userId, "interviews")
    const q = query(sessionsRef, orderBy("createdAt", "desc"), limit(count))

    const querySnapshot = await getDocs(q)
    const recentInterviews: Array<{
      id: string
      mode: InterviewMode
      jobDomain: string
      overallScore: number
      createdAt: Date
      duration: number
      completedQuestions: number
    }> = []

    querySnapshot.forEach((doc) => {
      const data = doc.data()
      recentInterviews.push({
        id: doc.id,
        mode: data.mode || "video",
        jobDomain: data.jobDomain || "Unknown",
        overallScore: data.overallScore || 0,
        createdAt: data.createdAt?.toDate() || new Date(),
        duration: data.duration || 0,
        completedQuestions: data.completedQuestions || 0,
      })
    })

    return recentInterviews
  } catch (error) {
    console.error("Error getting recent interviews:", error)
    throw new Error("Failed to retrieve recent interviews")
  }
}

/**
 * Deletes an interview session and its associated video
 * @param userId User ID
 * @param sessionId Session ID
 */
export async function deleteInterviewSession(userId: string, sessionId: string): Promise<void> {
  try {
    // Get session data to find video URL
    const sessionRef = doc(db, "users", userId, "interviews", sessionId)
    const sessionSnap = await getDoc(sessionRef)

    if (sessionSnap.exists()) {
      const data = sessionSnap.data()

      // Delete video from storage if it exists
      if (data.videoUrl) {
        try {
          const videoRef = ref(storage, `interviews/${userId}/${sessionId}/recording.webm`)
          await deleteObject(videoRef)
          console.log("Video deleted successfully")
        } catch (error) {
          console.warn("Could not delete video file:", error)
          // Continue with session deletion even if video deletion fails
        }
      }
    }

    // Delete the session document
    await deleteDoc(sessionRef)
    console.log("Interview session deleted:", sessionId)
  } catch (error) {
    console.error("Error deleting interview session:", error)
    throw new Error("Failed to delete interview session")
  }
}

/**
 * Gets interview statistics for a user
 * @param userId User ID
 * @returns Statistics object
 */
export async function getInterviewStatistics(userId: string): Promise<{
  totalInterviews: number
  averageScore: number
  bestScore: number
  totalDuration: number // in minutes
  byMode: Record<InterviewMode, number>
  byJobDomain: Record<string, number>
  recentTrend: "improving" | "declining" | "stable"
  strengthAreas: string[]
  weakAreas: string[]
}> {
  try {
    const sessionsRef = collection(db, "users", userId, "interviews")
    const q = query(sessionsRef, orderBy("createdAt", "desc"))

    const querySnapshot = await getDocs(q)
    const sessions: SavedInterviewSession[] = []

    querySnapshot.forEach((doc) => {
      const data = doc.data()
      sessions.push({
        ...data,
        id: doc.id,
        startTime: data.startTime?.toDate() || new Date(),
        endTime: data.endTime?.toDate() || undefined,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
      } as SavedInterviewSession)
    })

    // Calculate statistics
    const totalInterviews = sessions.length
    const averageScore =
      totalInterviews > 0 ? sessions.reduce((sum, s) => sum + s.overallScore, 0) / totalInterviews : 0
    const bestScore = totalInterviews > 0 ? Math.max(...sessions.map((s) => s.overallScore)) : 0
    const totalDuration = Math.round(sessions.reduce((sum, s) => sum + (s.duration || 0), 0) / 60) // Convert to minutes

    // Count by mode
    const byMode: Record<InterviewMode, number> = { video: 0, voice: 0, chat: 0 }
    sessions.forEach((s) => {
      byMode[s.mode] = (byMode[s.mode] || 0) + 1
    })

    // Count by job domain
    const byJobDomain: Record<string, number> = {}
    sessions.forEach((s) => {
      byJobDomain[s.jobDomain] = (byJobDomain[s.jobDomain] || 0) + 1
    })

    // Calculate recent trend (last 5 vs previous 5)
    let recentTrend: "improving" | "declining" | "stable" = "stable"
    if (totalInterviews >= 10) {
      const recentFive = sessions.slice(0, 5)
      const previousFive = sessions.slice(5, 10)

      const recentAvg = recentFive.reduce((sum, s) => sum + s.overallScore, 0) / 5
      const previousAvg = previousFive.reduce((sum, s) => sum + s.overallScore, 0) / 5

      if (recentAvg > previousAvg + 5) {
        recentTrend = "improving"
      } else if (recentAvg < previousAvg - 5) {
        recentTrend = "declining"
      }
    }

    // Analyze strength and weak areas based on feedback
    const strengthsMap: Record<string, number> = {}
    const improvementsMap: Record<string, number> = {}

    sessions.forEach((session) => {
      // Overall feedback strengths and improvements
      if (session.overallFeedback) {
        session.overallFeedback.strengths?.forEach((strength) => {
          const key = strength.toLowerCase()
          strengthsMap[key] = (strengthsMap[key] || 0) + 1
        })
        session.overallFeedback.improvements?.forEach((improvement) => {
          const key = improvement.toLowerCase()
          improvementsMap[key] = (improvementsMap[key] || 0) + 1
        })
      }

      // Question-level feedback
      session.questions?.forEach((q) => {
        if (q.feedback) {
          q.feedback.strengths?.forEach((strength) => {
            const key = strength.toLowerCase()
            strengthsMap[key] = (strengthsMap[key] || 0) + 1
          })
          q.feedback.improvements?.forEach((improvement) => {
            const key = improvement.toLowerCase()
            improvementsMap[key] = (improvementsMap[key] || 0) + 1
          })
        }
      })
    })

    // Get top 5 strengths and weak areas
    const strengthAreas = Object.entries(strengthsMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([area]) => area)

    const weakAreas = Object.entries(improvementsMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([area]) => area)

    return {
      totalInterviews,
      averageScore,
      bestScore,
      totalDuration,
      byMode,
      byJobDomain,
      recentTrend,
      strengthAreas,
      weakAreas,
    }
  } catch (error) {
    console.error("Error getting interview statistics:", error)
    throw new Error("Failed to retrieve interview statistics")
  }
}

// Import deleteDoc
import { deleteDoc } from "firebase/firestore"
