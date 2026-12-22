import { Link } from 'react-router-dom'
import { Activity, ArrowLeft } from 'lucide-react'
import './NotFound.css'

export default function NotFound() {
  return <main className="notfound-page"><div className="notfound-logo"><Activity/> gluco<span>meter</span></div><div className="notfound-number">404</div><h1>Page not found</h1><p>The page you're looking for doesn't exist or may have moved.</p><Link to="/dashboard"><ArrowLeft size={17}/> Back to dashboard</Link></main>
}
