
import React, { useState } from 'react';

interface InputFormProps {
  onGenerate: (topic: string) => void;
  isLoading: boolean;
}

const InputForm: React.FC<InputFormProps> = ({ onGenerate, isLoading }) => {
  const [topic, setTopic] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (topic.trim() && !isLoading) {
      onGenerate(topic);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <label htmlFor="topic-input" className="text-lg font-medium text-gray-300">
        Enter your carousel idea or full text
      </label>
      <textarea
        id="topic-input"
        value={topic}
        onChange={(e) => setTopic(e.target.value)}
        placeholder="e.g., '5 tips for better time management' or paste your full article here..."
        className="w-full p-4 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none transition duration-200 text-white min-h-[120px] resize-y"
        disabled={isLoading}
      />
      <button
        type="submit"
        disabled={isLoading || !topic.trim()}
        className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-700 text-white font-semibold rounded-lg shadow-md hover:from-purple-700 hover:to-indigo-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
      >
        {isLoading ? 'Generating...' : 'Create Carousel'}
      </button>
    </form>
  );
};

export default InputForm;
