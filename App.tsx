
import React, { useState } from 'react';
import { CarouselSlideData } from './types';
import { generateCarouselContent } from './services/geminiService';
import InputForm from './components/InputForm';
import CarouselViewer from './components/CarouselViewer';
import { LogoIcon } from './components/icons';

const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [slides, setSlides] = useState<CarouselSlideData[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (topic: string) => {
    setIsLoading(true);
    setError(null);
    setSlides([]);
    try {
      const generatedSlides = await generateCarouselContent(topic);
      if (generatedSlides && generatedSlides.length > 0) {
        setSlides(generatedSlides);
      } else {
        setError("The AI couldn't generate slides for this topic. Please try a different one.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-gray-900 text-white min-h-screen font-sans flex flex-col items-center p-4 sm:p-8">
      <header className="w-full max-w-5xl mb-8 text-center">
        <div className="flex items-center justify-center gap-4 mb-2">
          <LogoIcon />
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-indigo-600">
            AI Carousel Creator
          </h1>
        </div>
        <p className="text-gray-400 text-lg">
          Turn your ideas into stunning, share-worthy carousels in seconds.
        </p>
      </header>

      <main className="w-full max-w-5xl flex flex-col gap-8">
        <div className="bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-700">
          <InputForm onGenerate={handleGenerate} isLoading={isLoading} />
        </div>

        {isLoading && (
          <div className="flex flex-col items-center justify-center p-10 bg-gray-800 rounded-2xl border border-gray-700">
            <div className="w-12 h-12 border-4 border-t-purple-500 border-gray-600 rounded-full animate-spin mb-4"></div>
            <p className="text-lg text-gray-300">Brewing your carousel... this may take a moment.</p>
          </div>
        )}

        {error && (
          <div className="p-4 bg-red-900/50 text-red-300 border border-red-700 rounded-lg text-center">
            <strong>Error:</strong> {error}
          </div>
        )}

        {slides.length > 0 && !isLoading && (
          <div className="mt-4">
            <CarouselViewer slides={slides} />
          </div>
        )}

        {!isLoading && slides.length === 0 && !error && (
            <div className="text-center py-16 px-6 bg-gray-800/50 rounded-2xl border-2 border-dashed border-gray-700">
                <h2 className="text-2xl font-semibold text-gray-300">Ready to Create?</h2>
                <p className="text-gray-500 mt-2">Enter a topic above, and your beautiful carousel will appear here.</p>
            </div>
        )}
      </main>
       <footer className="w-full max-w-5xl mt-12 text-center text-gray-500 text-sm">
          <p>Powered by Gemini API. Designed for creators and influencers.</p>
        </footer>
    </div>
  );
};

export default App;
