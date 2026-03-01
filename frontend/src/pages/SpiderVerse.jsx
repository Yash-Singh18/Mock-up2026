import React, { useEffect, useRef, useLayoutEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './SpiderVerse.css';

gsap.registerPlugin(ScrollTrigger);

/* ─────────────────────── Cinematic Text Blocks ─────────────────────── */
const STORY_BLOCKS = [
    {
        align: 'left',
        tag: 'THE ORIGIN',
        title: 'With Great Power…',
        body: 'Miles Morales never asked to be a hero. Bitten by a genetically altered spider in a hidden underground lab, his world shattered overnight. His uncle — gone. His mentor — gone. Now the fate of Brooklyn, and every reality connected to it, hangs by a single thread. This isn\'t just another origin story. This is YOUR origin. Step into the suit and discover what it truly means to carry the weight of the Spider.',
    },
    {
        align: 'right',
        tag: 'THE MULTIVERSE',
        title: 'Infinite Realities. One War.',
        body: 'For the first time ever in gaming, traverse the entire Spider-Verse in real time. Over 12 fully explorable dimensions — from the noir-drenched 1930s New York to the neon-soaked cyberpunk future of Nueva York 2099. Each universe has its own villains, side quests, collectible suits, and branching storylines. Your choices in one dimension ripple across all others. No two playthroughs are ever the same.',
    },
    {
        align: 'left',
        tag: 'THE THREAT',
        title: 'The Spot Is Unraveling Reality',
        body: 'Dr. Jonathan Ohnn didn\'t just open a portal — he became one. The Spot has evolved beyond anything the Spider-People have faced before. He\'s tearing dimensional barriers apart, merging timelines, and creating paradoxes that erase heroes from existence. Boss battles span multiple realities simultaneously. You\'ll fight him in freefall between dimensions, on collapsing buildings, and in the void between universes. This is the most ambitious villain encounter ever designed.',
    },
    {
        align: 'right',
        tag: 'THE ARSENAL',
        title: '70+ Suits. Infinite Power.',
        body: 'Every iconic suit from the comics, films, and animated series — meticulously recreated with unique abilities. The Symbiote suit enhances your strength but darkens your morality meter. The 2099 suit unlocks futuristic gadgets like holographic decoys and anti-gravity webbing. The Spider-Punk suit lets you weaponize sound waves. Mix and match suit powers, upgrade your web-shooters, and craft your own signature fighting style. This is the deepest character customization system in any superhero game.',
    },
    {
        align: 'left',
        tag: 'OPEN WORLD',
        title: 'A Living, Breathing New York',
        body: 'This isn\'t a backdrop — it\'s a character. Manhattan, Brooklyn, Queens, and Harlem rendered at 1:1 scale with dynamic weather, real-time day-night cycles, and over 200 random crime events. Citizens remember you. Stop a mugging in Harlem and they\'ll wave next time you swing by. Ignore crime and watch public trust plummet. Street vendors sell spider-themed merch. Graffiti artists tag walls with your emblem. This city breathes, reacts, and evolves based on every decision you make.',
    },
    {
        align: 'right',
        tag: 'THE SQUAD',
        title: '5 Playable Spiders. One Mission.',
        body: 'Switch between Miles Morales, Spider-Gwen, Peter B. Parker, Spider-Man 2099, and Spider-Punk — each with completely unique movesets, skill trees, and story arcs. Miles channels bio-electric venom strikes. Gwen uses her ballet training for fluid aerial combat. Miguel deploys futuristic nanotech. Hobie smashes through enemies with anarchic punk energy. Play solo or team up in 4-player online co-op to tackle the hardest raid missions the multiverse has to offer.',
    },
    {
        align: 'left',
        tag: 'THE COMBAT',
        title: 'Combat That Feels Like a Movie',
        body: 'Insomniac-level combat meets Into the Spider-Verse animation style. Chain 50-hit aerial combos. Trigger cinematic slow-motion finishers that shift the art style mid-fight. Perfect-dodge to activate Spider-Sense mode where time freezes and you counter with devastating multi-enemy takedowns. Web-zip between targets, slam enemies through floors, swing-kick through glass windows, and yank weapons mid-air. Every fight feels like the climax of a blockbuster film. Haptic feedback on PS5 makes every punch land in your hands.',
    },
    {
        align: 'right',
        tag: 'THE EDITION',
        title: 'Vanguard Exclusive Edition',
        body: 'Only available through the Vanguard Store — the Collector\'s Web Edition includes: the base game, all 3 upcoming DLC story expansions (The Symbiote War, Spider-Gwen: Ghost Spider, and 2099: Edge of Time), an exclusive Vanguard-themed suit with unique web effects, a steelbook case with lenticular art, a 120-page concept art book, and early access to the multiplayer beta. Limited to 10,000 units worldwide. Digital deluxe buyers get the soundtrack, making-of documentary, and a unique in-game Vanguard Store easter egg. This is the definitive way to experience the Spider-Verse.',
    },
];

/* ─────────────────────── Component ─────────────────────── */
const SpiderVerse = () => {
    const navigate = useNavigate();
    const pageRef = useRef(null);
    const heroRef = useRef(null);
    const heroTitleRef = useRef(null);
    const heroSubRef = useRef(null);
    const heroTagRef = useRef(null);
    const blockRefs = useRef([]);
    const ctaRef = useRef(null);
    const overlayRef = useRef(null);
    const videoWrapRef = useRef(null);

    useLayoutEffect(() => {
        const ctx = gsap.context(() => {
            /* ── Hero entrance animation ── */
            const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
            heroTl
                .from(heroTagRef.current, { opacity: 0, y: -30, duration: 0.8 })
                .from(heroTitleRef.current?.children, {
                    opacity: 0,
                    y: 60,
                    stagger: 0.15,
                    duration: 1,
                }, '-=0.4')
                .from(heroSubRef.current, { opacity: 0, y: 20, duration: 0.6 }, '-=0.5');

            /* ── Hero parallax on scroll ── */
            gsap.to(heroRef.current, {
                yPercent: -30,
                opacity: 0,
                ease: 'none',
                scrollTrigger: {
                    trigger: heroRef.current,
                    start: 'top top',
                    end: 'bottom top',
                    scrub: true,
                },
            });

            /* ── Video scale on scroll ── */
            gsap.to(videoWrapRef.current, {
                scale: 1.15,
                ease: 'none',
                scrollTrigger: {
                    trigger: pageRef.current,
                    start: 'top top',
                    end: 'bottom bottom',
                    scrub: true,
                },
            });

            /* ── Overlay: purely transparent transition ── */
            gsap.fromTo(overlayRef.current,
                { opacity: 0 },
                {
                    opacity: 0.45,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: pageRef.current,
                        start: 'top top',
                        end: 'bottom bottom',
                        scrub: true,
                    },
                }
            );

            /* ── Story blocks stagger in from left/right ── */
            blockRefs.current.forEach((block) => {
                if (!block) return;
                const isLeft = block.classList.contains('sv-block--left');

                gsap.from(block.querySelector('.sv-block-inner'), {
                    x: isLeft ? -120 : 120,
                    opacity: 0,
                    duration: 1.2,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: block,
                        start: 'top 80%',
                        end: 'top 40%',
                        toggleActions: 'play none none reverse',
                    },
                });

                /* Subtle parallax on each block */
                gsap.to(block.querySelector('.sv-block-inner'), {
                    y: -30,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: block,
                        start: 'top bottom',
                        end: 'bottom top',
                        scrub: true,
                    },
                });
            });

            /* ── CTA section ── */
            if (ctaRef.current) {
                gsap.from(ctaRef.current.querySelector('.sv-cta-inner'), {
                    opacity: 0,
                    scale: 0.85,
                    y: 60,
                    duration: 1,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: ctaRef.current,
                        start: 'top 75%',
                        toggleActions: 'play none none reverse',
                    },
                });
            }

        }, pageRef);

        return () => ctx.revert();
    }, []);

    return (
        <div className="sv-page" ref={pageRef}>
            {/* ── Fixed Background Video ── */}
            <div className="sv-video-wrap" ref={videoWrapRef}>
                <video
                    className="sv-video"
                    autoPlay
                    loop
                    muted
                    playsInline
                >
                    <source src="/videos/spiddy.mp4" type="video/mp4" />
                </video>
            </div>

            {/* ── Dark overlay ── */}
            <div className="sv-overlay" ref={overlayRef} />

            {/* ── Grain texture ── */}
            <div className="sv-grain" aria-hidden />

            {/* ── Back Button ── */}
            <button className="sv-back" onClick={() => navigate(-1)} aria-label="Go back">
                <ArrowLeft size={20} />
            </button>

            {/* ── Hero Opening ── */}
            <section className="sv-hero" ref={heroRef}>
                <div className="sv-hero-content">
                    <span className="sv-hero-tag" ref={heroTagRef}>VANGUARD STORE × MARVEL</span>
                    <h1 className="sv-hero-title" ref={heroTitleRef}>
                        <span className="sv-title-line sv-title-red">SPIDER</span>
                        <span className="sv-title-line sv-title-blue">VERSE</span>
                    </h1>
                    <p className="sv-hero-sub" ref={heroSubRef}>Scroll to enter the multiverse</p>
                    <div className="sv-scroll-arrow">▼</div>
                </div>
            </section>

            {/* ── Story Blocks ── */}
            <div className="sv-story-area">
                {STORY_BLOCKS.map((block, i) => (
                    <section
                        key={i}
                        className={`sv-block sv-block--${block.align}`}
                        ref={(el) => (blockRefs.current[i] = el)}
                    >
                        <div className="sv-block-inner">
                            <span className="sv-block-tag">{block.tag}</span>
                            <h2 className="sv-block-title">{block.title}</h2>
                            <p className="sv-block-body">{block.body}</p>
                            <div className="sv-block-line" />
                        </div>
                    </section>
                ))}
            </div>

            {/* ── Final CTA ── */}
            <section className="sv-cta" ref={ctaRef}>
                <div className="sv-cta-inner">
                    <span className="sv-cta-tag">COMING SOON</span>
                    <h2 className="sv-cta-title">
                        The Web Awaits<span className="sv-dot">.</span>
                    </h2>
                    <p className="sv-cta-desc">
                        Pre-order now and be the first to swing into the multiverse.
                        Exclusive Vanguard Store editions available at launch.
                    </p>
                    <button className="sv-cta-btn" onClick={() => navigate('/store')}>
                        <ExternalLink size={16} />
                        Explore the Store
                    </button>
                </div>
            </section>

            {/* ── Decorative web lines ── */}
            <div className="sv-web-line sv-web-line--1" aria-hidden />
            <div className="sv-web-line sv-web-line--2" aria-hidden />
        </div>
    );
};

export default SpiderVerse;
