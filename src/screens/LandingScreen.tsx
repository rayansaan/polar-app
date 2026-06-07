import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Separator } from '../components/ui/separator';
import {
  Film,
  ArrowRight,
  Compass,
  BookOpen,
  Filter,
} from 'lucide-react';
import styles from './LandingScreen.module.css';

/* ============================================================
   LANDING HEADER
   ============================================================ */

interface LandingHeaderProps {
  onNavigate: (path: string) => void;
}

const LandingHeader: React.FC<LandingHeaderProps> = ({ onNavigate }) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { label: 'Films', path: '/feed' },
    { label: 'Carte', path: '/map' },
    { label: 'Recherche', path: '/search' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? styles.headerScrolled : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-12 flex items-center justify-between h-16">
        <button
          onClick={() => onNavigate('/home')}
          className="flex items-center gap-2 text-polar-ink"
        >
          <Film className="w-5 h-5" />
          <span className="text-lg font-bold tracking-tight">PōLAR</span>
        </button>

        <nav className="hidden md:flex items-center gap-8">
          {navItems.map((item) => (
            <button
              key={item.path}
              onClick={() => onNavigate(item.path)}
              className="text-sm font-medium text-polar-ink-2 hover:text-polar-ink transition-colors"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <Button
          variant="default"
          size="sm"
          onClick={() => onNavigate('/feed')}
          className="text-xs uppercase tracking-widest"
        >
          Explorer
        </Button>
      </div>
    </header>
  );
};

/* ============================================================
   HERO SECTION
   ============================================================ */

interface HeroSectionProps {
  onExplore: () => void;
}

const HeroSection: React.FC<HeroSectionProps> = ({ onExplore }) => {
  const particles = useMemo(() => {
    return Array.from({ length: 50 }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      duration: `${8 + Math.random() * 12}s`,
      delay: `${Math.random() * 5}s`,
      size: `${1 + Math.random() * 2}px`,
    }));
  }, []);

  return (
    <section
      className={`relative min-h-[90vh] flex items-center ${styles.heroBackground}`}
    >
      {/* Coins de repérage */}
      <div className={styles.heroBackgroundBottomLeft} />
      <div className={styles.heroBackgroundBottomRight} />

      {/* Particules */}
      {particles.map((p) => (
        <div
          key={p.id}
          className={styles.particle}
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
            animationDuration: p.duration,
            animationDelay: p.delay,
          }}
        />
      ))}

      {/* Contenu */}
      <div className="relative z-20 max-w-7xl mx-auto px-6 lg:px-12 w-full">
        <div className="max-w-2xl">
          <h1
            className={`text-4xl sm:text-5xl lg:text-7xl font-bold text-polar-white leading-[1.1] tracking-tight mb-6 ${styles.fadeInUp}`}
          >
            L'univers cinéma,
            <br />
            réinventé
          </h1>

          <p
            className={`text-base lg:text-lg text-polar-ink-3 mb-10 max-w-lg leading-relaxed ${styles.fadeInUpDelay1}`}
          >
            Explorez les lieux de tournage, plongez dans des analyses critiques
            et découvrez le cinéma sous un nouvel angle.
          </p>

          <div className={`${styles.fadeInUpDelay2}`}>
            <Button
              variant="default"
              size="lg"
              onClick={onExplore}
              className="text-sm uppercase tracking-widest group"
            >
              Explorer les films
              <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

/* ============================================================
   FEATURES TITLE
   ============================================================ */

const FeaturesTitle: React.FC = () => {
  return (
    <section className="bg-polar-bg py-20 lg:py-32">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="max-w-2xl">
          <h2 className="text-3xl lg:text-5xl font-bold text-polar-ink leading-tight tracking-tight mb-6">
            Tout le cinéma,
            <br />
            en un seul endroit.
          </h2>
          <p className="text-base text-polar-ink-3 leading-relaxed">
            PōLAR rassemble cartographie, analyses et découverte pour offrir une
            expérience cinématographique unique et immersive.
          </p>
        </div>
      </div>
    </section>
  );
};

/* ============================================================
   FEATURES CARDS
   ============================================================ */

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  offsetClass: string;
}

const FeatureCard: React.FC<FeatureCardProps> = ({
  icon,
  title,
  description,
  offsetClass,
}) => {
  return (
    <div className={offsetClass}>
      <Card className="h-full border-polar-border bg-polar-surface hover:border-polar-ink-3 transition-colors">
        <CardContent className="p-6 lg:p-8">
          <div className="w-10 h-10 flex items-center justify-center bg-polar-ink text-polar-white mb-5">
            {icon}
          </div>
          <h3 className="text-lg font-semibold text-polar-ink mb-3 tracking-tight">
            {title}
          </h3>
          <p className="text-sm text-polar-ink-3 leading-relaxed">
            {description}
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

const FeaturesCards: React.FC = () => {
  const features = [
    {
      icon: <Compass className="w-5 h-5" />,
      title: 'Carte des lieux',
      description:
        'Explorez les lieux de tournage à travers le monde. Cartographie interactive et repérage géographique de vos films préférés.',
      offsetClass: styles.cardOffset1,
    },
    {
      icon: <BookOpen className="w-5 h-5" />,
      title: 'Analyses critiques',
      description:
        'Plongées en profondeur dans le cinéma. Décryptages, critiques et perspectives uniques sur les grandes œuvres.',
      offsetClass: styles.cardOffset2,
    },
    {
      icon: <Filter className="w-5 h-5" />,
      title: 'Recherche avancée',
      description:
        'Trouvez exactement ce que vous cherchez. Filtres par réalisateur, genre, année, pays et bien plus encore.',
      offsetClass: styles.cardOffset3,
    },
  ];

  return (
    <section className="bg-polar-bg pb-20 lg:pb-32">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {features.map((feature) => (
            <FeatureCard key={feature.title} {...feature} />
          ))}
        </div>
      </div>
    </section>
  );
};

/* ============================================================
   LANDING FOOTER
   ============================================================ */

const LandingFooter: React.FC = () => {
  const footerLinks = [
    { label: 'Films', path: '/feed' },
    { label: 'Carte', path: '/map' },
    { label: 'Recherche', path: '/search' },
    { label: 'Profil', path: '/profile' },
  ];

  const navigate = useNavigate();

  return (
    <footer className="bg-polar-surface border-t border-polar-border">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-12">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-8">
          <div>
            <div className="flex items-center gap-2 text-polar-ink mb-3">
              <Film className="w-5 h-5" />
              <span className="text-lg font-bold tracking-tight">PōLAR</span>
            </div>
            <p className="text-xs text-polar-ink-3 uppercase tracking-wider">
              Analyses cinématographiques
            </p>
          </div>

          <nav className="flex flex-wrap gap-6">
            {footerLinks.map((link) => (
              <button
                key={link.path}
                onClick={() => navigate(link.path)}
                className="text-sm text-polar-ink-2 hover:text-polar-ink transition-colors"
              >
                {link.label}
              </button>
            ))}
          </nav>
        </div>

        <Separator className="my-8 bg-polar-border" />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <p className="text-xs text-polar-ink-3">
            © 2026 PōLAR. Tous droits réservés.
          </p>
          <p className="text-xs text-polar-ink-3">
            Conçu avec passion pour les cinéphiles.
          </p>
        </div>
      </div>
    </footer>
  );
};

/* ============================================================
   LANDING SCREEN (principal)
   ============================================================ */

export const LandingScreen: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-polar-bg">
      <LandingHeader onNavigate={navigate} />
      <HeroSection onExplore={() => navigate('/feed')} />
      <FeaturesTitle />
      <FeaturesCards />
      <LandingFooter />
    </div>
  );
};

export default LandingScreen;
