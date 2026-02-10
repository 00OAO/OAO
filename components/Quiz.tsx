
import React, { useState } from 'react';
import { QuizQuestion } from '../types';

interface QuizProps {
  questions: QuizQuestion[];
  onFinish: (results: { vocabId: string, isCorrect: boolean }[]) => void;
  onQuit: () => void;
}

const Quiz: React.FC<QuizProps> = ({ questions, onFinish, onQuit }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [history, setHistory] = useState<{ vocabId: string, isCorrect: boolean }[]>([]);

  const currentQuestion = questions[currentIndex];

  const handleSelect = (idx: number) => {
    if (isAnswered) return;
    setSelectedOption(idx);
    setIsAnswered(true);
    
    const isCorrect = idx === currentQuestion.correctIndex;
    setHistory(prev => [...prev, { vocabId: currentQuestion.vocabId, isCorrect }]);
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      onFinish(history);
    }
  };

  const progress = ((currentIndex + 1) / questions.length) * 100;

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fadeIn pb-20">
      <div className="flex justify-between items-center text-sm font-bold text-gray-700">
        <button onClick={onQuit} className="hover:text-red-600 transition-colors flex items-center gap-1">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
          退出測驗
        </button>
        <span>第 {currentIndex + 1} 題 / 共 {questions.length} 題</span>
      </div>

      <div className="w-full bg-gray-200 h-3 rounded-full overflow-hidden border border-gray-300">
        <div 
          className="bg-indigo-600 h-full transition-all duration-500" 
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="bg-white rounded-3xl shadow-md border border-gray-200 p-8 space-y-8">
        <div className="space-y-4">
          <p className="text-2xl font-bold text-gray-900 leading-relaxed text-center">
            {currentQuestion.sentence.split('______').map((part, i, arr) => (
              <React.Fragment key={i}>
                {part}
                {i < arr.length - 1 && (
                  <span className="inline-block w-24 border-b-4 border-indigo-400 mx-2 text-indigo-700 text-center font-black">
                    {isAnswered ? currentQuestion.options[currentQuestion.correctIndex].text : '____'}
                  </span>
                )}
              </React.Fragment>
            ))}
          </p>
          {isAnswered && (
            <p className="text-base text-center text-gray-700 font-medium italic bg-gray-50 py-2 rounded-lg">
              {currentQuestion.sentenceTranslation}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {currentQuestion.options.map((opt, idx) => {
            const isCorrect = idx === currentQuestion.correctIndex;
            const isSelected = selectedOption === idx;
            
            let btnClass = "text-left p-4 rounded-xl border-2 transition-all text-black font-bold flex items-center gap-3 ";
            if (!isAnswered) {
              btnClass += "border-gray-200 hover:border-indigo-500 hover:bg-indigo-50 shadow-sm";
            } else {
              if (isCorrect) btnClass += "bg-emerald-100 border-emerald-600 text-emerald-900";
              else if (isSelected) btnClass += "bg-red-100 border-red-600 text-red-900";
              else btnClass += "border-gray-100 opacity-40 grayscale";
            }

            return (
              <button
                key={idx}
                onClick={() => handleSelect(idx)}
                disabled={isAnswered}
                className={btnClass}
              >
                <span className="w-8 h-8 flex-shrink-0 flex items-center justify-center rounded-full bg-gray-100 text-sm font-black border border-gray-300">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="text-lg">{opt.text}</span>
              </button>
            );
          })}
          <button
            onClick={() => handleSelect(-1)}
            disabled={isAnswered}
            className={`sm:col-span-2 p-4 rounded-xl border-2 transition-all font-bold text-lg ${
              isAnswered && selectedOption === -1 
                ? "bg-gray-200 border-gray-500 text-gray-800" 
                : "border-dashed border-gray-400 text-gray-600 hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50"
            }`}
          >
            不知道 (將判定為錯誤)
          </button>
        </div>

        {isAnswered && (
          <div className="animate-slideUp space-y-6 pt-6 border-t-2 border-gray-100">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {currentQuestion.options.map((opt, idx) => (
                <div key={idx} className="text-sm bg-gray-50 p-2 rounded border border-gray-200">
                  <span className="font-black text-black">({String.fromCharCode(65 + idx)}) {opt.text}</span>: <span className="text-gray-800 font-bold">{opt.translation}</span>
                </div>
              ))}
            </div>
            
            <div className="bg-indigo-50 p-6 rounded-2xl border border-indigo-200">
              <h4 className="text-base font-black text-indigo-800 uppercase tracking-widest mb-2 flex items-center gap-2">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" /></svg>
                題目詳解
              </h4>
              <p className="text-base text-gray-900 leading-relaxed font-medium">{currentQuestion.explanation}</p>
            </div>

            <button 
              onClick={handleNext}
              className="w-full bg-gray-900 text-white py-4 rounded-xl font-black text-xl hover:bg-black transition-colors shadow-lg active:transform active:scale-95"
            >
              {currentIndex < questions.length - 1 ? "下一題" : "查看測驗結果"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Quiz;
