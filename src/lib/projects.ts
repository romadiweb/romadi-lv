import { supabase } from '@/lib/supabase';
import { createPortalAdminClient } from '@/lib/portal/supabase-server';
import type { Project } from '@/types/database';
import { portfolioDetails } from '@/lib/portfolio-details';
import { selectClientPartners, selectWebsiteProofs } from '@/lib/clients';

export type ProjectProof = Pick<Project, 'id' | 'name' | 'slug' | 'logo_url' | 'sort_order'>;

export type PortfolioProject = Pick<
  Project,
  | 'id'
  | 'slug'
  | 'name'
  | 'type'
  | 'summary'
  | 'logo_url'
  | 'partner_logo_url'
  | 'metallic_logo_url'
  | 'show_in_partners'
  | 'portfolio_image_url'
  | 'project_url'
  | 'alt_text'
  | 'build_platform'
  | 'status'
  | 'challenge'
  | 'solution'
  | 'features'
  | 'technologies'
  | 'integrations'
  | 'sort_order'
  | 'is_featured'
  | 'completed_at'
>;

const PROJECT_QUERY_TIMEOUT_MS = 1_500;

const fallbackPortfolioProjects: PortfolioProject[] = [
  {
    id: -1,
    slug: 'diana-hunt',
    name: 'Diana Hunt',
    type: 'website',
    summary:
      'Medību preču kataloga vietne ar Latvijā izstrādātu mednieku eksāmena testa sistēmu, lietotāju kontiem un īpašnieka pārvaldības vidi.',
    logo_url: '/images/projects/diana-logo-metallic.webp',
    partner_logo_url: '/images/clients/diana.png',
    metallic_logo_url: '/images/projects/diana-logo-metallic.webp',
    show_in_partners: true,
    portfolio_image_url: '/images/projects/dianahunt-1600.webp',
    project_url: 'https://dianahunt.lv',
    alt_text: 'Diana Hunt interneta veikala sākumlapa',
    build_platform: 'Custom izstrāde',
    status: 'completed',
    challenge:
      'Vienā saprotamā vietnē bija jāapvieno medību preču katalogs, mācību saturs un droša piekļuve eksāmena testa sistēmai.',
    solution:
      'Izveidojām individuālu vietni ar lietotāju kontiem, mednieku eksāmena treniņtestu un īpašnieka CMS produktu un lietotāju pārvaldībai.',
    features: [
      'Latvijas mednieku eksāmena testa sistēma',
      'Lietotāju konti un piekļuves pārvaldība',
      'Produktu katalogs bez tiešsaistes apmaksas',
      'CMS produktu un lietotāju pārvaldībai',
      'Pieteikuma forma ar nosūtīšanu uz e-pastu',
    ],
    technologies: ['Custom izstrāde', 'Pielāgots CMS'],
    integrations: [
      'Lietotāju konti',
      'E-pasta forma',
      'Produktu kataloga pārvaldība',
      'Eksāmena testa sistēma',
    ],
    sort_order: 10,
    is_featured: true,
    completed_at: null,
  },
  {
    id: -2,
    slug: 'liepajas-teltis',
    name: 'Liepājas Teltis',
    type: 'website',
    summary:
      'Pakalpojumu vietne, kas palīdz ātri saprast piedāvājumu un nonākt līdz rezervācijas pieprasījumam.',
    logo_url: '/images/projects/liepajasteltis-logo-metallic.webp',
    partner_logo_url: '/images/clients/liepajas-teltis.svg',
    metallic_logo_url: '/images/projects/liepajasteltis-logo-metallic.webp',
    show_in_partners: true,
    portfolio_image_url: '/images/projects/liepajas-teltis-1600.webp',
    project_url: 'https://liepajasteltis.lv',
    alt_text: 'Liepājas Teltis vietnes sākumlapa',
    build_platform: 'Custom izstrāde',
    status: 'completed',
    challenge: null,
    solution: null,
    features: [],
    technologies: [],
    integrations: [],
    sort_order: 20,
    is_featured: true,
    completed_at: null,
  },
  {
    id: -3,
    slug: 'rtu-liepajas-jurniecibas-koledza',
    name: 'RTU Liepājas Jūrniecības koledža',
    type: 'website',
    summary:
      'Digitāla klātbūtne jūrniecības izglītības iestādei ar pārskatāmu informācijas arhitektūru.',
    logo_url: '/images/projects/ljk-logo-metallic.webp',
    partner_logo_url: '/images/clients/ljk.png',
    metallic_logo_url: '/images/projects/ljk-logo-metallic.webp',
    show_in_partners: true,
    portfolio_image_url: '/images/projects/ljk.png',
    project_url: 'https://ljk.lv',
    alt_text: 'RTU Liepājas Jūrniecības koledžas logotips',
    build_platform: 'Custom izstrāde',
    status: 'completed',
    challenge: null,
    solution: null,
    features: [],
    technologies: [],
    integrations: [],
    sort_order: 30,
    is_featured: true,
    completed_at: null,
  },
];

// Keep published client work available when the CMS cannot be reached.
fallbackPortfolioProjects.push({
  id: -4,
  slug: 'lalu',
  name: 'LaLu',
  type: 'website',
  summary: null,
  logo_url: '/images/projects/lalu-logo.png',
  partner_logo_url: '/images/clients/lalu.svg',
  metallic_logo_url: null,
  show_in_partners: true,
  portfolio_image_url: '/images/projects/lalu-home-screen.png',
  project_url: 'https://lalu.lv',
  alt_text: 'LaLu vietnes priekšskatījums',
  build_platform: 'Custom izstrāde',
  status: 'completed',
  challenge: null,
  solution: 'Pielāgots',
  features: [],
  technologies: [],
  integrations: [],
  sort_order: 0,
  is_featured: false,
  completed_at: null,
});

fallbackPortfolioProjects.push({
  id: -5,
  slug: 'eivis',
  name: 'EIVIS',
  type: 'website',
  summary:
    'Prezentācijas mājaslapa EIVIS izglītības pārvaldības platformai, kas vienā pārskatāmā vietnē iepazīstina ar mācību, administrēšanas, dokumentu, finanšu un saziņas risinājumiem.',
  logo_url: '/images/projects/eivis-logo-metallic.png',
  partner_logo_url: '/images/clients/eivis.svg',
  metallic_logo_url: '/images/projects/eivis-logo-metallic.png',
  show_in_partners: true,
  portfolio_image_url: '/images/projects/eivis-home.png',
  project_url: 'https://eivis.lv',
  alt_text: 'EIVIS izglītības pārvaldības platformas mājaslapas sākumlapa',
  build_platform: 'Next.js',
  status: 'completed',
  challenge:
    'Plašās platformas iespējas un dažādu lietotāju vajadzības bija jāizskaidro vienotā, saprotamā mājaslapā, palīdzot izglītības iestādēm atrast piemērotos moduļus un pieteikt demonstrāciju.',
  solution:
    'Izveidojām responsīvu Next.js mājaslapu ar strukturētiem produktu un moduļu pārskatiem, risinājumiem dažādām auditorijām, platformas ekrānattēliem un resursu sadaļu. Interaktīvi vizuālie elementi un demonstrācijas pieteikšana palīdz iepazīt EIVIS un sākt sarunu par ieviešanu.',
  features: [
    'Produkta un moduļu pārskats',
    'Risinājumi administrācijai, mācību daļai un vecākiem',
    'Platformas ekrānattēli un darbplūsmu demonstrācijas',
    'Integrāciju prezentācija',
    'Ieviešanas, atbalsta un biežāko jautājumu sadaļas',
    'Demonstrācijas pieteikšana',
    'Responsīvs dizains un interaktīvi vizuālie elementi',
  ],
  technologies: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS'],
  integrations: [],
  sort_order: 40,
  is_featured: false,
  completed_at: null,
});

const getFallbackPortfolioProjects = (): PortfolioProject[] =>
  fallbackPortfolioProjects.map((project) => ({
    ...project,
    ...(portfolioDetails[project.slug as keyof typeof portfolioDetails] ?? {}),
    features: [
      ...(portfolioDetails[project.slug as keyof typeof portfolioDetails]?.features ??
        project.features),
    ],
    technologies: [...project.technologies],
    integrations: [...project.integrations],
  }));

const warnProjectQueryFailure = (scope: string, error: unknown): void => {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'object' && error && 'message' in error
        ? String(error.message)
        : 'Unknown Supabase error';

  console.warn(`Could not load ${scope} from Supabase; using local project data: ${message}`);
};

export async function getPublishedWebsiteProjects(): Promise<ProjectProof[]> {
  return selectWebsiteProofs(await getPublishedPortfolioProjects());
}

export async function getPublishedClientPartners() {
  return selectClientPartners(await getPublishedPortfolioProjects());
}

export async function getPublishedPortfolioProjects(): Promise<PortfolioProject[]> {
  const fallbackProjects = getFallbackPortfolioProjects();
  const client = supabase ?? createPortalAdminClient();
  if (!client) return fallbackProjects;

  try {
    const { data, error } = await client
      .from('projects')
      .select(
        'id, slug, name, type, summary, logo_url, partner_logo_url, metallic_logo_url, show_in_partners, portfolio_image_url, project_url, alt_text, build_platform, status, challenge, solution, features, technologies, integrations, sort_order, is_featured, completed_at',
      )
      .eq('is_published', true)
      .order('is_featured', { ascending: false })
      .order('sort_order', { ascending: true })
      .order('id', { ascending: true })
      .abortSignal(AbortSignal.timeout(PROJECT_QUERY_TIMEOUT_MS));

    if (error) {
      warnProjectQueryFailure('portfolio projects', error);
      return fallbackProjects;
    }

    return data;
  } catch (error) {
    warnProjectQueryFailure('portfolio projects', error);
    return fallbackProjects;
  }
}
