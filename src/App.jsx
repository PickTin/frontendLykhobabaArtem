import SiteHeader, { pageForPath } from './components/SiteHeader.jsx'
import EmailConfirmed from './pages/EmailConfirmed.jsx'
import Home from './pages/Home.jsx'
import PasswordRecovery from './pages/PasswordRecovery.jsx'

export default function App() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  let standalonePage

  if (path === '/email-confirmed') {
    standalonePage = <EmailConfirmed />
  } else if (path === '/forgot-password') {
    standalonePage = <PasswordRecovery />
  } else if (path === '/reset-password' || path.startsWith('/reset-password/')) {
    const token = /^\/reset-password\/([^/]+)$/.exec(path)?.[1] ?? ''
    standalonePage = <PasswordRecovery resetToken={token} />
  }

  return (
    <div className="site">
      {standalonePage ? (
        <>
          <SiteHeader />
          {standalonePage}
        </>
      ) : (
        <Home initialPage={pageForPath(path)} />
      )}
    </div>
  )
}
