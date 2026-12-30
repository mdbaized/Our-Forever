/**
 * Editable configuration for Chapter VII — HIDDEN SURPRISE.
 * Drop in your custom photo or surprise letter later without editing any 3D component.
 */

export const hiddenSurpriseData = {
  chapterNumber: 'VII',
  chapterTitle: 'HIDDEN SURPRISE',

  intro: {
    title: 'SOME SECRETS ARE WORTH DISCOVERING',
    subtitle: 'There is something special waiting behind this door.',
    buttonLabel: 'DISCOVER THE SECRET',
  },

  keyStep: {
    prompt: 'Every secret has a key.',
    buttonLabel: 'TAKE THE KEY',
  },

  unlockStep: {
    prompt: 'One Last Step...',
    buttonLabel: 'UNLOCK THE DOOR',
    openingStatus: 'Opening the royal doors...',
  },

  surprise: {
    eyebrow: 'THE SECRET OF OUR LOVE',
    heading: 'YOU FOUND MY SECRET',
    leadQuote:
      'Of all the beautiful things in this world, you will always be one of my most precious discoveries.',
    mainMessage:
      'You are my favorite surprise, my sweetest blessing, and a beautiful part of my forever.',

    // Ready-to-use local photo slot — drop your image into public/images/surprise-photo.jpg
    optionalPhoto: {
      enabled: true,
      src: '/images/surprise-photo.jpg',
      alt: 'Our Favorite Moment',
      caption: 'OUR FAVORITE MOMENT',
    },

    // Enabled personal love letter for Ruhi
    optionalLetter: {
      enabled: true,
      salutation: 'My Ruhi, ❤️',
      paragraphs: [
        'You know, sometimes I close my eyes and think about how everything started between us. And honestly, some of those little moments still make me smile like they happened just yesterday.',
        "Do you remember the day we first met? We went to eat fuchka that day. I still remember that moment so clearly. My lips were trembling, and you were looking at me. I was so nervous, but at the same time, I was so happy just being there with you. Maybe you didn't realize it then, but that little moment became one of my favorite memories.",
        "And then there's the first time I held your hand. I don't know how to explain that feeling. It might have seemed like a small moment to you, but for me, it was something really special. I can still remember how it felt. Some moments don't need photographs to stay in our hearts. That one is always going to stay in mine.",
        "Ruhi, we've made so many memories together. Some made us laugh until we forgot everything else, and some were not so easy. We've had our little fights, our anger, our misunderstandings, and moments when we couldn't understand each other. But even after all of that, when I think about us, my mind still goes back to those beautiful little moments.",
        'I miss those early days sometimes. The nervousness, the shy smiles, the little things we used to do, and the happiness of simply being together. I wish we could keep that same excitement in our hearts forever.',
        "I know I haven't always been the best. Sometimes I've made you upset, sometimes I've been angry for no good reason, and sometimes I haven't understood what you were feeling. I'm sorry for those moments, Ruhi. I don't want to repeat the same mistakes. I want to understand you better, listen to you more, and love you in ways that make you feel happy and safe.",
        "We have so many memories behind us, but I don't want to live only with those memories. I want to make many more with you. More random food dates, more silly conversations, more hand-holding moments, more laughter, and more days that we will remember when we're older.",
        "And you know what? I don't need every moment to be perfect. I just want those moments to be with you.",
        'Sometimes I wonder how a person can become so important without even realizing when it happened. But somehow, Ruhi, you became that person for me.',
        "I hope someday we'll sit together and talk about all these memories, laugh about how nervous I was that first day, and smile when we remember the first time I held your hand.",
        "Until then, let's keep making our story beautiful. Let's leave behind the things that hurt us and take better care of what we have.",
        '**I still choose you, Ruhi. And I hope I get to hold your hand through many more beautiful moments of this life.**',
      ],
      signOff: 'With all my love,',
      signature: 'Yours, Always. ❤️',
    },

    closingQuote:
      'And after all the surprises life brings, my favorite discovery will always be you.',
    finalBrand: 'OUR FOREVER',
    finalSubtext: 'The story continues...',
    replayLabel: 'REPLAY SECRET',
  },
};

export const SURPRISE_PALETTE = {
  obsidian: '#070708',
  charcoal: '#111114',
  marble: '#0d0d11',
  goldAntique: '#C6A15B',
  goldChampagne: '#E7D3A1',
  goldDeep: '#84652f',
  amber: '#FFC77B',
  burgundy: '#641D2C',
  burgundyLight: '#8B2A3F',
  ivory: '#F5EAD5',
};
