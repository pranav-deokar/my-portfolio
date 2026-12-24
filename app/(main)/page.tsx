import Film from '@/components/film/Film';
import Hero from '@/components/film/chapters/Hero';
import Capabilities from '@/components/film/chapters/Capabilities';
import Work from '@/components/film/chapters/Work';
import Research from '@/components/film/chapters/Research';
import Journey from '@/components/film/chapters/Journey';
import Stack from '@/components/film/chapters/Stack';
import Evidence from '@/components/film/chapters/Evidence';
import Code from '@/components/film/chapters/Code';
import Contact from '@/components/film/chapters/Contact';
import World from '@/components/film/chapters/World';
import Marquee from '@/components/film/chapters/Marquee';
import Lightbox from '@/components/film/chapters/Lightbox';

export default function HomePage() {
  return (
    <Film>
      <Hero />
      <Capabilities />
      <World />
      <Marquee words={['Perception', 'Reasoning', 'Data', 'Software', 'Edge']} />
      <Work />
      <Marquee flip words={['AquaSweep', 'FinPilot AI', 'Transformer', 'AtomQuest']} />
      <Research />
      <Journey />
      <Marquee words={['Build', 'Measure', 'Ship', 'Repeat']} />
      <Stack />
      <Evidence />
      <Marquee flip words={['Let’s build something', 'Say hello']} />
      <Code />
      <Contact />
      <Lightbox />
    </Film>
  );
}
