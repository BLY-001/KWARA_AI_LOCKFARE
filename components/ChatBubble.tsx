'use client';

import React, { useState, useEffect } from 'react';

interface ChatBubbleProps {
  speaker: 'Rider' | 'Driver';
  message: string;
  timestamp?: string;
  isLoading?: boolean;
  onMessageUpdate?: (newMessage: string) => void;
}

export default function ChatBubble({ 
  speaker, 
  message, 
  timestamp, 
  isLoading = false,
  onMessageUpdate
}: ChatBubbleProps) {
  const isRider = speaker === 'Rider';
  const [displayMessage, setDisplayMessage] = useState<string>(message);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  // Fetch AI-generated driver message
  useEffect(() => {
    if (speaker === 'Driver' && message.startsWith('I ') && !isLoading) {
      // This looks like a driver action message, enhance it with AI
      const generateDriverMessage = async () => {
        setIsGenerating(true);
        try {
          // Extract action and amount from the message
          let action = '';
          let amount = 0;
          
          if (message.includes('accept')) {
            action = 'accept';
            const match = message.match(/₦(\d+)/);
            if (match) amount = parseInt(match[1]);
          } else if (message.includes('too low')) {
            action = 'reject';
            const match = message.match(/₦(\d+)/);
            if (match) amount = parseInt(match[1]);
          } else if (message.includes('can do')) {
            action = 'counter';
            const match = message.match(/₦(\d+)/);
            if (match) amount = parseInt(match[1]);
          }
          
          if (action && amount > 0) {
            const response = await fetch('/api/wording', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                type: 'driver',
                facts: {
                  action,
                  amount
                }
              })
            });
            
            if (response.ok) {
              const data = await response.json();
              setDisplayMessage(data.text);
              if (onMessageUpdate) {
                onMessageUpdate(data.text);
              }
            }
          }
        } catch (error) {
          console.error('Failed to fetch AI driver message:', error);
          // Keep the original message if AI fails
        } finally {
          setIsGenerating(false);
        }
      };

      // Only enhance if it's a template message
      if (message.includes('₦') && !message.includes('Words by AI')) {
        generateDriverMessage();
      } else {
        setIsGenerating(false);
      }
    }
  }, [speaker, message, isLoading, onMessageUpdate]);

  if (isLoading) {
    return (
      <div className={`flex ${isRider ? 'justify-end' : 'justify-start'} mb-4`}>
        <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
          isRider 
            ? 'bg-primary text-white rounded-br-none' 
            : 'bg-surface border border-muted rounded-bl-none'
        }`}>
          <div className="flex space-x-1">
            <div className="w-2 h-2 bg-current rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex ${isRider ? 'justify-end' : 'justify-start'} mb-4`}>
      <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
        isRider 
          ? 'bg-primary text-white rounded-br-none' 
          : 'bg-surface border border-muted rounded-bl-none'
      }`}>
        <div className="text-sm">
          {isGenerating ? 'Generating response...' : displayMessage}
          {!isRider && !isGenerating && (
            <span className="text-xs text-muted ml-2">Words by AI</span>
          )}
        </div>
        {timestamp && (
          <div className={`text-xs mt-1 ${isRider ? 'text-primary-200' : 'text-muted'}`}>
            {timestamp}
          </div>
        )}
      </div>
    </div>
  );
}