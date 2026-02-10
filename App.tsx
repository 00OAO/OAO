
import React, { useState, useEffect } from 'react';
import { VocabItem, VocabLevel, QuizQuestion } from './types';
import { getEnrichedVocabDetails, generateQuizQuestions } from './geminiService';
import Library from './components/Library';
import Quiz from './components/Quiz';
import Dashboard from './components/Dashboard';
import Loader from './components/Loader';

const STORAGE_KEY = 'smart_vocab_data';

const App: React.FC = () => {
  const [vocabs, setVocabs] = useState<VocabItem[]>([]);
  const [currentScreen, setCurrentScreen] = useState<'home' | 'library' | 'quiz' | 'instant-quiz' | 'special-quiz'>('home');
  const [loading, setLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState('');
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);

  // Load data
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setVocabs(JSON.parse(saved));
      } catch (e) {
        console.error("數據損壞", e);
      }
    }
  }, []);

  // Save data
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(vocabs));
  }, [vocabs]);

  const addVocabItems = async (input: string) => {
    if (!input.trim()) return;
    
    const wordsToAdd = input.split('、').map(w => w.trim()).filter(w => w.length > 0);
    if (wordsToAdd.length === 0) return;

    setLoading(true);
    setLoadingMsg(`準備處理 ${wordsToAdd.length} 個單字...`);
    
    // 依需求：如果輸入經存在於單字庫中的單字，則自動刪除舊有的
    setVocabs(prev => prev.filter(v => !wordsToAdd.some(w => w.toLowerCase() === v.word.toLowerCase())));

    // 定義每批處理的數量 (Gemini 3 Flash 建議每批 10 個以維持最高品質)
    const BATCH_SIZE = 10;
    
    try {
      for (let i = 0; i < wordsToAdd.length; i += BATCH_SIZE) {
        const chunk = wordsToAdd.slice(i, i + BATCH_SIZE);
        const currentProgress = `${i + 1} - ${Math.min(i + BATCH_SIZE, wordsToAdd.length)}`;
        setLoadingMsg(`正在分析單字中 (${currentProgress} / ${wordsToAdd.length})...`);
        
        const details = await getEnrichedVocabDetails(chunk);
        
        const batchItems: VocabItem[] = details.map((d, index) => ({
          id: crypto.randomUUID(),
          word: d.word || chunk[index],
          type: d.type as 'word' | 'phrase',
          level: VocabLevel.NEW,
          correctCount: 0,
          incorrectCount: 0,
          addedAt: Date.now() + (i + index), // 稍微微調時間戳以維持排序
          details: {
            translation: d.translation || '',
            pos: d.pos || '',
            synonyms: d.synonyms || [],
            exampleSentence: d.exampleSentence || '',
            exampleTranslation: d.exampleTranslation || ''
          }
        }));

        // 逐批加入單字庫，讓使用者能感受到進度
        setVocabs(prev => [...prev, ...batchItems]);
      }
    } catch (err) {
      console.error("Add items error:", err);
      alert("部分單字新增時發生錯誤，請檢查網路連線後再試。");
    } finally {
      setLoading(false);
    }
  };

  const startQuiz = async (type: 'normal' | 'instant' | 'category', category?: VocabLevel) => {
    if (vocabs.length < 5) {
      alert("請至少加入 5 個單字以開始測驗。");
      return;
    }

    setLoading(true);
    setLoadingMsg('正在智能生成測驗題目...');

    let targetPool: VocabItem[] = [];
    let count = 20;

    if (type === 'instant') {
      targetPool = [...vocabs].sort((a, b) => b.addedAt - a.addedAt).slice(0, 100);
      count = Math.min(targetPool.length, 20);
    } else if (type === 'category' && category) {
      targetPool = vocabs.filter(v => v.level === category);
      count = Math.min(targetPool.length, 20);
    } else {
      const news = vocabs.filter(v => v.level === VocabLevel.NEW);
      const improves = vocabs.filter(v => v.level === VocabLevel.TO_IMPROVE);
      const proficients = vocabs.filter(v => v.level === VocabLevel.PROFICIENT);
      const masteries = vocabs.filter(v => v.level === VocabLevel.MASTERY);

      if (news.length === 0 && improves.length === 0 && proficients.length === 0 && masteries.length > 0) {
        setVocabs(prev => prev.map(v => ({ ...v, level: VocabLevel.NEW, correctCount: 0 })));
        alert("恭喜！所有單字皆已精熟。已重置所有單字為「新單字」以供複習。");
        setLoading(false);
        return;
      }

      const getCount = (total: number, percent: number) => Math.round(total * percent);
      let selected: VocabItem[] = [];

      if (news.length > 0) {
        selected = [...news].sort(() => 0.5 - Math.random()).slice(0, getCount(count, 0.6));
      }
      
      const remaining = count - selected.length;
      if (news.length === 0) {
        const impCount = Math.floor(remaining / 2);
        selected.push(...[...improves].sort(() => 0.5 - Math.random()).slice(0, impCount));
        selected.push(...[...proficients].sort(() => 0.5 - Math.random()).slice(0, remaining - impCount));
      } else {
        const impCount = getCount(count, 0.2);
        const profCount = getCount(count, 0.2);
        selected.push(...[...improves].sort(() => 0.5 - Math.random()).slice(0, impCount));
        selected.push(...[...proficients].sort(() => 0.5 - Math.random()).slice(0, profCount));
      }

      if (selected.length < count) {
        const remainingPool = vocabs.filter(v => !selected.find(s => s.id === v.id));
        selected.push(...[...remainingPool].sort(() => 0.5 - Math.random()).slice(0, count - selected.length));
      }
      targetPool = selected;
    }

    if (targetPool.length === 0) {
      alert("此分類中沒有可供測驗的單字。");
      setLoading(false);
      return;
    }

    try {
      const shuffledTargets = [...targetPool].sort(() => 0.5 - Math.random()).slice(0, count);
      const blacklisted = shuffledTargets.map(v => v.word);
      const aiQuestions = await generateQuizQuestions(shuffledTargets, vocabs, blacklisted);
      
      const answerIndices = [];
      for(let i=0; i<shuffledTargets.length; i++) answerIndices.push(i % 4);
      const shuffledIndices = [...answerIndices].sort(() => 0.5 - Math.random());

      const formattedQuestions: QuizQuestion[] = aiQuestions.map((q: any, i: number) => {
        const correctIdx = shuffledIndices[i];
        const targetWord = shuffledTargets[i].word;
        const targetTranslation = shuffledTargets[i].details?.translation || '';
        
        const finalOptions = Array(4).fill(null);
        finalOptions[correctIdx] = { text: targetWord, translation: targetTranslation };
        
        const distractors = q.options.filter((o: any) => o.text.toLowerCase() !== targetWord.toLowerCase()).slice(0, 3);
        let distractorPtr = 0;
        for (let j = 0; j < 4; j++) {
          if (j !== correctIdx) {
            finalOptions[j] = distractors[distractorPtr] || { text: 'N/A', translation: 'N/A' };
            distractorPtr++;
          }
        }

        return {
          vocabId: shuffledTargets[i].id,
          sentence: q.sentence,
          sentenceTranslation: q.sentenceTranslation,
          options: finalOptions,
          correctIndex: correctIdx,
          explanation: q.explanation
        };
      });

      setQuizQuestions(formattedQuestions);
      setCurrentScreen(type === 'instant' ? 'instant-quiz' : (type === 'category' ? 'special-quiz' : 'quiz'));
    } catch (e) {
      alert("生成測驗時發生錯誤。");
    } finally {
      setLoading(false);
    }
  };

  const handleQuizFinish = (results: { vocabId: string, isCorrect: boolean }[], isSpecial: boolean) => {
    if (!isSpecial) {
      setVocabs(prev => prev.map(v => {
        const result = results.find(r => r.vocabId === v.id);
        if (!result) return v;

        let newLevel = v.level;
        let newCorrectCount = v.correctCount;
        
        if (result.isCorrect) {
          newCorrectCount += 1;
          if (v.level === VocabLevel.NEW) {
            newLevel = VocabLevel.PROFICIENT;
            newCorrectCount = 1; 
          } else if (v.level === VocabLevel.TO_IMPROVE) {
            if (newCorrectCount >= 2) {
               newLevel = VocabLevel.PROFICIENT;
               newCorrectCount = 0;
            }
          } else if (v.level === VocabLevel.PROFICIENT) {
            if (newCorrectCount >= 2) {
               newLevel = VocabLevel.MASTERY;
               newCorrectCount = 0;
            }
          }
        } else {
          newLevel = VocabLevel.TO_IMPROVE;
          newCorrectCount = 0;
        }

        return { ...v, level: newLevel, correctCount: newCorrectCount };
      }));
    }
    setCurrentScreen('home');
  };

  return (
    <div className="min-h-screen flex flex-col">
      {loading && <Loader message={loadingMsg} />}
      
      <main className="flex-grow container mx-auto px-4 py-8 max-w-4xl">
        {currentScreen === 'home' && (
          <Dashboard 
            onOpenLibrary={() => setCurrentScreen('library')} 
            onAddVocab={addVocabItems} 
            onStartQuiz={() => startQuiz('normal')}
            onStartInstantQuiz={() => startQuiz('instant')}
            totalVocab={vocabs.length}
          />
        )}

        {currentScreen === 'library' && (
          <Library 
            vocabs={vocabs} 
            onBack={() => setCurrentScreen('home')} 
            onStartCategoryQuiz={(lvl) => startQuiz('category', lvl)}
          />
        )}

        {(currentScreen === 'quiz' || currentScreen === 'instant-quiz' || currentScreen === 'special-quiz') && (
          <Quiz 
            questions={quizQuestions} 
            onFinish={(res) => handleQuizFinish(res, currentScreen === 'special-quiz')}
            onQuit={() => setCurrentScreen('home')}
          />
        )}
      </main>

      <footer className="bg-white border-t py-4 text-center text-gray-500 text-sm">
        &copy; 2024 智慧單字訓練器. 由 Gemini 3 強力驅動.
      </footer>
    </div>
  );
};

export default App;
