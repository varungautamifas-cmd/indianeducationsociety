export const categories = [
  { slug: 'top-stories', name: 'Top Stories', description: 'Important education stories selected by our editors.' },
  { slug: 'indian-education', name: 'Indian Education', description: 'Boards, schools, policy and education across India.' },
  { slug: 'ed-tech', name: 'Ed-Tech', description: 'Technology, AI, online learning and education innovation.' },
  { slug: 'study-abroad', name: 'Study Abroad', description: 'International education, destinations and student mobility.' },
  { slug: 'career', name: 'Career', description: 'Skills, employability and higher education outcomes.' },
  { slug: 'research', name: 'Research', description: 'Academic research and scientific developments.' },
  { slug: 'scholarships', name: 'Scholarships', description: 'Funding, grants, financial aid and awards.' }
] as const;

export const studyAbroadSubcategories = [
  { slug: 'usa', name: 'USA' },
  { slug: 'europe', name: 'Europe' },
  { slug: 'asia', name: 'Asia' },
  { slug: 'australia', name: 'Australia' },
  { slug: 'new-zealand', name: 'New Zealand' }
] as const;

export function getCategory(slug: string) {
  return categories.find(category => category.slug === slug);
}
