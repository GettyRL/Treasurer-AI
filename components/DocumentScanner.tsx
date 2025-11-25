import React, { useState } from 'react';
import { analyzeFinancialDocument } from '../services/geminiService';

const DocumentScanner: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setAnalysis(null);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile || !preview) return;

    setIsAnalyzing(true);
    try {
      // Remove data URL prefix for API
      const base64Data = preview.split(',')[1];
      const mimeType = selectedFile.type;
      
      const result = await analyzeFinancialDocument(base64Data, mimeType);
      setAnalysis(result);
    } catch (err) {
      console.error(err);
      setAnalysis("Error analyzing document. Please ensure API key is valid and file is an image.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h2 className="text-3xl font-mono font-bold text-white mb-2">INTELLIGENT DOCUMENT SCANNER</h2>
        <p className="text-gray-400 font-mono text-sm">Upload invoices or bank statements for instant Gemini 3 Pro Analysis.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Upload Section */}
        <div className="space-y-4">
          <div className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-center h-80 transition-all ${selectedFile ? 'border-neon-green bg-neon-green/5' : 'border-gray-700 hover:border-gray-500'}`}>
            {preview ? (
              <img src={preview} alt="Preview" className="max-h-full max-w-full object-contain rounded" />
            ) : (
              <>
                <svg className="w-12 h-12 text-gray-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <p className="text-gray-400 font-mono text-sm">Drag and drop or click to upload</p>
              </>
            )}
            <input 
              type="file" 
              accept="image/png, image/jpeg, image/webp" 
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </div>

          <button
            onClick={handleAnalyze}
            disabled={!selectedFile || isAnalyzing}
            className="w-full bg-neon-pink text-white font-bold font-mono py-4 rounded hover:bg-neon-pink/80 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(255,0,85,0.3)]"
          >
            {isAnalyzing ? 'ANALYZING PIXELS...' : 'INITIATE ANALYSIS'}
          </button>
        </div>

        {/* Results Section */}
        <div className="bg-terminal-panel border border-terminal-border rounded-xl p-6 h-full min-h-[400px] overflow-auto">
           <h3 className="text-neon-cyan font-bold font-mono mb-4 text-sm tracking-wider border-b border-terminal-border pb-2">ANALYSIS OUTPUT</h3>
           
           {isAnalyzing ? (
             <div className="space-y-3 animate-pulse">
               <div className="h-4 bg-gray-800 rounded w-3/4"></div>
               <div className="h-4 bg-gray-800 rounded w-1/2"></div>
               <div className="h-4 bg-gray-800 rounded w-5/6"></div>
             </div>
           ) : analysis ? (
             <div className="prose prose-invert prose-sm font-mono max-w-none text-gray-300 whitespace-pre-wrap">
               {analysis}
             </div>
           ) : (
             <p className="text-gray-600 font-mono text-sm">Waiting for document input...</p>
           )}
        </div>
      </div>
    </div>
  );
};

export default DocumentScanner;