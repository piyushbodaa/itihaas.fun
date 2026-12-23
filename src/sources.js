export const base = 'https://ncert.nic.in/textbook/pdf/'
const exploring = 'Exploring Society – India and Beyond'
const understanding = 'Understanding Society – India and Beyond'
const indian = 'Themes in Indian History'
export const books = {
  fees1: exploring,
  gees1: exploring + ' I',
  gees2: exploring + ' II',
  hees1: exploring + ' I',
  hees2: exploring + ' II',
  iest1: understanding + ' I',
  iest2: understanding + ' II',
  ix: 'Optional CBSE topic',
  jess3: 'India and the Contemporary World II',
  kehs1: 'Themes in World History',
  lehs1: indian + ' I',
  lehs2: indian + ' II',
  lehs3: indian + ' III',
}
const syllabus = 'https://cbseacademic.nic.in/web_material/CurriculumMain27/'
export const cbse = {
  9: syllabus + 'SecPart1/SocialScience_SecP1IX_2026-27.pdf',
  10: syllabus + 'SecPart1/SocialScience_SecP1X_2026-27.pdf',
  11: syllabus + 'SecPart2/History_SecP2_2026-27.pdf',
}
export const grades = [
  'First traces',
  'Cities and kingdoms',
  'Changing powers',
  'Early societies and states',
  'The modern world',
  'World history',
  'Indian history',
]
export function unitLabel(s) {
  if (s.optional) return 'Optional expedition'
  if (s.grade > 10) return 'Theme ' + s.unit
  return (['g', 'h', 'i'].includes(s.book[0]) ? 'Part ' + s.book.at(-1) + ' · ' : '') + 'Chapter ' + s.unit
}
export function reading(s) {
  if (s.optional) return cbse[9] + '#page=12'
  // The 2026–27 NCERT file kehs102 contains both themes 2 and 3.
  const num = s.grade === 12 ? ((s.unit - 1) % 4) + 1 : s.book === 'kehs1' && s.unit === 3 ? 2 : s.unit
  const page = s.book === 'kehs1' ? { 1: 9, 2: 10, 3: 30, 6: 13 }[s.unit] : null
  return base + s.book + '0' + num + '.pdf' + (page ? '#page=' + page : '')
}
