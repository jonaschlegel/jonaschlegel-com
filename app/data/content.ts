import {
  BsBehance,
  BsBluesky,
  BsGithub,
  BsInstagram,
  BsLinkedin,
} from 'react-icons/bs';
import jonaConference from '../images/jona-images/jona-oulu_conference-presentation.jpg';
import adventuressCover from '../images/archive/adventuress-cover.jpg';
import archaeologyJournaling from '../images/archive/archaeology-journaling.png';
import archaeologyOfBias from '../images/archive/archaeology-of-bias.png';
import archeomatch from '../images/archive/archeomatch.png';
import archink2024Overview from '../images/archive/archink-2024-overview.webp';
import archink2025 from '../images/archive/archink-2025.png';
import dhBenelux from '../images/archive/dh-benelux.jpg';
import dutchLearningPlatform from '../images/archive/dutch-learning-platform.png';
import exploringArchaeologicalDisciplines from '../images/archive/exploring-archaeological-disciplines.webp';
import muestairFindings from '../images/archive/muestair-findings.png';
import geophysicalProspection from '../images/archive/muestair-hero.png';
import muestairMethods from '../images/archive/muestair-methods.png';
import necessaryReunions from '../images/archive/necessary-reunions.png';
import pastforwardhub from '../images/archive/pastforwardhub-1.webp';
import pastforwardhubDetail from '../images/archive/pastforwardhub-2.webp';
import pastrace from '../images/all-work/pastrace-brand-identity.webp';
import romanBurial from '../images/archive/roman-burial.jpg';
import surinameTijdmachine from '../images/archive/suriname-tijdmachine-1.webp';
import surinameTijdmachineDetail from '../images/archive/suriname-tijdmachine-2.webp';
import { archink2021Gallery } from '../content/galleries/archink-2021';
import { archink2022Gallery } from '../content/galleries/archink-2022';
import { archink2023Gallery } from '../content/galleries/archink-2023';
import { archink2024Gallery } from '../content/galleries/archink-2024';
import { archink2025Gallery } from '../content/galleries/archink-2025';

/** Navigation links used in the header and footer. */
export const navLinks = [
  { name: 'Selected', href: '/' },
  { name: 'Work', href: '/work' },
  { name: 'Projects', href: '/projects' },
  { name: 'About', href: '/about' },
  { name: 'Contact', href: '#contact' },
] as const;

/** Portfolio projects data including metadata, images, and service tags. */
export const projectsData = {
  heading: 'Featured Projects',
  projectsList: [
    {
      id: '1',
      name: 'Suriname Tijdmachine',
      slug: 'suriname-tijdmachine',
      image: surinameTijdmachine,
      description:
        'I work on the maps and search tools for this archive of Surinamese history.',
      services: [
        'web development & design for archaeology',
        'archaeological research & communication',
      ],
      isFeatured: true,
      year: '2025–2026',
      location: 'Netherlands / Suriname',
      institution: 'Huygens Institute (KNAW) / Stichting Pica',
      role: 'Web development and interface design',
      tools: [
        'Next.js',
        'TypeScript',
        'Leaflet',
        'Linked Open Data',
        'IIIF',
        'AnnoRepo',
      ],
      objective:
        "Build a central digital platform integrating multiple historical databases from Suriname's past onto interactive maps, making dispersed archival sources searchable in one place.",
      targetGroup: [
        'Researchers and genealogists studying Surinamese history',
        'Heritage institutions such as Rijksmuseum and Nationaal Archief',
        'Citizen scientists and community members exploring family histories',
      ],
      challenges: [
        'Integrating data from multiple institutions with different formats and standards',
        'Presenting sensitive colonial and slavery-related history with appropriate context',
      ],
      outcome:
        'The maps show streets in Paramaribo and former plantations. You can look up people and places in civil records, neighbourhood registers, slave registers and emancipation records.',
      impact: [
        'Connected to UNESCO Memory of the World-registered slave registers',
        'Cross-institutional collaboration between Dutch and Surinamese heritage organisations',
        'Citizen science integration enabling community-driven historical research',
      ],
      galleryImages: [
        {
          src: surinameTijdmachineDetail,
          caption:
            'Historical map and archival records in Suriname Tijdmachine',
        },
      ],
      externalUrl: 'https://surinametijdmachine.org/',
    },
    {
      id: '2',
      name: 'PastForwardHub',
      slug: 'pastforwardhub',
      image: pastforwardhub,
      description:
        'I co-founded PastForwardHub, a directory for archaeologists.',
      services: ['web development & design for archaeology'],
      isFeatured: false,
      year: '2025–present',
      location: 'Amsterdam & Vienna',
      institution: 'PastForwardHub',
      role: 'Co-founder, designer and developer',
      tools: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Figma'],
      objective:
        'Build a sustainable career platform for archaeologists offering a directory, job board, resources, and community features to address systemic job insecurity in the field.',
      targetGroup: [
        'Archaeological professionals seeking stable career paths',
        'Students and early-career researchers exploring opportunities',
        'Institutions and organisations looking to hire archaeologists',
      ],
      challenges: [
        'Building a platform that addresses systemic career challenges rather than offering short-term fixes',
        'Coordinating co-founder responsibilities across design, development, marketing, and fundraising',
      ],
      outcome:
        'The site lists jobs and career resources. Our Kickstarter campaign had 29 backers and fell short of its funding goal.',
      impact: [
        'Endorsed by key archaeological organisations across Europe',
        'Developed a crowdfunding campaign with the founding team',
        'First dedicated global career platform for the archaeology sector',
      ],
      galleryImages: [
        {
          src: pastforwardhubDetail,
          caption: 'PastForwardHub directory and research resources',
        },
      ],
      externalUrl: 'https://pastforwardhub.com/',
    },
    {
      id: '3',
      name: 'Necessary Reunions',
      slug: 'necessary-reunions',
      image: necessaryReunions,
      description:
        'I worked on a viewer for 30 Dutch East India Company maps of Kerala.',
      services: [
        'web development & design for archaeology',
        'archaeological research & communication',
      ],
      isFeatured: false,
      year: '2025',
      location: 'Netherlands / Kerala, India',
      institution: 'Huygens Institute / University of Amsterdam',
      role: 'Research and interface design',
      tools: [
        'Next.js',
        'React',
        'IIIF',
        'Computer vision (MapReader, Meta AI Segment Everything)',
        'HTR (Loghi toolkit)',
        'Georeferencing',
        'AnnoRepo',
      ],
      objective:
        'Reconnect Dutch East India Company (VOC) maps with textual archives, annotate 30 Kerala maps from the Leupe collection, and create a comprehensive gazetteer linking historical and modern place names.',
      targetGroup: [
        'Historians and humanities researchers studying colonial-era South Asia',
        'Cultural heritage professionals and archival specialists',
        'Researchers working with the GLOBALISE project and colonial-era archives',
      ],
      challenges: [
        'Integrating historical handwriting recognition with cartographic analysis across 30 maps',
        'Building interfaces for complex archival research spanning multiple institutions and countries',
      ],
      outcome:
        'The same place can appear under different names on a map and in a written record. Our team linked the maps to a searchable index of historical and present-day place names. The project received NWO XS funding.',
      impact: [
        'NWO XS grant-funded research project at the Huygens Institute',
        'Platform, datasets, and code published on Zenodo and GitHub for open access',
        'Connects 30 historical VOC maps with textual archives, feeding into the larger GLOBALISE project',
      ],
      externalUrl: 'https://necessaryreunions.org/',
    },
    {
      id: '4',
      name: 'DH BeNeLux',
      slug: 'dh-benelux',
      image: dhBenelux,
      description:
        'I redesigned the website for the Digital Humanities Benelux community.',
      services: ['web development & design for archaeology'],
      isFeatured: false,
      year: '2025',
      role: 'Design and development',
      tools: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Leaflet'],
      objective:
        'Redesign the DH BeNeLux website as a hub for the digital humanities community in Belgium, Netherlands, and Luxembourg, with interactive conference maps, journal browsing, and news.',
      targetGroup: [
        'Digital humanities researchers in the BeNeLux region',
        'Conference organisers and attendees',
        'Journal authors and readers',
      ],
      outcome:
        'You can browse past conferences on a map, check the programme and search the journal archive.',
      externalUrl: 'https://dhbenelux.vercel.app/',
    },
    {
      id: 'archink-challenge-2025',
      name: 'archInk Drawing Challenge 2025',
      slug: 'archink-2025',
      image: archink2025Gallery[0]!.src,
      description: 'Thirteen drawings from October 2025.',
      services: ['scientific & archaeological illustration'],
      isFeatured: false,
      year: '2025',
      role: 'Concept and illustration',
      tools: ['Procreate', 'iPad', 'Pen & Ink'],
      objective:
        'Create daily ink drawings responding to archaeological prompts during October, using visual metaphors and conceptual illustration to communicate complex archaeological ideas to broad audiences.',
      targetGroup: [
        'Archaeological illustration enthusiasts and fellow #archInk participants',
        'Science communication audiences on social media',
        'Students and educators exploring archaeology through art',
      ],
      outcome:
        'Among the subjects were shell tools, flint, bronze and the traces left on objects after use.',
      impact: [
        'Contributed to public archaeology outreach through visual science communication',
        'Engaged with the global Inktober community while maintaining archaeological focus',
      ],
      publications: [
        {
          title: '#archInk: Inktober and Archaeology',
          venue: 'archaeoINK Blog',
          url: 'https://www.archaeoink.com/blog/archInk-Inktober-and-archaeology',
        },
        {
          title:
            'Switching Gears from archInk to Inktober for Fresh Inspiration',
          venue: 'archaeoINK Blog',
          url: '/blog/switching-gears-from-archink-to-inktober',
        },
        {
          title:
            'How Visual Communication Can Transform Public Archaeology into Engaging Conversations',
          venue: 'archaeoINK Blog',
          url: '/blog/public-archaeology',
        },
        {
          title:
            'The Power of Conceptual Illustrations in Archaeological Communication during Inktober 2024',
          venue: 'archaeoINK Blog',
          url: 'https://www.archaeoink.com/blog/conceptual-illustrations-in-inktober',
        },
      ],
      galleryImages: archink2025Gallery,
      externalUrl:
        'https://www.archaeoink.com/blog/archInk-Inktober-and-archaeology',
    },
    {
      id: '5',
      name: 'archInk — Interactive Stratigraphic Profile',
      slug: 'archink-stratigraphic-profile',
      image: archink2025,
      description:
        'I drew a section through seven layers of soil and rock, from the surface to bedrock.',
      services: [
        'web development & design for archaeology',
        'scientific & archaeological illustration',
      ],
      isFeatured: false,
      year: '2025',
      role: 'Illustration and development',
      tools: ['Next.js', 'TypeScript', 'Procreate'],
      objective:
        'Create an interactive visualisation of archaeological stratigraphy, illustrating 7 excavation layers from present day to natural bedrock with period-specific artifacts and soil descriptions.',
      targetGroup: [
        'Archaeology students learning stratigraphic principles',
        'Educators teaching excavation methods',
        'Public audiences curious about how archaeological excavation works',
      ],
      outcome:
        'Select a layer to see its soil description, the period it represents and examples of finds.',
      externalUrl: 'https://arch-ink-transformation.vercel.app/',
    },
    {
      id: '6',
      name: 'ArcheoMatch',
      slug: 'archeomatch',
      image: archeomatch,
      description:
        'A quiz I designed for students choosing a subject within archaeology.',
      services: ['web development & design for archaeology'],
      isFeatured: false,
      year: '2025 (in development)',
      role: 'Concept, design and development',
      tools: ['Next.js', 'TypeScript', 'Tailwind CSS'],
      objective:
        'Help students and curious people discover their ideal archaeological discipline through a gamified personality quiz and swipe-based exploration of 47 disciplines.',
      targetGroup: [
        'Prospective archaeology students choosing a specialisation',
        'Career explorers curious about archaeology',
        'Educators looking for engaging outreach tools',
      ],
      challenges: [
        'Designing a matching algorithm that balances personality science with archaeological discipline characteristics',
        'Keeping 47 discipline profiles accurate, engaging, and visually distinct',
      ],
      outcome:
        'Students can follow suggestions based on their answers or browse all 47 subjects.',
      externalUrl: 'https://v0-archaeology-discipline-tinder.vercel.app/',
    },
    {
      id: '7',
      name: 'The Archaeology of Bias',
      slug: 'archaeology-of-bias',
      image: archaeologyOfBias,
      description:
        'How does an early assumption affect what we notice during an excavation?',
      services: [
        'web development & design for archaeology',
        'archaeological research & communication',
      ],
      isFeatured: false,
      year: '2025 (in progress)',
      role: 'Research, design and development',
      tools: ['Next.js', 'TypeScript', 'Tailwind CSS'],
      objective:
        'Present and explain common biases in archaeology — sampling, survivorship, confirmation, presentism, cultural, and funding bias — through an interactive, educational web experience.',
      targetGroup: [
        'Archaeology students developing critical thinking skills',
        'Researchers reflecting on methodological assumptions',
        'Public audiences interested in how we interpret the past',
      ],
      challenges: [
        'Presenting complex epistemological concepts in an accessible, engaging format',
        'Balancing academic rigour with visual interactivity',
      ],
      outcome:
        'I made six illustrated cards about bias in archaeological interpretation. Each card gives an example and links to further reading.',
      externalUrl: 'https://v0-the-archaeology-of-bias.vercel.app/',
    },
    {
      id: '8',
      name: 'Archaeology Journaling',
      slug: 'archaeology-journaling',
      image: archaeologyJournaling,
      description:
        'I built a sketchbook for timed drawing sessions using objects from museum collections.',
      services: ['web development & design for archaeology'],
      isFeatured: false,
      year: '2025',
      role: 'Concept, design and development',
      tools: ['Next.js', 'TypeScript', 'Tailwind CSS'],
      objective:
        'Combine archaeology journaling with daily drawing practices, letting users explore artifacts from major museum collections and build a personal sketchbook journal with progress tracking.',
      targetGroup: [
        'Archaeology students practising observational drawing',
        'Illustrators looking for daily drawing challenges',
        'Museum enthusiasts and drawing practice communities',
      ],
      outcome:
        'Choose an object, set a timer and save the drawing in your sketchbook. The images come from open collections including the Rijksmuseum, the Smithsonian and The Met.',
      externalUrl: 'https://v0-archaeology-journaling-website.vercel.app/',
    },
    {
      id: '9',
      name: 'Dutch Learning Platform',
      slug: 'dutch-learning-platform',
      image: dutchLearningPlatform,
      description: 'I built a set of exercises to practise Dutch.',
      services: ['web development & design for archaeology'],
      isFeatured: false,
      year: '2025',
      role: 'Design and development',
      tools: ['Next.js', 'TypeScript', 'Tailwind CSS'],
      objective:
        'Create an interactive learning tool for Dutch language learners covering vocabulary, articles (de/het), verb tenses, modal verbs, conjunctions, and test preparation.',
      targetGroup: [
        'Dutch language learners at A1/A2 level',
        'Integration course students preparing for exams',
        'Expats learning Dutch for daily life',
      ],
      outcome:
        'The exercises cover vocabulary, verb forms and grammar, including when to use de or het.',
      externalUrl: 'https://dutch-learning-platform.vercel.app/',
    },
    {
      id: '10',
      name: 'Roman Burial Reconstruction',
      slug: 'roman-burial',
      image: romanBurial,
      description:
        'A mother and daughter were buried together in Roman Ovilava, now Wels in Austria.',
      services: ['scientific & archaeological illustration'],
      isFeatured: true,
      year: '2024',
      location: 'Ovilava (Wels), Austria',
      institution: 'Journal of Archaeological Science: Reports',
      role: 'Scientific illustration',
      tools: ['Procreate', 'Scientific illustration techniques'],
      objective:
        'Accurately reconstruct a Roman-era double burial based on bioarchaeological and genetic findings for peer-reviewed publication.',
      targetGroup: [
        'Archaeological scholars and bioarchaeologists',
        'Museums and heritage interpretation audiences',
        'General public interested in Roman history',
      ],
      outcome:
        'Genetic analysis established their relationship. The excavation photograph sits beside my drawing so you can compare the position of the bones with the reconstruction.',
      impact: [
        'Published in peer-reviewed Journal of Archaeological Science: Reports',
        'First visual reconstruction of a genetically confirmed Roman-era mother-daughter burial',
      ],
      publications: [
        {
          title:
            'Reconstruction of a Roman-era mother-daughter burial from Ovilava (Wels), Austria',
          venue: 'Journal of Archaeological Science: Reports',
          url: 'https://doi.org/10.1016/j.jasrep.2024.104522',
        },
      ],
    },
    {
      id: 'archink-challenge-2024',
      name: 'archInk Drawing Challenge 2024',
      slug: 'archink-2024',
      image: archink2024Overview,
      description: 'I made 28 drawings for Inktober in 2024.',
      services: ['scientific & archaeological illustration'],
      isFeatured: false,
      year: '2024',
      role: 'Concept and illustration',
      tools: ['Procreate', 'iPad', 'Pen & Ink'],
      objective:
        'Reinterpret Inktober 2024 prompts through archaeological conceptual illustration, using visual metaphors to critique biases, celebrate fieldwork, and spark dialogue about archaeological communication.',
      targetGroup: [
        'Archaeological illustration enthusiasts and Inktober participants',
        'Science communication audiences on social media',
        'Students and educators exploring archaeology through art',
      ],
      outcome:
        'The drawings include a backpack, a burial and Stonehenge. I also drew how archaeology appears in the news and in video games.',
      impact: [
        'Bridged archaeology and the global Inktober art community for wider public engagement',
        'Published accompanying blog post analysing the power of conceptual illustration in archaeological communication',
      ],
      publications: [
        {
          title: '#archInk: Inktober and Archaeology',
          venue: 'archaeoINK Blog',
          url: 'https://www.archaeoink.com/blog/archInk-Inktober-and-archaeology',
        },
        {
          title:
            'Switching Gears from archInk to Inktober for Fresh Inspiration',
          venue: 'archaeoINK Blog',
          url: '/blog/switching-gears-from-archink-to-inktober',
        },
        {
          title:
            'How Visual Communication Can Transform Public Archaeology into Engaging Conversations',
          venue: 'archaeoINK Blog',
          url: '/blog/public-archaeology',
        },
        {
          title:
            'The Power of Conceptual Illustrations in Archaeological Communication during Inktober 2024',
          venue: 'archaeoINK Blog',
          url: 'https://www.archaeoink.com/blog/conceptual-illustrations-in-inktober',
        },
      ],
      galleryImages: archink2024Gallery,
      externalUrl:
        'https://www.archaeoink.com/blog/conceptual-illustrations-in-inktober',
    },
    {
      id: '11',
      name: 'Adventuress Journal Cover',
      slug: 'adventuress-cover',
      image: adventuressCover,
      description: 'A cover design for Adventuress Archaeology.',
      services: ['scientific & archaeological illustration'],
      isFeatured: true,
      year: '2024',
      role: 'Concept and illustration',
      duration: '1 week',
      tools: ['Procreate'],
      objective:
        "Explore women's contributions to archaeology through a cover design featuring three female archaeologists representing different time periods.",
      targetGroup: [
        'Archaeological professionals seeking representation',
        'Students and early-career researchers',
        'Public audiences interested in women in science',
      ],
      outcome:
        'I drew three archaeologists. The tools they carry suggest how fieldwork has changed and how it might look in the future.',
    },
    {
      id: '12',
      name: 'PasTrace',
      slug: 'pastrace',
      image: pastrace,
      description:
        'I designed the logo for PasTrace, a German company that records archaeological sites in 3D.',
      services: ['scientific & archaeological illustration'],
      isFeatured: true,
      year: '2023',
      institution: 'PasTrace',
      role: 'Logo and visual identity',
      tools: ['Procreate', 'Vector design'],
      objective:
        'Create a visual identity communicating technical precision and cultural respect for a heritage technology company.',
      targetGroup: [
        'Museums and heritage institutions',
        'Researchers using 3D documentation',
        'Digital heritage professionals',
      ],
      outcome:
        'The design includes a symbol, lettering and a colour palette, with notes on how to use them together.',
    },

    {
      id: 'archink-challenge-2023',
      name: 'archInk Drawing Challenge 2023',
      slug: 'archink-2023',
      image: archink2023Gallery[0]!.src,
      description: 'Nineteen ink drawings from October 2023.',
      services: ['scientific & archaeological illustration'],
      isFeatured: false,
      year: '2023',
      role: 'Concept and illustration',
      tools: ['Procreate', 'iPad', 'Pen & Ink'],
      objective:
        'Respond to daily #archInk drawing prompts during October 2023, combining artistic skill development with archaeological science communication on social media.',
      targetGroup: [
        'Archaeological illustration community and #archInk participants',
        'Science communication audiences on social media',
        'Students exploring archaeology through creative expression',
      ],
      outcome:
        'For this series I drew both everyday objects, such as bread and teeth, and ideas like solidarity and trust.',
      impact: [
        'Sustained the #archInk community through continued annual participation',
        'Explored new digital illustration techniques while maintaining archaeological accuracy',
      ],
      publications: [
        {
          title: '#archInk: Inktober and Archaeology',
          venue: 'archaeoINK Blog',
          url: 'https://www.archaeoink.com/blog/archInk-Inktober-and-archaeology',
        },
        {
          title:
            'Switching Gears from archInk to Inktober for Fresh Inspiration',
          venue: 'archaeoINK Blog',
          url: '/blog/switching-gears-from-archink-to-inktober',
        },
        {
          title:
            'How Visual Communication Can Transform Public Archaeology into Engaging Conversations',
          venue: 'archaeoINK Blog',
          url: '/blog/public-archaeology',
        },
        {
          title:
            'The Power of Conceptual Illustrations in Archaeological Communication during Inktober 2024',
          venue: 'archaeoINK Blog',
          url: 'https://www.archaeoink.com/blog/conceptual-illustrations-in-inktober',
        },
      ],
      galleryImages: archink2023Gallery,
      externalUrl:
        'https://www.archaeoink.com/blog/archInk-Inktober-and-archaeology',
    },
    {
      id: '13',
      name: 'Exploring Archaeological Disciplines',
      slug: 'exploring-archaeological-disciplines',
      image: exploringArchaeologicalDisciplines,
      description:
        'A series of comics about the different kinds of work archaeologists do.',
      services: [
        'scientific & archaeological illustration',
        'archaeological research & communication',
      ],
      isFeatured: false,
      year: 'Ongoing',
      role: 'Research and illustration',
      tools: ['Procreate'],
      objective:
        'Challenge stereotypes about archaeology and make career paths visible through engaging comic-style illustrations.',
      targetGroup: [
        'Established archaeologists and students',
        'Parents with children interested in history',
        'Science communicators seeking accessible visual formats',
      ],
      challenges: [
        'Depicting specialisms accurately whilst keeping visuals approachable',
        'Optimising illustrations for social media without losing scientific detail',
      ],
      outcome:
        'I drew examples from archaeobotany, forensic archaeology and research on burial mounds and Jōmon sites. The series has been used in university outreach.',
    },

    {
      id: 'archink-challenge-2022',
      name: 'archInk Drawing Challenge 2022',
      slug: 'archink-2022',
      image: archink2022Gallery[0]!.src,
      description:
        'I made 22 drawings in pen and digital ink for archInk 2022.',
      services: ['scientific & archaeological illustration'],
      isFeatured: false,
      year: '2022',
      role: 'Concept and illustration',
      tools: ['Procreate', 'iPad', 'Pen & Ink'],
      objective:
        'Create daily archaeological illustrations in response to the #archInk prompt list, advancing digital drawing skills while communicating archaeological concepts visually.',
      targetGroup: [
        'Archaeological illustration community and #archInk participants',
        'Science communication audiences on Twitter/X and Instagram',
        'Students and professionals interested in archaeological visual communication',
      ],
      outcome:
        'Some prompts named things we might find on a dig, such as a bone or a posthole. Others asked how we classify what we find.',
      impact: [
        'Contributed to growing the #archInk hashtag community on social media',
        'Combined traditional ink techniques with digital illustration on iPad',
      ],
      publications: [
        {
          title: '#archInk: Inktober and Archaeology',
          venue: 'archaeoINK Blog',
          url: 'https://www.archaeoink.com/blog/archInk-Inktober-and-archaeology',
        },
        {
          title:
            'Switching Gears from archInk to Inktober for Fresh Inspiration',
          venue: 'archaeoINK Blog',
          url: '/blog/switching-gears-from-archink-to-inktober',
        },
        {
          title:
            'How Visual Communication Can Transform Public Archaeology into Engaging Conversations',
          venue: 'archaeoINK Blog',
          url: '/blog/public-archaeology',
        },
        {
          title:
            'The Power of Conceptual Illustrations in Archaeological Communication during Inktober 2024',
          venue: 'archaeoINK Blog',
          url: 'https://www.archaeoink.com/blog/conceptual-illustrations-in-inktober',
        },
      ],
      galleryImages: archink2022Gallery,
      externalUrl:
        'https://www.archaeoink.com/blog/archInk-Inktober-and-archaeology',
    },
    {
      id: '14',
      name: 'Müstair monastery survey',
      slug: 'geophysical-prospection-study',
      image: geophysicalProspection,
      description:
        'Our team used magnetometry and ground-penetrating radar to survey the monastery grounds at Müstair in Switzerland.',
      services: ['archaeological research & communication'],
      isFeatured: false,
      year: '2021–2022',
      location: 'Müstair, Switzerland',
      institution:
        'Ludwig Boltzmann Institute for Archaeological Prospection and Virtual Archaeology',
      role: 'First author, data processing, interpretation and mapping',
      tools: [
        'Caesium vapour magnetometry',
        'GPR (400 MHz / 800 MHz)',
        'Data processing software',
        'Cartographic visualisation',
      ],
      objective:
        'Map subsurface archaeological features and understand the spatial organisation of the medieval monastic complex beyond preserved architecture.',
      targetGroup: [
        'Heritage professionals and UNESCO site management',
        'Geophysical prospection researchers',
        'Archaeologists working with non-invasive survey methods',
      ],
      challenges: [
        'Surveying within a UNESCO World Heritage Site with strict access and conservation constraints',
        'Interpreting complex multi-phase subsurface remains across different geophysical methods',
      ],
      outcome:
        'I processed the survey data and drew the maps for our paper. We interpreted features beneath the surface as possible guest quarters, farm buildings and workshops.',
      impact: [
        'Peer-reviewed publication contributing to UNESCO World Heritage Site management',
        'Revealed previously unknown monastic infrastructure beneath the site',
      ],
      galleryImages: [
        {
          src: muestairMethods,
          caption: 'How we processed the survey data',
        },
        {
          src: muestairFindings,
          caption: 'Our interpretation of the survey at Müstair',
        },
      ],
      publications: [
        {
          title:
            'Geophysical Prospection at the UNESCO World Heritage Site of Mustair (Switzerland)',
          venue: 'Remote Sensing (MDPI)',
        },
      ],
    },
    {
      id: 'archink-challenge-2021',
      name: 'archInk Drawing Challenge 2021',
      slug: 'archink-2021',
      image: archink2021Gallery[0]!.src,
      description: 'For my first archInk series, I drew 19 pieces on an iPad.',
      services: ['scientific & archaeological illustration'],
      isFeatured: false,
      year: '2021',
      role: 'Concept and illustration',
      tools: ['Procreate', 'iPad'],
      objective:
        'Participate in the #archInk drawing challenge for the second time, transitioning from traditional pen and paper to digital illustration on iPad while exploring archaeological themes.',
      targetGroup: [
        'Archaeological illustration community and #archInk participants',
        'Science communication audiences on Twitter/X',
        'Fellow archaeologists exploring creative expression',
      ],
      outcome:
        'The prompts came from archaeology books, including In Small Things Forgotten and Uncommon Ground. This was when I started moving from pen and ink to digital drawing.',
      impact: [
        'Shifted from traditional to digital archaeological illustration, opening new creative possibilities',
        'Engaged with the #archInk community during peak participation years',
      ],
      publications: [
        {
          title: '#archInk: Inktober and Archaeology',
          venue: 'archaeoINK Blog',
          url: 'https://www.archaeoink.com/blog/archInk-Inktober-and-archaeology',
        },
        {
          title:
            'Switching Gears from archInk to Inktober for Fresh Inspiration',
          venue: 'archaeoINK Blog',
          url: '/blog/switching-gears-from-archink-to-inktober',
        },
        {
          title:
            'How Visual Communication Can Transform Public Archaeology into Engaging Conversations',
          venue: 'archaeoINK Blog',
          url: '/blog/public-archaeology',
        },
        {
          title:
            'The Power of Conceptual Illustrations in Archaeological Communication during Inktober 2024',
          venue: 'archaeoINK Blog',
          url: 'https://www.archaeoink.com/blog/conceptual-illustrations-in-inktober',
        },
      ],
      galleryImages: archink2021Gallery,
      externalUrl:
        'https://www.archaeoink.com/blog/archInk-Inktober-and-archaeology',
    },
  ],
};

/** Footer content including navigation, social links, and contact details. */
export const footerdata = {
  heading: 'Jona Schlegel',
  navLinks: [
    { name: 'Services', href: '/services' },
    { name: 'CV', href: '/cv' },
    { name: 'Podcast', href: 'https://thingswethrewaway.substack.com/' },
    { name: 'Writing', href: 'https://archaeoink.substack.com/' },
  ],
  socialLinks: [
    {
      Icon: BsBehance,
      href: 'https://www.behance.net/jonaschlegel1',
      name: 'Behance',
    },
    {
      Icon: BsInstagram,
      href: 'https://www.instagram.com/archaeoink/',
      name: 'Instagram',
    },
    {
      Icon: BsBluesky,
      href: 'https://bsky.app/profile/jonaschlegel.com',
      name: 'Bluesky',
    },
    {
      Icon: BsLinkedin,
      href: 'https://www.linkedin.com/in/jona-schlegel/',
      name: 'LinkedIn',
    },
    { Icon: BsGithub, href: 'https://github.com/jonaschlegel', name: 'GitHub' },
  ],
} as const;

export const jonaConferenceImage = jonaConference;
