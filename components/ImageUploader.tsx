
import React, { useCallback, useRef } from 'react';
import { UploadIcon } from './icons/UploadIcon';
import { urlToFile } from '../utils/fileUtils';
import { useTranslation } from '../i18n';

interface ImageUploaderProps {
  onImageUpload: (files: File[]) => void;
}

const exampleImages = [
  { url: 'https://images.pexels.com/photos/167699/pexels-photo-167699.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2', name: 'Misty Forest' },
  { url: 'https://images.pexels.com/photos/3225517/pexels-photo-3225517.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2', name: 'Coastal View' },
  { url: 'https://images.pexels.com/photos/2832034/pexels-photo-2832034.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2', name: 'Night Sky' },
  { url: 'https://images.pexels.com/photos/417344/pexels-photo-417344.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2', name: 'Person on a Swing' },
];

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload }) => {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isLoadingExample, setIsLoadingExample] = React.useState(false);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      onImageUpload(Array.from(files));
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleClick();
    }
  };

  const handleDrop = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const files = event.dataTransfer.files;
    if (files && files.length > 0) {
      const imageFiles = Array.from(files).filter(file => file.type.startsWith('image/'));
      if (imageFiles.length > 0) {
        onImageUpload(imageFiles);
      }
    }
  }, [onImageUpload]);

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const handleExampleClick = async (imageUrl: string, filename: string) => {
    setIsLoadingExample(true);
    try {
      const file = await urlToFile(imageUrl, filename, 'image/jpeg');
      onImageUpload([file]);
    } catch (error) {
      console.error("Failed to load example image:", error);
      // You could add a user-facing error message here
    } finally {
      setIsLoadingExample(false);
    }
  };

  return (
    <div className="w-full max-w-4xl flex flex-col items-center">
      <div 
        role="button"
        tabIndex={0}
        className="w-full max-w-2xl text-center p-10 border-2 border-dashed border-border rounded-2xl cursor-pointer hover:border-primary hover:bg-accent transition-all duration-300 ease-in-out"
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        aria-label={t('uploader.dropzone_title')}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept="image/png, image/jpeg, image/webp"
          multiple
        />
        <div className="flex flex-col items-center justify-center space-y-4 pointer-events-none">
          <UploadIcon className="w-16 h-16 text-muted-foreground" />
          <p className="text-lg font-semibold text-foreground">
            {t('uploader.dropzone_title')}
          </p>
          <p className="text-muted-foreground">{t('uploader.dropzone_subtitle')}</p>
          <p className="text-xs text-muted-foreground mt-2">{t('uploader.dropzone_supports')}</p>
        </div>
      </div>
      
      <div className="mt-8 w-full text-center">
        <h3 className="text-lg font-semibold text-foreground mb-4">{t('uploader.try_examples')}</h3>
        {isLoadingExample && <p className="text-muted-foreground">{t('uploader.loading_example')}</p>}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {exampleImages.map((img) => (
            <div 
              key={img.name}
              onClick={() => !isLoadingExample && handleExampleClick(img.url, `${img.name}.jpg`)}
              className="group aspect-video rounded-lg overflow-hidden cursor-pointer relative"
              tabIndex={0}
              onKeyDown={(e) => { if(e.key === 'Enter' || e.key === ' ') { !isLoadingExample && handleExampleClick(img.url, `${img.name}.jpg`)}}}
              role="button"
              aria-label={`Load example image: ${img.name}`}
            >
              <img src={img.url} alt={img.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors flex items-end p-2">
                <p className="text-white text-sm font-medium">{img.name}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ImageUploader;