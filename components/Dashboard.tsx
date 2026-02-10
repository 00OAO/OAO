
import React, { useState } from 'react';

interface DashboardProps {
  onOpenLibrary: () => void;
  onAddVocab: (input: string) => void;
  onStartQuiz: () => void;
  onStartInstantQuiz: () => void;
  totalVocab: number;
}

const Dashboard: React.FC<DashboardProps> = ({ 
  onOpenLibrary, 
  onAddVocab, 
  onStartQuiz, 
  onStartInstantQuiz,
  totalVocab 
}) => {
  const [inputValue, setInputValue] = useState('');

  const handleAdd = () => {
    onAddVocab(inputValue);
    setInputValue('');
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      <header className="text-center space-y-2">
        <h1 className="text-4xl font-bold text-gray-900 tracking-tight">智慧單字訓練器</h1>
        <p className="text-gray-600 font-medium">使用 AI 驅動訓練，精通您的英文單字與片語。</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-800 mb-2">我的單字庫</h2>
            <p className="text-gray-600 text-sm mb-4">總計單字量：<span className="font-bold text-indigo-600">{totalVocab}</span> 個項目</p>
          </div>
          <button 
            onClick={onOpenLibrary}
            className="w-full bg-indigo-50 text-indigo-700 py-3 rounded-xl font-bold hover:bg-indigo-100 transition-colors"
          >
            開啟單字庫
          </button>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
          <h2 className="text-lg font-semibold text-gray-800">新增單字/片語</h2>
          <div className="relative">
            <textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="請輸入單字或片語，並使用「、」分隔不同的字..."
              className="w-full h-24 p-4 bg-gray-50 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all resize-none text-black font-medium"
            />
          </div>
          <button 
            onClick={handleAdd}
            disabled={!inputValue.trim()}
            className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            新增並由 AI 優化
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <button 
          onClick={onStartQuiz}
          className="flex-1 bg-gradient-to-r from-indigo-600 to-blue-600 text-white p-8 rounded-2xl shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all group"
        >
          <div className="flex flex-col items-center text-center">
            <span className="text-3xl mb-2 group-hover:scale-110 transition-transform">📝</span>
            <span className="text-xl font-bold">開始測驗</span>
            <span className="text-sm opacity-90 mt-1">60% 新單字 / 20% 待加強 / 20% 熟練</span>
          </div>
        </button>

        <button 
          onClick={onStartInstantQuiz}
          className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white p-8 rounded-2xl shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all group"
        >
          <div className="flex flex-col items-center text-center">
            <span className="text-3xl mb-2 group-hover:scale-110 transition-transform">⚡</span>
            <span className="text-xl font-bold">及時測驗</span>
            <span className="text-sm opacity-90 mt-1">針對單字庫中最新的 100 個項目</span>
          </div>
        </button>
      </div>
    </div>
  );
};

export default Dashboard;
