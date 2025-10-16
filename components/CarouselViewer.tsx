
import React, { useState, useRef, useCallback } from 'react';
import { CarouselSlideData } from '../types';
import { ChevronLeftIcon, ChevronRightIcon, DownloadIcon } from './icons';
declare const htmlToImage: any;

interface CarouselViewerProps {
  slides: CarouselSlideData[];
}

// Define the Slide component inside the CarouselViewer file but outside the main component
// to avoid re-creation on every render, which preserves state and performance.
interface SlideProps {
  slide: CarouselSlideData;
  slideNumber: number;
  totalSlides: number;
}

const Slide: React.FC<SlideProps> = ({ slide, slideNumber, totalSlides }) => {
  return (
    <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex flex-col p-8 sm:p-12 text-white aspect-square justify-between">
        <div className="flex-grow flex flex-col justify-center items-center text-center">
            <img 
                src={`https://picsum.photos/seed/${slide.title.replace(/\s/g, '')}/1080/1080`} 
                alt="Placeholder" 
                className="w-1/2 h-1/2 object-cover rounded-lg mb-6 shadow-2xl"
            />
            <h2 className="text-3xl lg:text-4xl font-bold mb-4 leading-tight">{slide.title}</h2>
            <p className="text-lg lg:text-xl text-gray-300 max-w-md">{slide.content}</p>
        </div>
        <div className="mt-auto">
            <p className="text-xs text-gray-500 mt-6 italic truncate">
                Art Prompt: {slide.image_prompt}
            </p>
            <div className="text-right text-sm font-semibold text-gray-400">
                {slideNumber} / {totalSlides}
            </div>
        </div>
    </div>
  );
};

const CarouselViewer: React.FC<CarouselViewerProps> = ({ slides }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);

  const goToPrevious = () => {
    const isFirstSlide = currentIndex === 0;
    const newIndex = isFirstSlide ? slides.length - 1 : currentIndex - 1;
    setCurrentIndex(newIndex);
  };

  const goToNext = useCallback(() => {
    const isLastSlide = currentIndex === slides.length - 1;
    const newIndex = isLastSlide ? 0 : currentIndex + 1;
    setCurrentIndex(newIndex);
  }, [currentIndex, slides.length]);

  const goToSlide = (slideIndex: number) => {
    setCurrentIndex(slideIndex);
  };
  
  const handleExport = async () => {
    if (typeof htmlToImage === 'undefined') {
        alert('Export library not loaded. Please try again later.');
        return;
    }
    setIsExporting(true);
    for (let i = 0; i < slides.length; i++) {
        const node = slideRefs.current[i];
        if (node) {
            try {
                const dataUrl = await htmlToImage.toPng(node, { quality: 0.95, pixelRatio: 2 });
                const link = document.createElement('a');
                link.download = `carousel-slide-${i + 1}.png`;
                link.href = dataUrl;
                link.click();
                await new Promise(resolve => setTimeout(resolve, 200)); // Small delay between downloads
            } catch (error) {
                console.error('oops, something went wrong!', error);
                alert(`Failed to export slide ${i + 1}.`);
                break; 
            }
        }
    }
    setIsExporting(false);
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="relative aspect-square w-full rounded-2xl overflow-hidden shadow-2xl border-2 border-gray-700">
        <div className="w-full h-full flex transition-transform duration-500 ease-in-out" style={{ transform: `translateX(-${currentIndex * 100}%)` }}>
          {slides.map((slide, index) => (
             // Fix: ref callback must not return a value. Wrap assignment in braces.
             <div className="w-full h-full flex-shrink-0" key={index} ref={el => { slideRefs.current[index] = el; }}>
                <Slide slide={slide} slideNumber={index + 1} totalSlides={slides.length} />
            </div>
          ))}
        </div>

        <button onClick={goToPrevious} className="absolute top-1/2 left-4 transform -translate-y-1/2 bg-black/40 hover:bg-black/60 p-2 rounded-full transition-colors z-10">
          <ChevronLeftIcon />
        </button>
        <button onClick={goToNext} className="absolute top-1/2 right-4 transform -translate-y-1/2 bg-black/40 hover:bg-black/60 p-2 rounded-full transition-colors z-10">
          <ChevronRightIcon />
        </button>
      </div>

      <div className="flex justify-center mt-4 space-x-2">
        {slides.map((_, slideIndex) => (
          <button
            key={slideIndex}
            onClick={() => goToSlide(slideIndex)}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${currentIndex === slideIndex ? 'bg-purple-500 scale-125' : 'bg-gray-600 hover:bg-gray-500'}`}
          />
        ))}
      </div>
      
      <div className="mt-8 text-center">
          <button 
            onClick={handleExport}
            disabled={isExporting}
            className="inline-flex items-center gap-2 px-8 py-3 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-green-500 disabled:opacity-50 disabled:cursor-wait transition-all duration-300"
          >
              {isExporting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
                    Exporting...
                  </>
              ) : (
                  <>
                    <DownloadIcon />
                    Export All Slides
                  </>
              )}
          </button>
          {isExporting && <p className="text-sm text-gray-400 mt-2">Preparing {slides.length} images for download...</p>}
      </div>
    </div>
  );
};

export default CarouselViewer;
