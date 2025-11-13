
import React, { useState } from 'react';
import { generateImageWithImagen } from '../services/geminiService';
import { SpinnerIcon } from './icons/SpinnerIcon';
import { ImageIcon } from './icons/ImageIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import { useTranslation } from '../i18n';

interface ImageGeneratorProps {
  onGenerate: () => void;
}

const ASPECT_RATIOS = ["1:1", "16:9", "9:16", "4:3", "3:4"];

const ImageGenerator: React.FC<ImageGeneratorProps> = ({ onGenerate }) => {
  const { t } = useTranslation();
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt) {
      setError(t('generator.error_no_prompt'));
      return;
    }
    onGenerate();
    setIsLoading(true);
    setError(null);
    setGeneratedImageUrl(null);

    try {
      const imageBase64 = await generateImageWithImagen(prompt, aspectRatio);
      if (imageBase64) {
        setGeneratedImageUrl(`data:image/jpeg;base64,${imageBase64}`);
      } else {
        throw new Error('The API did not return an image.');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-4xl flex flex-col items-center">
      <div className="w-full p-6 bg-card rounded-xl border border-border">
        <div className="flex flex-col gap-4">
          <label htmlFor="generator-prompt" className="sr-only">{t('generator.prompt_placeholder')}</label>
          <textarea
            id="generator-prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={t('generator.prompt_placeholder')}
            className="w-full bg-input border border-border rounded-lg px-4 py-3 text-foreground focus:ring-2 focus:ring-ring focus:outline-none transition-shadow min-h-[100px]"
            disabled={isLoading}
          />
          
          <div role="radiogroup" aria-labelledby="aspect-ratio-label">
            <label id="aspect-ratio-label" className="text-sm font-medium text-muted-foreground mb-2 block">{t('generator.aspect_ratio')}</label>
            <div className="flex flex-wrap items-center gap-2">
              {ASPECT_RATIOS.map(ar => (
                <button
                  key={ar}
                  onClick={() => setAspectRatio(ar)}
                  disabled={isLoading}
                  role="radio"
                  aria-checked={aspectRatio === ar}
                  className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors disabled:opacity-50 ${
                    aspectRatio === ar
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground hover:bg-accent'
                  }`}
                >
                  {ar}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={isLoading || !prompt}
            className="w-full flex items-center justify-center bg-primary text-primary-foreground font-semibold px-6 py-3 rounded-lg hover:bg-primary/90 disabled:bg-muted disabled:text-muted-foreground disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? <SpinnerIcon className="w-5 h-5" /> : t('generator.generate')}
          </button>
        </div>
      </div>
      
      {error && (
        <div role="alert" className="w-full max-w-4xl flex items-center gap-3 p-3 my-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <p className="text-sm">{error}</p>
        </div>
      )}

      <div className="w-full max-w-2xl mt-8">
        <div className="w-full aspect-square bg-card rounded-xl flex items-center justify-center overflow-hidden relative border border-border group">
          <div aria-live="polite" className="sr-only">
            {isLoading && t('generator.generating')}
          </div>
          {generatedImageUrl ? (
            <>
              <img src={generatedImageUrl} alt="Generated image" className="w-full h-full object-contain" />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-20">
                <a
                  href={generatedImageUrl}
                  download={`generated-image-${Date.now()}.jpg`}
                  className="flex items-center gap-2 px-4 py-2 bg-white/10 text-white rounded-lg backdrop-blur-sm hover:bg-white/20 transition-colors"
                >
                  <DownloadIcon className="w-5 h-5" />
                  <span>{t('common.download')}</span>
                </a>
              </div>
            </>
          ) : (
            <div className="text-center text-muted-foreground flex flex-col items-center gap-4">
               {isLoading ? (
                <>
                  <SpinnerIcon className="w-12 h-12 text-primary" />
                  <p>{t('generator.generating')}</p>
                </>
              ) : (
                <>
                  <ImageIcon className="w-16 h-16" />
                  <p>{t('generator.placeholder')}</p>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageGenerator;
