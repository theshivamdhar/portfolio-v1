export type ShapeName = 'tangle' | 'question' | 'moon' | 'code' | 'rocket' | 'word';

// How something gets made. The lines are the ones from the Philosophy notebook.
export const CHAPTERS: Array<{ shape: ShapeName; lead: string; accent: string; sub: string; color: string }> = [
  { shape: 'tangle', lead: 'It starts with something that ', accent: 'annoys me.', sub: 'A boring spreadsheet. A file I can’t find. Hours that just vanished.', color: '#E8503A' },
  { shape: 'question', lead: 'If I have this problem, ', accent: 'others do too.', sub: 'So the problem becomes the brief. No need to wait for someone to assign it.', color: '#E8C48A' },
  { shape: 'moon', lead: 'Then it’s ', accent: '2 a.m.', sub: 'That’s when the good ideas show up, asking if anyone has ramen.', color: '#8FB0F0' },
  { shape: 'code', lead: 'So I ', accent: 'build it.', sub: 'And I don’t ship until it works.', color: '#6FC3C9' },
  { shape: 'rocket', lead: 'Then I ', accent: 'ship it.', sub: 'And then I don’t stop shipping.', color: '#F0915A' },
  { shape: 'word', lead: 'Now ', accent: 'you try.', sub: 'Type anything. The dots will spell it.', color: '#E8503A' },
];

export const DEFAULT_WORD = 'hello';
