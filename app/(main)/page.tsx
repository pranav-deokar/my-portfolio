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
import Lightbox from '@/components/film/chapters/Lightbox';

export default function HomePage() {
  return (
    <Film>
      <Hero />
      <Capabilities />
      <Work />
      <Research />
      <Journey />
      <Stack />
      <Evidence />
      <Code />
      <Contact />
      <Lightbox />
    </Film>
  );
}
