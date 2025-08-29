import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PersonalityTestResult } from '@/types/quiz';
import { CheckCircle, RotateCcw } from 'lucide-react';

interface PersonalityResultProps {
  result: PersonalityTestResult;
  onRestart: () => void;
}

const PersonalityResult = ({ result, onRestart }: PersonalityResultProps) => {
  const isIntrovert = result.personalityTrait === 'Introvert';
  
  const getPersonalityInfo = () => {
    if (isIntrovert) {
      return {
        title: '🧘 You are an Introvert',
        description: 'You tend to be more reserved, thoughtful, and energized by solitude. You prefer deep conversations over small talk and often think before speaking.',
        gradient: 'var(--introvert-gradient)',
        traits: [
          'Prefer quiet environments',
          'Think before speaking',
          'Deep, meaningful relationships',
          'Independent and self-sufficient',
          'Good listener and observer'
        ]
      };
    } else {
      return {
        title: '🌟 You are an Extrovert',
        description: 'You tend to be outgoing, energetic, and thrive in social situations. You gain energy from being around others and enjoy being the center of attention.',
        gradient: 'var(--extrovert-gradient)',
        traits: [
          'Energized by social interaction',
          'Think out loud',
          'Wide circle of friends',
          'Comfortable being center of attention',
          'Express emotions openly'
        ]
      };
    }
  };

  const personalityInfo = getPersonalityInfo();

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {/* Success indicator */}
      <div className="flex items-center justify-center mb-8">
        <div className="flex items-center space-x-2 bg-quiz-success-bg text-quiz-success px-4 py-2 rounded-full">
          <CheckCircle className="w-5 h-5" />
          <span className="font-medium">Quiz Complete!</span>
        </div>
      </div>

      {/* Result card */}
      <Card className="border-0 overflow-hidden" style={{ boxShadow: 'var(--quiz-hover-shadow)' }}>
        <div 
          className="h-2 w-full"
          style={{ background: personalityInfo.gradient }}
        />
        <CardContent className="p-8">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              {personalityInfo.title}
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              {personalityInfo.description}
            </p>
          </div>

          <div className="bg-secondary/50 rounded-lg p-6 mb-6">
            <h3 className="font-semibold text-foreground mb-4">Key Traits:</h3>
            <ul className="space-y-2">
              {personalityInfo.traits.map((trait, index) => (
                <li key={index} className="flex items-center space-x-2 text-muted-foreground">
                  <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0" />
                  <span>{trait}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="text-center text-sm text-muted-foreground mb-6">
            Your score: {result.score > 0 ? '+' : ''}{result.score}
          </div>

          <div className="flex justify-center">
            <Button
              onClick={onRestart}
              variant="outline"
              className="flex items-center space-x-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Take Quiz Again</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PersonalityResult;