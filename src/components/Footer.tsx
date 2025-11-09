import { APP_NAME } from '../utils/constants'

const currentYear = new Date().getFullYear()

export const Footer = () => (
  <footer className="border-t border-slate-800 bg-slate-900">
    <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-center text-sm text-slate-400 md:flex-row md:items-center md:justify-between">
      <p>
        &copy; {currentYear} {APP_NAME}. Tous droits réservés.
      </p>
      <p className="text-xs md:text-sm">
        Construit avec <span className="text-sky-400">React</span> &amp; <span className="text-sky-400">GraphQL</span>
      </p>
    </div>
  </footer>
)

export default Footer


