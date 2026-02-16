import { Link } from 'react-router-dom'
import { Home } from 'lucide-react'

export function AuthNavBar() {
  return (
    <nav className="absolute top-0 left-0 right-0 p-6 flex justify-between items-center z-10">
      <Link to="/" className="flex items-center gap-2 group">
        <div className="p-2 rounded-full bg-primary/10 group-hover:bg-primary/20 transition-colors">
          <Home className="w-5 h-5 text-primary" />
        </div>
        <span className="font-semibold text-foreground tracking-tight">Home</span>
      </Link>
    </nav>
  )
}
