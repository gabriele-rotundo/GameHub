import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Flame, CalendarDays, Trophy } from 'lucide-react'

import { fetchGamesBySection } from '../features/games/gamesSlice'

import HeroBanner from '../components/home/HeroBanner'
import GameSection from '../components/games/GameSection'
import GameSectionSkeleton from '../components/games/GameSectionSkeleton'
import SectionError from '../components/common/SectionError'

const sections = [
  {
    key: 'popular',
    title: 'Popular Games',
    icon: Flame,
    link: '/games?ordering=-added',
  },
  {
    key: 'newReleases',
    title: 'New Releases',
    icon: CalendarDays,
    link: '/games?category=newReleases',
  },
  {
    key: 'topRated',
    title: 'Top Rated Games',
    icon: Trophy,
    link: '/games?ordering=-metacritic&rating=80,100',
  },
]

function Home() {
  const dispatch = useDispatch()

  const gamesState = useSelector((state) => state.games)

  const popular = gamesState.popular

  useEffect(() => {
    sections.forEach((section) => {
      dispatch(fetchGamesBySection(section.key))
    })
  }, [dispatch])

  return (
    <div className="space-y-12">
      {!popular.lastFetched && !popular.error ? (
        <div
          className="min-h-100 animate-pulse
          rounded-3xl bg-surface
          sm:min-h-110 lg:min-h-120
          2xl:min-h-130 min-[2200px]:min-h-150"
        />
      ) : (
        <HeroBanner games={popular.games} />
      )}

      {sections.map((section) => {
        const sectionState = gamesState[section.key]

        if (sectionState.error) {
          return (
            <SectionError
              key={section.key}
              message={sectionState.error}
              onRetry={() => dispatch(fetchGamesBySection(section.key))}
            />
          )
        }

        if (!sectionState.lastFetched) {
          return <GameSectionSkeleton key={section.key} count={6} />
        }

        return (
          <GameSection
            key={section.key}
            title={section.title}
            games={sectionState.games}
            link={section.link}
            icon={section.icon}
          />
        )
      })}
      <footer
        className="flex flex-col items-center
        justify-between gap-4 border-t
        border-border pt-6 text-sm
        text-text-secondary sm:flex-row"
      >
        <p>© {new Date().getFullYear()} GameHub</p>
        <p>
          Game data provided by{' '}
          <a
            href="https://rawg.io/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-violet-400 hover:underline"
          >
            RAWG
          </a>
        </p>
      </footer>
    </div>
  )
}

export default Home
