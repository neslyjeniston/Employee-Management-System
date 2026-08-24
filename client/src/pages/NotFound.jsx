import { Link } from 'react-router-dom'
import { getAuthToken } from '../services/api.js'

function NotFound() {
  return (
    <main className="not-found-page">
      <section>
        <span>404</span>
        <h1>Page not found</h1>
        <p>The page you requested does not exist in the Employee Management System.</p>
        <Link className="button button-primary" to={getAuthToken() ? '/dashboard' : '/login'}>
          Back Home
        </Link>
      </section>
    </main>
  )
}

export default NotFound
