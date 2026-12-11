// La galerie utilise les extraits plein écran et ouvre les films complets au clic.
// Les repères du montage sont les débuts de plans, en secondes, dans les deux orientations.
// « video » accepte aussi un MP4 distant. Pour un lecteur Vimeo ou YouTube,
// utiliser « embed » avec son lien de partage et « preview » pour l’extrait.
const filmDirectory = 'Assets Site Tanguy/FILMS/web/';
window.portfolioFilms = [
  {
    title: 'Souvenirs de famille - Les Écrins',
    category: 'Montagne',
    note: 'Un carnet de marche, des sentiers d’alpage aux crêtes des Écrins.',
    alt: 'Deux randonneurs de dos remontent un sentier d’alpage sous les nuages.',
    poster: filmDirectory + 'ecrins.jpg',
    preview: filmDirectory + 'ecrins-extrait.mp4',
    backdrop: filmDirectory + 'ecrins-fond.mp4',
    backdropPoster: filmDirectory + 'ecrins-fond.jpg',
    video: filmDirectory + 'ecrins.mp4'
  },
  {
    title: "Sous l'arbre - Atelier de céramique Sasha Mackiewicz",
    galleryTitle: "Sous l'arbre · Atelier de céramique Sasha Mackiewicz",
    category: 'Céramique',
    note: 'À Grenoble, l’Atelier Sasha Mackiewicz invite à modeler l’argile sous un arbre.',
    alt: 'Des mains façonnent le bord d’un récipient en argile.',
    poster: filmDirectory + 'sous-l-arbre.jpg',
    preview: filmDirectory + 'sous-l-arbre-extrait.mp4',
    backdrop: filmDirectory + 'sous-l-arbre-fond.mp4',
    backdropPoster: filmDirectory + 'sous-l-arbre-fond.jpg',
    video: filmDirectory + 'sous-l-arbre.mp4'
  },
  {
    title: 'Quest for Speed - Marathon de Paris 2025',
    galleryTitle: 'Quest for Speed · Marathon de Paris 2025',
    category: 'Marathon de Paris 2025',
    note: 'Le marathon de Paris 2025 à la cadence du peloton.',
    alt: 'Un peloton de marathoniens court face à la caméra dans une rue de Paris.',
    poster: filmDirectory + 'quest-for-speed.jpg',
    preview: filmDirectory + 'quest-for-speed-extrait.mp4',
    backdrop: filmDirectory + 'quest-for-speed-fond.mp4',
    backdropPoster: filmDirectory + 'quest-for-speed-fond.jpg',
    video: filmDirectory + 'quest-for-speed.mp4'
  },
  {
    title: 'Unboxing - Atelier de céramique Sasha Mackiewicz',
    galleryTitle: 'Unboxing · Atelier de céramique Sasha Mackiewicz',
    category: 'Céramique',
    note: 'Un tour de potier sort du carton, un premier vase prend forme.',
    alt: 'Une céramiste façonne un vase sur un tour dans un atelier lumineux.',
    poster: filmDirectory + 'unboxing.jpg',
    preview: filmDirectory + 'unboxing-extrait.mp4',
    backdrop: filmDirectory + 'unboxing-fond.mp4',
    backdropPoster: filmDirectory + 'unboxing-fond.jpg',
    video: filmDirectory + 'unboxing.mp4'
  },
  {
    title: 'Bannière Saison 1 - Corusque',
    galleryTitle: 'Bannière Saison 1 · Corusque',
    category: 'Bord de mer',
    note: 'Du port aux hauteurs de Marseille pour la première saison photo de Corusque.',
    alt: 'Des voiliers au mouillage dans le reflet du soleil.',
    poster: filmDirectory + 'saison-1.jpg',
    preview: filmDirectory + 'saison-1-extrait.mp4',
    backdrop: filmDirectory + 'saison-1-fond.mp4',
    backdropPoster: filmDirectory + 'saison-1-fond.jpg',
    video: filmDirectory + 'saison-1.mp4'
  },
  {
    title: 'Souvenirs de famille - Fontainebleau',
    category: 'Projet personnel',
    note: 'Un film personnel autour de souvenirs partagés à Fontainebleau, dans la continuité de Souvenirs de famille - Les Écrins.',
    alt: 'Une main touche un mur dans un plan en noir et blanc.',
    poster: filmDirectory + 'fontainebleau.jpg',
    preview: filmDirectory + 'fontainebleau-extrait.mp4',
    video: filmDirectory + 'fontainebleau.mp4'
  },
  {
    title: 'Soirée Baldoria - AVNIER x Cupra',
    galleryTitle: 'Soirée Baldoria · AVNIER x Cupra',
    category: 'Événement',
    note: 'Une soirée pour célébrer le lancement de la collaboration entre AVNIER et CUPRA.',
    alt: 'Deux femmes portant des tee-shirts Baldoria échangent dans un atelier.',
    poster: filmDirectory + 'baldoria.jpg',
    preview: filmDirectory + 'baldoria-extrait.mp4',
    video: filmDirectory + 'baldoria.mp4'
  },
  {
    title: 'Bannière mi Saison - Corusque',
    galleryTitle: 'Bannière mi Saison · Corusque',
    category: 'Bord de mer',
    note: 'La bannière de mi-saison de Corusque, tournée à Marseille.',
    alt: 'Une rue de Marseille longe la mer au pied des immeubles.',
    poster: filmDirectory + 'mi-saison-marseille.jpg',
    preview: filmDirectory + 'mi-saison-marseille-extrait.mp4',
    video: filmDirectory + 'mi-saison-marseille.mp4'
  },
  {
    title: 'Making of Saison 1 - Corusque',
    galleryTitle: 'Making of Saison 1 · Corusque',
    category: 'Coulisses',
    note: 'Dans les coulisses de la première saison de Corusque.',
    alt: 'Un membre de l’équipe, casquette sur la tête, regarde les toits de Marseille.',
    poster: filmDirectory + 'making-of-saison-1.jpg',
    preview: filmDirectory + 'making-of-saison-1-extrait.mp4',
    video: filmDirectory + 'making-of-saison-1.mp4'
  }
];
