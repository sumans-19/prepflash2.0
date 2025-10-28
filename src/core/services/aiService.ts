import type { InterviewQuestion, QuestionFeedback, EmotionDataPoint, FeedbackData } from "../types/index"

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || ""
// Updated to use gemini-2.0-flash-exp (latest experimental version with enhanced capabilities)
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${GEMINI_API_KEY}`

/**
 * Retrieves JSON content from Gemini API response
 * @param responseText The raw API response text
 * @returns Parsed JSON object
 */
function extractJsonFromResponse(responseText: string): any {
  try {
    // First attempt: Try parsing the entire response as JSON
    try {
      return JSON.parse(responseText)
    } catch (e) {
      // Not valid JSON, continue to extraction
    }

    // Second attempt: Find JSON object or array pattern
    const jsonMatch = responseText.match(/(\{[\s\S]*\}|\[[\s\S]*\])/)
    if (!jsonMatch) {
      throw new Error("Could not extract JSON from response")
    }

    return JSON.parse(jsonMatch[0])
  } catch (error) {
    console.error("Error extracting JSON:", error)
    console.error("Original text:", responseText)
    throw new Error("Failed to parse response data")
  }
}

/**
 * Makes a request to Gemini API with error handling and retries
 * @param prompt The prompt text to send to the API
 * @param temperature Temperature setting for generation (0.0-1.0)
 * @param maxRetries Maximum retry attempts
 * @returns The generated response
 */
async function makeGeminiRequest(prompt: string, temperature = 0.2, maxRetries = 2): Promise<any> {
  let retries = 0

  while (retries <= maxRetries) {
    try {
      console.log(`Making Gemini API request (attempt ${retries + 1}/${maxRetries + 1})...`)
      
      const response = await fetch(GEMINI_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 2048, // Increased for longer responses
          },
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        console.error("API error response:", data)
        throw new Error(`API error: ${data.error?.message || "Unknown error"}`)
      }

      // Log the full response for debugging
      console.log("Gemini API response structure:", JSON.stringify(data, null, 2))

      if (!data.candidates?.[0]?.content?.parts?.[0]?.text) {
        console.error("Invalid response structure. Full data:", data)
        console.error("Response keys:", Object.keys(data))
        if (data.candidates) {
          console.error("Candidates:", data.candidates)
          if (data.candidates[0]) {
            console.error("First candidate:", data.candidates[0])
            if (data.candidates[0].content) {
              console.error("Content:", data.candidates[0].content)
            }
          }
        }
        throw new Error("Invalid API response structure")
      }

      const responseText = data.candidates[0].content.parts[0].text
      console.log("API response text received, length:", responseText.length)
      return responseText
    } catch (error) {
      retries++
      console.error(`Attempt ${retries} failed:`, error)
      
      if (retries > maxRetries) {
        console.error("All retry attempts exhausted")
        throw error
      }
      
      console.warn(`Retry ${retries}/${maxRetries} after error:`, error)
      // Exponential backoff
      await new Promise((resolve) => setTimeout(resolve, 1000 * Math.pow(2, retries)))
    }
  }
}

/**
 * Generates interview questions for a specific job domain
 * @param jobDomain The job domain (e.g., "software engineering", "marketing")
 * @param options Additional options for question generation
 * @returns Array of interview questions
 */
export async function generateInterviewQuestions(
  jobDomain: string,
  options?: {
    customJobRole?: string
    technologies?: string
    count?: number
    difficultyLevel?: string
  },
): Promise<InterviewQuestion[]> {
  try {
    const count = options?.count || 5
    const difficultyLevel = options?.difficultyLevel || "Medium"
    const customJobRole = options?.customJobRole || ""
    const technologies = options?.technologies || ""

    console.log(`Generating ${count} ${difficultyLevel} questions for ${jobDomain}...`)

    // Build a more detailed prompt based on the options
    let jobContext = jobDomain
    if (customJobRole) {
      jobContext = `${customJobRole} in ${jobDomain}`
    }

    let techContext = ""
    if (technologies) {
      techContext = ` with expertise in ${technologies}`
    }

    // Enhanced prompt with industry-specific context
    const prompt = `You are an experienced technical interviewer conducting a real interview for a ${jobContext} position${techContext}.

Generate ${count} ${difficultyLevel.toLowerCase()} difficulty interview questions that are:
1. SPECIFIC to ${jobContext} roles and industry standards
2. Based on REAL-WORLD scenarios and challenges faced in this field
3. Designed to assess both technical competence and problem-solving skills
4. Aligned with current industry practices and technologies

Difficulty Guidelines:
${
  difficultyLevel === "Easy"
    ? `- EASY: Focus on fundamental concepts, basic terminology, and entry-level scenarios
  - Ask about core principles, common tools, and basic best practices
  - Example areas: Basic algorithms, standard libraries, common design patterns`
    : difficultyLevel === "Medium"
      ? `- MEDIUM: Include practical application questions, scenario-based challenges
  - Ask about real project experiences, debugging, optimization, and team collaboration
  - Example areas: System design basics, performance optimization, code reviews, project architecture`
      : `- HARD: Cover advanced concepts, complex problem-solving, leadership scenarios
  - Ask about scalability, architectural decisions, trade-offs, and strategic thinking
  - Example areas: Distributed systems, microservices, advanced algorithms, team leadership`
}

${jobDomain === "Software Development" ? `For Software Development, focus on:
- Coding paradigms and design patterns
- System architecture and scalability
- Algorithm complexity and optimization
- Code quality, testing, and CI/CD
- Version control and collaboration
- Debugging and problem-solving approaches
${technologies ? `- Specific technologies: ${technologies}` : ""}` : ""}

${jobDomain === "Data Science" ? `For Data Science, focus on:
- Statistical analysis and machine learning algorithms
- Data preprocessing and feature engineering
- Model selection, training, and evaluation
- Big data technologies and tools
- Data visualization and communication
- Real-world project challenges and solutions
${technologies ? `- Specific tools/frameworks: ${technologies}` : ""}` : ""}

${jobDomain === "Product Management" ? `For Product Management, focus on:
- Product strategy and roadmap planning
- User research and market analysis
- Feature prioritization frameworks
- Stakeholder management and communication
- Metrics and KPI tracking
- Agile methodologies and sprint planning` : ""}

Format your response EXACTLY as a JSON array with this structure:
[
  {
    "id": "unique-id-1",
    "questionText": "Detailed interview question here..."
  }
]

IMPORTANT: 
- Make questions CONVERSATIONAL and interview-style (not academic or theoretical)
- Include follow-up aspects within questions (e.g., "Walk me through...", "How would you...", "Can you explain...")
- Use real company scenarios and industry terminology
- Return ONLY valid JSON with no additional text or markdown

Generate ${count} questions now:`

    const generatedText = await makeGeminiRequest(prompt, 0.8) // Increased temperature for more varied questions

    try {
      const questions = extractJsonFromResponse(generatedText)

      // Validate and sanitize the response
      if (!Array.isArray(questions)) {
        throw new Error("Response is not an array")
      }

      return questions
        .map((q: any) => ({
          id: q.id || `q-${Math.random().toString(36).substring(2, 11)}`,
          questionText: String(q.questionText || "").trim(),
        }))
        .filter((q) => q.questionText.length > 10) // Filter out empty or too short questions
        .slice(0, count)
    } catch (e) {
      console.error("Error processing questions:", e)
      throw new Error("Failed to process interview questions")
    }
  } catch (error) {
    console.error("Error in generateInterviewQuestions:", error)
    // Return some default questions as a fallback
    return [
      { id: "default-1", questionText: "Tell me about yourself and your experience in this field." },
      { id: "default-2", questionText: "What are your greatest strengths and weaknesses?" },
      { id: "default-3", questionText: "Why are you interested in this position?" },
      {
        id: "default-4",
        questionText: "Can you describe a challenging situation you faced at work and how you handled it?",
      },
      { id: "default-5", questionText: "Where do you see yourself in five years?" },
    ].slice(0, options?.count || 5)
  }
}

/**
 * Generates feedback for a single interview question response
 * @param question The interview question
 * @param answer The user's answer
 * @param emotionData Emotion tracking data from the interview
 * @returns Structured feedback for the response
 */
export async function generateQuestionFeedback(
  question: string,
  answer: string,
  emotionData: EmotionDataPoint[],
): Promise<QuestionFeedback> {
  try {
    console.log("Generating feedback for answer...")

    // Process emotion data for analysis with enhanced accuracy
    const emotionSummary = analyzeEmotionData(emotionData)

    // Process voice data for analysis with improved detection
    const voiceAnalysis = analyzeVoiceData(emotionData)

    // Calculate answer metrics
    const answerLength = answer.length
    const wordCount = answer.trim().split(/\s+/).length
    const sentenceCount = answer.split(/[.!?]+/).filter((s) => s.trim().length > 0).length
    const avgWordsPerSentence = sentenceCount > 0 ? wordCount / sentenceCount : 0

    const prompt = `You are an expert interview coach providing DETAILED, SPECIFIC, and ACTIONABLE feedback based on the ACTUAL content provided.

QUESTION: "${question}"

CANDIDATE'S ANSWER (ACTUAL TRANSCRIPTION):
"${answer}"

ANSWER METRICS:
- Word count: ${wordCount} words
- Sentence count: ${sentenceCount} sentences
- Average words per sentence: ${avgWordsPerSentence.toFixed(1)}
- Answer length: ${answerLength} characters

EMOTIONAL ANALYSIS (from facial expressions):
${emotionSummary}

VOICE ANALYSIS (from audio patterns):
${voiceAnalysis}

INSTRUCTIONS:
You MUST analyze the SPECIFIC content of the answer above. Do NOT give generic feedback.
BE HONEST with scores - use the full 0-100 range based on actual quality.

SCORING GUIDELINES (use the FULL range):
- 0-30: Poor answer - very short, vague, or mostly irrelevant
- 31-50: Below average - lacks depth, missing key points, minimal examples
- 51-65: Average - adequate but basic, room for improvement
- 66-79: Good - solid answer with some specific details and examples  
- 80-90: Very good - comprehensive, specific, well-structured with examples
- 91-100: Excellent - outstanding depth, perfect structure, exceptional examples

1. Quote or reference SPECIFIC parts of the answer
2. Identify ACTUAL technical concepts or examples mentioned (or missing)
3. Point out REAL strengths you observe in their specific wording
4. Suggest CONCRETE improvements based on what they actually said
5. Use the emotional and voice data to provide insights on presentation style
6. BE CRITICAL - if the answer is weak, score it low (30-50 range)
7. BE GENEROUS - if the answer is strong, score it high (80-95 range)

Provide feedback as a JSON object with these properties:

{
  "contentScore": <number 0-100 based on ACTUAL answer quality - be honest, use full range>,
  "contentFeedback": "<200-250 words analyzing SPECIFIC content from their answer. Quote their words. Mention what they DID say and what they COULD HAVE added. Be specific about technical depth, examples, structure. If weak, explain WHY it's weak with specifics>",
  
  "emotionalScore": <number 0-100 based on confidence, composure - use full range>,
  "emotionalFeedback": "<100-150 words analyzing their emotional presentation. Reference SPECIFIC emotions from the data. Explain HOW their emotions impacted the answer. Be honest about nervousness, confidence levels>",
  
  "voiceAnalysis": "<100-150 words analyzing voice patterns. Reference SPECIFIC metrics like pace, clarity, volume. Explain the IMPACT on communication. Be specific about hesitations, pace issues, clarity problems>",
  
  "paceScore": <number 0-100 rating speaking pace - be realistic based on actual metrics>,
  "clarityScore": <number 0-100 rating speech clarity - be honest about pronunciation, articulation>,
  
  "strengths": [
    "<Specific strength #1 with example from their answer - if answer is weak, find realistic positives like 'attempted to address the question'>",
    "<Specific strength #2 with example from their answer>",
    "<Specific strength #3 with example or observation>"
  ],
  
  "improvements": [
    "<Specific actionable improvement #1 based on their actual answer>",
    "<Specific actionable improvement #2 with concrete suggestion>",
    "<Specific actionable improvement #3 addressing a real gap>"
  ]
}

CRITICAL: 
- Use the FULL 0-100 score range - don't cluster around 60-70
- Reference ACTUAL words/phrases from the answer
- If answer is 2 sentences, score should be 20-40 (very low)
- If answer is vague/generic, score should be 30-50
- If answer is detailed with examples, score should be 75-90
- NO generic templates or placeholder feedback
- Be HONEST and SPECIFIC about quality

Return ONLY valid JSON.`

    const generatedText = await makeGeminiRequest(prompt, 0.3) // Lower temperature for more consistent, factual feedback

    try {
      const feedback = extractJsonFromResponse(generatedText)

      // Calculate realistic speaking pace
      const duration = emotionData.length * 0.3 // Assuming 300ms between emotion data points
      const minutesDuration = duration / 60
      const actualPace = minutesDuration > 0 ? wordCount / minutesDuration : 0

      // Override pace score with actual calculation
      let calculatedPaceScore = 70 // Default
      if (actualPace > 0) {
        if (actualPace < 60) calculatedPaceScore = 40 // Too slow
        else if (actualPace < 100) calculatedPaceScore = 60 // Slow
        else if (actualPace < 120) calculatedPaceScore = 80 // Good
        else if (actualPace < 160) calculatedPaceScore = 90 // Optimal
        else if (actualPace < 200) calculatedPaceScore = 75 // Fast
        else calculatedPaceScore = 50 // Too fast
      }

      // Ensure all required fields exist and are of correct type
      const finalContentScore = Number(feedback.contentScore) || 50;
      const finalEmotionalScore = Number(feedback.emotionalScore) || 50;
      const finalPaceScore = Math.max(calculatedPaceScore, Number(feedback.paceScore) || 50);
      const finalClarityScore = Number(feedback.clarityScore) || 50;
      
      // Calculate overall score for this question (weighted average)
      const questionOverallScore = Math.round(
        finalContentScore * 0.5 + 
        finalEmotionalScore * 0.2 + 
        finalPaceScore * 0.15 + 
        finalClarityScore * 0.15
      );
      
      return {
        overallScore: questionOverallScore,
        contentScore: finalContentScore,
        contentFeedback: String(feedback.contentFeedback || "No detailed feedback available. Consider adding: 1) Specific examples from experience, 2) Technical depth with relevant concepts, 3) Clear structure (introduction, main points, conclusion), 4) Concrete evidence to support claims."),
        emotionalScore: finalEmotionalScore,
        emotionalFeedback: String(feedback.emotionalFeedback || "Emotional presentation analysis unavailable. Key tips: maintain confidence, make eye contact, control nervous gestures, show genuine enthusiasm for the topic."),
        voiceAnalysis: String(feedback.voiceAnalysis || "Voice analysis unavailable. Focus on: moderate pace (120-150 wpm), clear enunciation, avoiding filler words, varying tone for emphasis, pausing between thoughts."),
        paceScore: finalPaceScore,
        clarityScore: finalClarityScore,
        strengths: Array.isArray(feedback.strengths) && feedback.strengths.length > 0
          ? feedback.strengths.map(String)
          : [`Completed answer with ${wordCount} words`, "Participated actively in the interview"],
        improvements: Array.isArray(feedback.improvements) && feedback.improvements.length > 0
          ? feedback.improvements.map(String)
          : [
              answerLength < 100 ? "Expand your answer with more detail and examples (aim for 150-300 words)" : "Improve answer structure with clearer organization",
              "Add specific examples from your real experience to make it more credible",
              "Include technical terminology relevant to the role and domain"
            ],
      }
    } catch (e) {
      console.error("Error processing feedback:", e)
      throw new Error("Failed to process feedback")
    }
  } catch (error) {
    console.error("Error in generateQuestionFeedback:", error)
    // Return honest default feedback based on answer length
    const answerLength = answer?.length || 0;
    const baseScore = Math.min(50, Math.floor(answerLength / 10));
    
    return {
      overallScore: baseScore,
      contentScore: baseScore,
      contentFeedback: "AI feedback generation failed. To improve your answer: provide specific examples, include technical details, structure your response clearly, and expand on key points with evidence.",
      emotionalScore: 50,
      emotionalFeedback: "Unable to analyze emotional presentation. Focus on: maintaining confidence, steady eye contact, controlling nervous habits, showing enthusiasm.",
      voiceAnalysis: "Voice analysis unavailable. Tips: speak at moderate pace (120-150 wpm), enunciate clearly, minimize filler words, vary tone.",
      paceScore: 50,
      clarityScore: 50,
      strengths: ["Engaged with the interview process", "Attempted to answer the question"],
      improvements: [
        "Add specific examples from your actual experience",
        "Include technical concepts and terminology",
        "Structure using frameworks like STAR method",
      ],
    }
  }
}

/**
 * Generates overall feedback for the entire interview
 * @param jobDomain The job domain being interviewed for
 * @param questions All questions with their answers and feedback
 * @param emotionData Emotion tracking data from the interview
 * @returns Comprehensive interview feedback
 */
export async function generateOverallFeedback(
  jobDomain: string,
  questions: InterviewQuestion[],
  emotionData: EmotionDataPoint[],
): Promise<FeedbackData> {
  try {
    console.log("Generating comprehensive overall feedback...")

    // Process answers and feedback for analysis - only include questions with feedback
    const questionsWithFeedback = questions
      .filter((q) => q.feedback && q.answer)
      .map((q, index) => ({
        questionNumber: index + 1,
        question: q.questionText,
        answer: q.answer || "No answer recorded",
        contentScore: q.feedback?.contentScore || 0,
        emotionalScore: q.feedback?.emotionalScore || 0,
        voiceAnalysis: q.feedback?.voiceAnalysis || "No voice analysis available",
        paceScore: q.feedback?.paceScore || 0,
        clarityScore: q.feedback?.clarityScore || 0,
        strengths: q.feedback?.strengths || [],
        improvements: q.feedback?.improvements || [],
      }))

    // If no questions have feedback, return default
    if (questionsWithFeedback.length === 0) {
      return getDefaultOverallFeedback()
    }

    // Process emotion data for analysis with enhanced accuracy
    const emotionSummary = analyzeEmotionData(emotionData)

    // Process voice data for analysis with improved detection
    const voiceAnalysis = analyzeVoiceData(emotionData)

    // Calculate overall scores based on individual questions
    const avgContentScore =
      questionsWithFeedback.reduce((sum, q) => sum + q.contentScore, 0) / questionsWithFeedback.length
    const avgEmotionalScore =
      questionsWithFeedback.reduce((sum, q) => sum + q.emotionalScore, 0) / questionsWithFeedback.length
    const avgPaceScore = questionsWithFeedback.reduce((sum, q) => sum + q.paceScore, 0) / questionsWithFeedback.length
    const avgClarityScore =
      questionsWithFeedback.reduce((sum, q) => sum + q.clarityScore, 0) / questionsWithFeedback.length

    // Calculate emotional consistency
    const emotionalVariance = calculateEmotionalVariance(questionsWithFeedback.map((q) => q.emotionalScore))
    const consistencyScore = 100 - emotionalVariance * 100

    const prompt = `
      As an expert interview coach, provide a detailed and comprehensive analysis of this complete interview for a ${jobDomain} position:
      
      Questions and Answers: ${JSON.stringify(questionsWithFeedback, null, 2)}
      
      Emotional Analysis: ${emotionSummary}
      
      Voice Analysis: ${voiceAnalysis}
      
      Overall Content Score: ${avgContentScore.toFixed(1)}
      Overall Emotional Score: ${avgEmotionalScore.toFixed(1)}
      Overall Pace Score: ${avgPaceScore.toFixed(1)}
      Overall Clarity Score: ${avgClarityScore.toFixed(1)}
      Emotional Consistency Score: ${consistencyScore.toFixed(1)}
      
      INSTRUCTIONS:
      You MUST provide DETAILED, SPECIFIC analysis based on the ACTUAL questions and answers above.
      DO NOT give generic feedback. USE THE FULL 0-100 SCORE RANGE honestly.
      
      SCORING GUIDELINES (be realistic and honest):
      - 0-30: Very poor - most answers were very short, vague, or irrelevant
      - 31-50: Below average - answers lacked depth, missing key technical points
      - 51-65: Average - adequate answers but basic, needs improvement
      - 66-79: Good - solid answers with some specific details and examples
      - 80-90: Very good - strong answers, comprehensive, well-structured
      - 91-100: Excellent - outstanding performance, exceptional depth and examples
      
      Based on the scores above:
      - Average Content: ${avgContentScore.toFixed(1)}/100
      - Average Emotional: ${avgEmotionalScore.toFixed(1)}/100  
      - Average Pace: ${avgPaceScore.toFixed(1)}/100
      - Average Clarity: ${avgClarityScore.toFixed(1)}/100
      
      Calculate overallScore by weighing: Content (50%), Emotional (20%), Pace (15%), Clarity (15%)
      BE HONEST - if individual scores are low (30-50), overall should also be low (35-55)
      
      Provide assessment as JSON with these properties:
      
      {
        "overallScore": <calculated weighted average, rounded to nearest integer>,
        "summary": "<2-3 sentences summarizing SPECIFIC performance. Mention question numbers, actual topics discussed, key strengths/weaknesses observed. Be honest about level>",
        "contentAnalysis": "<200-250 words analyzing ACTUAL answer content. Reference SPECIFIC questions by number. Quote or describe what they ACTUALLY said. Point out what technical concepts they included/missed. Mention depth, examples, structure. If answers were weak, explain WHY with specifics>",
        "emotionalAnalysis": "<150-200 words analyzing ACTUAL emotional presentation. Reference SPECIFIC emotional data. Describe how they appeared across different questions (nervous? confident? consistent?). Note any patterns in emotional state. Connect emotions to answer quality>",
        "voiceAnalysis": "<150-200 words analyzing ACTUAL voice patterns. Use SPECIFIC metrics from data (pace, clarity, volume). Describe how voice changed across questions. Note strengths (good pace, clear speech) and issues (too fast, unclear, monotone). Explain impact on communication>",
        "strengths": [
          "<Specific strength #1 with example from actual question (e.g., 'Strong answer to Question 2 about X with specific Y example')>",
          "<Specific strength #2 referencing actual performance>",
          "<Specific strength #3 with concrete observation>",
          "<Specific strength #4 from the interview>"
        ],
        "improvements": [
          "<Specific improvement #1 based on actual gap (e.g., 'Question 3 lacked technical depth in X area')>",
          "<Specific improvement #2 with concrete suggestion>",
          "<Specific improvement #3 addressing real weakness>",
          "<Specific improvement #4 with actionable advice>"
        ],
        "recommendations": "<200-250 words with ACTIONABLE advice based on ACTUAL performance. Reference specific questions where they struggled. Suggest what to study, practice, or change. Connect advice to their specific weaknesses. Include resources or frameworks to learn. Be practical and specific>"
      }
      
      CRITICAL:
      - Reference actual question numbers (Question 1, Question 2, etc.)
      - Quote or describe what they actually said
      - Mention specific technical topics from their answers
      - Use real emotional/voice data observations
      - NO generic templates or placeholder text
      - If performance was weak, be honest (scores 30-50 range)
      - If performance was strong, acknowledge it (scores 80-95 range)
      - ALL text fields must be substantial (minimum 150 characters each)
      
      Return ONLY valid JSON.
    `

    const generatedText = await makeGeminiRequest(prompt, 0.2)

    try {
      const feedback = extractJsonFromResponse(generatedText)

      // Calculate weighted overall score if not provided or seems wrong
      const calculatedOverall = Math.round(
        avgContentScore * 0.5 + 
        avgEmotionalScore * 0.2 + 
        avgPaceScore * 0.15 + 
        avgClarityScore * 0.15
      );
      
      const finalOverallScore = Number(feedback.overallScore) || calculatedOverall;

      // Validate that text fields have substantial content (not just empty or very short)
      const validateText = (text: string, minLength: number, fallback: string) => {
        const cleaned = String(text || "").trim();
        return cleaned.length >= minLength ? cleaned : fallback;
      };

      // Sanitize and validate the response with better fallbacks
      return {
        overallScore: finalOverallScore,
        summary: validateText(
          feedback.summary, 
          50, 
          `Interview performance with average scores: Content ${avgContentScore.toFixed(0)}/100, Emotional ${avgEmotionalScore.toFixed(0)}/100, Pace ${avgPaceScore.toFixed(0)}/100, Clarity ${avgClarityScore.toFixed(0)}/100. ${questionsWithFeedback.length} questions answered with varying levels of depth and technical detail.`
        ),
        contentAnalysis: validateText(
          feedback.contentAnalysis,
          150,
          `Content analysis across ${questionsWithFeedback.length} questions showed an average score of ${avgContentScore.toFixed(1)}/100. ${avgContentScore < 50 ? "Answers generally lacked sufficient depth and specific examples. Most responses were brief and would benefit from more technical detail, concrete examples from experience, and structured frameworks." : avgContentScore < 70 ? "Answers were adequate but could be strengthened with more specific examples, deeper technical discussion, and better structure using frameworks like STAR method." : "Answers demonstrated solid understanding with good examples and technical depth. Continue refining by adding even more specific details and industry best practices."} Review each question's individual feedback for specific improvement areas.`
        ),
        emotionalAnalysis: validateText(
          feedback.emotionalAnalysis,
          100,
          `Emotional presentation averaged ${avgEmotionalScore.toFixed(1)}/100 across the interview. ${emotionSummary || "Emotional data analysis shows varying levels of confidence and composure throughout the interview."} ${avgEmotionalScore < 50 ? "Work on building confidence through practice, managing nervous habits, and maintaining positive body language." : avgEmotionalScore < 70 ? "Generally good emotional control with room for improvement in consistency and confidence projection." : "Strong emotional presentation with good confidence and composure maintained throughout."}`
        ),
        voiceAnalysis: validateText(
          feedback.voiceAnalysis,
          100,
          `Voice analysis shows average pace score of ${avgPaceScore.toFixed(1)}/100 and clarity score of ${avgClarityScore.toFixed(1)}/100. ${voiceAnalysis || "Voice patterns varied across the interview."} ${avgPaceScore < 60 ? "Speaking pace needs adjustment - practice maintaining 120-150 words per minute for optimal comprehension." : avgPaceScore < 80 ? "Speaking pace is reasonable but can be more consistent. Focus on steady delivery without rushing or dragging." : "Excellent speaking pace that aids comprehension."} ${avgClarityScore < 60 ? "Work on clear enunciation and reducing filler words." : "Good speech clarity overall."}`
        ),
        strengths: Array.isArray(feedback.strengths) && feedback.strengths.length >= 3
          ? feedback.strengths.map(String)
          : [
              `Completed ${questionsWithFeedback.length} interview questions`,
              avgContentScore >= 70 ? "Demonstrated strong technical knowledge in answers" : "Showed willingness to engage with technical topics",
              avgEmotionalScore >= 70 ? "Maintained good confidence and composure" : "Participated actively throughout the interview",
              avgPaceScore >= 70 ? "Spoke at a good pace for comprehension" : "Engaged meaningfully with each question"
            ],
        improvements: Array.isArray(feedback.improvements) && feedback.improvements.length >= 3
          ? feedback.improvements.map(String)
          : [
              avgContentScore < 70 ? "Add more specific examples from real experience to strengthen answers" : "Deepen technical analysis with more advanced concepts",
              avgEmotionalScore < 70 ? "Build confidence through mock interviews and practice" : "Maintain even higher energy and enthusiasm",
              avgPaceScore < 70 || avgClarityScore < 70 ? "Improve speaking pace and clarity through deliberate practice" : "Polish delivery with advanced communication techniques",
              "Structure answers using proven frameworks like STAR (Situation, Task, Action, Result)"
            ],
        recommendations: validateText(
          feedback.recommendations,
          150,
          `Based on your overall score of ${finalOverallScore}/100, here are key recommendations: ${finalOverallScore < 50 ? "Focus on building foundational knowledge in core areas. Practice answering common interview questions with specific examples from your experience. Record yourself to improve awareness of pace and clarity. Study technical concepts relevant to the role deeply." : finalOverallScore < 70 ? "Your foundation is solid - now focus on refinement. Add more depth to technical answers, practice the STAR method for behavioral questions, work on maintaining consistent confidence, and prepare more specific examples." : "You're performing well! To reach the next level, focus on advanced topics, showcase leadership examples, demonstrate strategic thinking, and polish your delivery to be even more engaging and concise."} Review individual question feedback to target specific improvement areas. Schedule regular mock interviews to build comfort and refine your approach.`
        ),
      }
    } catch (e) {
      console.error("Error processing overall feedback:", e)
      throw new Error("Failed to process overall feedback")
    }
  } catch (error) {
    console.error("Error in generateOverallFeedback:", error)
    
    // Calculate scores for fallback
    const questionsWithFeedback = questions.filter(q => q.feedback);
    if (questionsWithFeedback.length > 0) {
      const avgContent = questionsWithFeedback.reduce((sum, q) => sum + (q.feedback?.contentScore || 0), 0) / questionsWithFeedback.length;
      const avgEmotional = questionsWithFeedback.reduce((sum, q) => sum + (q.feedback?.emotionalScore || 0), 0) / questionsWithFeedback.length;
      const avgPace = questionsWithFeedback.reduce((sum, q) => sum + (q.feedback?.paceScore || 0), 0) / questionsWithFeedback.length;
      const avgClarity = questionsWithFeedback.reduce((sum, q) => sum + (q.feedback?.clarityScore || 0), 0) / questionsWithFeedback.length;
      
      const calculatedOverall = Math.round(avgContent * 0.5 + avgEmotional * 0.2 + avgPace * 0.15 + avgClarity * 0.15);
      
      return {
        overallScore: calculatedOverall,
        summary: `Interview completed with ${questionsWithFeedback.length} questions answered. Average scores: Content ${avgContent.toFixed(0)}/100, Emotional ${avgEmotional.toFixed(0)}/100, Pace ${avgPace.toFixed(0)}/100, Clarity ${avgClarity.toFixed(0)}/100.`,
        contentAnalysis: `AI analysis unavailable. Your answers averaged ${avgContent.toFixed(1)}/100 for content quality. ${avgContent < 50 ? "Focus on adding more specific examples, technical depth, and structured responses." : avgContent < 70 ? "Good foundation - work on adding more depth and specific examples." : "Strong technical content - continue refining and adding advanced concepts."}`,
        emotionalAnalysis: `AI analysis unavailable. Your emotional presentation averaged ${avgEmotional.toFixed(1)}/100. ${avgEmotional < 50 ? "Build confidence through practice and manage nervous habits." : avgEmotional < 70 ? "Generally good composure with room for consistency improvement." : "Strong confident presentation maintained throughout."}`,
        voiceAnalysis: `AI analysis unavailable. Your voice metrics averaged ${avgPace.toFixed(1)}/100 for pace and ${avgClarity.toFixed(1)}/100 for clarity. Focus on maintaining steady pace (120-150 wpm) and clear enunciation.`,
        strengths: [
          `Completed all ${questionsWithFeedback.length} interview questions`,
          "Engaged actively throughout the interview",
          "Demonstrated effort and participation"
        ],
        improvements: [
          "Add more specific examples from your experience",
          "Include technical terminology and concepts",
          "Practice with STAR method for structured answers",
          "Work on consistent confidence and pace"
        ],
        recommendations: `Continue practicing with mock interviews. Focus on: 1) Preparing specific examples for common questions, 2) Studying technical concepts deeply, 3) Recording practice sessions to improve self-awareness, 4) Using structured frameworks like STAR for behavioral questions. Review each question's individual feedback for targeted improvements.`
      };
    }
    
    return getDefaultOverallFeedback()
  }
}

/**
 * Calculate variance in emotional scores to measure consistency
 * @param scores Array of emotional scores
 * @returns Variance value (0-1)
 */
function calculateEmotionalVariance(scores: number[]): number {
  if (scores.length <= 1) return 0

  const mean = scores.reduce((sum, score) => sum + score, 0) / scores.length
  const squaredDiffs = scores.map((score) => Math.pow(score - mean, 2))
  const variance = squaredDiffs.reduce((sum, diff) => sum + diff, 0) / scores.length

  // Normalize to 0-1 range
  return Math.min(variance / 1000, 1)
}

/**
 * Provides default overall feedback as a fallback
 * @returns Default feedback data
 */
function getDefaultOverallFeedback(): FeedbackData {
  return {
    overallScore: 50,
    summary: "Interview feedback generation unavailable. Based on basic analysis, there is significant room for improvement in answer depth, technical detail, and presentation confidence.",
    contentAnalysis:
      "AI content analysis unavailable. To improve your answers: 1) Add specific examples from your actual experience with measurable results, 2) Include technical terminology and concepts relevant to the role, 3) Structure responses using frameworks like STAR (Situation, Task, Action, Result), 4) Expand on key points with evidence and details instead of brief general statements. Aim for 150-300 words per answer with clear organization.",
    emotionalAnalysis: "AI emotional analysis unavailable. Key tips for better presentation: 1) Build confidence through extensive practice and preparation, 2) Maintain steady eye contact with the camera/interviewer, 3) Control nervous habits like fidgeting or excessive hand movements, 4) Show genuine enthusiasm for the role and topics discussed, 5) Practice relaxation techniques before interviews to manage anxiety.",
    voiceAnalysis: "AI voice analysis unavailable. Focus on these communication fundamentals: 1) Speak at moderate pace (120-150 words per minute for optimal comprehension), 2) Enunciate clearly and avoid mumbling, 3) Minimize filler words like 'um', 'uh', 'like', 4) Vary your tone to emphasize key points and maintain engagement, 5) Pause briefly between thoughts to let ideas sink in, 6) Practice recording yourself to identify areas for improvement.",
    strengths: [
      "Participated in the interview process",
      "Attempted to answer all questions presented",
      "Showed willingness to engage with technical topics",
    ],
    improvements: [
      "Add specific examples from real experience with measurable outcomes",
      "Include technical depth with relevant concepts and terminology",
      "Build confidence and manage presentation anxiety through practice",
      "Improve answer structure using proven frameworks like STAR method",
      "Practice voice control: pace, clarity, minimizing filler words"
    ],
    recommendations:
      "To significantly improve your interview performance: 1) Prepare 10-15 detailed STAR stories covering your key experiences and achievements, 2) Study core technical concepts deeply for your target role and practice explaining them clearly, 3) Conduct 5-10 mock interviews with friends or mentors and request honest feedback, 4) Record yourself answering common questions and critically analyze your content, body language, and voice, 5) Research the company and role thoroughly to tailor your examples, 6) Practice relaxation and confidence-building techniques daily. Consistent preparation is key to interview success.",
  }
}

/**
 * Analyzes emotion data to provide insights with improved accuracy
 * @param emotionData Array of emotion data points
 * @returns String summary of emotional analysis
 */
function analyzeEmotionData(emotionData: EmotionDataPoint[]): string {
  if (!emotionData || emotionData.length === 0) {
    return "No emotional data recorded."
  }

  // Remove any data points with missing dominant emotion
  const validData = emotionData.filter((data) => data.dominantEmotion)

  if (validData.length === 0) {
    return "No valid emotional data recorded."
  }

  // Apply smoothing to reduce noise in emotion detection
  const smoothedData = applyEmotionSmoothing(validData)

  // Count occurrences of each dominant emotion
  const emotionCounts: Record<string, number> = {}
  smoothedData.forEach((data) => {
    const emotion = data.dominantEmotion
    emotionCounts[emotion] = (emotionCounts[emotion] || 0) + 1
  })

  // Calculate percentages
  const total = smoothedData.length
  const percentages: Record<string, number> = {}
  Object.entries(emotionCounts).forEach(([emotion, count]) => {
    percentages[emotion] = (count / total) * 100
  })

  // Analyze emotional transitions (improved algorithm)
  const transitions: string[] = []
  const significantEmotions = new Set<string>()
  let lastEmotion = smoothedData[0]?.dominantEmotion
  let runStart = 0

  for (let i = 1; i < smoothedData.length; i++) {
    const currentEmotion = smoothedData[i].dominantEmotion

    // Track all emotions that appear for significant duration
    if (currentEmotion) {
      significantEmotions.add(currentEmotion)
    }

    if (currentEmotion !== lastEmotion) {
      const runLength = i - runStart
      // Only report runs of sufficient length or significant emotional changes
      if (runLength > 3 || (lastEmotion && currentEmotion && isSignificantEmotionChange(lastEmotion, currentEmotion))) {
        transitions.push(
          `${lastEmotion} for ${Math.round((runLength / total) * 100)}% of time, then shifted to ${currentEmotion}`,
        )
      }
      lastEmotion = currentEmotion
      runStart = i
    }
  }

  // Handle the last emotional run
  const finalRunLength = smoothedData.length - runStart
  if (finalRunLength > 3 && lastEmotion) {
    transitions.push(`${lastEmotion} for the final ${Math.round((finalRunLength / total) * 100)}% of time`)
  }

  // Generate summary text
  let summary = Object.entries(percentages)
    .sort((a, b) => b[1] - a[1]) // Sort by percentage descending
    .map(([emotion, percentage]) => `${emotion}: ${percentage.toFixed(1)}%`)
    .join(", ")

  // Add emotional stability analysis
  const emotionChanges = transitions.length
  const stabilityRating =
    emotionChanges <= 2
      ? "highly stable"
      : emotionChanges <= 5
        ? "moderately stable"
        : emotionChanges <= 10
          ? "variable"
          : "highly variable"

  summary += `. Emotional stability: ${stabilityRating}`

  // Add significant transitions if present
  if (transitions.length > 0 && transitions.length <= 3) {
    summary += ". Key emotional shifts: " + transitions.join("; ")
  }

  // Add dominant emotion analysis
  const dominantEmotion = Object.entries(percentages).sort((a, b) => b[1] - a[1])[0]
  if (dominantEmotion) {
    summary += `. Dominant emotion: ${dominantEmotion[0]} (${dominantEmotion[1].toFixed(1)}%)`
  }

  return summary
}

/**
 * Apply smoothing to emotion data to reduce noise and improve accuracy
 * @param data Raw emotion data points
 * @returns Smoothed emotion data
 */
function applyEmotionSmoothing(data: EmotionDataPoint[]): EmotionDataPoint[] {
  if (data.length <= 2) return data

  const smoothedData: EmotionDataPoint[] = []
  const windowSize = 3 // Use a 3-point moving window

  // Handle first point
  smoothedData.push(data[0])

  // Apply smoothing to middle points
  for (let i = 1; i < data.length - 1; i++) {
    // Get neighboring points
    const prev = data[i - 1]
    const current = data[i]
    const next = data[i + 1]

    // If current emotion is different from both neighbors, it might be noise
    if (
      current.dominantEmotion !== prev.dominantEmotion &&
      current.dominantEmotion !== next.dominantEmotion &&
      prev.dominantEmotion === next.dominantEmotion
    ) {
      // Create a smoothed point with the consistent emotion from neighbors
      const smoothedPoint: EmotionDataPoint = {
        ...current,
        dominantEmotion: prev.dominantEmotion,
        expressions: { ...current.expressions },
      }

      // Adjust the expression values to match the dominant emotion
      const dominantKey = prev.dominantEmotion as keyof typeof smoothedPoint.expressions
      if (dominantKey in smoothedPoint.expressions) {
        // Boost the dominant emotion value
        smoothedPoint.expressions[dominantKey] = Math.max(
          smoothedPoint.expressions[dominantKey],
          (prev.expressions[dominantKey] + next.expressions[dominantKey]) / 2,
        )
      }

      smoothedData.push(smoothedPoint)
    } else {
      smoothedData.push(current)
    }
  }

  // Handle last point
  smoothedData.push(data[data.length - 1])

  return smoothedData
}

/**
 * Determines if an emotion change is significant
 * @param emotion1 First emotion
 * @param emotion2 Second emotion
 * @returns Whether the change is significant
 */
function isSignificantEmotionChange(emotion1: string, emotion2: string): boolean {
  // Pairs of emotions that represent significant shifts
  const significantShifts = [
    ["happy", "sad"],
    ["happy", "angry"],
    ["happy", "fearful"],
    ["confident", "nervous"],
    ["relaxed", "tense"],
    ["neutral", "angry"],
    ["neutral", "fearful"],
    ["neutral", "surprised"],
    ["sad", "angry"],
  ]

  // Check if this pair exists in either direction
  return significantShifts.some(
    ([a, b]) =>
      (emotion1.toLowerCase().includes(a) && emotion2.toLowerCase().includes(b)) ||
      (emotion1.toLowerCase().includes(b) && emotion2.toLowerCase().includes(a)),
  )
}

/**
 * Analyzes voice data to provide insights with improved accuracy
 * @param emotionData Array of emotion data points with audio levels
 * @returns String summary of voice analysis
 */
function analyzeVoiceData(emotionData: EmotionDataPoint[]): string {
  if (!emotionData || emotionData.length === 0) {
    return "No voice data recorded."
  }

  // Filter only data points that have audio level
  const voiceData = emotionData.filter(
    (data) => data.audioLevel !== undefined && data.audioLevel !== null && !isNaN(data.audioLevel),
  )

  if (voiceData.length === 0) {
    return "No valid voice data available."
  }

  // Calculate average audio level
  const levels = voiceData.map((data) => data.audioLevel || 0)
  const averageLevel = levels.reduce((sum, level) => sum + level, 0) / levels.length

  // Calculate variance in audio level (for dynamics analysis)
  const variance =
    levels.reduce((sum, level) => {
      const diff = level - averageLevel
      return sum + diff * diff
    }, 0) / levels.length

  // Calculate moving average to smooth out noise
  const windowSize = 5
  const smoothedLevels: number[] = []

  for (let i = 0; i < levels.length; i++) {
    const windowStart = Math.max(0, i - Math.floor(windowSize / 2))
    const windowEnd = Math.min(levels.length, i + Math.floor(windowSize / 2) + 1)
    let sum = 0

    for (let j = windowStart; j < windowEnd; j++) {
      sum += levels[j]
    }

    smoothedLevels.push(sum / (windowEnd - windowStart))
  }

  // Determine pace by analyzing rate of change in smoothed levels
  const paceScores: number[] = []

  for (let i = 1; i < smoothedLevels.length; i++) {
    const changeRate = Math.abs(smoothedLevels[i] - smoothedLevels[i - 1])
    paceScores.push(changeRate)
  }

  const avgPaceScore = paceScores.reduce((sum, score) => sum + score, 0) / paceScores.length

  const paceTier =
    avgPaceScore < 0.02
      ? "very slow and measured"
      : avgPaceScore < 0.05
        ? "moderate and steady"
        : avgPaceScore < 0.1
          ? "dynamic and engaging"
          : "rapid and energetic"

  // Detect pauses (sections of low audio level)
  const pauseThreshold = averageLevel * 0.4
  let pauseCount = 0
  let inPause = false
  const pauseDurations: number[] = []
  let currentPauseLength = 0

  for (let i = 0; i < smoothedLevels.length; i++) {
    if (smoothedLevels[i] < pauseThreshold) {
      if (!inPause) {
        inPause = true
        pauseCount++
      }
      currentPauseLength++
    } else {
      if (inPause) {
        inPause = false
        pauseDurations.push(currentPauseLength)
        currentPauseLength = 0
      }
    }
  }

  // If still in a pause at the end, record it
  if (inPause && currentPauseLength > 0) {
    pauseDurations.push(currentPauseLength)
  }

  const avgPauseLength = pauseDurations.length
    ? pauseDurations.reduce((sum, len) => sum + len, 0) / pauseDurations.length
    : 0

  // Generate confidence score
  const confidenceScore = calculateConfidenceFromAudio(voiceData)

  // Generate voice analysis summary
  let analysis = `Average volume: ${(averageLevel * 100).toFixed(1)}%. `

  analysis += `Speaking style: ${
    variance < 0.005
      ? "highly monotone"
      : variance < 0.015
        ? "somewhat monotone"
        : variance < 0.03
          ? "natural variation"
          : variance < 0.05
            ? "dynamic variation"
            : "highly dynamic with significant emphasis"
  }. `

  analysis += `Speaking pace: ${paceTier}. `

  if (pauseCount > 0) {
    analysis += `Speech contains ${pauseCount} notable pause${pauseCount !== 1 ? "s" : ""} `
    analysis +=
      avgPauseLength < 3
        ? "that are brief and natural"
        : avgPauseLength < 6
          ? "of moderate length"
          : "that are quite long"
    analysis += ". "
  }

  analysis += `Confidence indicators: ${
    confidenceScore < 30
      ? "low confidence"
      : confidenceScore < 50
        ? "moderate confidence with some uncertainty"
        : confidenceScore < 70
          ? "good confidence"
          : "excellent confidence"
  }.`

  // Add rhythm analysis
  const rhythmVariability = calculateRhythmVariability(smoothedLevels)
  analysis += ` Speech rhythm: ${
    rhythmVariability < 0.02
      ? "very consistent and measured"
      : rhythmVariability < 0.05
        ? "naturally varied with good flow"
        : rhythmVariability < 0.1
          ? "dynamic with intentional emphasis"
          : "highly variable with potential disruptions"
  }.`

  return analysis
}

/**
 * Calculate rhythm variability in speech
 * @param levels Smoothed audio levels
 * @returns Variability score (0-1)
 */
function calculateRhythmVariability(levels: number[]): number {
  if (levels.length < 4) return 0

  // Calculate differences between consecutive levels
  const diffs: number[] = []
  for (let i = 1; i < levels.length; i++) {
    diffs.push(Math.abs(levels[i] - levels[i - 1]))
  }

  // Calculate variability of these differences
  const avgDiff = diffs.reduce((sum, diff) => sum + diff, 0) / diffs.length
  const diffVariance = diffs.reduce((sum, diff) => sum + Math.pow(diff - avgDiff, 2), 0) / diffs.length

  return Math.min(diffVariance * 10, 1) // Scale and cap at 1
}

/**
 * Calculates confidence score from audio patterns with improved accuracy
 * @param voiceData Array of emotion data points with audio levels
 * @returns Confidence score (0-100)
 */
function calculateConfidenceFromAudio(voiceData: EmotionDataPoint[]): number {
  // Extract audio levels
  const levels = voiceData.map((data) => data.audioLevel || 0)
  const avgLevel = levels.reduce((sum, level) => sum + level, 0) / levels.length

  // Calculate variance
  const variance = levels.reduce((sum, level) => sum + Math.pow(level - avgLevel, 2), 0) / levels.length

  // Calculate consistency (how often the level stays near the average)
  let consistencyCount = 0
  const consistencyThreshold = avgLevel * 0.2 // 20% of average

  for (const level of levels) {
    if (Math.abs(level - avgLevel) <= consistencyThreshold) {
      consistencyCount++
    }
  }

  const consistencyScore = (consistencyCount / levels.length) * 100

  // Look for trailing off patterns
  let trailOffs = 0
  const trailOffWindow = 4

  for (let i = trailOffWindow; i < levels.length; i++) {
    let isTrailingOff = true

    for (let j = 0; j < trailOffWindow - 1; j++) {
      if (levels[i - j] >= levels[i - j - 1]) {
        isTrailingOff = false
        break
      }
    }

    if (isTrailingOff) {
      trailOffs++
    }
  }

  const trailOffRate = trailOffs / (levels.length - trailOffWindow)
  const trailOffPenalty = trailOffRate * 30 // Up to 30 points penalty

  // Calculate dynamic range (difference between highest and lowest levels)
  const minLevel = Math.min(...levels)
  const maxLevel = Math.max(...levels)
  const dynamicRange = maxLevel - minLevel

  // Too little variation is bad, but so is too much
  const optimalDynamicRange = 0.4 // 40% variation is ideal
  const dynamicRangeScore = 100 - Math.abs(dynamicRange - optimalDynamicRange) * 100

  // Calculate optimal variance (not too flat, not too erratic)
  const optimalVariance = 0.02
  const varianceScore = 100 - Math.abs(variance - optimalVariance) * 1000

  // Calculate speech rhythm score
  const rhythmScore = calculateSpeechRhythmScore(levels)

  // Base confidence score on combination of factors
  let confidenceScore =
    avgLevel * 25 + // 25% based on average volume
    consistencyScore * 0.25 + // 25% based on consistency
    dynamicRangeScore * 0.15 + // 15% based on dynamic range
    varianceScore * 0.15 + // 15% based on variance
    rhythmScore * 0.2 // 20% based on speech rhythm

  // Apply penalties
  confidenceScore = Math.max(0, confidenceScore - trailOffPenalty)

  // Cap at 100
  return Math.min(100, Math.max(0, confidenceScore))
}

/**
 * Calculate speech rhythm score based on audio level patterns
 * @param levels Audio level data
 * @returns Score from 0-100
 */
function calculateSpeechRhythmScore(levels: number[]): number {
  if (levels.length < 10) return 50 // Not enough data

  // Calculate rate of change
  const changes: number[] = []
  for (let i = 1; i < levels.length; i++) {
    changes.push(levels[i] - levels[i - 1])
  }

  // Look for patterns in the changes
  let patternScore = 0

  // Check for consistent rhythm (alternating positive/negative changes)
  let alternatingCount = 0
  for (let i = 1; i < changes.length; i++) {
    if ((changes[i] > 0 && changes[i - 1] < 0) || (changes[i] < 0 && changes[i - 1] > 0)) {
      alternatingCount++
    }
  }

  const alternatingRatio = alternatingCount / (changes.length - 1)
  patternScore += alternatingRatio * 50 // Up to 50 points for good rhythm

  // Check for appropriate pauses (near-zero levels followed by higher levels)
  let pausePatterns = 0
  for (let i = 2; i < levels.length; i++) {
    if (levels[i - 1] < 0.1 && levels[i] > 0.2 && levels[i - 2] > 0.2) {
      pausePatterns++
    }
  }

  const pauseScore = Math.min(pausePatterns * 5, 50) // Up to 50 points for good pausing

  return patternScore + pauseScore
}

/**
 * Fallback audio transcription for browsers without speech recognition
 * @param audioBlob Audio blob to transcribe
 * @returns Transcribed text
 */
export async function transcribeAudio(audioBlob: Blob): Promise<string> {
  console.log("Using fallback audio transcription")

  return "This is a fallback transcription. Your browser may not support speech recognition, or there may have been an issue with the transcription. For best results, use Chrome or Edge browsers."
}
