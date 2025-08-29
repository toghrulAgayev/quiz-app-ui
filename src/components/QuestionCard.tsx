import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Question } from '@/types/quiz';

interface QuestionCardProps {
  question: Question;
  onAnswer: (answerId: number) => void;
  selectedAnswerId?: number;
}

const QuestionCard = ({ question, onAnswer, selectedAnswerId }: QuestionCardProps) => {
  const [hoveredAnswer, setHoveredAnswer] = useState<number | null>(null);

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-lg border-0" style={{ boxShadow: 'var(--quiz-card-shadow)' }}>
      <CardContent className="p-8">
        <h2 className="text-xl font-semibold text-foreground mb-6 leading-relaxed">
          {question.text}
        </h2>
        
        <div className="space-y-4">
          {question.answers.map((answer) => (
            <button
              key={answer.id}
              onClick={() => onAnswer(answer.id)}
              onMouseEnter={() => setHoveredAnswer(answer.id)}
              onMouseLeave={() => setHoveredAnswer(null)}
              className={`w-full p-4 text-left rounded-lg border-2 transition-all duration-300 ${
                selectedAnswerId === answer.id
                  ? 'border-primary bg-accent text-accent-foreground shadow-md'
                  : hoveredAnswer === answer.id
                  ? 'border-primary/50 bg-accent/50 text-accent-foreground shadow-sm'
                  : 'border-border bg-card text-card-foreground hover:border-primary/30'
              }`}
              style={{
                boxShadow: selectedAnswerId === answer.id || hoveredAnswer === answer.id
                  ? 'var(--quiz-hover-shadow)'
                  : undefined
              }}
            >
              <div className="flex items-center space-x-3">
                <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 ${
                  selectedAnswerId === answer.id
                    ? 'border-primary bg-primary'
                    : 'border-muted-foreground'
                }`}>
                  {selectedAnswerId === answer.id && (
                    <div className="w-full h-full rounded-full bg-primary-foreground scale-50" />
                  )}
                </div>
                <span className="text-base">{answer.text}</span>
              </div>
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default QuestionCard;