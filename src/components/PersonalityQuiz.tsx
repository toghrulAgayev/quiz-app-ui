import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Brain } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import QuizProgress from './QuizProgress';
import QuestionCard from './QuestionCard';
import PersonalityResult from './PersonalityResult';
import { Question, PersonalityTestRequest, PersonalityTestResult } from '@/types/quiz';

// Define both HTTP and HTTPS URLs
const HTTP_URL = 'http://localhost:5220';
const HTTPS_URL = 'https://localhost:44316';

// Utility function to fetch with automatic fallback to HTTPS if HTTP fails
async function fetchWithFallback(endpoint: string, options?: RequestInit): Promise<Response> {
  try {
    // Try HTTP first
    const httpResponse = await fetch(`${HTTP_URL}${endpoint}`, options);
    return httpResponse;
  } catch (error) {
    console.log('HTTP request failed, trying HTTPS...', error);
    // If HTTP fails, try HTTPS
    return fetch(`${HTTPS_URL}${endpoint}`, options);
  }
}

const PersonalityQuiz = () => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [questionId: number]: number }>({});
  const [email, setEmail] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [quizStarted, setQuizStarted] = useState(false);
  const { toast } = useToast();

  // Fetch questions
  const { data: questions, isLoading: questionsLoading, error: questionsError } = useQuery({
    queryKey: ['questions'],
    queryFn: async (): Promise<Question[]> => {
      const response = await fetchWithFallback('/api/questions');
      if (!response.ok) {
        throw new Error('Failed to fetch questions');
      }
      return response.json();
    },
    enabled: quizStarted
  });

  // Submit quiz mutation
  const submitQuizMutation = useMutation({
    mutationFn: async (data: PersonalityTestRequest): Promise<PersonalityTestResult> => {
      const response = await fetchWithFallback('/api/personality-quiz', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        throw new Error('Failed to submit quiz');
      }
      return response.json();
    },
    onSuccess: () => {
      setShowResult(true);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to submit quiz. Please try again.",
        variant: "destructive",
      });
      console.error('Quiz submission error:', error);
    }
  });

  const handleAnswer = (answerId: number) => {
    if (!questions) return;
    
    const currentQuestion = questions[currentQuestionIndex];
    setSelectedAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: answerId
    }));
  };

  const handleNext = () => {
    if (!questions) return;
    
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleSubmit = () => {
    if (!questions) return;
    
    const selectedAnswerIds = Object.values(selectedAnswers);
    submitQuizMutation.mutate({
      email: email.trim() || undefined,
      selectedAnswerIds
    });
  };

  const handleRestart = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setEmail('');
    setShowResult(false);
    setQuizStarted(false);
  };

  const isCurrentQuestionAnswered = questions && selectedAnswers[questions[currentQuestionIndex]?.id];
  const allQuestionsAnswered = questions && Object.keys(selectedAnswers).length === questions.length;

  // Loading state
  if (questionsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">Loading questions...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (questionsError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <p className="text-destructive mb-4">Failed to load quiz questions</p>
            <Button onClick={() => window.location.reload()}>
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show result
  if (showResult && submitQuizMutation.data) {
    return (
      <div className="min-h-screen bg-background p-4 py-12">
        <PersonalityResult
          result={submitQuizMutation.data}
          onRestart={handleRestart}
        />
      </div>
    );
  }

  // Quiz start screen
  if (!quizStarted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-lg border-0" style={{ boxShadow: 'var(--quiz-card-shadow)' }}>
          <CardHeader className="text-center pb-4">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center" style={{ background: 'var(--quiz-gradient)' }}>
              <Brain className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold">Personality Quiz</CardTitle>
            <p className="text-muted-foreground">
              Discover if you're an introvert or extrovert based on your responses to various scenarios.
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium">
                Email (Optional)
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                We'll save your results if you provide an email
              </p>
            </div>
            <Button
              onClick={() => setQuizStarted(true)}
              className="w-full"
              style={{ background: 'var(--quiz-gradient)' }}
            >
              Start Quiz
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Quiz in progress
  if (!questions || questions.length === 0) return null;

  const currentQuestion = questions[currentQuestionIndex];

  return (
    <div className="min-h-screen bg-background p-4 py-12">
      <div className="max-w-4xl mx-auto">
        <QuizProgress
          current={currentQuestionIndex + 1}
          total={questions.length}
        />

        <QuestionCard
          question={currentQuestion}
          onAnswer={handleAnswer}
          selectedAnswerId={selectedAnswers[currentQuestion.id]}
        />

        <div className="flex justify-between items-center mt-8 max-w-2xl mx-auto">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentQuestionIndex === 0}
          >
            Previous
          </Button>

          <div className="flex space-x-4">
            {currentQuestionIndex === questions.length - 1 ? (
              <Button
                onClick={handleSubmit}
                disabled={!allQuestionsAnswered || submitQuizMutation.isPending}
                style={{ background: allQuestionsAnswered ? 'var(--quiz-gradient)' : undefined }}
              >
                {submitQuizMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Submitting...
                  </>
                ) : (
                  'Get Results'
                )}
              </Button>
            ) : (
              <Button
                onClick={handleNext}
                disabled={!isCurrentQuestionAnswered}
                style={{ background: isCurrentQuestionAnswered ? 'var(--quiz-gradient)' : undefined }}
              >
                Next
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PersonalityQuiz;