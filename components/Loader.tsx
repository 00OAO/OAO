
import React from 'react';

interface LoaderProps {
  message?: string;
}

const Loader: React.FC<LoaderProps> = ({ message = "載入中..." }) => {
  return (
    <div className="fixed inset-0 bg-white/95 backdrop-blur-md flex flex-col items-center justify-center z-[100] transition-all">
      <div className="relative w-24 h-24 mb-6">
        <div className="absolute inset-0 border-8 border-indigo-50 rounded-full"></div>
        <div className="absolute inset-0 border-8 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
      </div>
      <p className="text-indigo-900 font-black animate-pulse text-2xl">{message}</p>
      <p className="text-gray-600 text-base mt-2 max-w-xs text-center font-bold">Gemini 正在為您精心準備高質量的學習內容。</p>
    </div>
  );
};

export default Loader;
