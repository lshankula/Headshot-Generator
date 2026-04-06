import { useState } from 'react';
import { Key } from 'lucide-react';

export function ApiKeyPrompt({ onKeySelected }: { onKeySelected: () => void }) {
  const [isSelecting, setIsSelecting] = useState(false);
  const [error, setError] = useState('');

  const handleSelectKey = async () => {
    setIsSelecting(true);
    setError('');
    try {
      // @ts-ignore
      if (window.aistudio && window.aistudio.openSelectKey) {
        // @ts-ignore
        await window.aistudio.openSelectKey();
        // Assume success after triggering
        onKeySelected();
      } else {
        // Fallback for local dev
        onKeySelected();
      }
    } catch (err: any) {
      if (err.message?.includes('Requested entity was not found')) {
        setError('Key not found. Please try selecting it again.');
      } else {
        setError(err.message || 'Failed to select API key.');
      }
    } finally {
      setIsSelecting(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-4 text-zinc-100 font-sans">
      <div className="max-w-md w-full bg-zinc-900 border border-zinc-800 rounded-3xl p-8 text-center shadow-2xl">
        <div className="w-20 h-20 bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-6">
          <Key className="w-10 h-10 text-zinc-400" />
        </div>
        <h1 className="text-2xl font-semibold mb-3">API Key Required</h1>
        <p className="text-zinc-400 mb-8 leading-relaxed">
          To generate professional, high-resolution headshots, ProShot Studio requires access to advanced image models. Please select a paid Google Cloud API key to continue.
        </p>
        <button
          onClick={handleSelectKey}
          disabled={isSelecting}
          className="w-full bg-white text-black font-medium py-4 px-4 rounded-2xl hover:bg-zinc-200 transition-colors disabled:opacity-50"
        >
          {isSelecting ? 'Selecting...' : 'Select API Key'}
        </button>
        {error && <p className="text-red-400 mt-4 text-sm">{error}</p>}
        <p className="text-zinc-500 text-sm mt-8">
          <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="underline hover:text-zinc-300 transition-colors">
            Learn more about billing
          </a>
        </p>
      </div>
    </div>
  );
}
