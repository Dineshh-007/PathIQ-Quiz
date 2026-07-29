import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '../../components/ui/button';
import { useAntiCheat } from '../../hooks/useAntiCheat';
import { useSocketStore } from '../../store/socketStore';
import { useAuthStore } from '../../store/authStore';
import { AlertTriangle, Clock, Maximize, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { cn } from '../../utils/cn';

// Mock data for UI development
const MOCK_QUESTIONS = [
  { id: '1', text: 'What is the capital of France?', type: 'MCQ', options: [{ id: 'a', text: 'Paris' }, { id: 'b', text: 'London' }] },
  { id: '2', text: 'Define Polymorphism in OOP.', type: 'PARAGRAPH' },
  { id: '3', text: '2 + 2 = ?', type: 'MCQ', options: [{ id: 'c', text: '3' }, { id: 'd', text: '4' }] }
];

export default function QuizActive() {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [timeLeft, setTimeLeft] = useState(3600); // 1 hour in seconds
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAutoSubmit = () => {
    submitQuiz();
  };

  const { warnings, isFullscreen, requestFullscreen } = useAntiCheat({
    maxWarnings: 3,
    attemptId: 'temp_attempt_id',
    onAutoSubmit: handleAutoSubmit,
  });

  const { connect, disconnect } = useSocketStore();
  const token = useAuthStore(state => state.token);

  useEffect(() => {
    if (token) {
      connect(token);
    }
    return () => {
      disconnect();
    };
  }, [token, connect, disconnect]);

  // Timer effect
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h > 0 ? h + ':' : ''}${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleAnswerChange = (questionId: string, answer: any) => {
    setAnswers(prev => {
      const updated = { ...prev, [questionId]: answer };
      // TODO: API call to auto-save answer
      console.log('Auto-saving answer:', updated);
      return updated;
    });
  };

  const submitQuiz = async () => {
    setIsSubmitting(true);
    // TODO: API call to submit quiz
    setTimeout(() => {
      alert('Quiz Submitted successfully!');
      navigate('/student/dashboard');
    }, 1000);
  };

  if (!isFullscreen) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <div className="glass max-w-md w-full p-8 rounded-2xl text-center space-y-6">
          <div className="w-16 h-16 bg-destructive/10 text-destructive rounded-full flex items-center justify-center mx-auto">
            <Maximize className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Fullscreen Required</h2>
            <p className="text-muted-foreground mt-2">
              This quiz requires fullscreen mode to prevent cheating. Exiting fullscreen will result in a warning.
            </p>
          </div>
          {warnings > 0 && (
            <p className="text-destructive font-medium">
              Warning {warnings}/3: Do not exit fullscreen.
            </p>
          )}
          <Button onClick={requestFullscreen} className="w-full h-12 text-lg">
            Enter Fullscreen & Continue
          </Button>
        </div>
      </div>
    );
  }

  const currentQuestion = MOCK_QUESTIONS[currentQuestionIdx];

  return (
    <div className="min-h-screen bg-background flex flex-col select-none">
      {/* Quiz Header */}
      <header className="h-16 border-b border-border bg-card flex items-center justify-between px-6 shrink-0">
        <div>
          <h1 className="font-bold text-lg">Midterm Exam - CS101</h1>
          <p className="text-xs text-muted-foreground">ID: {quizId}</p>
        </div>
        
        <div className="flex items-center gap-6">
          {warnings > 0 && (
            <div className="flex items-center gap-2 text-destructive bg-destructive/10 px-3 py-1.5 rounded-full text-sm font-medium">
              <AlertTriangle className="w-4 h-4" />
              Warnings: {warnings}/3
            </div>
          )}
          <div className="flex items-center gap-2 font-mono text-xl font-bold bg-primary/10 text-primary px-4 py-2 rounded-lg border border-primary/20">
            <Clock className="w-5 h-5" />
            {formatTime(timeLeft)}
          </div>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Main Content */}
        <main className="flex-1 flex flex-col border-r border-border overflow-y-auto">
          <div className="flex-1 p-8 max-w-4xl mx-auto w-full">
            <div className="mb-6 flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                Question {currentQuestionIdx + 1} of {MOCK_QUESTIONS.length}
              </span>
              <span className="text-sm font-medium bg-secondary text-secondary-foreground px-2 py-1 rounded">
                {currentQuestion.type}
              </span>
            </div>

            <div className="prose prose-slate dark:prose-invert max-w-none mb-8">
              <h2 className="text-xl font-medium leading-relaxed">
                {currentQuestion.text}
              </h2>
            </div>

            <div className="space-y-4">
              {currentQuestion.type === 'MCQ' && currentQuestion.options?.map((opt) => (
                <label
                  key={opt.id}
                  className={cn(
                    "flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all",
                    answers[currentQuestion.id] === opt.id 
                      ? "border-primary bg-primary/5" 
                      : "border-border hover:border-primary/50 hover:bg-accent/50"
                  )}
                >
                  <input
                    type="radio"
                    name={currentQuestion.id}
                    value={opt.id}
                    checked={answers[currentQuestion.id] === opt.id}
                    onChange={() => handleAnswerChange(currentQuestion.id, opt.id)}
                    className="w-5 h-5 text-primary focus:ring-primary"
                  />
                  <span className="text-lg">{opt.text}</span>
                </label>
              ))}

              {currentQuestion.type === 'PARAGRAPH' && (
                <textarea
                  className="w-full h-48 p-4 rounded-xl border border-input bg-background focus:ring-2 focus:ring-primary resize-none"
                  placeholder="Type your answer here..."
                  value={answers[currentQuestion.id] || ''}
                  onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
                />
              )}
            </div>
          </div>

          {/* Footer Controls */}
          <footer className="h-20 border-t border-border bg-card/50 flex items-center justify-between px-8">
            <Button 
              variant="outline" 
              onClick={() => setCurrentQuestionIdx(p => Math.max(0, p - 1))}
              disabled={currentQuestionIdx === 0}
              className="gap-2"
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </Button>

            {currentQuestionIdx === MOCK_QUESTIONS.length - 1 ? (
              <Button onClick={submitQuiz} disabled={isSubmitting} className="gap-2 px-8">
                <Check className="w-4 h-4" />
                {isSubmitting ? 'Submitting...' : 'Submit Quiz'}
              </Button>
            ) : (
              <Button 
                onClick={() => setCurrentQuestionIdx(p => Math.min(MOCK_QUESTIONS.length - 1, p + 1))}
                className="gap-2"
              >
                Next <ChevronRight className="w-4 h-4" />
              </Button>
            )}
          </footer>
        </main>

        {/* Question Palette Sidebar */}
        <aside className="w-80 bg-card p-6 flex flex-col">
          <h3 className="font-semibold mb-4">Question Palette</h3>
          <div className="grid grid-cols-5 gap-2">
            {MOCK_QUESTIONS.map((q, idx) => {
              const isAnswered = answers[q.id] !== undefined && answers[q.id] !== '';
              const isCurrent = idx === currentQuestionIdx;
              
              return (
                <button
                  key={q.id}
                  onClick={() => setCurrentQuestionIdx(idx)}
                  className={cn(
                    "h-10 rounded-lg text-sm font-medium flex items-center justify-center border transition-all",
                    isCurrent ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : "",
                    isAnswered 
                      ? "bg-primary text-primary-foreground border-primary" 
                      : "bg-background border-border hover:bg-accent"
                  )}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
          
          <div className="mt-8 space-y-3 text-sm">
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 rounded bg-primary border-primary flex-shrink-0" />
              <span className="text-muted-foreground">Answered</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 rounded bg-background border border-border flex-shrink-0" />
              <span className="text-muted-foreground">Not Answered</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
