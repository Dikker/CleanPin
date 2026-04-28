import { useEffect, useState } from 'react';
import { Newspaper, RefreshCcw } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import ReactMarkdown from 'react-markdown';
import { NewsItem } from '../types';

export default function NewsFeed() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [manualSummary, setManualSummary] = useState<string | null>(null);

  const fetchNews = async () => {
    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });
      const prompt = `Generate a daily digest of 3 environmental news items or sustainability tips relevant to the Philippines and SDG 11 (Sustainable Cities). 
      Format as JSON with fields id, title, summary, date (YYYY-MM-DD), source.
      The date should be today: ${new Date().toISOString().split('T')[0]}.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json"
        }
      });

      const parsedNews = JSON.parse(response.text || '[]');
      setNews(parsedNews);
      
      // Also get a brief encouraging quote/summary
      const summaryResp = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: "Write a short, powerful 1-sentence message about why community action in trash mapping matters for the Philippines."
      });
      setManualSummary(summaryResp.text);

    } catch (error) {
      console.error("Failed to fetch news:", error);
      // Fallback
      setNews([{
        id: '1',
        title: 'SDG 11 Progress in Metro Manila',
        summary: 'Community efforts in waste segregation have increased by 15% in major urban centers.',
        date: new Date().toISOString().split('T')[0],
        source: 'Sustainability Watch'
      }]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Newspaper className="text-emerald-600" size={20} />
          <h3 className="text-xs font-bold uppercase tracking-widest text-neutral-500">Daily Green Feed</h3>
        </div>
        <button 
          onClick={fetchNews}
          className="p-2 hover:bg-neutral-100 rounded-full transition-colors text-neutral-400 hover:text-emerald-500"
          title="Refresh news"
        >
          <RefreshCcw size={16} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      {manualSummary && (
        <div className="p-4 bg-emerald-600 rounded-xl text-white shadow-xl shadow-emerald-100 italic text-sm">
          "{manualSummary}"
        </div>
      )}

      <div className="space-y-4">
        {loading ? (
          Array(3).fill(0).map((_, i) => (
            <div key={i} className="animate-pulse space-y-2">
              <div className="h-4 bg-neutral-200 rounded w-3/4"></div>
              <div className="h-10 bg-neutral-100 rounded"></div>
            </div>
          ))
        ) : (
          news.map((item) => (
            <div key={item.id} className="group cursor-default">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-tighter">{item.source}</span>
                <span className="text-[10px] text-neutral-400">•</span>
                <span className="text-[10px] text-neutral-400">{item.date}</span>
              </div>
              <h4 className="text-sm font-bold group-hover:text-emerald-600 transition-colors">{item.title}</h4>
              <p className="text-xs text-neutral-500 mt-1 leading-relaxed">{item.summary}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
