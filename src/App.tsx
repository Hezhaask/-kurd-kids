import { useEffect } from 'react'
import { useRoute } from './lib/router'
import { useProfile } from './lib/store'
import { UI, useT } from './lib/i18n'
import { Shell } from './components/Shell'
import { Welcome } from './pages/Welcome'
import { CategoryPage, Daily, Games, Home } from './pages/Home'
import { Prizes, Progress } from './pages/Rewards'
import { Parents } from './pages/Parents'
import { About } from './pages/About'
import { Certificate } from './pages/Certificate'
import { SoundTest } from './pages/SoundTest'
import { Play } from './pages/Play'

export function App() {
  const [page, arg] = useRoute()
  const { lang, dir, t } = useT()
  const profile = useProfile()

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = dir
    document.title = `KurdKids | ${t(UI.brand)}`
  }, [lang]) // eslint-disable-line
  useEffect(() => { scrollTo(0, 0) }, [page, arg])

  if (!profile) return <Welcome />
  if (page === 'play') return <Play id={arg} />
  const body = {
    games: <Games />, cat: <CategoryPage id={arg} />, daily: <Daily />, prizes: <Prizes />, progress: <Progress />, parents: <Parents />, about: <About />, sound: <SoundTest />, certificate: <Certificate />,
  }[page] ?? <Home />
  return <Shell page={page}>{body}</Shell>
}
