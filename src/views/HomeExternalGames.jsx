import { useEffect, useRef, useState } from 'react';

export default function HomeExternalGames({ settings, onPlay }) {
    const strip = useRef(null);
    const [mediaReady, setMediaReady] = useState(false);
    useEffect(() => {
        // Let the homepage and its market controls paint before requesting game artwork.
        let secondFrame;
        const firstFrame = requestAnimationFrame(() => {
            secondFrame = requestAnimationFrame(() => setMediaReady(true));
        });
        return () => {
            cancelAnimationFrame(firstFrame);
            cancelAnimationFrame(secondFrame);
        };
    }, []);
    const banners = settings.external_game_design !== 'icon';
    const field = banners ? 'banner' : 'icon';
    const games = (settings.external_games || []).filter(game => game[field]);
    const signature = games.map(game => game.key).join(',');
    useEffect(() => {
        const row = strip.current;
        if (!mediaReady || !row || !banners || row.children.length < 2) return;
        let direction = 1;
        const timer = window.setInterval(() => {
            if (document.hidden || row.contains(document.activeElement)) return;
            const index = Math.round(row.scrollLeft / row.clientWidth);
            if (index >= row.children.length - 1) direction = -1;
            else if (index <= 0) direction = 1;
            row.scrollTo({ left: (index + direction) * row.clientWidth, behavior: 'smooth' });
        }, 2500);
        return () => window.clearInterval(timer);
    }, [mediaReady, banners, signature]);
    if (!games.length) return null;
    return (
        <div ref={strip} key={field} aria-label="External games" className={`flex overflow-x-auto mb-2 snap-x snap-mandatory ${banners ? '' : 'gap-2'}`}>
            {games.map(game => (
                <button key={game.key} type="button" aria-label={`Play ${game.name}`} onClick={() => onPlay(game.key)}
                    className="shrink-0 snap-start min-w-0" style={{ width: banners ? '100%' : 'calc((100% - 24px) / 4.2)' }}>
                    <div className="relative w-full rounded-md overflow-hidden bg-slate-200" style={{ aspectRatio: banners ? '3.125' : '1' }}>
                        {!mediaReady && <span className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-slate-700">{game.name}</span>}
                        {mediaReady && <img src={game[field]} alt="" decoding="async" loading="lazy" fetchpriority="low"
                            className="relative w-full h-full" style={{ objectFit: banners ? 'cover' : 'contain' }} />}
                    </div>
                    {!banners && <span className="block truncate text-xs font-semibold">{game.name}</span>}
                </button>
            ))}
        </div>
    );
}
