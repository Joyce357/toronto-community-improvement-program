// Idempotent seeder for the 6 initial real TCIP Program records.
// Reuses approved TCIP copy already present in the project.
// Never overwrites existing records (safe to run repeatedly).

import { config } from 'dotenv'
import pg from 'pg'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client'

config({ path: '.env.local', quiet: true })
config({ quiet: true })

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) })

const TCIP_PROGRAMS = [
  {
    title: 'Employment & Economic Empowerment',
    slug: 'employment-economic-empowerment',
    category: 'Employment & Economic Empowerment',
    shortDescription:
      'Job readiness workshops, resume coaching, career navigation, and job fairs connecting job seekers with meaningful employment opportunities.',
    description:
      'Job readiness workshops, resume coaching, career navigation, and job fairs connecting job seekers with meaningful employment opportunities. TCIP supports Black immigrants, newcomers, youth, and job seekers across the Greater Toronto Area with practical vocational readiness clinics and career pathways.',
    imageUrl: '/images/tcip-hero-community.jpg',
    imageAlt: 'Employment and economic empowerment initiatives at TCIP',
    featured: true,
    displayOrder: 1,
    status: 'PUBLISHED',
  },
  {
    title: 'Newcomer & Community Support',
    slug: 'newcomer-community-support',
    category: 'Newcomer & Community Support',
    shortDescription:
      'Welcoming support, orientation navigation, community resources, and cultural connection programs designed to help arriving individuals and families settle with confidence.',
    description:
      'Welcoming support, orientation navigation, community resources, and cultural connection programs designed to help arriving individuals and families settle with confidence across the Greater Toronto Area.',
    imageUrl: '/images/tcip-community-workshop.jpg',
    imageAlt: 'Newcomer settlement and community support in Toronto',
    featured: true,
    displayOrder: 2,
    status: 'PUBLISHED',
  },
  {
    title: 'Youth Development',
    slug: 'youth-development',
    category: 'Youth Development',
    shortDescription:
      'Positive mentorship, skill building, summer camps, and creative leadership activities that empower young people to discover their strengths and thrive.',
    description:
      'Positive mentorship, skill building, summer camps, and creative leadership activities that empower young people to discover their strengths and thrive through constructive community engagement across Toronto.',
    imageUrl: '/images/tcip-youth-leadership.jpg',
    imageAlt: 'Youth development and leadership activities at TCIP',
    featured: true,
    displayOrder: 3,
    status: 'PUBLISHED',
  },
  {
    title: 'Women & Family Empowerment',
    slug: 'women-family-empowerment',
    category: 'Women & Family Empowerment',
    shortDescription:
      'Creating supportive spaces for women and families to connect, share knowledge, build practical skills, and grow together across Toronto.',
    description:
      'Creating supportive spaces for women and families to connect, share knowledge, build practical skills, and grow together. TCIP fosters welcoming circles and family-centered community initiatives across the Greater Toronto Area.',
    imageUrl: '/images/tcip-hero-community.jpg',
    imageAlt: 'Women and family empowerment initiatives at TCIP',
    featured: false,
    displayOrder: 4,
    status: 'PUBLISHED',
  },
  {
    title: 'Health & Wellness',
    slug: 'health-wellness',
    category: 'Health & Wellness',
    shortDescription:
      'Community health awareness, preventative dental care access initiatives, wellness information, and family health education forums.',
    description:
      'Community health awareness, preventative dental care access initiatives, wellness information, and family health education forums supporting individuals and families across the Greater Toronto Area.',
    imageUrl: '/images/tcip-community-workshop.jpg',
    imageAlt: 'Community health and wellness support in Toronto',
    featured: true,
    displayOrder: 5,
    status: 'PUBLISHED',
  },
  {
    title: 'Advocacy, Culture & Community Development',
    slug: 'advocacy-culture-community-development',
    category: 'Advocacy, Culture & Community Development',
    shortDescription:
      'Strengthening belonging and civic connection through community advocacy, cultural engagement, and grassroots neighborhood collaboration.',
    description:
      'Strengthening belonging and civic connection through community advocacy, cultural engagement, and grassroots neighborhood collaboration. Working alongside local residents and community allies to build safe, welcoming spaces where everyone can thrive.',
    imageUrl: '/images/tcip-youth-leadership.jpg',
    imageAlt: 'Advocacy, culture, and community development at TCIP',
    featured: false,
    displayOrder: 6,
    status: 'PUBLISHED',
  },
]

try {
  const before = await prisma.program.count()
  const created = []
  const skipped = []

  for (const prog of TCIP_PROGRAMS) {
    const existing = await prisma.program.findUnique({ where: { slug: prog.slug } })
    if (existing) {
      skipped.push(prog.slug)
      continue
    }
    const row = await prisma.program.create({ data: prog })
    created.push({ id: row.id, title: row.title, slug: row.slug, status: row.status, featured: row.featured, displayOrder: row.displayOrder })
  }

  const after = await prisma.program.count()
  console.log(JSON.stringify({ before, after, createdCount: created.length, skippedCount: skipped.length, created }, null, 2))
} finally {
  await prisma.$disconnect()
  await pool.end()
}
