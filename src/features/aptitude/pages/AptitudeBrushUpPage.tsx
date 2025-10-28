
import React, { useState, useRef } from 'react';
import { DashboardNav } from '@layouts/DashboardNav';
import { toast } from 'sonner';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@components/ui/card";
import {
  Button
} from "@components/ui/button";
import {
  Input
} from "@components/ui/input";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@components/ui/accordion";
import {
  RotateCw,
  Lightbulb,
  BookOpen,
  Calculator,
  Code,
  Sparkles,
  ChevronDown
} from 'lucide-react';
import { generateAptitudeBrushUp } from '@/lib/gemini.sdk';

const AptitudeBrushUp = () => {
  const [topic, setTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [contentGenerated, setContentGenerated] = useState(false);
  const [theory, setTheory] = useState('');
  const [formulas, setFormulas] = useState('');
  const [examples, setExamples] = useState('');
  
  // Refs for each section to enable scrolling
  const theoryRef = useRef<HTMLDivElement>(null);
  const formulasRef = useRef<HTMLDivElement>(null);
  const examplesRef = useRef<HTMLDivElement>(null);

  const handleGenerateBrushUp = async () => {
    if (!topic) {
      toast.error('Please enter a topic for brush up');
      return;
    }

    setIsGenerating(true);
    setContentGenerated(false);
    setTheory('');
    setFormulas('');
    setExamples('');

    try {
      toast.info('Generating brush-up content...', {
        description: `Creating comprehensive review for ${topic}`
      });

      const result = await generateAptitudeBrushUp({ topic });
      
      // Process the content to format it properly
      setTheory(formatContent(result.theory));
      setFormulas(formatContent(result.formulas));
      setExamples(formatContent(result.examples));
      
      toast.success('Brush-up content generated!', {
        description: 'All sections have been populated with relevant information'
      });
      setContentGenerated(true);
    } catch (error) {
      console.error('Error generating brush-up content:', error);
      toast.error('Failed to generate content', {
        description: 'Please try again or try a different topic'
      });
    } finally {
      setIsGenerating(false);
    }
  };

  // Function to format the content by removing any markdown formatting and properly formatting sections
  const formatContent = (content: string): string => {
    // Remove any excessive asterisks for bold formatting
    let formatted = content.replace(/\*\*/g, '');
    return formatted;
  };

  // Function to scroll to a specific section
  const scrollToSection = (ref: React.RefObject<HTMLDivElement>) => {
    if (ref.current) {
      ref.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Extract examples from the examples text
  const parseExamples = () => {
    if (!examples) return [];
    
    const exampleBlocks: {title: string, problem: string, solution: string[]}[] = [];
    const exampleSections = examples.split('Example');
    
    for (let i = 1; i < exampleSections.length; i++) {
      const section = exampleSections[i];
      const titleMatch = section.match(/^\s*\d+:\s*(.*?)Problem:/);
      const title = titleMatch ? titleMatch[1].trim() : `Example ${i}`;
      
      const [problemPart, solutionPart] = section.split('Solution:');
      
      const problem = problemPart ? problemPart.replace(/^\s*\d+:\s*/, '').trim() : '';
      
      // Parse solution steps
      const solutionSteps = solutionPart
        ? solutionPart
            .split('\n')
            .filter(step => step.trim().length > 0)
            .map(step => step.trim().replace(/^\d+\.\s*/, ''))
        : [];
      
      exampleBlocks.push({
        title: `Example ${i}: ${title}`,
        problem,
        solution: solutionSteps
      });
    }
    
    return exampleBlocks;
  };

  // Function to format mathematical formulas with KaTeX
  const formatFormula = (formula: string): string => {
    try {
      let formatted = formula;
      
      // Remove HTML artifacts that might be in the response
      formatted = formatted.replace(/class="[^"]*">/g, '');
      formatted = formatted.replace(/<[^>]*>/g, '');
      
      // Auto-fix common formatting issues from Gemini
      // Fix fractions that are split across lines like "numerator\n5\n = result"
      formatted = formatted.replace(/(\d+(?:\s*[+\-×÷]\s*\d+)*)\s*\n\s*(\d+)\s*\n?\s*=\s*(\d+)/g, 
        '$\\frac{$1}{$2} = $3$');
      
      // Fix inline fractions like "a/b" to proper LaTeX
      formatted = formatted.replace(/(\w+|\d+)\s*\/\s*(\w+|\d+)/g, '\\frac{$1}{$2}');
      
      // Ensure mathematical expressions are wrapped in $ if they contain LaTeX commands
      if (formatted.includes('\\') && !formatted.includes('$')) {
        formatted = '$' + formatted + '$';
      }
      
      // First, handle display math $$ ... $$
      formatted = formatted.replace(/\$\$(.*?)\$\$/gs, (match, latex) => {
        try {
          return katex.renderToString(latex.trim(), { 
            displayMode: true, 
            throwOnError: false,
            trust: true
          });
        } catch (e) {
          console.error('KaTeX display math error:', e, 'LaTeX:', latex);
          return match;
        }
      });
      
      // Then handle inline math $ ... $
      formatted = formatted.replace(/\$([^$]+)\$/g, (match, latex) => {
        try {
          // Clean up the latex - remove extra spaces around operators
          const cleanLatex = latex
            .trim()
            .replace(/\s*=\s*/g, ' = ')
            .replace(/\s*\+\s*/g, ' + ')
            .replace(/\s*-\s*/g, ' - ')
            .replace(/\s*×\s*/g, ' \\times ')
            .replace(/\s*÷\s*/g, ' \\div ');
            
          return katex.renderToString(cleanLatex, { 
            displayMode: false, 
            throwOnError: false,
            trust: true,
            strict: false
          });
        } catch (e) {
          console.error('KaTeX inline math error:', e, 'LaTeX:', latex);
          return match;
        }
      });
      
      return formatted;
    } catch (error) {
      console.error('Error formatting formula:', error);
      return formula;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 to-indigo-950">
      <DashboardNav />
      
      <style>
        {`
          .katex { 
            font-size: 1.15rem;
          }
          .katex .base { 
            color: #4ade80 !important; 
          }
          .katex .mord { 
            color: #38bdf8 !important; 
          }
          .katex .mbin, .katex .mrel { 
            color: #fbbf24 !important; 
          }
          .katex .mop { 
            color: #f472b6 !important; 
          }
          .katex .mfrac { 
            color: #4ade80 !important; 
          }
          .katex .mfrac .frac-line {
            border-bottom-color: #4ade80 !important;
          }
          .katex .msupsub {
            color: #a78bfa !important;
          }
          .formula-line { 
            color: #e2e8f0;
            font-size: 1rem;
            line-height: 1.8;
          }
          .formula-line .katex-display {
            margin: 0.5rem 0;
          }
          .formula-line .katex-html {
            text-align: left;
          }
        `}
      </style>
      
      <div className="container max-w-6xl mx-auto pt-20 pb-16 px-4">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-[#9b87f5] to-[#7E69AB]">
            Aptitude Topic Brush-Up
          </h1>
          <p className="text-slate-300">
            Get comprehensive theory, formulas, and solved examples for any quantitative aptitude topic
          </p>
        </div>
        
        <Card className="bg-slate-900 border-slate-800 shadow-xl mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <Lightbulb className="h-5 w-5 text-amber-400" />
              Enter a Topic
            </CardTitle>
            <CardDescription className="text-slate-400">
              Provide a specific aptitude topic to generate study materials
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3">
              <div className="flex-1">
                <Input
                  placeholder="e.g., Probability, Permutations, Trigonometry"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="bg-slate-800 border-slate-700 text-white"
                />
              </div>
              <Button
                onClick={handleGenerateBrushUp}
                disabled={isGenerating || !topic}
                className="bg-indigo-600 hover:bg-indigo-700 text-white"
              >
                {isGenerating ? (
                  <>
                    <RotateCw className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Generate
                  </>
                )}
              </Button>
            </div>
            
            <div className="flex flex-wrap gap-2 mt-4">
              {["Probability", "Geometry", "Algebra", "Statistics", "Permutations"].map((suggestion) => (
                <Button 
                  key={suggestion} 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setTopic(suggestion)}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700"
                >
                  {suggestion}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
        
        {contentGenerated && (
          <div className="space-y-6">
            {/* Quick navigation buttons */}
            <div className="flex flex-wrap justify-center gap-4">
              <Button 
                onClick={() => scrollToSection(theoryRef)} 
                variant="outline"
                className="bg-slate-800 hover:bg-blue-950 text-blue-400 border-blue-900/50"
              >
                <BookOpen className="mr-2 h-4 w-4" />
                Theory
              </Button>
              <Button 
                onClick={() => scrollToSection(formulasRef)}
                variant="outline" 
                className="bg-slate-800 hover:bg-green-950 text-green-400 border-green-900/50"
              >
                <Calculator className="mr-2 h-4 w-4" />
                Formulas
              </Button>
              <Button 
                onClick={() => scrollToSection(examplesRef)}
                variant="outline" 
                className="bg-slate-800 hover:bg-purple-950 text-purple-400 border-purple-900/50"
              >
                <Code className="mr-2 h-4 w-4" />
                Examples
              </Button>
            </div>
            
            {/* Theory section */}
            <div ref={theoryRef}>
              <div className="h-1 bg-blue-600 rounded-full mb-1"></div>
              <Card className="bg-slate-900/90 border-slate-800 shadow-xl overflow-hidden">
                <CardHeader className="bg-slate-900 border-b border-slate-800">
                  <CardTitle className="flex items-center text-blue-400">
                    <BookOpen className="mr-2 h-5 w-5" />
                    Theory
                  </CardTitle>
                  <CardDescription className="text-slate-400">
                    Core concepts and principles of {topic}
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-4 max-h-[500px] overflow-y-auto scrollbar-thin scrollbar-thumb-blue-800 scrollbar-track-slate-900">
                  {theory.split('\n\n').map((paragraph, index) => (
                    <div key={index} className="mb-4">
                      {paragraph.startsWith('Key Concepts:') || paragraph.startsWith('Common Misconceptions:') ? (
                        <h3 className="text-blue-400 font-semibold text-lg mb-2">{paragraph.split(':')[0]}:</h3>
                      ) : paragraph.startsWith('Introduction to') ? (
                        <h3 className="text-blue-400 font-semibold text-lg mb-2">Introduction</h3>
                      ) : null}
                      
                      <p className="text-slate-300 leading-relaxed">
                        {paragraph.replace(/^(Key Concepts:|Common Misconceptions:|Introduction to [^:]+:)/, '')}
                      </p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
            
            {/* Formulas section */}
            <div ref={formulasRef}>
              <div className="h-1 bg-green-600 rounded-full mb-1"></div>
              <Card className="bg-slate-900/90 border-slate-800 shadow-xl overflow-hidden">
                <CardHeader className="bg-slate-900 border-b border-slate-800">
                  <CardTitle className="flex items-center text-green-400">
                    <Calculator className="mr-2 h-5 w-5" />
                    Formulas
                  </CardTitle>
                  <CardDescription className="text-slate-400">
                    Key equations and mathematical expressions for {topic}
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-4 max-h-[500px] overflow-y-auto scrollbar-thin scrollbar-thumb-green-800 scrollbar-track-slate-900">
                  <div className="formula-container space-y-3">
                    {formulas.split('\n').map((line, index) => {
                      if (!line.trim()) return null;
                      
                      // Check for section headers
                      if (line.includes(':') && !line.includes('$') && (line.startsWith('*') || line.match(/^[A-Z]/))) {
                        return (
                          <h3 key={index} className="text-green-400 font-semibold text-lg mb-2 mt-4">
                            {line.replace(/^\*\s*/, '')}
                          </h3>
                        );
                      }
                      
                      // Remove leading asterisk/bullet if present
                      const cleanLine = line.replace(/^\*\s*/, '');
                      
                      // Render formula line with KaTeX
                      return (
                        <div 
                          key={index} 
                          className="formula-line bg-slate-800/50 p-4 rounded-md border border-green-900/30 text-slate-200"
                          dangerouslySetInnerHTML={{ __html: formatFormula(cleanLine) }}
                        />
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
            
            {/* Examples section */}
            <div ref={examplesRef}>
              <div className="h-1 bg-purple-600 rounded-full mb-1"></div>
              <Card className="bg-slate-900/90 border-slate-800 shadow-xl overflow-hidden">
                <CardHeader className="bg-slate-900 border-b border-slate-800">
                  <CardTitle className="flex items-center text-purple-400">
                    <Code className="mr-2 h-5 w-5" />
                    Solved Examples
                  </CardTitle>
                  <CardDescription className="text-slate-400">
                    Step-by-step solutions to common {topic} problems
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-4 pb-2 max-h-[600px] overflow-y-auto scrollbar-thin scrollbar-thumb-purple-800 scrollbar-track-slate-900">
                  <Accordion type="single" collapsible className="w-full">
                    {parseExamples().map((example, index) => (
                      <AccordionItem 
                        key={index} 
                        value={`example-${index}`}
                        className="border-slate-800"
                      >
                        <AccordionTrigger className="text-purple-300 hover:text-purple-200 hover:no-underline">
                          <span>{example.title}</span>
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-4 pt-2">
                            <div className="bg-purple-950/30 p-4 rounded-md border border-purple-900/50">
                              <h4 className="text-purple-300 font-medium mb-2 flex items-center">
                                <Lightbulb className="h-4 w-4 mr-2" />
                                Problem:
                              </h4>
                              <p className="text-slate-300">{example.problem}</p>
                            </div>
                            
                            <div className="bg-slate-800/50 p-4 rounded-md border border-slate-700/50">
                              <h4 className="text-green-300 font-medium mb-2 flex items-center">
                                <Code className="h-4 w-4 mr-2" />
                                Solution:
                              </h4>
                              <ol className="list-decimal list-inside space-y-2 pl-2">
                                {example.solution.map((step, stepIndex) => (
                                  <li key={stepIndex} className="text-slate-300">
                                    <span dangerouslySetInnerHTML={{ __html: formatFormula(step) }} />
                                  </li>
                                ))}
                              </ol>
                            </div>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AptitudeBrushUp;
