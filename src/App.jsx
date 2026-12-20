import EmailConfirmed from './pages/EmailConfirmed.jsx'
import Home from './pages/Home.jsx'
import PasswordRecovery from './pages/PasswordRecovery.jsx'

const initialPages = {
  '/login': 'auth',
  '/admin': 'admin',
}

export default function App() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'

  if (path === '/email-confirmed') {
    return <EmailConfirmed />
  }

  if (path === '/forgot-password') {
    return <PasswordRecovery />
  }

  if (path === '/reset-password' || path.startsWith('/reset-password/')) {
    const token = /^\/reset-password\/([^/]+)$/.exec(path)?.[1] ?? ''
    return <PasswordRecovery resetToken={token} />
  }

  return <Home initialPage={initialPages[path]} />
}
