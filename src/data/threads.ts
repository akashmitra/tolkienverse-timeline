import type { FateThread } from './types';

export const FATE_THREADS: FateThread[] = [
  {
    id: 'silmarils',
    name: 'The Three Silmarils',
    description:
      'The light of the Two Trees captured by Fëanor, driving the tragedy of the First Age until their rest in Sky, Earth, and Sea.',
    color: '#fff1a8',
    eventIds: [
      'forging-of-silmarils',
      'darkening-of-valinor',
      'kinslaying-helcaraxe',
      'beren-and-luthien',
      'war-of-wrath',
    ],
  },
  {
    id: 'rings-of-power',
    name: 'The One Ring & Great Rings',
    description:
      'Forged in Eregion and Mount Doom, lost in the Anduin, found in darkness, and unmade in Orodruin.',
    color: '#ff9c38',
    eventIds: [
      'forging-of-rings',
      'war-elves-sauron',
      'last-alliance',
      'disaster-gladden-fields',
      'bilbo-finds-ring',
      'council-of-elrond',
      'destruction-of-ring',
      'departure-grey-havens',
    ],
  },
  {
    id: 'narsil-anduril',
    name: 'Narsil → Andúril',
    description:
      'The sword of Elendil that cut the Ring from Sauron, preserved as shards in Rivendell, and reforged as the Flame of the West.',
    color: '#7cd0ff',
    eventIds: [
      'downfall-of-numenor',
      'last-alliance',
      'disaster-gladden-fields',
      'council-of-elrond',
      'pelennor-fields',
      'crowning-aragorn',
    ],
  },
];
