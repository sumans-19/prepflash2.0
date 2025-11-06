import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MessageSquare, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { FlashCard as FlashCardType } from '@/core/types';
import FlashCard from './FlashCard';
import AIChat from './AIChat';
import GeminiService from '@services/GeminiService3';
import { jobRoles } from '@/data/jobRoles';
import { DashboardNav } from '@layouts/DashboardNav';

const FlashCardPage: React.FC = () => {
    const { roleId } = useParams<{ roleId: string }>();
    const navigate = useNavigate();
    const [cards, setCards] = useState<FlashCardType[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [currentCardIndex, setCurrentCardIndex] = useState(0);
    const [touchStartY, setTouchStartY] = useState<number | null>(null);
    const [touchEndY, setTouchEndY] = useState<number | null>(null);
    const cardContainerRef = useRef<HTMLDivElement>(null);

    const selectedRole = jobRoles.find(role => role.id === roleId);
    
    // Get concept from URL query parameter
    const searchParams = new URLSearchParams(window.location.search);
    const selectedConcept = searchParams.get('concept');

    useEffect(() => {
        const loadCards = async () => {
            if (!roleId) return;

            try {
                setLoading(true);
                setError(null);
                
                // If a concept is selected, generate concept-specific flashcards
                let conceptPrompt = undefined;
                if (selectedConcept) {
                    conceptPrompt = `Generate 10 flashcards specifically about "${selectedConcept}" for a ${roleId} role. Focus only on this concept with detailed explanations and examples.
                    
                    IMPORTANT: Return ONLY a valid JSON array. Do not include any text before or after the JSON. Do not use markdown code fences.
                    Format: [{"id": "1", "topic": "...", "content": "...", "codeExample": "..."}]
                    
                    Return only a JSON array with objects containing id, topic, content, and optional codeExample fields.`;
                }
                
                const fetchedCards = await GeminiService.getFlashCards(roleId, 10, conceptPrompt);
                setCards(fetchedCards);
            } catch (error) {
                console.error('Error loading flash cards:', error);
                setError(
                    error instanceof Error
                        ? error.message
                        : 'Failed to load flash cards. Please check your internet connection and try again.'
                );
            } finally {
                setLoading(false);
            }
        };

        loadCards();
    }, [roleId, selectedConcept]);

    const nextCard = () => {
        if (currentCardIndex < cards.length - 1) {
            setCurrentCardIndex(prev => prev + 1);
        }
    };

    const prevCard = () => {
        if (currentCardIndex > 0) {
            setCurrentCardIndex(prev => prev - 1);
        }
    };

    const handleTouchStart = (e: React.TouchEvent) => {
        setTouchStartY(e.targetTouches[0].clientY);
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        setTouchEndY(e.targetTouches[0].clientY);
    };

    const handleTouchEnd = () => {
        if (!touchStartY || !touchEndY) return;

        const distance = touchStartY - touchEndY;
        const minSwipeDistance = 50;

        if (Math.abs(distance) < minSwipeDistance) return;

        if (distance > 0) {
            // Swipe up for next card
            nextCard();
        } else {
            // Swipe down for previous card
            prevCard();
        }

        setTouchStartY(null);
        setTouchEndY(null);
    };

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                e.preventDefault();

                if (e.key === 'ArrowUp') {
                    // Up arrow for next card
                    nextCard();
                } else {
                    // Down arrow for previous card
                    prevCard();
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [currentCardIndex, cards.length]);

    const handleRetry = async () => {
        setLoading(true);
        setError(null);
        try {
            const fetchedCards = await GeminiService.getFlashCards(roleId || '', 10);
            setCards(fetchedCards);
        } catch (error) {
            console.error('Error retrying flash cards:', error);
            setError(
                error instanceof Error
                    ? error.message
                    : 'Failed to load flash cards. Please check your internet connection and try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    const progress = cards.length ? ((currentCardIndex + 1) / cards.length) * 100 : 0;

    return (
        <>
            <div className="min-h-screen bg-gradient-to-br from-background via-muted to-background dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
                <DashboardNav />
                <div className="container mx-auto px-4 pt-24 pb-12 max-w-7xl">
                    <button
                        onClick={() => navigate(`/prep-options/${roleId}`)}
                        className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8"
                    >
                        <ArrowLeft size={16} />
                        Back to Preparation Options
                    </button>

                    <div className="text-center mb-10">
                        <h1 className="text-3xl font-bold mb-4 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                            {selectedConcept 
                                ? `${selectedConcept} - ${selectedRole?.name}` 
                                : `${selectedRole?.name} Flash Cards`}
                        </h1>
                        <div className="flex flex-col items-center gap-2 mb-4">
                            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
                                <span className="text-sm font-medium text-primary">
                                    📚 Role-Specific Content for {selectedRole?.name}
                                </span>
                            </div>
                            {selectedConcept && (
                                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/10 border border-secondary/20">
                                    <span className="text-sm font-medium text-secondary">
                                        🎯 Focused on: {selectedConcept}
                                    </span>
                                </div>
                            )}
                        </div>
                        <p className="text-muted-foreground max-w-2xl mx-auto">
                            Use <kbd className="px-2 py-1 text-xs font-semibold text-gray-800 bg-gray-100 dark:bg-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded">↑</kbd> <kbd className="px-2 py-1 text-xs font-semibold text-gray-800 bg-gray-100 dark:bg-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded">↓</kbd> arrow keys, buttons, or swipe to navigate between cards.
                        </p>
                    </div>

                    <div className="flex flex-col lg:flex-row gap-6 items-start">
                        {/* Main content - Flash Cards */}
                        <div className="w-full lg:flex-1 lg:max-w-3xl">
                            {loading ? (
                                <div className="w-full h-64 rounded-xl border border-border bg-card flex items-center justify-center">
                                    <div className="flex flex-col items-center gap-4">
                                        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                                        <p className="text-muted-foreground">Loading flash cards...</p>
                                    </div>
                                </div>
                            ) : error ? (
                                <div className="w-full p-6 rounded-xl border border-destructive/20 bg-destructive/10 text-destructive">
                                    <p className="font-medium mb-2">Error</p>
                                    <p className="break-words">{error}</p>
                                    <button
                                        onClick={handleRetry}
                                        className="mt-4 px-4 py-2 rounded-lg bg-destructive text-destructive-foreground hover:bg-destructive/90 transition-colors"
                                    >
                                        Try Again
                                    </button>
                                </div>
                            ) : cards.length > 0 ? (
                                <div className="relative">
                                    {/* Progress bar */}
                                    <div className="mb-6 sticky top-20 z-10 bg-background/80 backdrop-blur-sm p-4 rounded-lg">
                                        <div className="h-1 w-full bg-muted rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-primary transition-all duration-300 ease-out"
                                                style={{ width: `${progress}%` }}
                                            />
                                        </div>
                                        <div className="flex justify-between mt-2 text-sm text-muted-foreground">
                                            <span>Card {currentCardIndex + 1} of {cards.length}</span>
                                            <span>{Math.round(progress)}% Complete</span>
                                        </div>
                                    </div>

                                    {/* Cards container */}
                                    <div
                                        ref={cardContainerRef}
                                        className="relative mb-6"
                                        style={{ minHeight: '400px' }}
                                        onTouchStart={handleTouchStart}
                                        onTouchMove={handleTouchMove}
                                        onTouchEnd={handleTouchEnd}
                                    >
                                        {cards.map((card, index) => (
                                            <div
                                                key={card.id}
                                                className={`
                                                    transition-all duration-300
                                                    ${index === currentCardIndex
                                                        ? 'opacity-100 relative'
                                                        : 'opacity-0 absolute top-0 left-0 w-full pointer-events-none'
                                                    }
                                                `}
                                            >
                                                <FlashCard
                                                    card={card}
                                                    isActive={index === currentCardIndex}
                                                />
                                            </div>
                                        ))}
                                    </div>

                                    {/* Navigation Buttons */}
                                    <div className="flex items-center justify-center gap-4 relative z-10">
                                        <button
                                            onClick={prevCard}
                                            disabled={currentCardIndex === 0}
                                            className="flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-md hover:shadow-lg"
                                        >
                                            <ChevronLeft size={20} />
                                            <span className="font-medium">Previous</span>
                                        </button>
                                        <button
                                            onClick={nextCard}
                                            disabled={currentCardIndex === cards.length - 1}
                                            className="flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-md hover:shadow-lg"
                                        >
                                            <span className="font-medium">Next</span>
                                            <ChevronRight size={20} />
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="w-full h-64 rounded-xl border border-border bg-card flex items-center justify-center">
                                    <p className="text-muted-foreground">No flash cards available for this role.</p>
                                </div>
                            )}
                        </div>

                        {/* AI Chat Panel - Always visible on desktop */}
                        <div className="hidden lg:block w-full lg:w-[380px] flex-shrink-0">
                            <div className="sticky top-28 bg-background border border-border rounded-lg overflow-hidden h-[600px]">
                                <AIChat jobRoleId={roleId || ''} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Mobile AI Chat Panel */}
                <div className="lg:hidden fixed bottom-0 left-0 right-0 z-20 bg-background border-t border-border rounded-t-xl shadow-lg">
                    <div className="p-3 border-b border-border">
                        <h2 className="font-semibold flex items-center justify-center gap-2">
                            <MessageSquare size={18} />
                            AI Assistant
                        </h2>
                    </div>
                    <div className="h-[400px]">
                        <AIChat jobRoleId={roleId || ''} />
                    </div>
                </div>
            </div>
        </>
    );
};

export default FlashCardPage;