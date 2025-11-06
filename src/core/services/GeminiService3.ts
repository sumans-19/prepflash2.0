import { FlashCard, QuizQuestion, QuizResult, ChatMessage } from '../types/index';
import { GEMINI_CONFIG } from '@/core/config/gemini.config';

export class GeminiService {
  private static instance: GeminiService;
  private apiKey: string = GEMINI_CONFIG.apiKey;
  private baseUrl: string = GEMINI_CONFIG.baseUrl;
  private model: string = GEMINI_CONFIG.defaultModel;
  private maxRetries: number = GEMINI_CONFIG.retry.maxRetries;
  private retryDelay: number = GEMINI_CONFIG.retry.retryDelay;

  private constructor() {}

  public static getInstance(): GeminiService {
    if (!GeminiService.instance) {
      GeminiService.instance = new GeminiService();
    }
    return GeminiService.instance;
  }

  private async generateContent(prompt: string, retryCount = 0): Promise<string> {
    try {
      const response = await fetch(`${this.baseUrl}/${this.model}:generateContent?key=${this.apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: prompt }]
          }],
          generationConfig: GEMINI_CONFIG.generationConfig
        })
      });

      if (response.status === 403) {
        throw new Error('Invalid API key or API not enabled. Please check your Gemini API configuration.');
      }

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API request failed: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      if (!data.candidates?.[0]?.content?.parts?.[0]?.text) {
        throw new Error('Invalid response format from Gemini API');
      }

      const text = data.candidates[0].content.parts[0].text;
      // More robust cleaning: remove markdown code fences and extract JSON
      let cleanedText = text.trim();
      
      // Remove code fences (```json or ``` at start and end)
      cleanedText = cleanedText.replace(/^```(?:json)?\s*\n?/i, '').replace(/\n?```\s*$/i, '');
      
      // Try to find JSON array or object if there's extra text
      const jsonArrayMatch = cleanedText.match(/\[[\s\S]*\]/);
      const jsonObjectMatch = cleanedText.match(/\{[\s\S]*\}/);
      
      if (jsonArrayMatch) {
        cleanedText = jsonArrayMatch[0];
      } else if (jsonObjectMatch) {
        cleanedText = jsonObjectMatch[0];
      }
      
      return cleanedText.trim();
    } catch (error: any) {
      if (retryCount < this.maxRetries && !error.message.includes('Invalid API key')) {
        await new Promise(resolve => setTimeout(resolve, this.retryDelay * (retryCount + 1)));
        return this.generateContent(prompt, retryCount + 1);
      }
      throw error;
    }
  }

  public async getFlashCards(jobRoleId: string, count: number = 10, customPrompt?: string): Promise<FlashCard[]> {
    // Convert role ID to readable name (e.g., "software-dev" -> "Software Developer")
    const roleNameMap: Record<string, string> = {
      'software-dev': 'Software Developer/Engineer',
      'frontend-dev': 'Frontend Developer',
      'backend-dev': 'Backend Developer',
      'fullstack-dev': 'Full Stack Developer',
      'mobile-dev': 'Mobile App Developer',
      'game-dev': 'Game Developer',
      'data-scientist': 'Data Scientist',
      'data-analyst': 'Data Analyst',
      'ml-engineer': 'Machine Learning Engineer',
      'ai-engineer': 'AI/Deep Learning Engineer',
      'data-engineer': 'Data Engineer',
      'nlp-engineer': 'NLP Engineer',
      'cloud-engineer': 'Cloud Engineer',
      'devops-engineer': 'DevOps Engineer',
      'sre': 'Site Reliability Engineer (SRE)',
      'cloud-security': 'Cloud Security Engineer',
      'cyber-analyst': 'Cybersecurity Analyst',
      'ethical-hacker': 'Ethical Hacker/Penetration Tester',
      'security-engineer': 'Security Engineer',
      'soc-analyst': 'SOC Analyst',
      'qa-engineer': 'QA Engineer/Test Engineer',
      'automation-tester': 'Automation Test Engineer',
      'performance-tester': 'Performance Test Engineer',
      'manual-tester': 'Manual Tester',
      'uiux-designer': 'UI/UX Designer',
      'product-designer': 'Product Designer',
      'interaction-designer': 'Interaction Designer',
      'ux-researcher': 'UX Researcher',
      'sys-admin': 'System Administrator',
      'dba': 'Database Administrator (DBA)',
      'network-engineer': 'Network Engineer',
      'it-support': 'IT Support Engineer',
      'scrum-master': 'Scrum Master/Agile Coach',
      'business-analyst': 'Business Analyst (IT)',
      'product-manager': 'Product Manager',
      'technical-pm': 'Technical Project Manager',
      'solution-architect': 'Solution Architect',
      'technical-writer': 'Technical Writer'
    };
    
    const roleName = roleNameMap[jobRoleId] || jobRoleId;
    
    const prompt = customPrompt || `Generate ${count} detailed flash cards specifically for a ${roleName} position interview preparation.

    Focus on:
    - Key technical concepts and skills required for ${roleName}
    - Common interview questions and FAQs for this specific role
    - Role-specific tools, frameworks, and technologies
    - Best practices and industry standards for ${roleName}
    - Real-world scenarios and practical examples
    
    Each card should include:
    - A clear topic title
    - Detailed explanation with context
    - Code examples or practical examples where relevant
    
    IMPORTANT: Return ONLY a valid JSON array. Do not include any text before or after the JSON. Do not use markdown code fences.
    Format: [{"id": "1", "topic": "...", "content": "...", "codeExample": "..."}]
    
    Return only a JSON array with objects containing id, topic, content, and optional codeExample fields.`;

    try {
      let response = await this.generateContent(prompt);
      console.log('=== RAW GEMINI RESPONSE ===');
      console.log(response);
      console.log('=== END RAW RESPONSE ===');
      
      let cards;
      
      // Multiple attempts to parse the JSON
      const parseAttempts = [
        // Attempt 1: Direct parse
        () => JSON.parse(response),
        
        // Attempt 2: Remove everything before first [ and after last ]
        () => {
          const start = response.indexOf('[');
          const end = response.lastIndexOf(']');
          if (start !== -1 && end !== -1 && end > start) {
            const extracted = response.substring(start, end + 1);
            console.log('Attempt 2 - Extracted:', extracted.substring(0, 100) + '...');
            return JSON.parse(extracted);
          }
          throw new Error('No JSON array found');
        },
        
        // Attempt 3: Remove code fences and try again
        () => {
          const cleaned = response
            .replace(/```json\s*/gi, '')
            .replace(/```\s*/g, '')
            .trim();
          console.log('Attempt 3 - After removing fences:', cleaned.substring(0, 100) + '...');
          return JSON.parse(cleaned);
        },
        
        // Attempt 4: Find JSON with regex
        () => {
          const match = response.match(/\[\s*\{[\s\S]*\}\s*\]/);
          if (match) {
            console.log('Attempt 4 - Regex match:', match[0].substring(0, 100) + '...');
            return JSON.parse(match[0]);
          }
          throw new Error('No JSON array pattern found');
        }
      ];
      
      let lastError;
      for (let i = 0; i < parseAttempts.length; i++) {
        try {
          cards = parseAttempts[i]();
          console.log(`✓ Successfully parsed on attempt ${i + 1}`);
          break;
        } catch (error) {
          console.log(`✗ Attempt ${i + 1} failed:`, error instanceof Error ? error.message : error);
          lastError = error;
        }
      }
      
      if (!cards) {
        throw new Error('All parse attempts failed. The API response could not be parsed as JSON.');
      }

      if (!Array.isArray(cards)) {
        console.error('Response is not an array:', cards);
        throw new Error('Invalid response format: expected an array of flash cards');
      }
      
      if (cards.length === 0) {
        throw new Error('API returned an empty array of flash cards');
      }

      return cards.map((card: any, index: number) => ({
        id: `card-${index}`,
        topic: card.topic || 'Unknown Topic',
        content: card.content || 'No content available',
        codeExample: card.codeExample
      }));
    } catch (error: any) {
      console.error('Error getting flash cards:', error);
      throw new Error(`Failed to generate flash cards: ${error.message}`);
    }
  }

  public async getQuizQuestions(jobRoleId: string, count: number = 10): Promise<QuizQuestion[]> {
    const prompt = `Generate ${count} technical interview questions for a ${jobRoleId} position. 
    Each question should have 4 options with one correct answer and an explanation. 
    
    IMPORTANT: Return ONLY a valid JSON array. Do not include any text before or after the JSON. Do not use markdown code fences.
    Format: [{"id": "1", "question": "...", "options": ["A", "B", "C", "D"], "correctAnswer": 0, "explanation": "..."}]
    
    Return only a JSON array with objects containing id, question, options array, correctAnswer index, and explanation.`;

    try {
      const response = await this.generateContent(prompt);
      let questions;
      try {
        questions = JSON.parse(response);
      } catch (parseError) {
        console.error('Raw response that failed to parse:', response);
        console.error('Parse error:', parseError);
        
        // Try aggressive cleaning
        try {
          const cleaned = response
            .replace(/^[^[\{]*/, '')
            .replace(/[^\]\}]*$/, '')
            .trim();
          questions = JSON.parse(cleaned);
          console.log('Successfully parsed quiz questions after aggressive cleaning');
        } catch (secondError) {
          throw new Error('Failed to parse quiz questions response as JSON. Please try again.');
        }
      }

      if (!Array.isArray(questions)) {
        throw new Error('Invalid response format: expected an array of questions');
      }

      return questions.map((q: any, index: number) => ({
        id: `question-${index}`,
        question: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation
      }));
    } catch (error) {
      console.error('Error getting quiz questions:', error);
      throw error;
    }
  }

  public async analyzeQuizResults(
    jobRoleId: string, 
    questions: QuizQuestion[], 
    answers: number[], 
    timeTaken: number
  ): Promise<QuizResult> {
    const prompt = `Analyze these quiz results for a ${jobRoleId} position:
    Questions: ${JSON.stringify(questions)}
    User Answers: ${answers}
    Time Taken: ${timeTaken} seconds
    
    Return only a JSON object with totalQuestions, correctAnswers, timeTaken, 
    weakAreas (array of topics needing improvement), and suggestions (array of specific improvement tips). Do not include markdown formatting or code fences.`;

    try {
      const response = await this.generateContent(prompt);
      return JSON.parse(response);
    } catch (error) {
      console.error('Error analyzing quiz results:', error);
      throw error;
    }
  }

  public async chat(jobRoleId: string, message: string): Promise<string> {
    const prompt = `As an AI assistant helping with ${jobRoleId} interview preparation(restricted to 100 words):
    User Question: ${message}
    
    Provide a detailed, technical, yet easy to understand response.`;

    try {
      return await this.generateContent(prompt);
    } catch (error) {
      console.error('Error in chat:', error);
      throw error;
    }
  }
}

export default GeminiService.getInstance();
