
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { SpinnerIcon } from './icons/SpinnerIcon';
import { StarIcon } from './icons/StarIcon';
import { TrashIcon } from './icons/TrashIcon';
import { RefreshIcon } from './icons/RefreshIcon';
import { ChevronLeftIcon } from './icons/ChevronLeftIcon';
import { ChevronRightIcon } from './icons/ChevronRightIcon';
import { CropIcon } from './icons/CropIcon';
import { MagicWandIcon } from './icons/MagicWandIcon';
import { SmartTool } from '../App';
import { PaintBrushIcon } from './icons/PaintBrushIcon';
import { UserIcon } from './icons/UserIcon';
import { ExpandIcon } from './icons/ExpandIcon';
import { UndoIcon } from './icons/UndoIcon';
import { RedoIcon } from './icons/RedoIcon';
import { SparkleIcon } from './icons/SparkleIcon';
import { DiamondIcon } from './icons/DiamondIcon';
import BeforeAfterSlider from './BeforeAfterSlider';
import { DownloadIcon } from './icons/DownloadIcon';
import { CrownIcon } from './icons/CrownIcon';
import { useTranslation } from '../i18n';


interface EditorProps {
  originalImageUrl: string;
  editedImageUrl: string | null;
  editedImageUrls: (string | null)[];
  prompt: string;
  setPrompt: (prompt: string) => void;
  onGenerate: () => void;
  onReset: () => void;
  isLoading: boolean;
  error: string | null;
  brightness: number;
  setBrightness: (value: number) => void;
  contrast: number;
  setContrast: (value: number) => void;
  saturation: number;
  setSaturation: (value: number) => void;
  onResetAdjustments: () => void;
  currentIndex: number;
  setCurrentIndex: (index: number) => void;
  imageCount: number;
  onCrop: () => void;
  onSmartTool: (tool: SmartTool) => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  isPremiumUser: boolean;
  premiumTools: SmartTool[];
}

interface ImagePanelProps {
  imageUrl: string | null;
  title: string;
  isLoading?: boolean;
  filters?: {
    brightness: number;
    contrast: number;
    saturation: number;
  };
  children?: React.ReactNode;
  loadingText: string;
  placeholderText: string;
}

const ImagePanel: React.FC<ImagePanelProps> = ({ imageUrl, title, isLoading = false, filters, children, loadingText, placeholderText }) => {
  const imageStyle = filters ? {
    filter: `brightness(${filters.brightness / 100}) contrast(${filters.contrast / 100}) saturate(${filters.saturation / 100})`,
    transition: 'filter 0.1s ease-in-out',
  } : {};
  
  return (
    <div className="w-full aspect-square bg-card rounded-xl flex items-center justify-center overflow-hidden relative border border-border group">
      <div className="absolute top-4 left-4 bg-background/50 text-foreground text-xs px-2 py-1 rounded-full backdrop-blur-sm z-10">{title}</div>
      {imageUrl ? (
        <img src={imageUrl} alt={title} style={imageStyle} className="w-full h-full object-contain" />
      ) : (
        <div className="text-muted-foreground">{isLoading ? loadingText : placeholderText}</div>
      )}
      {isLoading && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center" aria-hidden="true">
          <SpinnerIcon className="w-12 h-12 text-primary" />
        </div>
      )}
      {children}
    </div>
  );
};


const ErrorDisplay: React.FC<{ message: string | null }> = ({ message }) => {
  if (!message) return null;
  return (
    <div role="alert" className="w-full max-w-6xl flex items-center gap-3 p-3 my-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400">
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
      </svg>
      <p className="text-sm">{message}</p>
    </div>
  );
};

const AdjustmentSlider: React.FC<{ id: string; label: string; value: number; onChange: (value: number) => void; min?: number; max?: number }> = ({ id, label, value, onChange, min = 0, max = 200 }) => (
  <div>
    <div className="flex justify-between items-center mb-1">
      <label htmlFor={id} className="text-sm font-medium text-muted-foreground">{label}</label>
      <span className="text-xs font-mono px-2 py-1 bg-muted rounded-md">{value}%</span>
    </div>
    <input
      id={id}
      type="range"
      min={min}
      max={max}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer range-thumb"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-label={label}
    />
     <style>{`
      .range-thumb::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        background: hsl(var(--primary));
        cursor: pointer;
      }
      .range-thumb::-moz-range-thumb {
        width: 16px;
        height: 16px;
        border-radius: 50%;
        background: hsl(var(--primary));
        cursor: pointer;
      }
    `}</style>
  </div>
);

const SUGGESTION_CATEGORIES = {
  'All': [
    "Add a dramatic, cloudy sky", "Change the season to autumn", "Make it look like a vintage photograph",
    "Place a cat on the sofa", "Turn the landscape into a fantasy world", "Add a reflection in the water",
    "Make the lighting golden hour", "Convert to a black and white film noir style", "Add a futuristic, neon glow",
    "Place the subject on a mountain peak", "Surround the subject with blooming flowers", "Add a gentle snowfall",
    "Make it look like a watercolor painting", "Add a rainbow in the sky", "Change the background to a bustling city at night",
  ],
  'Artistic': [
    "Make it look like a watercolor painting", "Convert to a cubist style", "Apply a pop-art effect",
    "Reimagine as an impressionist masterpiece", "Add a pencil sketch overlay", "Give it a comic book look",
  ],
  'Realistic': [
    "Add a reflection in the water", "Make the lighting golden hour", "Enhance the details and sharpness",
    "Add a gentle lens flare", "Adjust the white balance to be warmer", "Remove distracting objects from background",
  ],
  'Surreal': [
    "Turn the landscape into a fantasy world", "Place the subject on a mountain peak on Mars", "Make the trees glow with neon light",
    "Add floating islands in the sky", "Create a portal to another dimension", "Surround the scene with giant, colorful mushrooms",
  ],
  'Vintage': [
    "Make it look like a vintage photograph", "Convert to a black and white film noir style", "Apply a sepia tone",
    "Add a 1960s film grain effect", "Give it a faded, sun-bleached look", "Create a daguerreotype effect",
  ]
};


// Fix: Define a specific type for tab IDs and use it in the TabButton props to fix type errors.
type PromptTab = 'suggestions' | 'my-prompts';
const TabButton: React.FC<{ id: PromptTab; name: string; activeTab: PromptTab; setActiveTab: (name: PromptTab) => void }> = ({ id, name, activeTab, setActiveTab }) => {
  const isActive = activeTab === id;
  return (
    <button
      id={`tab-${id}`}
      role="tab"
      aria-selected={isActive}
      aria-controls={`tabpanel-${id}`}
      onClick={() => setActiveTab(id)}
      className={`px-4 py-2 text-sm font-medium transition-colors ${
        isActive
          ? 'text-primary border-b-2 border-primary'
          : 'text-muted-foreground hover:text-foreground'
      }`}
    >
      {name}
    </button>
  );
};

const PromptButton: React.FC<{ prompt: string; onClick: () => void; disabled: boolean }> = ({ prompt, onClick, disabled }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className="px-3 py-1 bg-muted text-foreground text-sm rounded-full hover:bg-accent disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
  >
    {prompt}
  </button>
);


const Editor: React.FC<EditorProps> = ({
  originalImageUrl, editedImageUrl, editedImageUrls, prompt, setPrompt, onGenerate, onReset, isLoading, error,
  brightness, setBrightness, contrast, setContrast, saturation, setSaturation, onResetAdjustments,
  currentIndex, setCurrentIndex, imageCount, onCrop, onSmartTool, onUndo, onRedo, canUndo, canRedo,
  isPremiumUser, premiumTools
}) => {
  const { t } = useTranslation();
  // Fix: Use the specific PromptTab type for state to ensure type safety.
  const [activeTab, setActiveTab] = useState<PromptTab>('suggestions');
  const [favoritePrompts, setFavoritePrompts] = useState<string[]>(() => {
    try {
      const items = window.localStorage.getItem('favoritePrompts');
      return items ? JSON.parse(items) : [];
    } catch (error) {
      console.error("Could not parse favorite prompts from localStorage", error);
      return [];
    }
  });

  const [suggestedPrompts, setSuggestedPrompts] = useState<string[]>([]);
  const [activeSuggestionCategory, setActiveSuggestionCategory] = useState<keyof typeof SUGGESTION_CATEGORIES>('All');
  const [isStyleMenuOpen, setIsStyleMenuOpen] = useState(false);
  const styleMenuRef = useRef<HTMLDivElement>(null);

  const shuffleSuggestions = useCallback(() => {
    const sourcePrompts = SUGGESTION_CATEGORIES[activeSuggestionCategory];
    const shuffled = [...sourcePrompts].sort(() => 0.5 - Math.random());
    setSuggestedPrompts(shuffled.slice(0, 4));
  }, [activeSuggestionCategory]);

  useEffect(() => {
    shuffleSuggestions();
  }, [shuffleSuggestions, activeSuggestionCategory]);

  useEffect(() => {
    try {
      window.localStorage.setItem('favoritePrompts', JSON.stringify(favoritePrompts));
    } catch (error) {
      console.error("Could not save favorite prompts to localStorage", error);
    }
  }, [favoritePrompts]);
  
  // Close style menu on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (styleMenuRef.current && !styleMenuRef.current.contains(event.target as Node)) {
        setIsStyleMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [styleMenuRef]);

  const handleSavePrompt = () => {
    if (prompt && !favoritePrompts.includes(prompt)) {
      setFavoritePrompts(prev => [prompt, ...prev]);
    }
  };

  const handleDeletePrompt = (promptToDelete: string) => {
    setFavoritePrompts(prev => prev.filter(p => p !== promptToDelete));
  };

  const handleStyleSelect = (style: SmartTool) => {
    onSmartTool(style);
    setIsStyleMenuOpen(false);
  };

  const downloadImage = (url: string, index: number) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = `edited-image-${index + 1}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleDownloadAll = () => {
    editedImageUrls.forEach((url, index) => {
      if (url) {
        // A small delay between downloads can help prevent browser blocking
        setTimeout(() => {
          downloadImage(url, index);
        }, index * 200);
      }
    });
  };

  const successfullyEditedCount = editedImageUrls.filter(Boolean).length;
  
  const SmartToolButton: React.FC<{ tool: SmartTool; icon: React.ReactNode; label: string; title: string }> = ({ tool, icon, label, title }) => {
    const isPremium = premiumTools.includes(tool);
    return (
      <button
        onClick={() => onSmartTool(tool)}
        disabled={isLoading}
        className="relative flex items-center gap-2 px-3 py-2 bg-white/10 text-white rounded-lg backdrop-blur-sm hover:bg-white/20 disabled:opacity-50 transition-colors"
        aria-label={title}
      >
        {isPremium && !isPremiumUser && (
            <div className="absolute -top-1.5 -right-1.5 text-yellow-400" aria-hidden="true">
                <CrownIcon className="w-4 h-4" />
            </div>
        )}
        {icon}
        <span>{label}</span>
      </button>
    );
  };


  return (
    <div className="w-full h-full flex flex-col items-center">
      
      {imageCount > 1 && (
        <div className="w-full max-w-6xl flex justify-between items-center mb-4 px-2">
          <button
            onClick={() => setCurrentIndex(currentIndex - 1)}
            disabled={currentIndex === 0 || isLoading}
            className="p-2 rounded-full text-muted-foreground hover:bg-accent hover:text-accent-foreground disabled:text-muted disabled:cursor-not-allowed disabled:hover:bg-transparent transition-colors"
            aria-label={t('aria.previous_image')}
          >
            <ChevronLeftIcon className="w-6 h-6" />
          </button>
          <div className="font-medium text-foreground tracking-wider" aria-live="polite">
            {t('editor.image_counter', { currentIndex: currentIndex + 1, imageCount })}
          </div>
          <button
            onClick={() => setCurrentIndex(currentIndex + 1)}
            disabled={currentIndex === imageCount - 1 || isLoading}
            className="p-2 rounded-full text-muted-foreground hover:bg-accent hover:text-accent-foreground disabled:text-muted disabled:cursor-not-allowed disabled:hover:bg-transparent transition-colors"
            aria-label={t('aria.next_image')}
          >
            <ChevronRightIcon className="w-6 h-6" />
          </button>
        </div>
      )}

      <div className="w-full max-w-6xl grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8 mb-4">
        <ImagePanel 
          imageUrl={originalImageUrl} 
          title={t('editor.original')}
          loadingText=""
          placeholderText=""
        >
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center flex-wrap gap-2 z-20 p-4">
            {/* Fix: Replaced the misuse of SmartToolButton with a regular button for the crop action to fix type errors. */}
            <button
              onClick={onCrop}
              disabled={isLoading}
              className="relative flex items-center gap-2 px-3 py-2 bg-white/10 text-white rounded-lg backdrop-blur-sm hover:bg-white/20 disabled:opacity-50 transition-colors"
              aria-label={t('editor.tools.crop')}
            >
              <CropIcon className="w-5 h-5" />
              <span>{t('editor.tools.crop')}</span>
            </button>
            <SmartToolButton tool="add-clarity" icon={<DiamondIcon className="w-5 h-5" />} label={t('editor.tools.clarity')} title={t('editor.tools.clarity')} />

             <div className="relative" ref={styleMenuRef}>
              <button
                onClick={() => setIsStyleMenuOpen(prev => !prev)}
                disabled={isLoading}
                className="flex items-center gap-2 px-3 py-2 bg-white/10 text-white rounded-lg backdrop-blur-sm hover:bg-white/20 disabled:opacity-50 transition-colors"
                aria-haspopup="true"
                aria-expanded={isStyleMenuOpen}
                aria-label={t('editor.tools.style')}
              >
                <PaintBrushIcon className="w-5 h-5" />
                <span>{t('editor.tools.style')}</span>
              </button>
              {isStyleMenuOpen && (
                <div className="absolute bottom-full mb-2 w-40 bg-card rounded-lg shadow-lg z-30 p-2 border border-border" role="menu">
                  <p className="px-3 py-1 text-xs text-muted-foreground">{t('editor.styles.artistic')}</p>
                  <button onClick={() => handleStyleSelect('style-van-gogh')} className="w-full text-left px-3 py-2 text-sm rounded-md hover:bg-accent text-foreground" role="menuitem">{t('editor.styles.van_gogh')}</button>
                  <button onClick={() => handleStyleSelect('style-anime')} className="w-full text-left px-3 py-2 text-sm rounded-md hover:bg-accent text-foreground" role="menuitem">{t('editor.styles.anime')}</button>
                  <button onClick={() => handleStyleSelect('style-cartoon')} className="w-full text-left px-3 py-2 text-sm rounded-md hover:bg-accent text-foreground" role="menuitem">{t('editor.styles.cartoon')}</button>
                   <div className="my-1 border-t border-border" role="separator"></div>
                  <p className="px-3 py-1 text-xs text-muted-foreground">{t('editor.styles.filters')}</p>
                  <button onClick={() => handleStyleSelect('style-vintage')} className="w-full text-left px-3 py-2 text-sm rounded-md hover:bg-accent text-foreground" role="menuitem">{t('editor.styles.vintage')}</button>
                  <button onClick={() => handleStyleSelect('style-bw')} className="w-full text-left px-3 py-2 text-sm rounded-md hover:bg-accent text-foreground" role="menuitem">{t('editor.styles.bw')}</button>
                  <button onClick={() => handleStyleSelect('style-lomo')} className="w-full text-left px-3 py-2 text-sm rounded-md hover:bg-accent text-foreground" role="menuitem">{t('editor.styles.lomo')}</button>
                </div>
              )}
            </div>
             <SmartToolButton tool="remove-background" icon={<MagicWandIcon className="w-5 h-5" />} label={t('editor.tools.remove_bg')} title={t('editor.tools.remove_bg')} />
             <SmartToolButton tool="face-retouch" icon={<UserIcon className="w-5 h-5" />} label={t('editor.tools.retouch')} title={t('editor.tools.retouch')} />
             <SmartToolButton tool="magic-expand" icon={<ExpandIcon className="w-5 h-5" />} label={t('editor.tools.expand')} title={t('editor.tools.expand')} />
          </div>
        </ImagePanel>
        <BeforeAfterSlider
          originalImageUrl={originalImageUrl}
          editedImageUrl={editedImageUrl}
          isLoading={isLoading && !editedImageUrl}
          filters={editedImageUrl ? { brightness, contrast, saturation } : undefined}
          onDownload={() => downloadImage(editedImageUrl!, currentIndex)}
          loadingText={t('editor.generating')}
          placeholderText={t('editor.edit_placeholder')}
        />
      </div>

      <div aria-live="polite" className="sr-only">
        {isLoading && t('editor.generating')}
        {error && `Error: ${error}`}
      </div>

      <ErrorDisplay message={error} />

      {editedImageUrl && !isLoading && (
        <div className="w-full max-w-6xl p-4 my-4 bg-card rounded-xl border border-border">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-lg font-semibold">{t('editor.fine_tune')}</h3>
            <button
              onClick={onResetAdjustments}
              className="text-muted-foreground text-sm font-medium px-3 py-1 rounded-lg hover:bg-accent transition-colors"
            >
              {t('editor.reset_adjustments')}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-4">
            <AdjustmentSlider id="brightness-slider" label={t('editor.brightness')} value={brightness} onChange={setBrightness} />
            <AdjustmentSlider id="contrast-slider" label={t('editor.contrast')} value={contrast} onChange={setContrast} />
            <AdjustmentSlider id="saturation-slider" label={t('editor.saturation')} value={saturation} onChange={setSaturation} />
          </div>
        </div>
      )}

      <div className="w-full max-w-6xl p-4 bg-card rounded-xl border border-border sticky bottom-4 shadow-2xl">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="relative w-full flex-grow">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={t('editor.prompt_placeholder')}
              className="w-full bg-input border border-border rounded-lg px-4 py-3 pr-10 text-foreground focus:ring-2 focus:ring-ring focus:outline-none transition-shadow"
              disabled={isLoading}
            />
            <button
              onClick={handleSavePrompt}
              disabled={isLoading || !prompt || favoritePrompts.includes(prompt)}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-muted-foreground rounded-full hover:bg-accent hover:text-accent-foreground disabled:text-muted disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors"
              aria-label={t('aria.save_prompt')}
              title={t('aria.save_prompt')}
            >
              <StarIcon className="w-5 h-5" />
            </button>
          </div>
          <div className="flex w-full sm:w-auto items-center gap-2">
             <button
              onClick={onUndo}
              disabled={isLoading || !canUndo}
              className="p-3 text-muted-foreground rounded-lg hover:bg-accent disabled:text-muted disabled:cursor-not-allowed disabled:hover:bg-transparent transition-colors"
              aria-label={t('aria.undo')}
            >
              <UndoIcon className="w-5 h-5" />
            </button>
            <button
              onClick={onRedo}
              disabled={isLoading || !canRedo}
              className="p-3 text-muted-foreground rounded-lg hover:bg-accent disabled:text-muted disabled:cursor-not-allowed disabled:hover:bg-transparent transition-colors"
              aria-label={t('aria.redo')}
            >
              <RedoIcon className="w-5 h-5" />
            </button>
             <button
                onClick={() => onSmartTool('auto-enhance')}
                disabled={isLoading}
                className="relative flex items-center justify-center gap-2 bg-secondary text-secondary-foreground font-semibold px-4 py-3 rounded-lg hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                aria-label={t('aria.auto_enhance')}
              >
                {premiumTools.includes('auto-enhance') && !isPremiumUser && (
                    <div className="absolute -top-1.5 -right-1.5 text-yellow-400 z-10" aria-hidden="true">
                        <CrownIcon className="w-4 h-4" />
                    </div>
                )}
                <SparkleIcon className="w-5 h-5" />
                <span>{t('editor.enhance')}</span>
              </button>
            {imageCount > 1 && successfullyEditedCount > 1 && (
              <button
                onClick={handleDownloadAll}
                disabled={isLoading}
                className="flex items-center justify-center gap-2 bg-secondary text-secondary-foreground font-semibold px-4 py-3 rounded-lg hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                aria-label={t('aria.download_all')}
              >
                <DownloadIcon className="w-5 h-5" />
                <span>{t('editor.download_all')}</span>
              </button>
            )}
            <button
              onClick={onGenerate}
              disabled={isLoading || !prompt}
              className="w-full sm:w-auto flex items-center justify-center bg-primary text-primary-foreground font-semibold px-6 py-3 rounded-lg hover:bg-primary/90 disabled:bg-muted disabled:text-muted-foreground disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? <SpinnerIcon className="w-5 h-5" /> : (imageCount > 1 ? t('editor.generate_for_all') : t('editor.generate'))}
            </button>
            <button
              onClick={onReset}
              className="text-muted-foreground font-medium px-4 py-3 rounded-lg hover:bg-accent transition-colors"
            >
              {t('editor.start_over')}
            </button>
          </div>
        </div>
        
        <div className="mt-4">
          <div className="flex items-center border-b border-border" role="tablist" aria-label="Prompt options">
              <TabButton id="suggestions" name={t('editor.suggestions')} activeTab={activeTab} setActiveTab={setActiveTab} />
              <TabButton id="my-prompts" name={t('editor.my_prompts')} activeTab={activeTab} setActiveTab={setActiveTab} />
          </div>
          <div className="pt-3 min-h-[80px]">
              {activeTab === 'suggestions' && (
                  <div id="tabpanel-suggestions" role="tabpanel" aria-labelledby="tab-suggestions" className="flex flex-col items-start gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        {(Object.keys(SUGGESTION_CATEGORIES) as Array<keyof typeof SUGGESTION_CATEGORIES>).map(category => (
                          <button 
                            key={category}
                            onClick={() => setActiveSuggestionCategory(category)}
                            className={`px-3 py-1 text-sm rounded-full transition-colors ${
                              activeSuggestionCategory === category 
                                ? 'bg-primary text-primary-foreground' 
                                : 'bg-muted text-muted-foreground hover:bg-accent'
                            }`}
                          >
                            {category}
                          </button>
                        ))}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                          {suggestedPrompts.map((p) => (
                              <PromptButton key={p} prompt={p} onClick={() => !isLoading && setPrompt(p)} disabled={isLoading} />
                          ))}
                      </div>
                      <button onClick={shuffleSuggestions} disabled={isLoading} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50">
                          <RefreshIcon className="w-4 h-4" />
                          {t('editor.see_more_ideas')}
                      </button>
                  </div>
              )}
              {activeTab === 'my-prompts' && (
                  <div id="tabpanel-my-prompts" role="tabpanel" aria-labelledby="tab-my-prompts">
                      {favoritePrompts.length > 0 ? (
                          <div className="flex flex-wrap items-center gap-2">
                              {favoritePrompts.map((p) => (
                                  <div key={p} className="flex items-center gap-1 bg-muted rounded-full transition-all">
                                      <button
                                        onClick={() => !isLoading && setPrompt(p)}
                                        disabled={isLoading}
                                        className="px-3 py-1 text-foreground text-sm rounded-full hover:bg-accent disabled:opacity-50 disabled:cursor-not-allowed"
                                      >
                                        {p}
                                      </button>
                                      <button onClick={() => handleDeletePrompt(p)} className="p-1 mr-1.5 text-muted-foreground hover:text-red-400 transition-colors rounded-full" aria-label={`Delete prompt: ${p}`}>
                                          <TrashIcon className="w-4 h-4" />
                                      </button>
                                  </div>
                              ))}
                          </div>
                      ) : (
                          <p className="text-sm text-muted-foreground text-center py-2">{t('editor.no_saved_prompts')}</p>
                      )}
                  </div>
              )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Editor;