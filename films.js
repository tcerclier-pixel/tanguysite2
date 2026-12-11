// Les vidéos complètes sont lues dans les aperçus de Réalisations.
// previewDuration définit la durée de chaque extrait du carrousel d’accueil.
// « video » accepte aussi un MP4 distant. Pour un lecteur Vimeo ou YouTube,
// utiliser « embed » avec son lien de partage et « preview » pour l’extrait.
const filmDirectory = 'Assets Site Tanguy/FILMS/web/';
window.portfolioFilms = [
  {
    title: 'Souvenirs de famille - Les Écrins',
    galleryTitle: 'Souvenirs de famille · Les Écrins',
    category: 'Projet personnel',
    note: 'Un projet personnel : la beauté des liens qui unissent une famille, lors de quelques jours partagés en montagne, dans les Écrins.',
    alt: 'Deux randonneurs de dos remontent un sentier d’alpage sous les nuages.',
    poster: filmDirectory + 'ecrins.jpg',
    preview: filmDirectory + 'ecrins-apercu.mp4',
    backdrop: filmDirectory + 'ecrins-apercu.mp4',
    backdropPoster: filmDirectory + 'ecrins-fond.jpg',
    previewDuration: 3.3,
    video: filmDirectory + 'ecrins.mp4'
  },
  {
    title: "Sous l'arbre - Atelier de céramique Sasha Mackiewicz",
    galleryTitle: "Sous l'arbre · Atelier de céramique Sasha Mackiewicz",
    category: 'Promotionnel',
    note: "Un film pour l'ouverture d'un nouvel atelier de céramique à Grenoble.",
    alt: 'Des mains façonnent le bord d’un récipient en argile.',
    poster: filmDirectory + 'sous-l-arbre.jpg',
    preview: filmDirectory + 'sous-l-arbre-apercu.mp4',
    backdrop: filmDirectory + 'sous-l-arbre-apercu.mp4',
    backdropPoster: filmDirectory + 'sous-l-arbre-fond.jpg',
    previewDuration: 3.3,
    video: filmDirectory + 'sous-l-arbre.mp4'
  },
  {
    title: 'Quest for Speed - Marathon de Paris 2025',
    galleryTitle: 'Quest for Speed · Marathon de Paris 2025',
    category: 'Projet personnel',
    note: 'Un film spontané qui suit l’effervescence des poursuivants du groupe de tête au marathon de Paris 2025.',
    alt: 'Un peloton de marathoniens court face à la caméra dans une rue de Paris.',
    poster: filmDirectory + 'quest-for-speed.jpg',
    preview: filmDirectory + 'quest-for-speed-apercu.mp4',
    backdrop: filmDirectory + 'quest-for-speed-apercu.mp4',
    backdropPoster: filmDirectory + 'quest-for-speed-fond.jpg',
    previewDuration: 4.8,
    video: filmDirectory + 'quest-for-speed.mp4'
  },
  {
    title: 'Unboxing - Atelier de céramique Sasha Mackiewicz',
    galleryTitle: 'Unboxing · Atelier de céramique Sasha Mackiewicz',
    category: 'Réseaux sociaux',
    note: 'Un film pour montrer le lien qui se crée entre une artiste céramiste et son nouveau tour de poterie.',
    alt: 'Une céramiste façonne un vase sur un tour dans un atelier lumineux.',
    poster: filmDirectory + 'unboxing.jpg',
    preview: filmDirectory + 'unboxing-apercu.mp4',
    backdrop: filmDirectory + 'unboxing-apercu.mp4',
    backdropPoster: filmDirectory + 'unboxing-fond.jpg',
    previewDuration: 6.9,
    video: filmDirectory + 'unboxing.mp4',
    displayAspectRatio: 4 / 3,
    displayObjectFit: 'cover'
  },
  {
    title: 'Bannière Saison 1 - Corusque',
    galleryTitle: 'Bannière Saison 1 · Corusque',
    category: 'Promotionnel',
    note: 'Un film pour le lancement d’une nouvelle maison d’édition de photographes émergents. La saison 1 se déroule à Marseille.',
    alt: 'Des voiliers au mouillage dans le reflet du soleil.',
    poster: filmDirectory + 'saison-1.jpg',
    preview: filmDirectory + 'saison-1-apercu.mp4',
    backdrop: filmDirectory + 'saison-1-apercu.mp4',
    backdropPoster: filmDirectory + 'saison-1-fond.jpg',
    previewDuration: 4.8,
    video: filmDirectory + 'saison-1.mp4'
  },
  {
    title: 'Souvenirs de famille - Fontainebleau',
    galleryTitle: 'Souvenirs de famille · Fontainebleau',
    category: 'Projet personnel',
    note: 'Un projet personnel : la beauté d’une simple journée entre amis à grimper sur le spot de bloc mythique de Fontainebleau.',
    alt: 'Une main touche un mur dans un plan en noir et blanc.',
    poster: filmDirectory + 'fontainebleau.jpg',
    preview: filmDirectory + 'fontainebleau-apercu.mp4',
    backdrop: filmDirectory + 'fontainebleau-apercu.mp4',
    previewDuration: 3.3,
    video: filmDirectory + 'fontainebleau.mp4',
    displayAspectRatio: 4 / 3
  },
  {
    title: 'Soirée Baldoria - AVNIER x Cupra',
    galleryTitle: 'Soirée Baldoria · AVNIER x Cupra',
    category: 'Promotionnel',
    note: 'Une soirée de lancement de la collaboration entre les marques AVNIER et CUPRA, organisée par Baldoria, avec peut-être une prestation live de Disiz.',
    alt: 'Deux femmes portant des tee-shirts Baldoria échangent dans un atelier.',
    poster: filmDirectory + 'baldoria.jpg',
    preview: filmDirectory + 'baldoria-extrait.mp4',
    backdrop: filmDirectory + 'baldoria-salle-bleue.mp4',
    previewDuration: 8,
    video: filmDirectory + 'baldoria.mp4'
  },
  {
    title: 'Bannière mi Saison - Corusque',
    galleryTitle: 'Bannière mi Saison · Corusque',
    category: 'Promotionnel',
    note: 'Un film promotionnel pour la sortie de la nouvelle saison de Corusque, avec de nouveaux photographes marseillais.',
    alt: 'Une rue de Marseille longe la mer au pied des immeubles.',
    poster: filmDirectory + 'mi-saison-marseille.jpg',
    preview: filmDirectory + 'mi-saison-marseille-apercu.mp4',
    backdrop: filmDirectory + 'mi-saison-marseille-apercu.mp4',
    previewDuration: 2.4,
    video: filmDirectory + 'mi-saison-marseille.mp4'
  },
  {
    title: 'Making of Saison 1 - Corusque',
    galleryTitle: 'Making of Saison 1 · Corusque',
    category: 'Réseaux sociaux',
    note: 'Un film pour montrer l’envers du décor : ce qu’il s’est passé à Marseille lors du tournage du film de lancement de Corusque.',
    alt: 'Un membre de l’équipe, casquette sur la tête, regarde les toits de Marseille.',
    poster: filmDirectory + 'making-of-saison-1.jpg',
    preview: filmDirectory + 'making-of-saison-1-apercu.mp4',
    backdrop: filmDirectory + 'making-of-saison-1-apercu.mp4',
    previewDuration: 3.3,
    video: filmDirectory + 'making-of-saison-1.mp4',
    displayAspectRatio: 4 / 3
  }
];
