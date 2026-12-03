import type { Brief, Category } from '../types'

// Local sample logic used only when Demo mode is explicitly enabled.
interface Preset { audience: string; objectives: string[]; deliverables: string[]; missing: string[]; questions: string[] }

const PRESETS: Record<Category, Preset> = {
  'Influencer Marketing': {
    audience: 'Style-conscious social users aged 18-30 who discover products through creators they already follow, mainly on Instagram and YouTube Shorts.',
    objectives: ['Raise awareness among the target audience through credible creator content', 'Drive traffic to the product page with trackable links and codes', 'Build a library of reusable creator content for paid and organic use'],
    deliverables: ['Creator shortlist with audience and engagement data', '4-6 Reels or Shorts across the campaign', 'Story sets with swipe-up or link stickers', 'Campaign performance report'],
    missing: ['Usage rights and exclusivity terms for creator content', 'Approval process and number of revision rounds', 'Preferred creator size (micro, mid-tier, macro)'],
    questions: ['Which platforms matter most, and is there one to avoid?', 'Are there creators or competitors you want us to include or exclude?', 'How will you measure success: reach, clicks, or sales?', 'Will you supply the product, and can creators keep it?'],
  },
  'Digital Marketing': {
    audience: 'Prospective customers actively searching for the offer, plus a warm retargeting pool made up of past site visitors and email subscribers.',
    objectives: ['Increase qualified leads at a sustainable cost per acquisition', 'Improve conversion rate on key landing pages', 'Set up tracking so every channel can be measured against revenue'],
    deliverables: ['Channel plan and monthly media calendar', 'Ad creatives and copy variations for testing', 'Conversion tracking and reporting dashboard', 'Monthly optimisation review'],
    missing: ['Current conversion rate and cost per lead benchmarks', 'Access to existing analytics and ad accounts', 'Target cost per acquisition or return on ad spend'],
    questions: ['What does a successful lead or sale look like in numbers?', 'Which channels have you already tried, and what happened?', 'Is the ad spend separate from our management fee?', 'Do you have a CRM we need to connect leads to?'],
  },
  'Web Development': {
    audience: 'Existing and prospective customers visiting on mobile first, who need to understand the offer quickly and take one clear next step.',
    objectives: ['Launch a fast, mobile-friendly site that reflects the brand', 'Make the primary action (enquire, book or buy) obvious on every page', 'Give the team a simple way to update content without a developer'],
    deliverables: ['Sitemap and page wireframes', 'Responsive design for key templates', 'Built and deployed site with a content management setup', 'Basic SEO setup and analytics', 'Handover documentation'],
    missing: ['Final page list and content ownership', 'Hosting, domain and existing site access details', 'Any required integrations (payments, CRM, booking)'],
    questions: ['Who is providing the copy and images, and by when?', 'Which three sites do you like, and what do you like about them?', 'Do you need a content management system, and who will use it?', 'Is there ongoing maintenance or support expected after launch?'],
  },
  'Graphic Design': {
    audience: 'Customers who meet the brand through packaging, social posts and print, and who judge credibility within seconds.',
    objectives: ['Create a distinct, consistent visual identity', 'Make the brand recognisable across print and digital touchpoints', 'Hand over files the team can reuse without a designer'],
    deliverables: ['2-3 initial concept directions', 'Refined logo suite with colour and type system', 'Core collateral designs', 'Final source files and a short brand guide'],
    missing: ['Existing brand assets or guidelines to keep', 'Print specifications and quantities', 'Number of concepts and revision rounds included'],
    questions: ['Which brands do you admire visually, and which do you want to avoid looking like?', 'Where will the designs be used most: print, social or product?', 'Who makes the final decision on the chosen direction?', 'Do you need the source files and usage rights transferred?'],
  },
  'General Business': {
    audience: 'Internal stakeholders and the customers or partners affected by the initiative; exact groups still to be confirmed.',
    objectives: ['Define a clear scope and outcome the whole team agrees on', 'Deliver the initiative within the agreed time and budget', 'Set measurable success criteria for review after launch'],
    deliverables: ['Scope document and project plan', 'Weekly progress updates', 'Final deliverable and handover summary'],
    missing: ['A named decision maker and approval process', 'Measurable success criteria', 'Known risks, dependencies and constraints'],
    questions: ['What outcome would make this project a clear success?', 'Who needs to approve work, and how quickly can they respond?', 'Are there fixed dates or events this must align with?', 'What has been tried before, and what did not work?'],
  },
}

export const SAMPLES: Record<Category, string> = {
  'Influencer Marketing': "Hi team, this is Meera from Kaveri Naturals. We're launching a new vitamin C serum next month and want creators to talk about it. Mostly Instagram, maybe YouTube too. Our budget is around ₹1.5 lakh and we'd like it live before Diwali, so within 5 weeks. Skincare people aged 20-30 are our main buyers. Not sure how many creators we need, what do you suggest?",
  'Digital Marketing': "Hello, we run a small chain of coaching centres in Pune and enrolments dropped this year. We want more leads from Google and Instagram for the January batch. We can spend about ₹60,000 a month on ads. Please tell us what to do and how soon we'll see results. We have a website but I don't think it converts well.",
  'Web Development': "Hi, I'm Arjun from Brewline Coffee. We need a new website with online ordering for our 3 cafes in Bengaluru. The current one is old and not mobile friendly. We'd like to launch by the end of January. Budget is about ₹2 lakh. Looking for something clean and modern, like Blue Tokai. Customers should be able to order pickup and see the menu easily.",
  'Graphic Design': "Hey, we're opening a bakery called Oven & Oak in March and need a logo and packaging. Warm, handmade feel but not childish. We need boxes, bags and stickers, and an Instagram profile look. Budget is flexible but please keep it under $1,500. Could you share a few ideas first?",
  'General Business': "Hi, our company is moving to a new office in 3 months and I've been asked to coordinate everything: vendors, IT setup, furniture and employee communication. About 45 people. I need a plan and someone to keep us on track. Budget has not been finalised yet but leadership wants to see a proposal this Friday.",
}

const BUDGET = /(?:₹|rs\.?\s?|inr\s?|\$|usd\s?)\s?[\d,.]+\s?(?:k|lakh|lakhs|l|m)?(?:\s?(?:a|per)\s?month)?/i
const TIME = /\d+\s?(?:-\s?\d+\s?)?(?:day|week|month)s?|by\s+(?:the\s+)?(?:end of\s+)?[A-Za-z]+(?:\s\d{1,2})?|before\s+[A-Z][a-z]+|this\s+\w+day/i
const delay = (ms: number) => new Promise((r) => setTimeout(r, ms))
const rotate = <T>(a: T[], n: number) => a.map((_, i) => a[(i + n) % a.length])

export async function generateDemoBrief(input: string, category: Category, run = 1): Promise<Brief> {
  await delay(1100 + Math.random() * 900)
  const p = PRESETS[category]
  const text = input.replace(/\s+/g, ' ').trim()
  const budget = text.match(BUDGET)?.[0].trim()
  const timeline = text.match(TIME)?.[0].trim()
  const client = text.match(/(?:from|at|with)\s+([A-Z][\w&]+(?:\s[A-Z&][\w&]+)?)/)?.[1]
  const ask = text.split(/[.!?]\s/).slice(0, 2).join('. ').slice(0, 240)
  const who = client ? `${client} is` : 'The client is'
  const lead = [`${who} looking for ${category.toLowerCase()} support.`, `${who} requesting help with ${category.toLowerCase()}.`, `This brief covers a ${category.toLowerCase()} engagement for ${client ?? 'the client'}.`][(run - 1) % 3]

  return {
    overview: `${lead} In their words: "${ask}" The scope below is a first draft for the client to confirm.`,
    objectives: rotate(p.objectives, run - 1),
    audience: p.audience,
    deliverables: rotate(p.deliverables, run - 1),
    budget: budget ? `${budget}, as stated by the client. Confirm what it includes (taxes, third-party costs, tools).` : 'Not stated. Agree a range with the client before scoping.',
    timeline: timeline ? `Client mentioned "${timeline}". Confirm whether this is a fixed deadline and add review time.` : 'No deadline given. Propose milestones once scope is agreed.',
    missing: [...(budget ? [] : ['Budget range']), ...(timeline ? [] : ['Deadline or launch date']), ...p.missing],
    questions: rotate(p.questions, run - 1),
  }
}
