/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { ApiKeyPrompt } from './ApiKeyPrompt';
import { HeadshotCreator } from './HeadshotCreator';

export default function App() {
  const [hasKey, setHasKey] = useState<boolean | null>(null);

  useEffect(() => {
    const checkKey = async () => {
      try {
        // @ts-ignore
        if (window.aistudio && window.aistudio.hasSelectedApiKey) {
          // @ts-ignore
          const selected = await window.aistudio.hasSelectedApiKey();
          setHasKey(selected);
        } else {
          // Fallback if not in AI Studio environment
          setHasKey(true);
        }
      } catch (e) {
        console.error(e);
        setHasKey(false);
      }
    };
    checkKey();
  }, []);

  if (hasKey === null) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-zinc-400 font-sans">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-zinc-800 border-t-blue-500 rounded-full animate-spin"></div>
          <p>Loading Studio...</p>
        </div>
      </div>
    );
  }

  if (!hasKey) {
    return <ApiKeyPrompt onKeySelected={() => setHasKey(true)} />;
  }

  return <HeadshotCreator />;
}
