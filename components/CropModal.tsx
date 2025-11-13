
import React, { useState, useRef, useEffect } from 'react';
import ReactCrop, { type Crop, type PixelCrop, centerCrop, makeAspectCrop } from 'react-image-crop';
import { getCroppedImg } from '../utils/fileUtils';
import { useTranslation } from '../i18n';

interface CropModalProps {
  imageUrl: string;
  onClose: () => void;
  onApply: (croppedImageFile: File) => void;
}

const ASPECT_RATIOS = {
  '1:1': 1 / 1,
  '4:3': 4 / 3,
  '16:9': 16 / 9,
};

const CropModal: React.FC<CropModalProps> = ({ imageUrl, onClose, onApply }) => {
  const { t } = useTranslation();
  const imgRef = useRef<HTMLImageElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const [aspect, setAspect] = useState<number | undefined>(undefined);
  const [isProcessing, setIsProcessing] = useState(false);

  // Accessibility: Focus trap and escape key handler
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const focusableElements = modalRef.current?.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const firstElement = focusableElements?.[0];
    const lastElement = focusableElements && focusableElements[focusableElements.length - 1];

    const handleTabKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          lastElement?.focus();
          e.preventDefault();
        }
      } else {
        if (document.activeElement === lastElement) {
          firstElement?.focus();
          e.preventDefault();
        }
      }
    };
    
    firstElement?.focus();
    window.addEventListener('keydown', handleKeyDown);
    modalRef.current?.addEventListener('keydown', handleTabKey);


    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      modalRef.current?.removeEventListener('keydown', handleTabKey);
    };
  }, [onClose]);


  function onImageLoad(e: React.SyntheticEvent<HTMLImageElement>) {
    const { width, height } = e.currentTarget;
    const initialCrop = centerCrop(
      makeAspectCrop(
        {
          unit: '%',
          width: 90,
        },
        aspect,
        width,
        height
      ),
      width,
      height
    );
    setCrop(initialCrop);
  }

  const handleApplyCrop = async () => {
    if (!completedCrop || !imgRef.current) {
      return;
    }
    setIsProcessing(true);
    try {
      const croppedImageFile = await getCroppedImg(
        imageUrl,
        completedCrop,
        'cropped-image.jpg'
      );
      onApply(croppedImageFile);
    } catch (error) {
      console.error('Failed to crop image:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAspectChange = (newAspect: number | undefined) => {
    setAspect(newAspect);
    if (imgRef.current) {
        const { width, height } = imgRef.current;
        const newCrop = centerCrop(
            makeAspectCrop({ unit: '%', width: 90 }, newAspect, width, height),
            width,
            height
        );
        setCrop(newCrop);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm" onMouseDown={onClose} role="dialog" aria-modal="true" aria-labelledby="crop-modal-title">
      <div 
        ref={modalRef}
        className="bg-card rounded-xl p-6 w-full max-w-4xl max-h-[90vh] flex flex-col text-foreground" onMouseDown={(e) => e.stopPropagation()}>
        <h2 id="crop-modal-title" className="text-2xl font-bold mb-4">{t('cropModal.title')}</h2>
        
        <div className="flex-grow flex items-center justify-center my-4 min-h-0">
          <ReactCrop
            crop={crop}
            onChange={(_, percentCrop) => setCrop(percentCrop)}
            onComplete={(c) => setCompletedCrop(c)}
            aspect={aspect}
          >
            <img
              ref={imgRef}
              src={imageUrl}
              onLoad={onImageLoad}
              alt="Crop preview"
              className="max-h-[60vh] object-contain"
            />
          </ReactCrop>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-muted-foreground">{t('cropModal.aspect_ratio')}</span>
            <button onClick={() => handleAspectChange(undefined)} className={`px-3 py-1 text-sm rounded-md ${!aspect ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>{t('cropModal.free')}</button>
            {Object.entries(ASPECT_RATIOS).map(([label, value]) => (
                <button key={label} onClick={() => handleAspectChange(value)} className={`px-3 py-1 text-sm rounded-md ${aspect === value ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>{label}</button>
            ))}
          </div>
          <div className="flex items-center gap-4">
            <button onClick={onClose} className="px-6 py-2 rounded-lg text-muted-foreground hover:bg-accent">{t('cropModal.cancel')}</button>
            <button
              onClick={handleApplyCrop}
              disabled={isProcessing}
              className="px-6 py-2 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-primary/90 disabled:opacity-50"
            >
              {isProcessing ? t('cropModal.applying') : t('cropModal.apply')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CropModal;