import { useState, useEffect, useRef, useCallback } from "react"
import { Button } from "@components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@components/ui/card"
import { Badge } from "@components/ui/badge"
import { Progress } from "@components/ui/progress"
import { Mic, MicOff, Phone, Volume2, VolumeX, Activity } from "lucide-react"
import { GoogleGenerativeAI } from "@google/generative-ai"
import { generateContentWithFallback, GeminiModelName } from "@/lib/geminiModelFallback"

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY)

interface Message {
  id: string
  role: "user" | "ai"
  content: string
  timestamp: Date
  clarity?: number
  confidence?: number
  tone?: string
}

interface VoiceMetrics {
  clarity: number
  confidence: number
  tone: string
  pitch: number
  volume: number
}

// Voice accent options
interface VoiceOption {
  name: string
  label: string
  lang: string
  voiceNames: string[]
}

const VOICE_OPTIONS: VoiceOption[] = [
  {
    name: "us-female-1",
    label: "🇺🇸 US Female (Samantha)",
    lang: "en-US",
    voiceNames: ["Samantha", "Microsoft Zira", "Google US English Female"]
  },
  {
    name: "us-male-1",
    label: "🇺🇸 US Male (Alex)",
    lang: "en-US",
    voiceNames: ["Alex", "Microsoft David", "Google US English Male"]
  },
  {
    name: "uk-female-1",
    label: "🇬🇧 UK Female (Kate)",
    lang: "en-GB",
    voiceNames: ["Kate", "Google UK English Female", "Microsoft Hazel"]
  },
  {
    name: "uk-male-1",
    label: "🇬🇧 UK Male (Daniel)",
    lang: "en-GB",
    voiceNames: ["Daniel", "Google UK English Male", "Microsoft George"]
  },
  {
    name: "au-female-1",
    label: "🇦🇺 Australian Female (Karen)",
    lang: "en-AU",
    voiceNames: ["Karen", "Microsoft Catherine"]
  },
  {
    name: "in-female-1",
    label: "🇮🇳 Indian Female (Veena)",
    lang: "en-IN",
    voiceNames: ["Veena", "Microsoft Heera", "Google हिन्दी Female"]
  },
  {
    name: "in-male-1",
    label: "🇮🇳 Indian Male (Rishi)",
    lang: "en-IN",
    voiceNames: ["Rishi", "Microsoft Ravi", "Google हिन्दी Male"]
  },
  {
    name: "in-english-1",
    label: "🇮🇳 Indian English (Premium)",
    lang: "en-IN",
    voiceNames: ["Neel", "Microsoft Neel", "Google English India"]
  }
]

export default function VoiceConversation() {
  const [isActive, setIsActive] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isAISpeaking, setIsAISpeaking] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [currentTranscript, setCurrentTranscript] = useState("")
  const [selectedVoice, setSelectedVoice] = useState<string>("us-female-1")
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([])
  const [currentModel, setCurrentModel] = useState<GeminiModelName>("gemini-2.0-flash-exp")
  const [voiceMetrics, setVoiceMetrics] = useState<VoiceMetrics>({
    clarity: 0,
    confidence: 0,
    tone: "neutral",
    pitch: 0,
    volume: 0,
  })

  const recognitionRef = useRef<any>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const mediaStreamRef = useRef<MediaStream | null>(null)
  const speechSynthesisRef = useRef<SpeechSynthesisUtterance | null>(null)
  const conversationContextRef = useRef<string[]>([])
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null)
  const animationFrameRef = useRef<number | null>(null)
  const lastResponseTimeRef = useRef<number>(0)
  const responseQueueRef = useRef<string[]>([])
  const isProcessingResponseRef = useRef<boolean>(false)

    // Load available voices
  useEffect(() => {
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices()
      setAvailableVoices(voices)
      console.log("🎤 Available voices loaded:", voices.length)
    }

    loadVoices()
    
    // Voices might load asynchronously
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices
    }

    return () => {
      window.speechSynthesis.onvoiceschanged = null
    }
  }, [])

  // Cleanup on unmount - CRITICAL for microphone release
  useEffect(() => {
    return () => {
      console.log("🧹 Component unmounting - cleaning up ALL resources...")
      
      // Force stop recognition
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort()
          recognitionRef.current.stop()
        } catch (e) {
          // Already stopped
        }
        recognitionRef.current = null
      }
      
      // Force stop all media tracks
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(track => {
          track.stop()
          console.log("🛑 Force stopped track:", track.kind)
        })
        mediaStreamRef.current = null
      }
      
      // Cancel speech
      window.speechSynthesis.cancel()
      
      // Close audio context
      if (audioContextRef.current?.state !== 'closed') {
        audioContextRef.current?.close()
      }
      
      // Cancel animation
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
      
      // Clear timers
      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current)
      }
      
      console.log("✅ Component cleanup complete - microphone MUST be off")
    }
  }, [])

  // Start voice analysis
  useEffect(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return

    // Load voices
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices()
      console.log("Available voices:", voices.map(v => `${v.name} (${v.lang})`))
    }

    // Load voices on initialization
    loadVoices()
    
    // Some browsers load voices asynchronously
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices
    }

    return () => {
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = null
      }
    }
  }, [])

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window === "undefined") return

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SpeechRecognition) {
      console.error("Speech recognition not supported")
      return
    }

    const recognition = new SpeechRecognition()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.maxAlternatives = 3
    recognition.lang = "en-US"

    recognition.onstart = () => {
      console.log("Voice recognition started")
      setIsSpeaking(true)
    }

    recognition.onresult = (event: any) => {
      let interimTranscript = ""
      let finalTranscript = ""

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript
        if (event.results[i].isFinal) {
          finalTranscript += transcript + " "
        } else {
          interimTranscript += transcript
        }
      }

      setCurrentTranscript(interimTranscript || finalTranscript)

      // If we have a final transcript, process it
      if (finalTranscript.trim()) {
        handleUserSpeech(finalTranscript.trim())
        setCurrentTranscript("")
      }

      // Reset silence timer
      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current)
      }
      silenceTimerRef.current = setTimeout(() => {
        setIsSpeaking(false)
      }, 1000)
    }

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error:", event.error)
      if (event.error === "no-speech") {
        setIsSpeaking(false)
      }
    }

    recognition.onend = () => {
      if (isActive) {
        // Restart recognition if still active
        setTimeout(() => {
          try {
            recognition.start()
          } catch (e) {
            console.log("Recognition restart prevented:", e)
          }
        }, 100)
      }
    }

    recognitionRef.current = recognition

    return () => {
      if (recognition) {
        recognition.stop()
      }
      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current)
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
      // Clean up media stream on unmount
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(track => track.stop())
      }
      if (audioContextRef.current) {
        audioContextRef.current.close()
      }
    }
  }, [isActive])

  // Initialize audio analysis with better quality
  const initAudioAnalysis = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,  // Prevents speaker output from being captured
          noiseSuppression: true,  // Reduces background noise
          autoGainControl: true,   // Normalizes volume
          sampleRate: 48000,
          channelCount: 1,         // Mono audio for better processing
        }
      })
      
      mediaStreamRef.current = stream
      
      const audioContext = new AudioContext()
      const analyser = audioContext.createAnalyser()
      const source = audioContext.createMediaStreamSource(stream)

      analyser.fftSize = 2048
      analyser.smoothingTimeConstant = 0.8
      source.connect(analyser)

      audioContextRef.current = audioContext
      analyserRef.current = analyser

      console.log("🎵 Audio analysis initialized with echo cancellation")
      console.log("📊 Track settings:", stream.getTracks()[0]?.getSettings())

      // Start analyzing
      analyzeAudio()
    } catch (error) {
      console.error("Error initializing audio analysis:", error)
      alert("Microphone access denied. Please allow microphone access to use voice conversation.")
    }
  }

  // Analyze audio for metrics
  const analyzeAudio = () => {
    if (!analyserRef.current) return

    const analyser = analyserRef.current
    const dataArray = new Uint8Array(analyser.frequencyBinCount)
    analyser.getByteFrequencyData(dataArray)

    // Calculate volume
    const volume = dataArray.reduce((sum, value) => sum + value, 0) / dataArray.length

    // Calculate pitch (simplified)
    const maxFrequency = Math.max(...Array.from(dataArray))
    const pitch = (maxFrequency / 255) * 100

    // Estimate clarity based on frequency distribution
    const clarity = calculateClarity(dataArray)

    // Estimate confidence based on volume and consistency
    const confidence = Math.min(100, (volume / 128) * 100 + (clarity * 0.3))

    setVoiceMetrics({
      clarity: Math.round(clarity),
      confidence: Math.round(confidence),
      tone: getTone(pitch, volume),
      pitch: Math.round(pitch),
      volume: Math.round(volume),
    })

    animationFrameRef.current = requestAnimationFrame(analyzeAudio)
  }

  const calculateClarity = (dataArray: Uint8Array): number => {
    // Calculate frequency distribution quality
    const mean = dataArray.reduce((sum, val) => sum + val, 0) / dataArray.length
    const variance = dataArray.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / dataArray.length
    const standardDeviation = Math.sqrt(variance)
    
    // Higher standard deviation means more varied frequencies (clearer speech)
    return Math.min(100, (standardDeviation / 64) * 100)
  }

  const getTone = (pitch: number, volume: number): string => {
    if (volume < 20) return "quiet"
    if (pitch > 70 && volume > 60) return "excited"
    if (pitch > 60) return "energetic"
    if (pitch < 40 && volume > 40) return "confident"
    if (pitch < 40) return "calm"
    return "neutral"
  }

  // Handle user speech
  const handleUserSpeech = async (transcript: string) => {
    // Prevent processing if AI is currently speaking
    if (isAISpeaking) {
      console.log("⏸️ AI is speaking, queuing user input...")
      return
    }

    // Debounce rapid responses (prevent double-processing)
    const now = Date.now()
    if (now - lastResponseTimeRef.current < 1000) {
      console.log("⏸️ Too soon after last response, skipping...")
      return
    }
    lastResponseTimeRef.current = now

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: transcript,
      timestamp: new Date(),
      clarity: voiceMetrics.clarity,
      confidence: voiceMetrics.confidence,
      tone: voiceMetrics.tone,
    }

    setMessages((prev) => [...prev, userMessage])
    conversationContextRef.current.push(`User: ${transcript}`)

    // Generate AI response
    await generateAIResponse(transcript)
  }

  // Generate AI response with natural human-like conversation
  const generateAIResponse = async (userInput: string) => {
    // Prevent overlapping responses
    if (isProcessingResponseRef.current) {
      console.log("⏸️ Already processing a response, skipping...")
      return
    }
    
    isProcessingResponseRef.current = true

    try {
      const conversationHistory = conversationContextRef.current.slice(-10).join("\n")
      
      const prompt = `You are a friendly, experienced interview coach having a casual, natural conversation with someone preparing for interviews. Talk like a real person, not an AI.

Conversation history:
${conversationHistory}

They just said: "${userInput}"

IMPORTANT - Speak naturally like a real human:
- Use contractions (I'm, you're, let's, that's, don't, can't)
- Use casual phrases (Awesome! Great question! I hear you. Makes sense!)
- Add conversational fillers naturally (Well, So, Actually, You know)
- Vary your sentence structure - mix short and long sentences
- Show genuine reactions (Oh interesting!, That's a great point!, I love that!)
- Be warm and encouraging, not stiff or formal
- Ask follow-up questions like a real person would
- Keep it to 1-3 short sentences - like normal speech

Examples of natural speech:
❌ "That is a good question. I would recommend..."
✅ "Great question! So here's what I'd suggest..."

❌ "You should consider adding more examples."
✅ "You know what would help? Adding a few more examples from your experience."

❌ "I understand your concern."
✅ "I hear you! That makes total sense."

Respond now in a natural, conversational way:`

      // Use Gemini API with automatic model fallback
      const { text: response, modelUsed } = await generateContentWithFallback(prompt, {
        temperature: 0.9, // Higher for more natural, varied responses
        maxOutputTokens: 150, // Shorter for conversation
        topP: 0.95,
        topK: 40,
      })
      
      // Update current model if it changed
      if (modelUsed !== currentModel) {
        setCurrentModel(modelUsed)
        console.log(`🔄 Switched to model: ${modelUsed}`)
      }
      
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "ai",
        content: response,
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, aiMessage])
      conversationContextRef.current.push(`AI: ${response}`)

      // Speak the response
      speakResponse(response)
    } catch (error: any) {
      console.error("❌ Error generating AI response:", error)
      
      // Handle different error types
      let errorMessage = "Sorry, I'm having trouble responding right now."
      
      if (error?.message?.includes("429") || error?.message?.includes("quota")) {
        errorMessage = "Oops! I've hit my daily limit. Let's try again tomorrow, or you can upgrade to a higher tier API key."
        console.log("💡 Rate limit hit (429). Daily quota exceeded.")
      } else if (error?.message?.includes("404") || error?.message?.includes("not found")) {
        errorMessage = "The AI model is currently unavailable. Please try the Live API mode instead."
        console.log("💡 Model not found (404). Try /voice-conversation-live for unlimited access.")
      } else if (error?.message?.includes("API key")) {
        errorMessage = "There's an issue with the API configuration. Please check your settings."
      }
      
      const errorAiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "ai",
        content: errorMessage,
        timestamp: new Date(),
      }
      
      setMessages((prev) => [...prev, errorAiMessage])
      speakResponse(errorMessage)
    } finally {
      // Always reset processing flag
      isProcessingResponseRef.current = false
    }
  }

  // Speak AI response with natural human-like voice
  const speakResponse = (text: string) => {
    if (!window.speechSynthesis) return

    // MUTE the microphone track to prevent feedback
    if (mediaStreamRef.current) {
      const audioTracks = mediaStreamRef.current.getAudioTracks()
      audioTracks.forEach(track => {
        track.enabled = false // Mute the microphone
        console.log("🔇 Microphone muted (track disabled)")
      })
    }

    // STOP speech recognition while AI is speaking to prevent feedback loop
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop()
        console.log("🎤 Paused recognition while AI speaks")
      } catch (e) {
        console.log("Recognition already stopped")
      }
    }

    // Cancel any ongoing speech and wait for it to fully stop
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      console.log("⏸️ Cancelling previous speech...")
      window.speechSynthesis.cancel()
      
      // Wait longer for cancellation to fully complete
      setTimeout(() => {
        // Double-check it's really cancelled
        if (window.speechSynthesis.speaking) {
          console.log("⚠️ Speech still active, cancelling again...")
          window.speechSynthesis.cancel()
          setTimeout(() => speakResponseInternal(text), 200)
        } else {
          speakResponseInternal(text)
        }
      }, 150)
    } else {
      speakResponseInternal(text)
    }
  }

  // Internal function to actually speak
  const speakResponseInternal = (text: string) => {
    // Final safety check before speaking
    if (window.speechSynthesis.speaking) {
      console.log("⚠️ Still speaking, aborting to prevent interrupt")
      window.speechSynthesis.cancel()
      setTimeout(() => speakResponseInternal(text), 100)
      return
    }

    const utterance = new SpeechSynthesisUtterance(text)
    
    // Natural human-like voice settings
    utterance.rate = 0.95 // Natural speaking pace
    utterance.pitch = 1.0 // Natural pitch
    utterance.volume = 1.0 // Maximum volume
    
    // Get selected voice configuration
    const voiceConfig = VOICE_OPTIONS.find(v => v.name === selectedVoice)
    if (voiceConfig) {
      utterance.lang = voiceConfig.lang
      
      // Find the best matching voice from available voices
      let matchedVoice = null
      for (const voiceName of voiceConfig.voiceNames) {
        matchedVoice = availableVoices.find(voice => 
          voice.name.includes(voiceName) || voice.name === voiceName
        )
        if (matchedVoice) {
          console.log(`🎙️ Using voice: ${matchedVoice.name} (${voiceConfig.label})`)
          break
        }
      }
      
      // Fallback to any voice with matching language
      if (!matchedVoice) {
        matchedVoice = availableVoices.find(voice => 
          voice.lang === voiceConfig.lang || voice.lang.startsWith(voiceConfig.lang.split('-')[0])
        )
        if (matchedVoice) {
          console.log(`🎙️ Fallback voice: ${matchedVoice.name}`)
        }
      }
      
      if (matchedVoice) {
        utterance.voice = matchedVoice
      }
    }

    utterance.onstart = () => {
      setIsAISpeaking(true)
      console.log("🔊 AI started speaking")
    }
    
    utterance.onend = () => {
      setIsAISpeaking(false)
      console.log("✅ AI finished speaking")
      
      // UNMUTE the microphone track
      if (mediaStreamRef.current) {
        const audioTracks = mediaStreamRef.current.getAudioTracks()
        audioTracks.forEach(track => {
          track.enabled = true // Unmute the microphone
          console.log("🔊 Microphone unmuted (track enabled)")
        })
      }
      
      // RESTART speech recognition after AI finishes speaking
      if (isActive && recognitionRef.current) {
        setTimeout(() => {
          try {
            recognitionRef.current?.start()
            console.log("🎤 Resumed recognition after AI finished")
          } catch (e) {
            console.log("Recognition restart error:", e)
          }
        }, 200) // Small delay to ensure clean transition
      }
    }
    
    utterance.onerror = (error) => {
      // Silently handle 'interrupted' errors as they're expected when we cancel
      if (error.error === 'interrupted') {
        console.log("ℹ️ Speech was interrupted (expected during cancellation)")
        setIsAISpeaking(false)
        
        // UNMUTE microphone even on interrupted error
        if (mediaStreamRef.current) {
          const audioTracks = mediaStreamRef.current.getAudioTracks()
          audioTracks.forEach(track => {
            track.enabled = true
            console.log("🔊 Microphone unmuted after interruption")
          })
        }
        return // Don't log as error or restart recognition
      }
      
      console.error("Speech synthesis error:", error)
      setIsAISpeaking(false)
      
      // UNMUTE microphone on error
      if (mediaStreamRef.current) {
        const audioTracks = mediaStreamRef.current.getAudioTracks()
        audioTracks.forEach(track => {
          track.enabled = true
          console.log("🔊 Microphone unmuted after error")
        })
      }
      
      // RESTART speech recognition on unexpected errors
      if (isActive && recognitionRef.current) {
        setTimeout(() => {
          try {
            recognitionRef.current?.start()
            console.log("🎤 Resumed recognition after error")
          } catch (e) {
            console.log("Recognition restart error:", e)
          }
        }, 200)
      }
    }

    speechSynthesisRef.current = utterance
    
    // Speak immediately
    console.log("▶️ Starting speech synthesis...")
    window.speechSynthesis.speak(utterance)
  }

  // Start conversation
  const startConversation = async () => {
    setIsActive(true)
    
    const welcomeMessage = "Hey there! I'm here to help you practice for interviews. So, what would you like to work on today?"
    
    setMessages([{
      id: "welcome",
      role: "ai",
      content: welcomeMessage,
      timestamp: new Date(),
    }])
    
    await initAudioAnalysis()
    
    try {
      recognitionRef.current?.start()
    } catch (e) {
      console.log("Recognition already started")
    }
    
    // Speak welcome message after a brief delay to ensure voice is loaded
    setTimeout(() => {
      speakResponse(welcomeMessage)
    }, 500)
  }

  // End conversation with proper cleanup
  const endConversation = () => {
    console.log("🛑 Ending conversation and cleaning up resources...")
    
    setIsActive(false)
    setIsSpeaking(false)
    setIsAISpeaking(false)
    setCurrentTranscript("")
    
    // Stop speech recognition immediately
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort() // Force abort FIRST for immediate stop
        recognitionRef.current.stop()
        recognitionRef.current.onend = null // Remove event handlers
        recognitionRef.current.onerror = null
        recognitionRef.current.onresult = null
        recognitionRef.current = null
        console.log("✓ Speech recognition stopped and cleared")
      } catch (e) {
        console.log("Recognition already stopped:", e)
      }
    }
    
    // Cancel any ongoing speech immediately
    window.speechSynthesis.cancel()
    if (speechSynthesisRef.current) {
      speechSynthesisRef.current = null
    }
    console.log("✓ Speech synthesis cancelled")
    
    // Stop all media stream tracks (turns off microphone) - CRITICAL
    if (mediaStreamRef.current) {
      console.log("🎤 Stopping media stream tracks...")
      const tracks = mediaStreamRef.current.getTracks()
      tracks.forEach(track => {
        console.log(`   Stopping ${track.kind} track: ${track.label}, state: ${track.readyState}`)
        track.stop() // This MUST turn off the microphone
        track.enabled = false // Extra insurance
        console.log(`   After stop - state: ${track.readyState}`)
      })
      
      // Disconnect from audio context BEFORE nullifying
      if (analyserRef.current) {
        try {
          analyserRef.current.disconnect()
        } catch (e) {
          console.log("Analyser already disconnected")
        }
        analyserRef.current = null
      }
      
      mediaStreamRef.current = null
      console.log("✅ Microphone turned OFF - green indicator light MUST be off now!")
    }
    
    // Close audio context
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close().then(() => {
        console.log("✓ Audio context closed successfully")
      }).catch(e => {
        console.log("Audio context close error:", e)
      })
      audioContextRef.current = null
    }
    
    // Cancel animation frame
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current)
      animationFrameRef.current = null
      console.log("✓ Animation frame cancelled")
    }
    
    // Clear silence timer
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current)
      silenceTimerRef.current = null
      console.log("✓ Silence timer cleared")
    }
    
    // Reset metrics
    setVoiceMetrics({
      clarity: 0,
      confidence: 0,
      tone: "neutral",
      pitch: 0,
      volume: 0,
    })
    
    console.log("✅ All resources cleaned up successfully - Call ended!")
    console.log("💡 Check your browser - the microphone indicator should be OFF")
  }

  // Toggle mute
  const toggleMute = () => {
    if (isAISpeaking) {
      window.speechSynthesis.cancel()
      setIsAISpeaking(false)
    }
  }

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Voice Practice</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Master your verbal communication with advanced voice analysis
        </p>
        {/* Model indicator */}
        <div className="mt-2 flex items-center gap-2">
          <Badge variant="outline" className="text-xs">
            🤖 AI Model: {currentModel}
          </Badge>
          <span className="text-xs text-gray-500">
            (Auto-switches if quota exceeded)
          </span>
        </div>
      </div>

      {/* Voice Selection Dropdown */}
      {!isActive && (
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <label htmlFor="voice-select" className="text-sm font-medium whitespace-nowrap">
                🎙️ AI Voice:
              </label>
              <select
                id="voice-select"
                value={selectedVoice}
                onChange={(e) => setSelectedVoice(e.target.value)}
                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                {VOICE_OPTIONS.map((voice) => (
                  <option key={voice.name} value={voice.name}>
                    {voice.label}
                  </option>
                ))}
              </select>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              Select an AI voice accent before starting the conversation. The voice will speak naturally in your chosen accent.
            </p>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main conversation area */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Live Conversation</span>
                <div className="flex gap-2">
                  {isActive && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={toggleMute}
                      className={isAISpeaking ? "text-orange-600" : ""}
                    >
                      {isAISpeaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                    </Button>
                  )}
                  <Button
                    variant={isActive ? "destructive" : "default"}
                    onClick={isActive ? endConversation : startConversation}
                    className="gap-2"
                  >
                    {isActive ? (
                      <>
                        <Phone className="h-4 w-4" />
                        End Call
                      </>
                    ) : (
                      <>
                        <Mic className="h-4 w-4" />
                        Start Conversation
                      </>
                    )}
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* Status indicators */}
              {isActive && (
                <div className="flex gap-4 mb-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex items-center gap-2">
                    {isAISpeaking ? (
                      <>
                        <Volume2 className="h-4 w-4 text-blue-500 animate-pulse" />
                        <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                          AI is speaking • Mic paused
                        </span>
                      </>
                    ) : isSpeaking ? (
                      <>
                        <Activity className="h-4 w-4 text-green-500 animate-pulse" />
                        <span className="text-sm font-medium text-green-600 dark:text-green-400">You're speaking</span>
                      </>
                    ) : (
                      <>
                        <Mic className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-500">Listening...</span>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Current transcript */}
              {currentTranscript && (
                <div className="mb-4 p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
                  <p className="text-sm text-purple-900 dark:text-purple-100 italic">
                    {currentTranscript}...
                  </p>
                </div>
              )}

              {/* Messages */}
              <div className="space-y-4 max-h-[500px] overflow-y-auto">
                {messages.length === 0 ? (
                  <div className="text-center py-12 text-gray-400">
                    <Mic className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Start a conversation to practice your interview skills</p>
                  </div>
                ) : (
                  messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-lg p-4 ${
                          message.role === "user"
                            ? "bg-purple-600 text-white"
                            : "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                        }`}
                      >
                        <p className="text-sm mb-1">{message.content}</p>
                        <div className="flex items-center gap-2 text-xs opacity-70">
                          <span>{message.timestamp.toLocaleTimeString()}</span>
                          {message.role === "user" && message.clarity && (
                            <>
                              <span>•</span>
                              <span>Clarity: {message.clarity}%</span>
                              <span>•</span>
                              <Badge variant="outline" className="text-xs">
                                {message.tone}
                              </Badge>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Real-time metrics */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Speech Analysis</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Speech Clarity</span>
                  <span className="font-semibold">{voiceMetrics.clarity}%</span>
                </div>
                <Progress value={voiceMetrics.clarity} className="h-2" />
                <p className="text-xs text-gray-500 mt-1">
                  {voiceMetrics.clarity >= 70
                    ? "Excellent clarity"
                    : voiceMetrics.clarity >= 50
                    ? "Good clarity"
                    : "Work on enunciation"}
                </p>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Confidence Level</span>
                  <span className="font-semibold">{voiceMetrics.confidence}%</span>
                </div>
                <Progress value={voiceMetrics.confidence} className="h-2" />
                <p className="text-xs text-gray-500 mt-1">
                  {voiceMetrics.confidence >= 70
                    ? "Very confident"
                    : voiceMetrics.confidence >= 50
                    ? "Moderately confident"
                    : "Speak with more conviction"}
                </p>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Tone</span>
                  <Badge variant="outline">{voiceMetrics.tone}</Badge>
                </div>
                <p className="text-xs text-gray-500">
                  Your current speaking tone is {voiceMetrics.tone}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-3 border-t">
                <div>
                  <p className="text-xs text-gray-500">Pitch</p>
                  <p className="text-lg font-semibold">{voiceMetrics.pitch}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Volume</p>
                  <p className="text-lg font-semibold">{voiceMetrics.volume}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Tips</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li className="flex items-start gap-2">
                  <span className="text-green-500">✓</span>
                  <span>Speak naturally as if talking to a person</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-500">✓</span>
                  <span>You can interrupt the AI anytime</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-500">✓</span>
                  <span>Watch your clarity and confidence metrics</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-500">✓</span>
                  <span>Practice varies tones and pacing</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
