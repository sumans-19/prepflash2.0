import React, { useState } from 'react';
import { FlashCard as FlashCardType } from '@/core/types';
import { Code } from 'lucide-react';

interface FlashCardProps {
  card: FlashCardType;
  isActive: boolean;
}

const FlashCard: React.FC<FlashCardProps> = ({ card, isActive }) => {
  return (
    <div 
      className={`
        w-full rounded-xl border border-border bg-card p-6 md:p-8
        transition-all duration-500 shadow-lg
        ${isActive ? 'opacity-100' : 'opacity-0 pointer-events-none'}
      `}
    >
      <div className="mb-4 pb-4 border-b border-border">
        <h3 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent break-words">
          {card.topic}
        </h3>
      </div>
      
      <div className="prose prose-sm md:prose-base max-w-none dark:prose-invert">
        <div className="text-foreground leading-relaxed whitespace-pre-wrap break-words">
          {card.content}
        </div>
        
        {card.codeExample && (
          <div className="mt-4 rounded-md bg-muted p-4 overflow-x-auto relative border border-border">
            <div className="absolute top-3 right-3 text-muted-foreground">
              <Code size={16} />
            </div>
            <pre className="text-sm font-mono whitespace-pre-wrap break-all pr-8">{card.codeExample}</pre>
          </div>
        )}
      </div>
    </div>
  );
};

export default FlashCard;