
import React, { useEffect, useState, useRef, useCallback } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Stats from './components/Stats';
import Donation from './components/Donation';
import Chatbot from './components/Chatbot';
import { supabaseService, supabase } from './services/supabaseService';
import { Activity, Achievement, Branch, NewsItem, Notice, InternshipContent, Cause } from './types';

const App: React.FC = () => {
  const [data, setData] = useState<{
    gallery: Activity[],
    achievements: Achievement[],
    branches: Branch[],
    activities: Activity[],
    notices: Notice[],
    news: NewsItem[],
    internship: InternshipContent[],
    causes: Cause[],
    about: string,
    banner: string
  }>({
    gallery: [],
    achievements: [],
    branches: [],
    activities: [],
    notices: [],
    news: [],
    internship: [],
    causes: [],
    about: '',
    banner: ''
  });

  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const slideshowInterval = useRef<number | null>(null);

  const fetchAllData = useCallback(async () => {
    try {
      const [g, ach, br, act, not, nws, int, cs, ab, bn] = await Promise.all([
        supabaseService.getGalleryImages(),
        supabaseService.getAchievements(),
        supabaseService.getBranches(),
        supabaseService.getActivities(),
        supabaseService.getNotices(),
        supabaseService.getNews(),
        supabaseService.getInternshipContent(),
        supabaseService.getCauses(),
        supabaseService.getAboutContent(),
        supabaseService.getBanner()
      ]);
      setData({ 
        gallery: g, 
        achievements: ach, 
        branches: br, 
        activities: act, 
        notices: not, 
        news: nws, 
        internship: int, 
        causes: cs, 
        about: ab,
        banner: bn
      });
    } catch (err) {
      console.error("Data fetch failed", err);
    }
  }, []);

  useEffect(() => {
    fetchAllData();

    const channel = supabase
      .channel('supabase-realtime-global')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public' },
        (payload) => {
          fetchAllData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchAllData]);

  useEffect(() => {
    if (data.gallery.length > 0 && !isPaused) {
      slideshowInterval.current = window.setInterval(() => {
        setActiveSlide((prev) => (prev + 1) % data.gallery.length);
      }, 4000);
    }
    return () => {
      if (slideshowInterval.current) clearInterval(slideshowInterval.current);
    };
  }, [data.gallery, isPaused]);

  return (
    <div className="min-h-screen bg-slate-50 selection:bg-emerald-100 selection:text-emerald-900">
      <Navbar />
      
      <main className="pt-36 lg:pt-48">
        <Hero customBanner={data.banner} />
        
        <div id="stats-section" className="relative z-20 -mt-8 container mx-auto px-6">
          <Stats />
        </div>

        <section id="gallery" className="py-24 bg-white overflow-hidden scroll-mt-24">
          <div className="container mx-auto px-6 text-center">
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4 section-title tracking-tight uppercase">Impact Gallery</h2>
            <p className="text-slate-500 mb-12 max-w-2xl mx-auto italic">Hover over photos to pause and view our mission in detail.</p>
            
            <div 
              className="relative max-w-5xl mx-auto h-[400px] md:h-[600px] rounded-[3rem] shadow-2xl overflow-hidden group cursor-pointer border-8 border-slate-50 bg-slate-900"
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
            >
              {data.gallery.length > 0 ? data.gallery.map((item, index) => (
                <div 
                  key={item.id}
                  className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${index === activeSlide ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
                >
                  <div 
                    className="absolute inset-0 bg-cover bg-center blur-2xl opacity-30 scale-110"
                    style={{ backgroundImage: `url(${item.imageUrl})` }}
                  ></div>
                  <img src={item.imageUrl} alt={item.title} className="relative z-10 w-full h-full object-contain" />
                  <div className="absolute inset-0 z-20 bg-gradient-to-t from-slate-900/90 via-transparent to-transparent flex flex-col justify-end p-12 text-left">
                    <h3 className="text-white text-3xl font-black mb-2">{item.title}</h3>
                    <p className="text-emerald-400 font-bold uppercase tracking-[0.2em] text-sm">{item.caption || 'Field Operations'}</p>
                  </div>
                </div>
              )) : (
                <div className="w-full h-full flex items-center justify-center text-slate-500">Loading Gallery...</div>
              )}
            </div>
          </div>
        </section>

        <section id="about" className="py-24 bg-slate-50 relative overflow-hidden scroll-mt-24">
          <div className="container mx-auto px-6 max-w-4xl relative z-10 text-center">
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-12 section-title tracking-tight uppercase">About Us</h2>
            <div className="bg-white p-12 rounded-[3rem] shadow-xl border border-white">
              <p className="text-slate-600 text-xl leading-relaxed italic">"{data.about || "Eradicating hunger in Bettiah."}"</p>
            </div>
          </div>
        </section>

        <section id="achievements" className="py-24 bg-slate-900 text-white relative scroll-mt-24">
          <div className="container mx-auto px-6 relative z-10">
            <h2 className="text-3xl md:text-4xl font-extrabold text-center mb-16 section-title tracking-tight uppercase">Our Achievements</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
              {data.achievements.map((ach) => (
                <div key={ach.id} className="bg-white/5 backdrop-blur-md p-10 rounded-[3rem] border border-white/10 group">
                  {ach.imageUrl && (
                    <div className="w-full h-[650px] overflow-hidden rounded-[2.5rem] mb-8 shadow-2xl border-4 border-white/10">
                      <img src={ach.imageUrl} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt={ach.description} />
                    </div>
                  )}
                  <h3 className="text-4xl font-black mb-2 tracking-tighter text-emerald-400">{ach.count}</h3>
                  <p className="text-white font-bold uppercase tracking-widest text-xs mb-4">{ach.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="branches" className="py-24 bg-white scroll-mt-24">
          <div className="container mx-auto px-6 text-center">
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-16 section-title tracking-tight uppercase">Our Branches</h2>
            <div className="flex flex-wrap justify-center gap-10">
              {data.branches.map((br) => (
                <div key={br.id} className="bg-slate-50 p-10 rounded-[3rem] border border-slate-100 w-full max-w-sm">
                  <h3 className="text-2xl font-bold text-slate-900 mb-2">{br.name}</h3>
                  <p className="text-slate-500 uppercase tracking-widest text-xs">{br.location}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <Donation />
      </main>

      <footer className="bg-slate-900 text-white pt-24 pb-12 text-center">
        <p className="text-slate-500 text-[10px] uppercase tracking-[0.4em] font-black">© 2024 Roti Bank Bettiah | Serving with Compassion</p>
      </footer>
      <Chatbot />
    </div>
  );
};

export default App;
