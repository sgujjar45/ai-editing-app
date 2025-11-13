
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { SpinnerIcon } from './icons/SpinnerIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import { useTranslation } from '../i18n';

interface BeforeAfterSliderProps {
  originalImageUrl: string;
  editedImageUrl: string | null;
  isLoading?: boolean;
  filters?: {
    brightness: number;
    contrast: number;
    saturation: number;
  };
  onDownload: () => void;
  loadingText: string;
  placeholderText: string;
}

const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({
  originalImageUrl,
  editedImageUrl,
  isLoading = false,
  filters,
  onDownload,
  loadingText,
  placeholderText
}) => {
  const { t } = useTranslation();
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const imageStyle = filters ? {
    filter: `brightness(${filters.brightness / 100}) contrast(${filters.contrast / 100}) saturate(${filters.saturation / 100})`,
    transition: 'filter 0.1s ease-in-out',
  } : {};

  const handleMove = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const percent = (x / rect.width) * 100;
    setSliderPosition(percent);
  }, []);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    handleMove(e.clientX);
  };
  
  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDragging(true);
    handleMove(e.touches[0].clientX);
  };

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);
  
  const handleTouchEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if(isDragging) handleMove(e.clientX);
  }, [isDragging, handleMove]);
  
  const handleTouchMove = useCallback((e: TouchEvent) => {
    if(isDragging) handleMove(e.touches[0].clientX);
  }, [isDragging, handleMove]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      setSliderPosition(pos => Math.max(0, pos - 2));
    } else if (e.key === 'ArrowRight') {
      setSliderPosition(pos => Math.min(100, pos + 2));
    }
  };


  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchmove', handleTouchMove);
      window.addEventListener('touchend', handleTouchEnd);
    } else {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [isDragging, handleMouseMove, handleMouseUp, handleTouchMove, handleTouchEnd]);

  return (
    <div
      ref={containerRef}
      className="w-full aspect-square bg-card rounded-xl flex items-center justify-center overflow-hidden relative border border-border group select-none"
    >
      <div className="absolute top-4 left-4 bg-background/50 text-foreground text-xs px-2 py-1 rounded-full backdrop-blur-sm z-10">
        {t('editor.edited')}
      </div>
      {editedImageUrl ? (
        <>
          <div className="absolute inset-0">
            <img src={originalImageUrl} alt={t('editor.original')} className="w-full h-full object-contain" />
          </div>
          <div
            className="absolute inset-0"
            style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
          >
            <img
              src={editedImageUrl}
              alt={t('editor.edited')}
              style={imageStyle}
              className="w-full h-full object-contain"
            />
          </div>
          <div
            role="slider"
            aria-valuenow={Math.round(sliderPosition)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Before and after image comparison slider"
            tabIndex={0}
            className="absolute top-0 bottom-0 w-1 bg-white/50 cursor-ew-resize backdrop-blur-sm"
            style={{ left: `${sliderPosition}%`, transform: 'translateX(-50%)' }}
            onMouseDown={handleMouseDown}
            onTouchStart={handleTouchStart}
            onKeyDown={handleKeyDown}
          >
            <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 left-1/2 w-8 h-8 rounded-full bg-white/80 border-2 border-white flex items-center justify-center shadow-lg pointer-events-none">
              <svg className="w-4 h-4 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
              </svg>
            </div>
          </div>
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-20 pointer-events-none">
            <button
              onClick={onDownload}
              className="flex items-center gap-2 px-4 py-2 bg-white/10 text-white rounded-lg backdrop-blur-sm hover:bg-white/20 transition-colors pointer-events-auto"
            >
              <DownloadIcon className="w-5 h-5" />
              <span>{t('common.download')}</span>
            </button>
          </div>
        </>
      ) : (
        <div className="text-muted-foreground">{isLoading ? loadingText : placeholderText}</div>
      )}
      {isLoading && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
          <SpinnerIcon className="w-12 h-12 text-primary" />
        </div>
      )}
    </div>
  );
};

export default BeforeAfterSlider;