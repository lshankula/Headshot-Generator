import { useState } from 'react';
import { ImageUpload } from './ImageUpload';
import { Camera, Wand2, Download, RefreshCw, Sparkles, Loader2, ChevronDown } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

const BACKGROUNDS = ["Studio Gray Backdrop", "Pure White", "Corporate Office", "Outdoor Bokeh", "Brick Wall", "Abstract Gradient"];
const LIGHTING = ["Soft Rembrandt", "Bright & Airy", "Dramatic Cinematic", "Natural Window Light", "High Key"];
const ATTIRE = [
  "Business Formal (Suit/Tie)", 
  "Business Casual", 
  "Smart Casual",
  "Classic Polo Shirt",
  "Plain Black T-Shirt",
  "Plain White T-Shirt",
  "Tech Casual (Hoodie/Zip-up)",
  "Creative Professional", 
  "Elegant Evening"
];
const VIBES = ["Approachable & Friendly", "Confident & Authoritative", "Serious & Professional", "Creative & Expressive"];
const FRAMING = ["Close-up (Head and Shoulders)", "Medium Close-up (Chest up)", "Medium Shot (Waist up)", "Medium Long Shot (Knees up)", "Full Body"];

export function HeadshotCreator() {
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [sourceMimeType, setSourceMimeType] = useState<string>('');
  
  const [options, setOptions] = useState({
    background: BACKGROUNDS[0],
    lighting: LIGHTING[0],
    attire: ATTIRE[0],
    vibe: VIBES[0],
    framing: FRAMING[0]
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [loadingMessage, setLoadingMessage] = useState('');

  const handleGenerate = async () => {
    if (!sourceImage) return;
    
    setIsGenerating(true);
    setError('');
    setGeneratedImage(null);
    
    const loadingMessages = [
      "Setting up the studio...",
      "Adjusting the lighting...",
      "Preparing the backdrop...",
      "Directing the subject...",
      "Capturing the perfect shot...",
      "Retouching the final image...",
      "Almost there..."
    ];
    
    let messageIndex = 0;
    setLoadingMessage(loadingMessages[0]);
    const messageInterval = setInterval(() => {
      messageIndex = (messageIndex + 1) % loadingMessages.length;
      setLoadingMessage(loadingMessages[messageIndex]);
    }, 3000);

    try {
      // @ts-ignore
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || process.env.GEMINI_API_KEY });
      
      const prompt = `You are an expert photo retoucher. Your task is to edit the provided image while keeping the person's face EXACTLY the same.
      
      CRITICAL IDENTITY REQUIREMENT: Do NOT alter the person's facial features, eye shape, nose, mouth, skin tone, or hair structure. Their identity must remain 100% identical to the original photo. Do not redraw their face to look like someone else.
      
      Please make the following changes to the rest of the image:
      1. Change the clothing to: ${options.attire}
      2. Change the background to: ${options.background}
      3. Adjust the overall lighting to match: ${options.lighting}
      4. Match the framing/distance to: ${options.framing}
      5. Overall vibe: ${options.vibe}
      
      Remember: Preserve the person's exact age and face. Do NOT age them, do NOT add wrinkles. Apply flattering, smooth, natural retouching to the lighting and environment, but leave the core facial structure completely untouched.`;

      const modelsToTry = [
        'gemini-3-pro-image-preview',
        'gemini-3.1-flash-image-preview',
        'gemini-2.5-flash-image'
      ];

      let response;
      let lastError;

      for (const model of modelsToTry) {
        try {
          console.log(`Trying model: ${model}`);
          response = await ai.models.generateContent({
            model: model,
            contents: {
              parts: [
                {
                  inlineData: {
                    data: sourceImage.split(',')[1],
                    mimeType: sourceMimeType,
                  },
                },
                {
                  text: prompt,
                },
              ],
            },
            config: {
              ...(model !== 'gemini-2.5-flash-image' ? {
                imageConfig: {
                  aspectRatio: "3:4",
                  imageSize: "1K"
                }
              } : {})
            },
          });
          break; // Success
        } catch (err) {
          console.error(`Model ${model} failed:`, err);
          lastError = err;
        }
      }

      if (!response) {
        throw lastError || new Error("All models failed to generate the image.");
      }

      let foundImage = false;
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          const base64EncodeString = part.inlineData.data;
          const imageUrl = `data:${part.inlineData.mimeType || 'image/png'};base64,${base64EncodeString}`;
          setGeneratedImage(imageUrl);
          foundImage = true;
          break;
        }
      }
      
      if (!foundImage) {
        throw new Error("No image returned in the response.");
      }

    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to generate headshot.");
      if (err.message?.includes('Requested entity was not found')) {
        setError("API Key error. Please refresh the page and select your key again.");
      }
    } finally {
      clearInterval(messageInterval);
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-blue-500/30">
      <header className="border-b border-zinc-800/50 bg-zinc-950/80 backdrop-blur-xl sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Camera className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">ProShot Studio</h1>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Left Column: Input & Options */}
          <div className="lg:col-span-5 space-y-10">
            <section>
              <h2 className="text-xl font-medium mb-6 flex items-center gap-3">
                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-zinc-800 text-sm font-bold text-zinc-300">1</span>
                Upload Photo
              </h2>
              <ImageUpload 
                currentImage={sourceImage} 
                onImageSelect={(data, mime) => {
                  setSourceImage(data || null);
                  setSourceMimeType(mime);
                  setGeneratedImage(null);
                }} 
              />
            </section>

            <section className={`transition-all duration-500 ${sourceImage ? 'opacity-100 translate-y-0' : 'opacity-40 pointer-events-none translate-y-4'}`}>
              <h2 className="text-xl font-medium mb-6 flex items-center gap-3">
                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-zinc-800 text-sm font-bold text-zinc-300">2</span>
                Studio Settings
              </h2>
              
              <div className="space-y-6 bg-zinc-900/30 p-8 rounded-3xl border border-zinc-800/50 backdrop-blur-sm">
                <OptionSelect label="Framing / Distance" value={options.framing} options={FRAMING} onChange={(v) => setOptions({...options, framing: v})} />
                <OptionSelect label="Background" value={options.background} options={BACKGROUNDS} onChange={(v) => setOptions({...options, background: v})} />
                <OptionSelect label="Lighting" value={options.lighting} options={LIGHTING} onChange={(v) => setOptions({...options, lighting: v})} />
                <OptionSelect label="Attire" value={options.attire} options={ATTIRE} onChange={(v) => setOptions({...options, attire: v})} />
                <OptionSelect label="Vibe" value={options.vibe} options={VIBES} onChange={(v) => setOptions({...options, vibe: v})} />
              </div>
            </section>

            <button
              onClick={handleGenerate}
              disabled={!sourceImage || isGenerating}
              className="w-full bg-white hover:bg-zinc-200 text-black font-semibold py-5 px-6 rounded-2xl flex items-center justify-center gap-3 transition-all duration-300 disabled:opacity-50 disabled:hover:bg-white shadow-xl hover:shadow-2xl hover:-translate-y-1"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-6 h-6" />
                  Generate Headshot
                </>
              )}
            </button>
            
            {error && (
              <div className="p-5 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 text-sm leading-relaxed">
                {error}
              </div>
            )}
          </div>

          {/* Right Column: Result */}
          <div className="lg:col-span-7">
            <div className="sticky top-32">
              <h2 className="text-xl font-medium mb-6 flex items-center gap-3">
                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-zinc-800 text-sm font-bold text-zinc-300">3</span>
                Result
              </h2>
              
              <div className="bg-zinc-900/30 border border-zinc-800/50 rounded-[2.5rem] overflow-hidden aspect-[3/4] relative flex items-center justify-center shadow-2xl backdrop-blur-sm">
                {isGenerating ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950/90 backdrop-blur-md z-10">
                    <div className="w-20 h-20 relative mb-8">
                      <div className="absolute inset-0 border-4 border-zinc-800 rounded-full"></div>
                      <div className="absolute inset-0 border-4 border-white rounded-full border-t-transparent animate-spin"></div>
                    </div>
                    <p className="text-xl font-medium text-zinc-200 animate-pulse">{loadingMessage}</p>
                  </div>
                ) : generatedImage ? (
                  <div className="w-full h-full relative group">
                    <img src={generatedImage} alt="Generated Headshot" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500 flex items-end justify-center pb-10 gap-4">
                      <a 
                        href={generatedImage} 
                        download="proshot-headshot.png"
                        className="bg-white text-black px-8 py-4 rounded-full font-semibold flex items-center gap-2 hover:bg-zinc-200 transition-transform hover:scale-105 shadow-xl"
                      >
                        <Download className="w-5 h-5" />
                        Download High-Res
                      </a>
                      <button 
                        onClick={handleGenerate}
                        className="bg-zinc-800/90 backdrop-blur text-white px-8 py-4 rounded-full font-semibold flex items-center gap-2 hover:bg-zinc-700 transition-transform hover:scale-105 shadow-xl"
                      >
                        <RefreshCw className="w-5 h-5" />
                        Regenerate
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center p-12 max-w-md">
                    <div className="w-24 h-24 bg-zinc-800/50 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                      <Wand2 className="w-12 h-12 text-zinc-500" />
                    </div>
                    <p className="text-zinc-300 text-xl font-medium mb-3">Your professional headshot will appear here</p>
                    <p className="text-zinc-500 leading-relaxed">Upload a photo and configure your studio settings to begin the AI generation process.</p>
                  </div>
                )}
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}

function OptionSelect({ label, value, options, onChange }: { label: string, value: string, options: string[], onChange: (v: string) => void }) {
  return (
    <div>
      <label className="block text-sm font-medium text-zinc-400 mb-3">{label}</label>
      <div className="relative">
        <select 
          value={value} 
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-zinc-950/50 border border-zinc-800 text-zinc-200 rounded-2xl pl-5 pr-12 py-4 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all cursor-pointer font-medium"
        >
          {options.map(opt => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
        <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500">
          <ChevronDown className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}
