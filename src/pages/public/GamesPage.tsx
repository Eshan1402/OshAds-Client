import { Link, useNavigate, useParams } from 'react-router-dom'
import { gameById, games } from '@/data/games'
import { usePosts } from '@/services/postsService'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { gameHeading, gameTitle, TITLES } from '@/lib/meta'
import { PageTransition } from '@/components/layout/PageTransition'
import { Container } from '@/components/site/Site'
import { GamesSection } from './home/Games'
import NotFoundPage from './NotFoundPage'

/** /games and /games/:id: the arcade as its own page, with a plain write-up of every game below it for players and search engines. */
export default function GamesPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const game = gameById(id)
  const posts = usePosts()
  useDocumentTitle(game ? gameTitle(game.name) : TITLES['/games'])
  if (id && !game) return <NotFoundPage />
  const tips = posts.filter((p) => p.category === 'games')

  return (
    <PageTransition>
      <div className="pt-4">
        <GamesSection as="h1" title={game && gameHeading(game.name)} initial={game?.id} onPick={(g) => navigate(`/games/${g}`, { replace: true, preventScrollReset: true })} />
      </div>
      <Container className="py-20 sm:py-28">
        <div className="grid gap-x-16 gap-y-12 md:grid-cols-2">
          {games.map((g) => (
            <section key={g.id} data-reveal aria-labelledby={`about-${g.id}`} className="border-t border-line pt-8">
              <p className="kicker-muted">{g.genre}</p>
              <h2 id={`about-${g.id}`} className="serif mt-3 text-[clamp(1.9rem,3vw,2.6rem)] text-fg">
                <Link to={`/games/${g.id}`} className="hover:text-accent">{g.name}</Link>
              </h2>
              <p className="mt-4 max-w-[52ch] text-[15px] leading-relaxed text-muted">{g.about}</p>
              <p className="mt-2 max-w-[52ch] text-[15px] leading-relaxed text-muted">How to play: {g.how}</p>
            </section>
          ))}
        </div>
        {tips.length > 0 && (
          <section data-reveal className="mt-20 border-t border-line pt-10" aria-labelledby="game-tips">
            <h2 id="game-tips" className="serif text-[clamp(2rem,3.4vw,3rem)] text-fg">Tips to beat your best score</h2>
            <ul className="mt-6 space-y-3">
              {tips.map((p) => (
                <li key={p.slug}><Link to={`/blog/${p.slug}`} className="text-[15px] text-fg underline-offset-4 hover:text-accent hover:underline">{p.title}</Link></li>
              ))}
            </ul>
          </section>
        )}
      </Container>
    </PageTransition>
  )
}
