import Link from 'next/link'
import { getFeaturedNews } from '@/lib/news'
import type { NewsPost } from '@/types'
import { getFeaturedStory, getHomepageEvents } from '@/lib/homepage'

function formatStoryDate(date: Date | string | null | undefined): string | null {
  if (!date) return null
  const d = typeof date === 'string' ? new Date(date) : date
  if (Number.isNaN(d.getTime())) return null
  return d.toLocaleDateString('en-CA', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })
}

export default async function StoriesPreview({
  featuredStoryId = '',
  featuredEventId = '',
}: {
  featuredStoryId?: string
  featuredEventId?: string
}) {
  const [pickedStory, fallbackStories, dbEvents] = await Promise.all([
    featuredStoryId ? getFeaturedStory(featuredStoryId) : Promise.resolve(null),
    getFeaturedNews(1).catch(() => [] as NewsPost[]),
    getHomepageEvents(featuredEventId),
  ])

  const story: NewsPost | null = pickedStory
    ? (pickedStory as unknown as NewsPost)
    : (fallbackStories?.[0] ?? null)

  const hasStory = Boolean(story)
  const hasEvents = dbEvents.length > 0

  // CASE A: No published Story and no published upcoming Event → render nothing at all.
  if (!hasStory && !hasEvents) {
    return null
  }

  const storyDateLabel = story ? formatStoryDate(story.publishedAt ?? story.createdAt) : null

  const sectionEyebrow =
    hasStory && hasEvents
      ? 'LIVING STORIES & GATHERINGS'
      : hasStory
        ? 'LIVING STORIES'
        : 'COMMUNITY GATHERINGS'

  const sectionHeading =
    hasStory && hasEvents
      ? 'Voices of Change & Upcoming Events'
      : hasStory
        ? 'Voices of Change'
        : 'Upcoming Events'

  return (
    <section
      id="events"
      className="w-full bg-surface-bright py-space-3xl scroll-mt-20 border-b border-outline-variant/30"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-margin-desktop">
        {/* Header */}
        <div className="mb-space-2xl">
          <span className="font-eyebrow-bold text-eyebrow-bold text-primary uppercase tracking-widest block mb-2">
            {sectionEyebrow}
          </span>
          <h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface">
            {sectionHeading}
          </h2>
        </div>

        {/* Layout adapts cleanly to Cases B, C, and D */}
        <div
          className={
            hasStory && hasEvents
              ? 'grid grid-cols-1 lg:grid-cols-12 gap-gutter-desktop'
              : 'block'
          }
        >
          {/* Featured Story (from NewsPost only) */}
          {story && (
            <div
              className={`${
                hasEvents ? 'lg:col-span-7' : 'max-w-3xl'
              } bg-surface-container-low rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between border border-outline-variant/30`}
            >
              {story.featuredImage && (
                <div className="w-full h-80 relative overflow-hidden bg-surface-container">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={story.featuredImage}
                    alt={story.title}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-4 left-4 bg-tertiary text-on-tertiary px-3 py-1 rounded-full font-eyebrow-bold text-eyebrow-bold uppercase shadow-xs">
                    FEATURED STORY
                  </span>
                </div>
              )}

              <div className="p-8 flex flex-col justify-between flex-grow">
                <div>
                  {(storyDateLabel || story.category) && (
                    <div className="flex flex-wrap items-center gap-3 text-on-surface-variant font-label-sm text-label-sm mb-3">
                      {storyDateLabel && <span>{storyDateLabel}</span>}
                      {storyDateLabel && story.category && <span>•</span>}
                      {story.category && (
                        <span className="text-primary font-semibold">{story.category}</span>
                      )}
                    </div>
                  )}
                  <h3 className="font-headline-md text-headline-md text-on-surface leading-tight font-bold">
                    {story.title}
                  </h3>
                  {story.excerpt && (
                    <p className="font-body-md text-body-md text-on-surface-variant mt-3 leading-relaxed">
                      {story.excerpt}
                    </p>
                  )}
                </div>

                <div className="pt-6 mt-6 border-t border-outline-variant/30 flex items-center justify-between">
                  <Link
                    href={`/news/${story.slug}`}
                    className="inline-flex items-center gap-2 font-title-md text-title-md text-primary hover:text-primary-container transition-colors group"
                  >
                    <span>Read Full Story</span>
                    <span className="material-symbols-outlined text-lg group-hover:translate-x-1 transition-transform">
                      arrow_forward
                    </span>
                  </Link>
                  <Link
                    href="/news"
                    className="font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors"
                  >
                    All Stories
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Upcoming Events (from published upcoming Event records only) */}
          {hasEvents && (
            <div className={`${hasStory ? 'lg:col-span-5' : ''} flex flex-col gap-space-md`}>
              <div className="flex items-center justify-between">
                <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                  Upcoming Gatherings
                </h3>
                <Link
                  href="/events"
                  className="font-label-md text-label-md text-primary hover:underline font-semibold"
                >
                  View All Events
                </Link>
              </div>

              <div
                className={
                  hasStory
                    ? 'flex flex-col gap-space-md'
                    : 'grid grid-cols-1 md:grid-cols-2 gap-gutter-desktop'
                }
              >
                {dbEvents.map((ev, idx) => {
                  const month = ev.date
                    .toLocaleString('en-CA', { month: 'short', timeZone: 'UTC' })
                    .toUpperCase()
                  const day = String(ev.date.getUTCDate()).padStart(2, '0')
                  const timeLabel = ev.endTime ? `${ev.startTime} – ${ev.endTime}` : ev.startTime
                  const accentBorder = idx === 0 ? 'border-primary' : 'border-tertiary'
                  const tagColor = idx === 0 ? 'text-primary' : 'text-tertiary'
                  const btnColor =
                    idx === 0
                      ? 'bg-primary hover:bg-primary-container text-on-primary'
                      : 'bg-surface-container-lowest hover:bg-surface-container text-on-surface shadow-sm'

                  return (
                    <div
                      key={ev.id}
                      className="bg-surface-container-low rounded-3xl p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col gap-4 border border-outline-variant/30"
                    >
                      {ev.featuredImage && (
                        <div className="w-full h-36 rounded-2xl overflow-hidden bg-surface-container">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={ev.featuredImage}
                            alt={ev.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="flex gap-5 items-start">
                        {/* Date Badge */}
                        <div
                          className={`w-16 h-20 rounded-2xl bg-surface-container-lowest flex flex-col items-center justify-center shrink-0 shadow-sm border-t-4 ${accentBorder}`}
                        >
                          <span className={`font-eyebrow-bold text-eyebrow-bold uppercase ${tagColor}`}>
                            {month}
                          </span>
                          <span className="font-headline-md text-headline-md text-on-surface font-extrabold leading-none mt-1">
                            {day}
                          </span>
                        </div>

                        {/* Content */}
                        <div className="flex flex-col justify-between flex-grow">
                          <div>
                            {ev.category && (
                              <span className="font-eyebrow-bold text-eyebrow-bold text-on-surface-variant uppercase tracking-wider">
                                {ev.category}
                              </span>
                            )}
                            <h4 className="font-title-md text-title-md text-on-surface font-bold mt-1 leading-snug">
                              {ev.title}
                            </h4>
                            <p className="font-body-sm text-body-sm text-on-surface-variant mt-1.5">
                              {timeLabel} • {ev.location}
                            </p>
                          </div>

                          <div className="mt-4 pt-3 border-t border-outline-variant/30 flex flex-wrap items-center justify-between gap-2">
                            <Link
                              href={`/events/${ev.id}`}
                              className="font-label-sm text-label-sm font-semibold text-primary hover:underline"
                            >
                              View Details
                            </Link>
                            {ev.registrationLink && ev.registrationOpen && (
                              <a
                                href={ev.registrationLink}
                                target="_blank"
                                rel="noreferrer"
                                className={`${btnColor} px-4 py-1.5 rounded-full font-label-sm text-label-sm transition-colors`}
                              >
                                Register
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
