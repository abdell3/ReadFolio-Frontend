import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'

import { useAuth } from '../context/AuthContext'
import { APP_NAME } from '../utils/constants'

const navLinks = [
  { label: 'Accueil', to: '/' },
  { label: 'Projets', to: '/projects' },
  { label: 'Compétences', to: '/skills' },
  { label: 'Expériences', to: '/experience' },
]

const activeLinkClass = 'text-sky-400'

export const Navbar = () => {
  const { token, logout } = useAuth()
  const [isOpen, setIsOpen] = useState(false)

  const toggle = () => setIsOpen((prev) => !prev)

  return (
    <header className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur border-b border-slate-800">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2 text-lg font-semibold text-white">
          <span className="rounded bg-sky-500 px-3 py-1 text-sm font-bold uppercase text-white/90">
            {APP_NAME}
          </span>
        </Link>

        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded md:hidden border border-slate-700 text-slate-200"
          onClick={toggle}
          aria-label="Toggle navigation"
        >
          <span className="sr-only">Toggle navigation</span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="h-6 w-6"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
          </svg>
        </button>

        <div
          className={`${
            isOpen ? 'flex' : 'hidden'
          } absolute left-0 right-0 top-full flex-col gap-2 border-b border-slate-800 bg-slate-900 px-4 py-4 md:static md:flex md:flex-row md:items-center md:gap-6 md:border-none md:bg-transparent md:p-0`}
        >
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => setIsOpen(false)}
              className={({ isActive }) =>
                [
                  'text-sm font-medium uppercase tracking-wide text-slate-200 transition hover:text-sky-400',
                  isActive && activeLinkClass,
                ]
                  .filter(Boolean)
                  .join(' ')
              }
            >
              {link.label}
            </NavLink>
          ))}

          {token ? (
            <>
              <NavLink
                to="/dashboard"
                onClick={() => setIsOpen(false)}
                className={({ isActive }) =>
                  [
                    'rounded-full bg-sky-500 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-sky-400',
                    isActive && 'bg-sky-600',
                  ]
                    .filter(Boolean)
                    .join(' ')
                }
              >
                Dashboard
              </NavLink>
              <button
                type="button"
                className="rounded-full border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-800"
                onClick={() => {
                  logout()
                  setIsOpen(false)
                }}
              >
                Déconnexion
              </button>
            </>
          ) : (
            <NavLink
              to="/login"
              onClick={() => setIsOpen(false)}
              className={({ isActive }) =>
                [
                  'rounded-full border border-sky-500 px-4 py-2 text-sm font-semibold text-sky-400 hover:bg-sky-500/10',
                  isActive && 'bg-sky-500/10 text-sky-300',
                ]
                  .filter(Boolean)
                  .join(' ')
              }
            >
              Connexion
            </NavLink>
          )}
        </div>
      </nav>
    </header>
  )
}

export default Navbar


