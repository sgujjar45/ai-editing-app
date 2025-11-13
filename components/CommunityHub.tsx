
import React from 'react';
import BeforeAfterSlider from './BeforeAfterSlider';
import { useTranslation } from '../i18n';

interface CommunityHubProps {
  onStartEdit: (originalImageUrl: string, prompt: string) => void;
}

const communityEdits = [
  {
    id: 1,
    title: 'Enchanted Forest',
    author: 'AI Artist',
    originalUrl: 'https://images.pexels.com/photos/167699/pexels-photo-167699.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    editedUrl: 'https://storage.googleapis.com/aistudio-hosting/images/b1.png',
    prompt: 'Transform this forest into an enchanted, magical woodland at night, with glowing mushrooms, mystical fog, and faint fairy lights in the trees.',
  },
  {
    id: 2,
    title: 'Cyberpunk Coast',
    author: 'Visionary AI',
    originalUrl: 'https://images.pexels.com/photos/3225517/pexels-photo-3225517.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    editedUrl: 'https://storage.googleapis.com/aistudio-hosting/images/b2.png',
    prompt: 'Convert this coastal view into a futuristic cyberpunk city with neon signs reflecting on the water, towering holographic billboards, and flying vehicles in the sky.',
  },
  {
    id: 3,
    title: 'Galactic Dreams',
    author: 'Gemini Creator',
    originalUrl: 'https://images.pexels.com/photos/2832034/pexels-photo-2832034.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    editedUrl: 'https://storage.googleapis.com/aistudio-hosting/images/b3.png',
    prompt: 'Change the night sky into a breathtaking galactic nebula with vibrant colors, add a second moon, and make the lake reflect the cosmos perfectly.',
  },
  {
    id: 4,
    title: 'Steampunk Adventurer',
    author: 'Imagina AI',
    originalUrl: 'https://images.pexels.com/photos/417344/pexels-photo-417344.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    editedUrl: 'https://storage.googleapis.com/aistudio-hosting/images/b4.png',
    prompt: 'Reimagine the person as a steampunk adventurer. Give them brass goggles on their forehead, leather and gear-adorned clothing, and change the background to a fantastical, cloudy sky with airships.',
  },
];

const CommunityHub: React.FC<CommunityHubProps> = ({ onStartEdit }) => {
  const { t } = useTranslation();
  return (
    <div className="w-full max-w-7xl mx-auto">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight text-foreground">{t('community.title')}</h1>
        <p className="mt-4 text-lg text-muted-foreground">{t('community.subtitle')}</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {communityEdits.map((edit) => (
          <div key={edit.id} className="bg-card p-4 rounded-2xl border border-border flex flex-col">
            <div className="rounded-xl overflow-hidden mb-4">
               <BeforeAfterSlider 
                originalImageUrl={edit.originalUrl}
                editedImageUrl={edit.editedUrl}
                onDownload={()=>{}} // Not needed here
                loadingText=""
                placeholderText=""
               />
            </div>
            <div className="flex-grow flex flex-col">
                <h3 className="text-xl font-bold text-card-foreground">{edit.title}</h3>
                <p className="text-sm text-muted-foreground mb-3">{t('community.by_author', { author: edit.author })}</p>
                <p className="text-sm font-mono bg-muted p-3 rounded-md text-muted-foreground flex-grow">
                  "{edit.prompt}"
                </p>
            </div>
            <button
              onClick={() => onStartEdit(edit.originalUrl, edit.prompt)}
              className="mt-4 w-full bg-primary text-primary-foreground font-semibold py-3 rounded-lg hover:bg-primary/90 transition-colors"
            >
              {t('community.try_this_edit')}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CommunityHub;