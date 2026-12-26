import type { StageStory, StoryChapter } from '../types/game';

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: 1,
    title: 'Capítulo 1: O Jardim da Manhã',
    subtitle: 'A aventura começa! Ajude os bichinhos do jardim a encontrar as primeiras pistas mágicas.',
    emoji: '🌿',
    stageIds: [1, 2, 3],
    bannerGradient: 'from-emerald-500 to-teal-500',
  },
  {
    id: 2,
    title: 'Capítulo 2: Mares e Céus Coloridos',
    subtitle: 'Das ondas do oceano até a Lua: curvas, arcos e foguetes em uma viagem cheia de cores!',
    emoji: '🌈',
    stageIds: [4, 5, 6],
    bannerGradient: 'from-sky-500 to-indigo-500',
  },
  {
    id: 3,
    title: 'Capítulo 3: Os Caminhos Misteriosos',
    subtitle: 'Espirais, trilhos em oito e labirintos antigos testam a calma e a firmeza das suas mãos.',
    emoji: '🗺️',
    stageIds: [7, 8, 9],
    bannerGradient: 'from-amber-500 to-rose-500',
  },
  {
    id: 4,
    title: 'Capítulo 4: O Grande Final',
    subtitle: 'Todos os amigos se reuniram no céu noturno para acender a Grande Constelação!',
    emoji: '🌌',
    stageIds: [10],
    bannerGradient: 'from-violet-600 to-fuchsia-600',
  },
];

export const STAGE_STORIES: Record<number, StageStory> = {
  1: {
    stageId: 1,
    chapterId: 1,
    introSlides: [
      {
        speakerEmoji: '✨',
        speakerName: 'Narrador das Trilhas',
        headline: 'A Grande Estrela se Escondeu!',
        text: 'No Reino das Trilhas Encantadas, a Grande Estrela do Céu se dividiu em brilhos mágicos espalhados por 10 lugares incríveis. Só um jovem explorador muito cuidadoso pode reunir todos eles!',
        sceneEmojis: ['☀️', '🌿', '✨', '🌼'],
        highlightEmoji: '🌟',
      },
      {
        speakerEmoji: '🐜',
        speakerName: 'Formiguinha Filó',
        headline: 'Olá! Eu sou a Filó!',
        text: 'Encontrei uma ponte retinha que leva até a Maçã Dourada, onde está a nossa primeira pista! Vamos atravessar bem devagarinho pelo meio da ponte?',
        sceneEmojis: ['🐜', '🌉', '🍎'],
        highlightEmoji: '🍎',
      },
    ],
    victoryMessage:
      'A Formiguinha Filó deu pulinhos de alegria! Dentro da Maçã Dourada havia um mapa apontando para o céu!',
  },
  2: {
    stageId: 2,
    chapterId: 1,
    introSlides: [
      {
        speakerEmoji: '🎈',
        speakerName: 'Balãozinho Bento',
        headline: 'Rumo às Nuvens Macias!',
        text: 'Oi, amigo! O mapa da Filó mostrou um Castelo lá no alto! Preciso da sua ajuda para subir bem retinho até as nuvens e depois descer suavemente até o portão.',
        sceneEmojis: ['☁️', '🎈', '🌤️', '🏰'],
        highlightEmoji: '🏰',
      },
    ],
    victoryMessage:
      'Pousamos direitinho no Castelo dos Ventos! Lá de cima, avistamos um lago brilhando perto do jardim!',
  },
  3: {
    stageId: 3,
    chapterId: 1,
    introSlides: [
      {
        speakerEmoji: '🐸',
        speakerName: 'Sapinho Zeca',
        headline: 'Onde Foi Parar Minha Coroa?',
        text: 'Coax-coax! O vento soprou minha coroa dourada lá para o alto das vitórias-régias! Vamos subir cada degrau com calma, virando direitinho nos cantinhos?',
        sceneEmojis: ['🪷', '🐸', '💧', '👑'],
        highlightEmoji: '👑',
      },
    ],
    victoryMessage:
      'O Sapinho Zeca recuperou sua coroa e agradeceu com um salto gigante! Capítulo 1 completo — agora vamos para o mar!',
  },
  4: {
    stageId: 4,
    chapterId: 2,
    introSlides: [
      {
        speakerEmoji: '🌊',
        speakerName: 'Capítulo 2: Mares e Céus',
        headline: 'Mergulho no Oceano Azul!',
        text: 'A coroa do Zeca abriu um portal de bolhinhas direto para o fundo do mar! Aqui as trilhas não são retinhas — elas dançam como as ondas!',
        sceneEmojis: ['🫧', '🐠', '🐙', '🪸'],
        highlightEmoji: '🌊',
      },
      {
        speakerEmoji: '🐠',
        speakerName: 'Peixinho Lino',
        headline: 'Vamos Nadar nas Ondas!',
        text: 'Glub, glub! Vi um cristal brilhante lá no fundo do recife. Se nadarmos seguindo as curvas suaves sem pressa, chegaremos lá rapidinho!',
        sceneEmojis: ['🐠', '〰️', '🫧', '💎'],
        highlightEmoji: '💎',
      },
    ],
    victoryMessage:
      'O cristal marinho brilhou tão forte que pintou um arco-íris gigante no céu acima do oceano!',
  },
  5: {
    stageId: 5,
    chapterId: 2,
    introSlides: [
      {
        speakerEmoji: '🦋',
        speakerName: 'Borboleta Bela',
        headline: 'Um Voo Sobre o Arco-Íris!',
        text: 'Que lindo o arco-íris que você acendeu! Preciso voar por dois arcos gigantes para acordar o Girassol Mágico lá no jardim. Vamos voar juntinhos?',
        sceneEmojis: ['🌈', '🦋', '🌸', '🌻'],
        highlightEmoji: '🌻',
      },
    ],
    victoryMessage:
      'O Girassol Mágico abriu suas pétalas e apontou um feixe de luz direto para o espaço sideral!',
  },
  6: {
    stageId: 6,
    chapterId: 2,
    introSlides: [
      {
        speakerEmoji: '🚀',
        speakerName: 'Foguetinho Astro',
        headline: 'Contagem Regressiva: 3, 2, 1!',
        text: 'Atenção, comandante! A luz do girassol veio da Lua! No caminho existem meteoros brincalhões, então vamos fazer um zigue-zague esperto até lá!',
        sceneEmojis: ['🪐', '🚀', '☄️', '🌙'],
        highlightEmoji: '🌙',
      },
    ],
    victoryMessage:
      'Pouso perfeito na Lua! O Foguetinho Astro acendeu os faróis e revelou os caminhos misteriosos do Capítulo 3!',
  },
  7: {
    stageId: 7,
    chapterId: 3,
    introSlides: [
      {
        speakerEmoji: '🗺️',
        speakerName: 'Capítulo 3: Caminhos Misteriosos',
        headline: 'A Floresta da Calma',
        text: 'Você já domina retas, degraus, ondas e diagonais! Agora os guardiões da floresta prepararam trilhas mágicas que exigem ainda mais concentração!',
        sceneEmojis: ['🍃', '🐌', '🐞', '🍄'],
        highlightEmoji: '✨',
      },
      {
        speakerEmoji: '🐌',
        speakerName: 'Caracol Guga',
        headline: 'O Segredo da Espiral!',
        text: 'Devagar se vai ao longe! Minha trilha gira em espiral até o Cogumelo Brilhante no centro. Respire fundo e faça cada voltinha com carinho!',
        sceneEmojis: ['🐌', '🌀', '🍃', '🍄'],
        highlightEmoji: '🍄',
      },
    ],
    victoryMessage:
      'O Caracol Guga ficou impressionado com a sua paciência! O Cogumelo revelou um ingresso para o Parque das Estrelas!',
  },
  8: {
    stageId: 8,
    chapterId: 3,
    introSlides: [
      {
        speakerEmoji: '🚂',
        speakerName: 'Trenzinho Tico',
        headline: 'Piuí! Próxima Parada: O Grande Oito!',
        text: 'Bem-vindo ao Parque das Estrelas! Nossos trilhos fazem uma volta completa em forma de 8. Siga as setinhas com atenção no cruzamento até o Grande Circo!',
        sceneEmojis: ['🎡', '🚂', '🎈', '🎪'],
        highlightEmoji: '🎪',
      },
    ],
    victoryMessage:
      'A plateia do circo aplaudiu de pé! O Trenzinho Tico entregou a Bússola Dourada para o labirinto do tesouro!',
  },
  9: {
    stageId: 9,
    chapterId: 3,
    introSlides: [
      {
        speakerEmoji: '🧭',
        speakerName: 'Bússola Dourada',
        headline: 'O Labirinto do Tesouro Antigo',
        text: 'Estamos quase no fim da jornada! Os corredores aqui são mais estreitos, mas você já treinou muito. Guie-me com calma sem encostar nas paredes até o Troféu!',
        sceneEmojis: ['🗺️', '🧭', '🌴', '🏆'],
        highlightEmoji: '🏆',
      },
    ],
    victoryMessage:
      'Você conquistou o Troféu do Explorador! Todas as peças brilharam juntas e abriram o céu noturno para o grande final!',
  },
  10: {
    stageId: 10,
    chapterId: 4,
    introSlides: [
      {
        speakerEmoji: '🌌',
        speakerName: 'Capítulo 4: O Grande Final',
        headline: 'Todos os Amigos Estão Torcendo!',
        text: 'A Filó, o Bento, o Zeca, o Lino, a Bela, o Astro, o Guga e o Tico estão olhando para o céu esperando por você! Chegou a hora de acender a Grande Constelação!',
        sceneEmojis: ['🐜', '🐸', '🐠', '🦋', '🚀', '🐌'],
        highlightEmoji: '🌟',
      },
      {
        speakerEmoji: '🌠',
        speakerName: 'Estrelinha Guia',
        headline: 'Vamos Acender o Céu Inteiro!',
        text: 'Esta é a trilha mais especial de todas. Ligue cada pontinho luminoso com toda a calma e precisão que você aprendeu na jornada. Você consegue!',
        sceneEmojis: ['✨', '🌠', '🪐', '🌟'],
        highlightEmoji: '🌟',
      },
    ],
    victoryMessage:
      'A Grande Constelação brilhou no céu inteiro! Você completou todas as 10 fases e se tornou um verdadeiro Mestre das Trilhas!',
    finaleSlides: [
      {
        speakerEmoji: '🌟',
        speakerName: 'A Grande Constelação',
        headline: 'O Céu Voltou a Brilhar!',
        text: 'Graças ao seu cuidado, calma e dedicação, cada estrela voltou ao seu lugar! O Reino das Trilhas Encantadas nunca esteve tão iluminado!',
        sceneEmojis: ['✨', '🌟', '🎆', '🌌'],
        highlightEmoji: '🏆',
      },
      {
        speakerEmoji: '🎉',
        speakerName: 'Todos os Amigos',
        headline: 'Parabéns, Mestre das Trilhas!',
        text: 'Você evoluiu do primeiro traçado retinho até a grande constelação! Pode rejogar qualquer fase quando quiser para bater seus recordes e colecionar todas as estrelas!',
        sceneEmojis: ['🐜', '🎈', '🐸', '🐠', '🦋', '🚀', '🐌', '🚂'],
        highlightEmoji: '⭐',
      },
    ],
  },
};

export function getStageStory(stageId: number): StageStory {
  return STAGE_STORIES[stageId] ?? STAGE_STORIES[1];
}

export function getChapterForStage(stageId: number): StoryChapter {
  return (
    STORY_CHAPTERS.find((c) => c.stageIds.includes(stageId)) ?? STORY_CHAPTERS[0]
  );
}
