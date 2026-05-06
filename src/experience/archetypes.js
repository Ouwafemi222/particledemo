/** Deterministic “profile” lines — original copy, not taken from third-party sites. */

const ARCHETYPES = [
  {
    title: 'Signal Architect',
    tagline: 'You translate ambiguity into systems people can trust.',
    body: 'You gravitate toward frameworks, narrative clarity, and the connective tissue between teams. You pioneer by making complexity legible — without flattening the magic.',
  },
  {
    title: 'Velocity Alchemist',
    tagline: 'You ship, learn, and refine with disciplined momentum.',
    body: 'You treat craft and speed as partners, not opponents. You pioneer by compressing cycles — turning prototypes into proof and proof into scale.',
  },
  {
    title: 'Human Interface',
    tagline: 'You design technology around intuition, not the other way around.',
    body: 'You listen for friction in human behavior and reshape tools until they feel inevitable. You pioneer by aligning emotion with engineering.',
  },
  {
    title: 'Frontier Strategist',
    tagline: 'You see markets as moving stories — and you edit them early.',
    body: 'You connect culture, risk, and opportunity into a point of view others can act on. You pioneer by naming what’s next before it’s obvious.',
  },
]

export function archetypeFromAnswers(answers) {
  const key = `${answers.q0 ?? ''}|${answers.q1 ?? ''}|${answers.q2 ?? ''}`
  let h = 0
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0
  return ARCHETYPES[h % ARCHETYPES.length]
}
