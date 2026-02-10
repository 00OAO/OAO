
import React, { useState, useMemo } from 'react';
import { VocabItem, VocabLevel } from '../types';
import VocabCard from './VocabCard';

interface LibraryProps {
  vocabs: VocabItem[];
  onBack: () => void;
  onStartCategoryQuiz: (lvl: VocabLevel) => void;
}

const Library: React.FC<LibraryProps> = ({ vocabs, onBack, onStartCategoryQuiz }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<'ALL' | 'WORD' | 'PHRASE' | VocabLevel>('ALL');

  const filteredItems = useMemo(() => {
    return vocabs.filter(item => {
      const matchesSearch = item.word.toLowerCase().startsWith(searchTerm.toLowerCase());
      const matchesFilter = 
        filter === 'ALL' || 
        (filter === 'WORD' && item.type === 'word') ||
        (filter === 'PHRASE' && item.type === 'phrase') ||
        item.level === filter;
      return matchesSearch && matchesFilter;
    });
  }, [vocabs, searchTerm, filter]);

  const getFilterLabel = (f: string) => {
    switch (f) {
      case 'ALL': return '全部';
      case 'WORD': return '單字區';
      case 'PHRASE': return '片語區';
      case VocabLevel.TO_IMPROVE: return '待加強區';
      case VocabLevel.PROFICIENT: return '熟練區';
      case VocabLevel.MASTERY: return '精熟區';
      default: return f;
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
        </button>
        <h1 className="text-2xl font-bold text-gray-900">單字庫介面</h1>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <input 
            type="text" 
            placeholder="輸入開頭字母搜尋單字..." 
            className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all shadow-sm text-black font-medium"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <svg className="w-5 h-5 absolute left-3 top-3.5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 overflow-x-auto pb-2 custom-scrollbar">
        {[
          { id: 'ALL' },
          { id: 'WORD' },
          { id: 'PHRASE' },
          { id: VocabLevel.TO_IMPROVE },
          { id: VocabLevel.PROFICIENT },
          { id: VocabLevel.MASTERY },
        ].map(cat => (
          <button
            key={cat.id}
            onClick={() => setFilter(cat.id as any)}
            className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-bold transition-all ${
              filter === cat.id 
                ? 'bg-indigo-600 text-white shadow-md' 
                : 'bg-white text-gray-700 border border-gray-300 hover:border-indigo-400'
            }`}
          >
            {getFilterLabel(cat.id)}
          </button>
        ))}
      </div>

      {['TO_IMPROVE', 'PROFICIENT', 'MASTERY'].includes(filter) && (
        <div className="bg-indigo-50 p-4 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4 border border-indigo-100">
          <span className="text-indigo-800 text-sm font-bold">準備好測試「{getFilterLabel(filter)}」的進度了嗎？</span>
          <button 
            onClick={() => onStartCategoryQuiz(filter as VocabLevel)}
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg text-sm font-bold hover:bg-indigo-700 transition-colors shadow-sm"
          >
            生成此區測驗
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredItems.map(item => (
          <VocabCard key={item.id} item={item} />
        ))}
        {filteredItems.length === 0 && (
          <div className="col-span-full py-20 text-center text-gray-500 font-medium">
            找不到符合搜尋條件的單字。
          </div>
        )}
      </div>
    </div>
  );
};

export default Library;
