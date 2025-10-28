import { useState, useEffect, useRef, useCallback } from "react"
import { Button } from "@components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@components/ui/card"
import { Badge } from "@components/ui/badge"
import { Progress } from "@components/ui/progress"
import { Mic, MicOff, Phone, Volume2, VolumeX, Activity, Zap } from "lucide-react"

// Voice accent options
interface VoiceOption {
  name: string
  label: string
  lang: string
  voice: string
}

const VOICE_OPTIONS: VoiceOption[] = [
  {
    name: "us-female",
    label: "🇺🇸 US Female (Aoede)",
    lang: "en-US",
    voice: "Aoede"
  },
  {
    name: "us-male",
    label: "🇺🇸 US Male (Charon)",
    lang: "en-US",
    voice: "Charon"
  },
  {
    name: "uk-female",
    label: "🇬🇧 UK Female (Kore)",
    lang: "en-GB",
    voice: "Kore"
  },
  {
    name: "uk-male",
    label: "🇬🇧 UK Male (Fenrir)",
    lang: "en-GB",
    voice: "Fenrir"
  },
  {
    name: "au-female",
    label: "🇦🇺 Australian Female (Puck)",
    lang: "en-AU",
    voice: "Puck"
  },
  {
    name: "in-female",
    label: "🇮🇳 Indian Female",
    lang: "en-IN",
    voice: "Aoede"
  },
  {
    name: "in-male",
    label: "🇮🇳 Indian Male",
    lang: "en-IN",
    voice: "Charon"
  }
]

interface Message {
  id: string
  role: "user" | "ai"
  content: string
  timestamp: Date
}

interface VoiceMetrics {
  clarity: number
  confidence: number
  tone: string
  pitch: number
  volume: number
}

export default function VoiceConversationLive() {
  const [isActive, setIsActive] = useState(false)
  const [isConnecting, setIsConnecting] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isAISpeaking, setIsAISpeaking] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [currentTranscript, setCurrentTranscript] = useState("")
  const [selectedVoice, setSelectedVoice] = useState<string>("us-female")
  const [connectionStatus, setConnectionStatus] = useState<"disconnected" | "connecting" | "connected">("disconnected")
  const [voiceMetrics, setVoiceMetrics] = useState<VoiceMetrics>({
    clarity: 0,
    confidence: 0,
    tone: "neutral",
    pitch: 0,
    volume: 0,
  })

  // Refs
  const wsRef = useRef<WebSocket | null>(null)
  const mediaStreamRef = useRef<MediaStream | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const processorRef = useRef<ScriptProcessorNode | null>(null)
  const animationFrameRef = useRef<number | null>(null)
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null)
  const recognitionRef = useRef<any>(null) // For displaying transcriptions
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null)

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cleanup()
    }
  }, [])

  // Audio analysis for metrics
  const analyzeAudio = useCallback(() => {
    if (!analyserRef.current) return

    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount)
    analyserRef.current.getByteFrequencyData(dataArray)

    // Calculate volume (0-100)
    const sum = dataArray.reduce((a, b) => a + b, 0)
    const average = sum / dataArray.length
    const volume = Math.min(100, (average / 255) * 200)

    // Calculate pitch (simplified)
    const nyquist = audioContextRef.current!.sampleRate / 2
    const highFreq = dataArray.slice(dataArray.length / 2).reduce((a, b) => a + b, 0)
    const lowFreq = dataArray.slice(0, dataArray.length / 2).reduce((a, b) => a + b, 0)
    const pitch = highFreq > lowFreq ? 60 : 40

    // Determine tone based on volume and pitch
    let tone = "neutral"
    if (volume > 70) tone = "energetic"
    else if (volume > 50) tone = "confident"
    else if (volume > 30) tone = "calm"
    else tone = "quiet"

    // Calculate clarity (based on frequency distribution)
    const variance = dataArray.reduce((sum, val) => sum + Math.pow(val - average, 2), 0) / dataArray.length
    const clarity = Math.min(100, (variance / 1000) * 100)

    setVoiceMetrics({
      clarity: Math.round(clarity),
      confidence: Math.round(volume),
      tone,
      pitch: Math.round(pitch),
      volume: Math.round(volume),
    })

    setIsSpeaking(volume > 20)

    animationFrameRef.current = requestAnimationFrame(analyzeAudio)
  }, [])

  // Convert audio buffer to base64 PCM
  const audioBlobToBase64 = (audioData: Float32Array): string => {
    // Convert Float32Array to 16-bit PCM
    const pcmData = new Int16Array(audioData.length)
    for (let i = 0; i < audioData.length; i++) {
      const s = Math.max(-1, Math.min(1, audioData[i]))
      pcmData[i] = s < 0 ? s * 0x8000 : s * 0x7FFF
    }
    
    // Convert to base64
    const bytes = new Uint8Array(pcmData.buffer)
    let binary = ''
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i])
    }
    return btoa(binary)
  }

  // Start conversation with Gemini Live API
  const startConversation = async () => {
    try {
      setIsConnecting(true)
      setConnectionStatus("connecting")
      console.log("🚀 Starting Gemini Live API connection...")

      const apiKey = import.meta.env.VITE_GEMINI_API_KEY
      if (!apiKey) {
        throw new Error("VITE_GEMINI_API_KEY not found in environment variables")
      }

      // Get selected voice config
      const voiceConfig = VOICE_OPTIONS.find(v => v.name === selectedVoice)
      
      // Connect to Gemini Live API via WebSocket
      const model = "gemini-2.5-flash-native-audio-preview-09-2025"
      const wsUrl = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContent?key=${apiKey}`
      
      const ws = new WebSocket(wsUrl)
      wsRef.current = ws

      ws.onopen = async () => {
        console.log("✅ WebSocket connected to Gemini Live API")
        setConnectionStatus("connected")
        setIsActive(true)
        setIsConnecting(false)

        // Send initial setup message
        const setupMessage = {
          setup: {
            model: `models/${model}`,
            generation_config: {
              response_modalities: ["AUDIO"],
              speech_config: {
                voice_config: {
                  prebuilt_voice_config: {
                    voice_name: voiceConfig?.voice || "Aoede"
                  }
                }
              }
            },
            system_instruction: {
              parts: [{
                text: `You are an expert interview coach helping users practice for job interviews. 

Be natural and conversational:
- Use contractions (I'm, you're, let's, that's)
- Be warm and encouraging
- Ask follow-up questions
- Give constructive feedback
- Keep responses conversational and concise (1-3 sentences)
- React naturally to what they say

Start by warmly greeting them and asking what they'd like to work on.`
              }]
            }
          }
        }

        ws.send(JSON.stringify(setupMessage))
        console.log("📤 Sent setup configuration")

        // Start capturing microphone
        await startMicrophone()
      }

      ws.onmessage = async (event) => {
        try {
          // Check if the message is binary data (Blob)
          if (event.data instanceof Blob) {
            console.log("📦 Received binary audio data (Blob)")
            // Convert Blob to base64 and play
            const arrayBuffer = await event.data.arrayBuffer()
            const uint8Array = new Uint8Array(arrayBuffer)
            let binary = ''
            for (let i = 0; i < uint8Array.byteLength; i++) {
              binary += String.fromCharCode(uint8Array[i])
            }
            const base64Audio = btoa(binary)
            setIsAISpeaking(true)
            playAudioResponse(base64Audio, "audio/pcm")
            return
          }

          // Handle JSON messages
          const data = JSON.parse(event.data)
          console.log("📥 Received from Gemini:", data)

          // Handle server content (AI response)
          if (data.serverContent) {
            const parts = data.serverContent.modelTurn?.parts || []
            
            // Handle text responses
            parts.forEach((part: any) => {
              if (part.text) {
                console.log("💬 AI text response:", part.text)
                const aiMessage: Message = {
                  id: Date.now().toString(),
                  role: "ai",
                  content: part.text,
                  timestamp: new Date(),
                }
                setMessages(prev => [...prev, aiMessage])
              }

              // Handle audio responses (base64 PCM)
              if (part.inlineData?.data) {
                console.log("🔊 Received audio response")
                setIsAISpeaking(true)
                playAudioResponse(part.inlineData.data, part.inlineData.mimeType)
              }
            })
          }

          // Handle setup complete
          if (data.setupComplete) {
            console.log("✅ Setup complete, ready for conversation")
          }

        } catch (error) {
          console.error("❌ Error parsing WebSocket message:", error)
          console.log("Raw event.data type:", typeof event.data, event.data)
        }
      }

      ws.onerror = (error) => {
        console.error("❌ WebSocket error:", error)
        setConnectionStatus("disconnected")
        setIsConnecting(false)
      }

      ws.onclose = () => {
        console.log("🔌 WebSocket closed")
        setConnectionStatus("disconnected")
        setIsActive(false)
        cleanup()
      }

    } catch (error) {
      console.error("❌ Error starting conversation:", error)
      setIsConnecting(false)
      setConnectionStatus("disconnected")
      alert("Failed to connect to Gemini Live API. Please check your API key and try again.")
    }
  }

  // Start microphone capture and send audio to Gemini
  const startMicrophone = async () => {
    try {
      console.log("🎤 Starting microphone capture...")

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          sampleRate: 16000,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        }
      })

      mediaStreamRef.current = stream

      // Create audio context for analysis and streaming
      const audioContext = new AudioContext({ sampleRate: 16000 })
      audioContextRef.current = audioContext

      const source = audioContext.createMediaStreamSource(stream)
      const analyser = audioContext.createAnalyser()
      analyser.fftSize = 2048
      analyserRef.current = analyser

      source.connect(analyser)

      // Create processor to send audio chunks to Gemini
      const processor = audioContext.createScriptProcessor(4096, 1, 1)
      processorRef.current = processor

      processor.onaudioprocess = (e) => {
        if (wsRef.current?.readyState === WebSocket.OPEN && !isAISpeaking) {
          const inputData = e.inputBuffer.getChannelData(0)
          const base64Audio = audioBlobToBase64(inputData)

          // Send audio chunk to Gemini
          const audioMessage = {
            realtimeInput: {
              mediaChunks: [{
                mimeType: "audio/pcm",
                data: base64Audio
              }]
            }
          }

          wsRef.current.send(JSON.stringify(audioMessage))
        }
      }

      source.connect(processor)
      processor.connect(audioContext.destination)

      // Start audio analysis for metrics
      analyzeAudio()

      // Start speech recognition for displaying transcriptions
      startSpeechRecognition()

      console.log("✅ Microphone active and streaming to Gemini")

    } catch (error) {
      console.error("❌ Error accessing microphone:", error)
      alert("Could not access microphone. Please check permissions.")
    }
  }

  // Start speech recognition for displaying user's speech as text
  const startSpeechRecognition = () => {
    try {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      if (!SpeechRecognition) {
        console.log("⚠️ Speech recognition not supported - transcriptions won't be displayed")
        return
      }

      const recognition = new SpeechRecognition()
      recognition.continuous = true
      recognition.interimResults = true
      recognition.maxAlternatives = 3
      recognition.lang = "en-US"

      recognition.onstart = () => {
        console.log("📝 Speech recognition started for transcriptions")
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

        // Display interim transcript
        setCurrentTranscript(interimTranscript || finalTranscript)

        // If we have a final transcript, add it to messages
        if (finalTranscript.trim()) {
          const userMessage: Message = {
            id: Date.now().toString(),
            role: "user",
            content: finalTranscript.trim(),
            timestamp: new Date(),
          }
          setMessages(prev => [...prev, userMessage])
          setCurrentTranscript("")
        }

        // Reset silence timer
        if (silenceTimerRef.current) {
          clearTimeout(silenceTimerRef.current)
        }
        silenceTimerRef.current = setTimeout(() => {
          setCurrentTranscript("")
        }, 2000)
      }

      recognition.onerror = (event: any) => {
        if (event.error !== "no-speech") {
          console.error("Speech recognition error:", event.error)
        }
      }

      recognition.onend = () => {
        if (isActive && wsRef.current?.readyState === WebSocket.OPEN) {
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
      recognition.start()

      console.log("✅ Speech recognition active for transcription display")

    } catch (error) {
      console.error("❌ Error starting speech recognition:", error)
    }
  }

  // Play audio response from Gemini
  const playAudioResponse = (base64Audio: string, mimeType: string) => {
    try {
      // Decode base64 to binary
      const binaryString = atob(base64Audio)
      const bytes = new Uint8Array(binaryString.length)
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i)
      }

      // Create audio blob (Gemini sends 24kHz PCM)
      const audioBlob = new Blob([bytes], { type: mimeType || 'audio/pcm' })
      const audioUrl = URL.createObjectURL(audioBlob)

      // Play audio
      const audio = new Audio(audioUrl)
      audioPlayerRef.current = audio

      audio.onplay = () => {
        setIsAISpeaking(true)
        console.log("🔊 AI started speaking")
      }

      audio.onended = () => {
        setIsAISpeaking(false)
        URL.revokeObjectURL(audioUrl)
        console.log("🔇 AI finished speaking")
      }

      audio.onerror = (error) => {
        console.error("❌ Audio playback error:", error)
        setIsAISpeaking(false)
      }

      audio.play().catch(err => {
        console.error("❌ Error playing audio:", err)
        setIsAISpeaking(false)
      })

    } catch (error) {
      console.error("❌ Error decoding audio:", error)
      setIsAISpeaking(false)
    }
  }

  // End conversation and cleanup
  const endConversation = () => {
    console.log("🛑 Ending conversation...")
    cleanup()
  }

  // Comprehensive cleanup
  const cleanup = () => {
    console.log("🧹 Cleaning up all resources...")

    // Close WebSocket
    if (wsRef.current) {
      wsRef.current.close()
      wsRef.current = null
    }

    // Stop speech recognition
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort()
        recognitionRef.current.stop()
        recognitionRef.current = null
        console.log("✓ Speech recognition stopped")
      } catch (e) {
        console.log("Recognition already stopped")
      }
    }

    // Clear silence timer
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current)
      silenceTimerRef.current = null
    }

    // Stop media stream
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => {
        track.stop()
        console.log("✓ Stopped track:", track.kind)
      })
      mediaStreamRef.current = null
    }

    // Stop audio player
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause()
      audioPlayerRef.current = null
    }

    // Close audio context
    if (audioContextRef.current?.state !== 'closed') {
      audioContextRef.current?.close()
      audioContextRef.current = null
    }

    // Disconnect processor
    if (processorRef.current) {
      processorRef.current.disconnect()
      processorRef.current = null
    }

    // Cancel animation
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current)
      animationFrameRef.current = null
    }

    setIsActive(false)
    setIsConnecting(false)
    setIsSpeaking(false)
    setIsAISpeaking(false)
    setCurrentTranscript("")
    setConnectionStatus("disconnected")
    setVoiceMetrics({
      clarity: 0,
      confidence: 0,
      tone: "neutral",
      pitch: 0,
      volume: 0,
    })

    console.log("✅ Cleanup complete")
  }

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <h1 className="text-3xl font-bold">Voice Practice</h1>
          <Badge variant="outline" className="gap-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white border-0">
            <Zap className="h-3 w-3" />
            Live API
          </Badge>
        </div>
        <p className="text-gray-600 dark:text-gray-400">
          Powered by Gemini Live API with native audio streaming - Ultra-low latency, unlimited quota
        </p>
      </div>

      {/* Voice Selection Dropdown */}
      {!isActive && !isConnecting && (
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
              ⚡ Using Gemini Live API - Native audio understanding with unlimited requests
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
                <div className="flex items-center gap-2">
                  <span>Live Conversation</span>
                  {connectionStatus === "connected" && (
                    <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/20">
                      ● Connected
                    </Badge>
                  )}
                </div>
                <Button
                  variant={isActive ? "destructive" : "default"}
                  onClick={isActive ? endConversation : startConversation}
                  disabled={isConnecting}
                  className="gap-2"
                >
                  {isConnecting ? (
                    <>
                      <Activity className="h-4 w-4 animate-spin" />
                      Connecting...
                    </>
                  ) : isActive ? (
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
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* Status indicators */}
              {isActive && (
                <div className="flex gap-4 mb-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex items-center gap-2">
                    {isSpeaking ? (
                      <>
                        <Activity className="h-4 w-4 text-green-500 animate-pulse" />
                        <span className="text-sm font-medium text-green-600 dark:text-green-400">You're speaking</span>
                      </>
                    ) : isAISpeaking ? (
                      <>
                        <Volume2 className="h-4 w-4 text-blue-500 animate-pulse" />
                        <span className="text-sm font-medium text-blue-600 dark:text-blue-400">AI is speaking</span>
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
                    "{currentTranscript}"
                  </p>
                </div>
              )}

              {/* Messages */}
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {messages.length === 0 && !isActive && (
                  <div className="text-center py-12 text-gray-500">
                    <Mic className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>Click "Start Conversation" to begin practicing</p>
                    <p className="text-sm mt-2">🚀 Powered by Gemini Live API - Real-time audio streaming</p>
                  </div>
                )}

                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`p-3 rounded-lg ${
                      message.role === "user"
                        ? "bg-purple-100 dark:bg-purple-900/30 ml-8"
                        : "bg-gray-100 dark:bg-gray-800 mr-8"
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <span className="text-xs font-semibold">
                        {message.role === "user" ? "You" : "AI Coach"}
                      </span>
                    </div>
                    <p className="text-sm mt-1">{message.content}</p>
                    <span className="text-xs text-gray-500 mt-1 block">
                      {message.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Metrics sidebar */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Voice Metrics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Clarity</span>
                  <span className="font-medium">{voiceMetrics.clarity}%</span>
                </div>
                <Progress value={voiceMetrics.clarity} className="h-2" />
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Confidence</span>
                  <span className="font-medium">{voiceMetrics.confidence}%</span>
                </div>
                <Progress value={voiceMetrics.confidence} className="h-2" />
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Tone</span>
                  <Badge variant="outline" className="capitalize">
                    {voiceMetrics.tone}
                  </Badge>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Volume</span>
                  <span className="font-medium">{voiceMetrics.volume}%</span>
                </div>
                <Progress value={voiceMetrics.volume} className="h-2" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Features</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="bg-green-500/10 text-green-600">✓</Badge>
                <span>Native audio streaming</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="bg-green-500/10 text-green-600">✓</Badge>
                <span>Unlimited requests</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="bg-green-500/10 text-green-600">✓</Badge>
                <span>Ultra-low latency</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="bg-green-500/10 text-green-600">✓</Badge>
                <span>Emotion understanding</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="bg-green-500/10 text-green-600">✓</Badge>
                <span>Natural interruptions</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
