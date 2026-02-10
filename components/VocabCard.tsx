
import React, { useState } from 'react';
import { VocabItem, VocabLevel } from '../types';

interface VocabCardProps {
  item: VocabItem;
}

const VocabCard: React.FC<VocabCardProps> = ({ item }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const getLevelColor = (level: VocabLevel) => {
    switch (level) {
      case VocabLevel.MASTERY: return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case VocabLevel.PROFICIENT: return 'bg-blue-100 text-blue-800 border-blue-300';
      case VocabLevel.TO_IMPROVE: return 'bg-orange-100 text-orange-800 border-orange-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getLevelLabel = (level: VocabLevel) => {
    switch (level) {
      case VocabLevel.MASTERY: return '精熟';
      case VocabLevel.PROFICIENT: return '熟練';
      case VocabLevel.TO_IMPROVE: return '待加強';
      default: return '新單字';
    }
  };

  return (
    <div 
      className={`bg-white rounded-xl border p-4 transition-all hover:shadow-md cursor-pointer ${isExpanded ? 'ring-2 ring-indigo-500 shadow-lg' : 'border-gray-200'}`}
      onClick={() => setIsExpanded(!isExpanded)}
    >
      <div className="flex justify-between items-start mb-2">
        <span className={`text-[10px] uppercase font-black px-2 py-0.5 rounded-full border ${getLevelColor(item.level)}`}>
          {getLevelLabel(item.level)}
        </span>
        <span className="text-gray-600 font-bold text-xs">{item.details?.pos}</span>
      </div>
      
      <h3 className="text-xl font-bold text-gray-900 mb-1">{item.word}</h3>
      <p className="text-indigo-700 font-bold">{item.details?.translation}</p>

      {isExpanded && (
        <div className="mt-4 pt-4 border-t border-gray-100 space-y-4 animate-slideDown">
          {item.details?.synonyms && item.details.synonyms.length > 0 && (
            <div>
              <h4 className="text-xs font-black text-gray-500 uppercase tracking-wider mb-2">同意詞與辨析</h4>
              <div className="flex flex-wrap gap-2">
                {item.details.synonyms.map((s, idx) => (
                  <div key={idx} className="group relative">
                    <span className="px-2 py-1 bg-gray-50 border border-gray-300 rounded text-sm font-medium hover:border-indigo-500 transition-colors text-black">
                      {s.word}
                    </span>
                    <div className="absolute bottom-full left-0 mb-2 w-64 bg-gray-900 text-white text-xs rounded-lg p-3 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 shadow-xl border border-gray-700">
                      <div className="font-bold text-indigo-400 mb-1">{s.word} ({s.translation})</div>
                      <div className="leading-relaxed text-gray-100">{s.nuance}</div>
                      <div className="absolute top-full left-4 w-2 h-2 bg-gray-900 transform rotate-45 -translate-y-1"></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {item.details?.exampleSentence && (
            <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
              <h4 className="text-xs font-black text-gray-500 uppercase tracking-wider mb-1">例句</h4>
              <p className="text-sm text-gray-900 leading-relaxed italic font-medium">"{item.details.exampleSentence}"</p>
              <p className="text-xs text-gray-600 mt-1 font-bold">{item.details.exampleTranslation}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default VocabCard;
