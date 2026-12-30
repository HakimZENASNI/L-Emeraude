/* ------------------------------------------------------------------
   LES INFOS DE L'ÉMERAUDE
   C'est le seul fichier à modifier pour mettre le site à jour.

   - Prix : laissés vides (prix: ''), car aucun tarif de salle à jour
     n'est publié. Écrivez par exemple prix: '24 €' et il s'affiche.
   - Photos : ce sont des photos d'illustration (Unsplash). Pour mettre
     les vôtres, créez un dossier « photos » à côté de ce fichier et
     écrivez par exemple photo: 'photos/jarret.jpg'.
------------------------------------------------------------------- */

const PHOTO = 'https://images.unsplash.com/photo-';

window.INFOS = {
  telephone: '04 87 61 00 97',
  adresse: ['14 quai Hippolyte Jaÿr', '69009 Lyon'],
  itineraire: 'https://www.google.com/maps/search/?api=1&query=Restaurant+L%27%C3%A9meraude+14+quai+Hippolyte+Ja%C3%BFr+69009+Lyon',

  // Réservation en ligne : suivez installation/guide.html, puis collez entre
  // les guillemets de « moteur » l'adresse donnée par Google (elle finit par /exec).
  // Tant que c'est vide, la page fonctionne en essai sur votre ordinateur, et
  // renvoie vers le téléphone et « secours » si le site est déjà en ligne.
  reservation: {
    moteur: 'https://script.googleusercontent.com/macros/echo?user_content_key=AYwcFupp4NV96rMRQm59a3tqC42IsOZ3Xt_SDuDEv9U_3EI1J-7Bw_yxSuspvuX3CA-MdmNINEyWoxYrdKq99esVGTgHOJrQV5w515H_tjuU41IpxmrMAHNcGtMRv3qzKIOBuJsrMUo42uf0o2iWqx7xqFmHX9ZVBQvSEwMbWd_xAmJqk4pDz2xE46iGTtIGAqwe4D5W0FCUXQihFOn0LqSFH_w7DZ6wsESmWQCkqXZigYpjTf1lSWRpuRJ6JmuA1tHytGdVOoInDItLZC-Ep2OeJLuBprUmhw&lib=Mu44B4M3DMpVSz5YOyTsxBTyVSOmWRBnc',
    secours: 'https://emeraude.eatbu.com/?lang=fr#reservation',
  },

  // [] = fermé. Horaires repris du site officiel emeraude.eatbu.com
  horaires: [
    { jour: 'Lundi',    services: [] },
    { jour: 'Mardi',    services: [['12:00', '14:00'], ['18:30', '23:00']] },
    { jour: 'Mercredi', services: [['12:00', '14:00'], ['18:30', '23:00']] },
    { jour: 'Jeudi',    services: [['12:00', '14:00'], ['18:30', '23:00']] },
    { jour: 'Vendredi', services: [['12:00', '14:00'], ['18:30', '23:00']] },
    { jour: 'Samedi',   services: [['12:00', '14:00'], ['18:30', '23:00']] },
    { jour: 'Dimanche', services: [['18:30', '23:00']] },
  ],

  // les grandes photos plein écran qui s'ouvrent en forme d'émeraude
  signatures: [
    { nom: 'Burrata à l’italienne', texte: 'Pour ouvrir le repas, à partager ou pas.', photo: PHOTO + '1649400454485-b8ad827f929d' },
    { nom: 'Risotto Saint-Jacques', texte: 'Noix de Saint-Jacques et gambas, posées sur un risotto crémeux.', photo: PHOTO + '1797225586502-e0b8cdde8b7e' },
    { nom: 'Jarret d’agneau', texte: 'Fondant. Souvent cité dans les avis.', photo: PHOTO + '1730311823134-06f7000c32e5' },
    { nom: 'Filet de bœuf', texte: 'Sauce au poivre ou sauce forestière, avec des frites maison.', photo: PHOTO + '1607116176195-b81b1f41f536', cadrage: 'top' },
    { nom: 'Trilogie de poissons', texte: 'Trois poissons, une seule assiette.', photo: PHOTO + '1794867883998-1ef4fd9b7400' },
  ],

  carte: {
    'Entrées': [
      { nom: 'Burrata à l’italienne', texte: '', prix: '', photo: PHOTO + '1649400454485-b8ad827f929d' },
      { nom: 'Carpaccio de bœuf', texte: '', prix: '', photo: PHOTO + '1577357573416-3abf4ac6ff9e' },
      { nom: 'Tartare mangue, crevettes', texte: 'Avec de l’avocat', prix: '', photo: PHOTO + '1625944525533-473f1a3d54e7' },
      { nom: 'Assiette de saumon fumé', texte: '', prix: '', photo: PHOTO + '1747633083434-9ad50963593c' },
      { nom: 'Assiette de canard', texte: 'Champignons et œuf poché', prix: '', photo: PHOTO + '1698431213629-0aa843112309' },
      { nom: 'Salade César', texte: '', prix: '', photo: PHOTO + '1746211108786-ca20c8f80ecd' },
      { nom: 'Velouté de saison', texte: 'Selon le marché', prix: '', photo: PHOTO + '1613844237701-8f3664fc2eff' },
    ],
    'Pâtes et risotto': [
      { nom: 'Raviolis à la truffe', texte: '', prix: '', photo: PHOTO + '1628885363743-fbf9c98d4196' },
      { nom: 'Rigatoni pesto, burrata', texte: 'Éclats de pistache', prix: '', photo: PHOTO + '1743352388509-835796029c79' },
      { nom: 'Rigatoni au saumon', texte: '', prix: '', photo: PHOTO + '1767913339092-a83ec214494e' },
      { nom: 'Tagliatelle carbonara', texte: '', prix: '', photo: PHOTO + '1588013273468-315fd88ea34c' },
      { nom: 'Risotto Saint-Jacques', texte: 'Noix de Saint-Jacques et gambas', prix: '', photo: PHOTO + '1797225586502-e0b8cdde8b7e' },
      { nom: 'Pizza burrata crémeuse', texte: '', prix: '', photo: PHOTO + '1696919522649-74acd6fd93ec' },
    ],
    'Viandes et poissons': [
      { nom: 'Jarret d’agneau fondant', texte: '', prix: '', photo: PHOTO + '1730311823134-06f7000c32e5' },
      { nom: 'Filet de bœuf', texte: 'Sauce au poivre ou forestière, frites maison', prix: '', photo: PHOTO + '1607116176195-b81b1f41f536' },
      { nom: 'Trilogie de poissons', texte: '', prix: '', photo: PHOTO + '1794867883998-1ef4fd9b7400' },
      { nom: 'Pavé de saumon', texte: '', prix: '', photo: PHOTO + '1675209705883-7aec595f5aa8' },
    ],
    'Desserts': [
      { nom: 'Fraisier de la chef', texte: '', prix: '', photo: PHOTO + '1769655103034-6a8abfa7523b' },
      { nom: 'Coulant pistache, framboise', texte: '', prix: '', photo: PHOTO + '1675977171154-f186cb8c560c' },
      { nom: 'Coulant au chocolat', texte: '', prix: '', photo: PHOTO + '1617305855058-336d24456869' },
      { nom: 'Fondant Kinder Bueno', texte: '', prix: '', photo: PHOTO + '1673551490812-eaee2e9bf0ef' },
      { nom: 'Tiramisu spéculos', texte: '', prix: '', photo: PHOTO + '1766232333746-b0a2697d6d0d' },
      { nom: 'Crème brûlée', texte: '', prix: '', photo: PHOTO + '1786229527541-a29d0a99fa38' },
    ],
  },

  // les photos de la section sombre
  desserts: [
    { nom: 'Fraisier de la chef', photo: PHOTO + '1769655103034-6a8abfa7523b' },
    { nom: 'Coulant pistache, framboise', photo: PHOTO + '1675977171154-f186cb8c560c' },
    { nom: 'Coulant au chocolat', photo: PHOTO + '1617305855058-336d24456869' },
    { nom: 'Tiramisu spéculos', photo: PHOTO + '1766232333746-b0a2697d6d0d' },
  ],

  // note relevée fin novembre 2026
  note: { valeur: 4.7, texte: 'sur Google, d’après plus de 660 avis' },

  // résumés de ce que disent les sites d'avis (pas des citations de clients)
  avis: [
    { source: 'Restaurant Guru', titre: 'L’agneau, le risotto, le fraisier', texte: 'Des plats qui reviennent dans les commentaires, avec le filet de bœuf.' },
    { source: 'Tripadvisor', titre: 'Les desserts', texte: 'Les voyageurs retiennent les pâtisseries maison autant que les plats, et l’agneau en tête.' },
    { source: 'Lyon.food', titre: 'Face à la Saône', texte: 'Les avis parlent de l’emplacement sur le quai, du filet sauce au poivre et de ses frites maison.' },
  ],
};
