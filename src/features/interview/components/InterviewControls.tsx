
import React from 'react';
import { Button } from '@components/ui/button';
import { RecordingState } from '../types/index';
import { Camera, CameraOff, Mic, MicOff, Pause, Play, Square, Flag } from 'lucide-react';

interface InterviewControlsProps {
  recordingState: RecordingState;
  onStartRecording: () => void;
  onPauseRecording: () => void;
  onResumeRecording: () => void;
  onStopRecording: () => void;
  onSetupMedia: () => void;
  onEndInterview?: () => void;
  hasMediaStream: boolean;
  currentQuestion: number;
  totalQuestions: number;
  onNextQuestion: () => void;
  onPreviousQuestion: () => void;
  className?: string;
  showEndInterview?: boolean;
}

export const InterviewControls: React.FC<InterviewControlsProps> = ({
  recordingState,
  onStartRecording,
  onPauseRecording,
  onResumeRecording,
  onStopRecording,
  onSetupMedia,
  onEndInterview,
  hasMediaStream,
  currentQuestion,
  totalQuestions,
  onNextQuestion,
  onPreviousQuestion,
  className = '',
  showEndInterview = false
}) => {
  return (
    <div className={`flex flex-col space-y-4 ${className}`}>
      {/* Question navigation */}
      <div className="flex items-center justify-between bg-white dark:bg-gray-900 p-4 rounded-lg border-2 border-gray-200 dark:border-gray-800 shadow-md">
        <Button 
          variant="outline" 
          onClick={onPreviousQuestion} 
          disabled={currentQuestion <= 0 || recordingState === 'recording'}
          className="border-2 hover:bg-purple-50 dark:hover:bg-purple-900/20 hover:border-purple-300 dark:hover:border-purple-700 disabled:opacity-50"
        >
          Previous
        </Button>
        
        <span className="text-sm font-semibold text-gray-900 dark:text-white px-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
          Question {currentQuestion + 1} of {totalQuestions}
        </span>
        
        <Button 
          variant="outline" 
          onClick={onNextQuestion}
          disabled={currentQuestion >= totalQuestions - 1 || recordingState === 'recording'}
          className="border-2 hover:bg-purple-50 dark:hover:bg-purple-900/20 hover:border-purple-300 dark:hover:border-purple-700 disabled:opacity-50"
        >
          Next
        </Button>
      </div>
      
      {/* Media controls */}
      <div className="flex justify-center space-x-3">
        {!hasMediaStream && (
          <Button 
            onClick={onSetupMedia} 
            className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold px-6 py-6 text-base shadow-lg hover:shadow-xl transition-all duration-300 h-14"
            disabled={recordingState !== 'idle'}
          >
            <Camera className="mr-2 h-5 w-5" />
            Setup Camera
          </Button>
        )}
        
        {hasMediaStream && recordingState === 'preparing' && (
          <Button 
            onClick={onStartRecording} 
            className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold px-6 py-6 text-base shadow-lg hover:shadow-xl transition-all duration-300 h-14"
          >
            <Play className="mr-2 h-5 w-5" />
            Start Recording
          </Button>
        )}
        
        {recordingState === 'recording' && (
          <>
            <Button 
              onClick={onPauseRecording} 
              variant="outline"
              className="border-2 border-yellow-500 dark:border-yellow-600 hover:bg-yellow-50 dark:hover:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 font-semibold px-6 py-6 text-base shadow-lg h-14"
            >
              <Pause className="mr-2 h-5 w-5" />
              Pause
            </Button>
            
            <Button 
              onClick={onStopRecording} 
              className="bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-semibold px-6 py-6 text-base shadow-lg hover:shadow-xl transition-all duration-300 h-14"
            >
              <Square className="mr-2 h-5 w-5" />
              Stop Recording
            </Button>
          </>
        )}
        
        {recordingState === 'paused' && (
          <>
            <Button 
              onClick={onResumeRecording} 
              className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold px-6 py-6 text-base shadow-lg hover:shadow-xl transition-all duration-300 h-14"
            >
              <Play className="mr-2 h-5 w-5" />
              Resume
            </Button>
            
            <Button 
              onClick={onStopRecording} 
              className="bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-semibold px-6 py-6 text-base shadow-lg hover:shadow-xl transition-all duration-300 h-14"
            >
              <Square className="mr-2 h-5 w-5" />
              Stop Recording
            </Button>
          </>
        )}
        
        {recordingState === 'processing' && (
          <Button 
            disabled
            className="bg-gray-400 dark:bg-gray-600 text-white font-semibold px-6 py-6 text-base h-14 cursor-not-allowed"
          >
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
            Processing...
          </Button>
        )}
      </div>
      
      {/* Recording status */}
      {recordingState !== 'idle' && (
        <div className="flex justify-center items-center space-x-2 bg-white dark:bg-gray-900 p-3 rounded-lg border-2 border-gray-200 dark:border-gray-800 shadow-md">
          {recordingState === 'recording' && (
            <>
              <div className="h-3 w-3 rounded-full bg-red-500 animate-pulse" />
              <span className="text-sm font-semibold text-gray-900 dark:text-white">Recording in Progress</span>
            </>
          )}
          
          {recordingState === 'paused' && (
            <>
              <div className="h-3 w-3 rounded-full bg-yellow-500" />
              <span className="text-sm font-semibold text-gray-900 dark:text-white">Recording Paused</span>
            </>
          )}
          
          {recordingState === 'processing' && (
            <>
              <div className="h-3 w-3 rounded-full bg-blue-500 animate-pulse" />
              <span className="text-sm font-semibold text-gray-900 dark:text-white">Processing Your Answer</span>
            </>
          )}
          
          {recordingState === 'preparing' && (
            <>
              <div className="h-3 w-3 rounded-full bg-green-500" />
              <span className="text-sm font-semibold text-gray-900 dark:text-white">Ready to Record</span>
            </>
          )}
          
          {recordingState === 'reviewing' && (
            <>
              <div className="h-3 w-3 rounded-full bg-purple-500" />
              <span className="text-sm font-semibold text-gray-900 dark:text-white">Review Mode</span>
            </>
          )}
        </div>
      )}
      
      {/* End Interview Button - Show when on last question and has answered questions */}
      {showEndInterview && onEndInterview && (
        <Button 
          onClick={onEndInterview}
          disabled={recordingState === 'recording' || recordingState === 'processing'}
          className="w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white font-semibold py-6 text-base shadow-lg hover:shadow-xl transition-all duration-300"
        >
          <Flag className="mr-2 h-5 w-5" />
          End Interview & View Summary
        </Button>
      )}
    </div>
  );
};

export default InterviewControls;
