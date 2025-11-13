
import React, { useState, useCallback, useEffect } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import ImageUploader from './components/ImageUploader';
import Editor from './components/Editor';
import CropModal from './components/CropModal';
import { editImageWithGemini } from './services/geminiService';
import { fileToBase64, urlToFile } from './utils/fileUtils';
import ModeToggle from './components/ModeToggle';
import ImageGenerator from './components/ImageGenerator';
import CommunityHub from './components/CommunityHub';
import AuthModal from './components/AuthModal';
import { useTranslation } from './i18n';

export type AppMode = 'edit' | 'generate' | 'community';
export type SmartTool = 
  | 'remove-background' 
  | 'style-van-gogh' 
  | 'style-anime' 
  | 'style-cartoon' 
  | 'face-retouch' 
  | 'magic-expand'
  | 'auto-enhance'
  | 'add-clarity'
  | 'style-vintage'
  | 'style-bw'
  | 'style-lomo';

interface User {
  email: string;
}

const PREMIUM_TOOLS: SmartTool[] = ['remove-background', 'face-retouch', 'magic-expand', 'add-clarity', 'auto-enhance'];

const App: React.FC = () => {
  const { t } = useTranslation();
  const [mode, setMode] = useState<AppMode>('edit');

  // State for Edit Mode
  const [originalImages, setOriginalImages] = useState<File[]>([]);
  const [originalImageUrls, setOriginalImageUrls] = useState<string[]>([]);
  const [editedImageUrls, setEditedImageUrls] = useState<(string | null)[]>([]);
  const [errors, setErrors] = useState<(string | null)[]>([]);
  const [adjustments, setAdjustments] = useState<{ brightness: number; contrast: number; saturation: number; }[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [prompt, setPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isCropModalOpen, setIsCropModalOpen] = useState<boolean>(false);
  const [imageToCropIndex, setImageToCropIndex] = useState<number | null>(null);

  // Undo/Redo State
  const [historyStacks, setHistoryStacks] = useState<(string | null)[][]>([]);
  const [redoStacks, setRedoStacks] = useState<(string | null)[][]>([]);
  
  // Auth State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [activityCount, setActivityCount] = useState(0);
  
  const isPremiumUser = !!currentUser;

  // Interactive UI Effect
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('mode-edit', 'mode-generate', 'mode-community');
    root.classList.add(`mode-${mode}`);
  }, [mode]);
  
  const trackActivity = useCallback(() => {
    if (currentUser) return; // Don't track for logged-in users
    const newCount = activityCount + 1;
    setActivityCount(newCount);
    if (newCount >= 2) {
      setAuthMode('signup');
      setIsAuthModalOpen(true);
    }
  }, [activityCount, currentUser]);


  const handleImageUpload = (files: File[]) => {
    originalImageUrls.forEach(url => URL.revokeObjectURL(url));
    setOriginalImages(files);
    setOriginalImageUrls(files.map(file => URL.createObjectURL(file)));
    setEditedImageUrls(Array(files.length).fill(null));
    setErrors(Array(files.length).fill(null));
    const defaultAdjustments = { brightness: 100, contrast: 100, saturation: 100 };
    setAdjustments(Array(files.length).fill(defaultAdjustments));
    setHistoryStacks(Array(files.length).fill([]));
    setRedoStacks(Array(files.length).fill([]));
    setCurrentIndex(0);
    setPrompt('');
  };

  const handleStartEditingFromCommunity = useCallback(async (imageUrl: string, editPrompt: string) => {
    setIsLoading(true);
    try {
      const file = await urlToFile(imageUrl, `community-image-${Date.now()}.jpg`, 'image/jpeg');
      handleImageUpload([file]);
      setPrompt(editPrompt);
      setMode('edit');
    } catch (error) {
      console.error("Failed to load community image for editing:", error);
      // Optionally, set an error state to show to the user
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleGenerate = useCallback(async () => {
    if (originalImages.length === 0 || !prompt) {
      const newErrors = [...errors];
      newErrors[currentIndex] = t('editor.error_no_prompt');
      setErrors(newErrors);
      return;
    }
    
    trackActivity();

    // Save current state to history for all images before generating
    const newHistoryStacks = [...historyStacks];
    const newRedoStacks = [...redoStacks];
    originalImages.forEach((_, index) => {
        newHistoryStacks[index] = [...(newHistoryStacks[index] || []), editedImageUrls[index]];
        newRedoStacks[index] = []; // Clear redo on new action
    });
    setHistoryStacks(newHistoryStacks);
    setRedoStacks(newRedoStacks);

    setIsLoading(true);
    setErrors(Array(originalImages.length).fill(null));
    // Don't reset edited URLs here, let the results update them
    setAdjustments(originalImages.map(() => ({ brightness: 100, contrast: 100, saturation: 100 })));

    const editPromises = originalImages.map(async (image) => {
        const { base64Data, mimeType } = await fileToBase64(image);
        const generatedImageBase64 = await editImageWithGemini(base64Data, mimeType, prompt);
        if (generatedImageBase64) {
            return `data:image/png;base64,${generatedImageBase64}`;
        }
        throw new Error('The API did not return an image.');
    });

    const results = await Promise.allSettled(editPromises);

    const newEditedUrls: (string | null)[] = [];
    const newErrors: (string | null)[] = [];

    results.forEach(result => {
        if (result.status === 'fulfilled') {
            newEditedUrls.push(result.value);
            newErrors.push(null);
        } else {
            newEditedUrls.push(null);
            newErrors.push(result.reason instanceof Error ? result.reason.message : 'An unknown error occurred.');
        }
    });

    setEditedImageUrls(newEditedUrls);
    setErrors(newErrors);
    setIsLoading(false);

  }, [originalImages, prompt, errors, currentIndex, editedImageUrls, historyStacks, redoStacks, t, trackActivity]);

  const handleSmartTool = useCallback(async (tool: SmartTool) => {
    const imageToEdit = originalImages[currentIndex];
    if (!imageToEdit) return;

    if (PREMIUM_TOOLS.includes(tool) && !isPremiumUser) {
        setAuthMode('signup');
        setIsAuthModalOpen(true);
        return;
    }
    
    trackActivity();

    // Save current state to history before applying tool
    const currentHistory = historyStacks[currentIndex] || [];
    const newHistoryForCurrent = [...currentHistory, editedImageUrls[currentIndex]];
    
    const newHistoryStacks = [...historyStacks];
    newHistoryStacks[currentIndex] = newHistoryForCurrent;
    setHistoryStacks(newHistoryStacks);

    // Clear redo stack for current image
    const newRedoStacks = [...redoStacks];
    newRedoStacks[currentIndex] = [];
    setRedoStacks(newRedoStacks);


    let toolPrompt = '';
    switch (tool) {
      case 'remove-background':
        toolPrompt = "Remove the background completely, leaving only the main subject with clean edges on a transparent background. The output must be a PNG file with transparency.";
        break;
      case 'style-van-gogh':
        toolPrompt = "Transform this image into a painting in the style of Vincent van Gogh, with swirling brushstrokes and vibrant colors.";
        break;
      case 'style-anime':
        toolPrompt = "Convert this image into a detailed anime art style, with clean lines, cel-shading, and expressive eyes.";
        break;
      case 'style-cartoon':
        toolPrompt = "Redraw this image in a playful, modern cartoon style, with bold outlines and simplified, bright colors.";
        break;
      case 'face-retouch':
        toolPrompt = "Perform a natural face retouch on the main subject. Smooth the skin subtly, brighten the eyes, and reduce minor blemishes without making it look artificial. Preserve the original skin texture as much as possible.";
        break;
      case 'magic-expand':
        toolPrompt = "Extend the borders of this image by 25% on all sides, intelligently filling in the new areas to match the existing scene. This is also known as outpainting or magic expand. Maintain the original style and lighting.";
        break;
      case 'auto-enhance':
        toolPrompt = "Perform an automatic enhancement on this photo. Improve lighting, color balance, and sharpness to make it look more vibrant and clear, while maintaining a natural look.";
        break;
      case 'add-clarity':
        toolPrompt = "Increase the clarity of this image. Intelligently boost local contrast to bring out texture and detail without creating halos or over-sharpening the entire photo.";
        break;
      case 'style-vintage':
        toolPrompt = "Apply a vintage filter to this image, giving it a faded, warm, 1970s film look with subtle grain.";
        break;
      case 'style-bw':
        toolPrompt = "Convert this image to a high-contrast, dramatic black and white photograph. Emphasize shadows and highlights.";
        break;
      case 'style-lomo':
        toolPrompt = "Apply a Lomo photography effect to this image, with high saturation, vignetting, and strong color contrasts.";
        break;
      default:
        return;
    }

    setIsLoading(true);
    const newErrors = [...errors];
    newErrors[currentIndex] = null;
    setErrors(newErrors);

    const newEditedUrls = [...editedImageUrls];
    newEditedUrls[currentIndex] = null; // Visually clear while loading
    setEditedImageUrls(newEditedUrls);

    try {
      const { base64Data, mimeType } = await fileToBase64(imageToEdit);
      const generatedImageBase64 = await editImageWithGemini(base64Data, mimeType, toolPrompt);

      if (generatedImageBase64) {
        const newEditedUrls = [...editedImageUrls];
        newEditedUrls[currentIndex] = `data:image/png;base64,${generatedImageBase64}`;
        setEditedImageUrls(newEditedUrls);
      } else {
        throw new Error('The API did not return an image.');
      }
    } catch (err) {
      const newErrors = [...errors];
      newErrors[currentIndex] = err instanceof Error ? err.message : 'An unknown error occurred.';
      setErrors(newErrors);
    } finally {
      setIsLoading(false);
    }
  }, [originalImages, currentIndex, editedImageUrls, errors, historyStacks, redoStacks, isPremiumUser, trackActivity]);


  const handleReset = () => {
    originalImageUrls.forEach(url => URL.revokeObjectURL(url));
    editedImageUrls.forEach(url => url && URL.revokeObjectURL(url));
    setOriginalImages([]);
    setOriginalImageUrls([]);
    setEditedImageUrls([]);
    setErrors([]);
    setAdjustments([]);
    setHistoryStacks([]);
    setRedoStacks([]);
    setCurrentIndex(0);
    setPrompt('');
    setIsLoading(false);
    setActivityCount(0); // Reset activity on new session
  };
  
  const handleUndo = () => {
    const currentHistory = historyStacks[currentIndex];
    if (!currentHistory || currentHistory.length === 0) return;

    const previousState = currentHistory[currentHistory.length - 1];
    const newHistoryForCurrent = currentHistory.slice(0, -1);

    const currentState = editedImageUrls[currentIndex];
    const currentRedo = redoStacks[currentIndex] || [];
    const newRedoForCurrent = [currentState, ...currentRedo];
    
    // Update stacks
    const newHistoryStacks = [...historyStacks];
    newHistoryStacks[currentIndex] = newHistoryForCurrent;
    setHistoryStacks(newHistoryStacks);
    
    const newRedoStacks = [...redoStacks];
    newRedoStacks[currentIndex] = newRedoForCurrent;
    setRedoStacks(newRedoStacks);
    
    // Update displayed image
    const newEditedUrls = [...editedImageUrls];
    newEditedUrls[currentIndex] = previousState;
    setEditedImageUrls(newEditedUrls);
  };

  const handleRedo = () => {
    const currentRedo = redoStacks[currentIndex];
    if (!currentRedo || currentRedo.length === 0) return;

    const nextState = currentRedo[0];
    const newRedoForCurrent = currentRedo.slice(1);

    const currentState = editedImageUrls[currentIndex];
    const currentHistory = historyStacks[currentIndex] || [];
    const newHistoryForCurrent = [...currentHistory, currentState];
    
    // Update stacks
    const newRedoStacks = [...redoStacks];
    newRedoStacks[currentIndex] = newRedoForCurrent;
    setRedoStacks(newRedoStacks);
    
    const newHistoryStacks = [...historyStacks];
    newHistoryStacks[currentIndex] = newHistoryForCurrent;
    setHistoryStacks(newHistoryStacks);
    
    // Update displayed image
    const newEditedUrls = [...editedImageUrls];
    newEditedUrls[currentIndex] = nextState;
    setEditedImageUrls(newEditedUrls);
  };

  const handleAdjustmentChange = (
    type: 'brightness' | 'contrast' | 'saturation',
    value: number
  ) => {
    setAdjustments(prev => {
      const newAdjustments = [...prev];
      if (newAdjustments[currentIndex]) {
        newAdjustments[currentIndex] = { ...newAdjustments[currentIndex], [type]: value };
      }
      return newAdjustments;
    });
  };

  const resetCurrentAdjustments = () => {
      setAdjustments(prev => {
          const newAdjustments = [...prev];
          if (newAdjustments[currentIndex]) {
              newAdjustments[currentIndex] = { brightness: 100, contrast: 100, saturation: 100 };
          }
          return newAdjustments;
      });
  };

  const openCropModal = (index: number) => {
    setImageToCropIndex(index);
    setIsCropModalOpen(true);
  };

  const handleApplyCrop = (croppedImageFile: File) => {
    if (imageToCropIndex === null) return;
    const newUrl = URL.createObjectURL(croppedImageFile);
    const newOriginalImages = [...originalImages];
    const newOriginalImageUrls = [...originalImageUrls];
    URL.revokeObjectURL(newOriginalImageUrls[imageToCropIndex]);
    newOriginalImages[imageToCropIndex] = croppedImageFile;
    newOriginalImageUrls[imageToCropIndex] = newUrl;
    setOriginalImages(newOriginalImages);
    setOriginalImageUrls(newOriginalImageUrls);
    setIsCropModalOpen(false);
    setImageToCropIndex(null);
  };
  
  const handleAuthSuccess = (user: User) => {
    setCurrentUser(user);
    setIsAuthModalOpen(false);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActivityCount(0); // Reset for new guest session
  };


  const currentAdjustments = adjustments[currentIndex] || { brightness: 100, contrast: 100, saturation: 100 };
  const canUndo = (historyStacks[currentIndex]?.length ?? 0) > 0;
  const canRedo = (redoStacks[currentIndex]?.length ?? 0) > 0;

  const renderContent = () => {
    switch (mode) {
      case 'edit':
        if (originalImageUrls.length === 0) {
          return <ImageUploader onImageUpload={handleImageUpload} />;
        }
        return (
          <>
            <Editor
              originalImageUrl={originalImageUrls[currentIndex]}
              editedImageUrl={editedImageUrls[currentIndex]}
              editedImageUrls={editedImageUrls}
              prompt={prompt}
              setPrompt={setPrompt}
              onGenerate={handleGenerate}
              onReset={handleReset}
              isLoading={isLoading}
              error={errors[currentIndex]}
              brightness={currentAdjustments.brightness}
              setBrightness={(val) => handleAdjustmentChange('brightness', val)}
              contrast={currentAdjustments.contrast}
              setContrast={(val) => handleAdjustmentChange('contrast', val)}
              saturation={currentAdjustments.saturation}
              setSaturation={(val) => handleAdjustmentChange('saturation', val)}
              onResetAdjustments={resetCurrentAdjustments}
              currentIndex={currentIndex}
              setCurrentIndex={setCurrentIndex}
              imageCount={originalImages.length}
              onCrop={() => openCropModal(currentIndex)}
              onSmartTool={handleSmartTool}
              onUndo={handleUndo}
              onRedo={handleRedo}
              canUndo={canUndo}
              canRedo={canRedo}
              isPremiumUser={isPremiumUser}
              premiumTools={PREMIUM_TOOLS}
            />
            {isCropModalOpen && imageToCropIndex !== null && (
              <CropModal
                imageUrl={originalImageUrls[imageToCropIndex]}
                onClose={() => setIsCropModalOpen(false)}
                onApply={handleApplyCrop}
              />
            )}
          </>
        );
      case 'generate':
        return <ImageGenerator onGenerate={trackActivity} />;
      case 'community':
        return <CommunityHub onStartEdit={handleStartEditingFromCommunity} />;
      default:
        return null;
    }
  };


  return (
    <div className="flex flex-col min-h-screen font-sans bg-background text-foreground transition-colors duration-300">
      <Header 
        currentUser={currentUser}
        onLoginClick={() => { setAuthMode('login'); setIsAuthModalOpen(true); }}
        onSignUpClick={() => { setAuthMode('signup'); setIsAuthModalOpen(true); }}
        onLogout={handleLogout}
      />
      <main className="flex-grow flex flex-col items-center p-4 md:p-8">
        <ModeToggle mode={mode} setMode={setMode} />
        {isLoading && mode !== 'edit' && (
          <div className="flex flex-col items-center justify-center flex-grow">
            <p>Loading Editor...</p>
          </div>
        )}
        {!isLoading && renderContent()}
      </main>
      <Footer />
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
        initialMode={authMode}
      />
    </div>
  );
};

export default App;
