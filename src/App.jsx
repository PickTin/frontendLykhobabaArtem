import EmailConfirmed from './pages/EmailConfirmed.jsx'
import Home from './pages/Home.jsx'

export default function App() {
  const path = window.location.pathname

  if (path === '/email-confirmed') {
    return <EmailConfirmed />
  }

  return <Home initialPage={path === '/login' ? 'auth' : 'catalog'} />
}
