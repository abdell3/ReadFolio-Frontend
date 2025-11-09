import { useQuery } from '@apollo/client/react'

import Loader from '../components/Loader'
import { GET_PROFILE } from '../graphql/queries'

type SocialLink = {
  platform: string
  url: string
}

type Contact = {
  email: string
  location?: string | null
  phone?: string | null
}

type Profile = {
  id: string
  fullname: string
  title: string
  bio: string
  avatarUrl?: string
  socialLinks?: SocialLink[]
  contact: Contact
}

type GetProfileResponse = {
  getProfil: Profile | null
}

const fallbackAvatar =
  'https://ui-avatars.com/api/?name=Read+Folio&background=0ea5e9&color=ffffff'

const Home = () => {
  const { data, loading, error } = useQuery<GetProfileResponse>(GET_PROFILE)
  const profile = data?.getProfil ?? null

  return (
    <div className="bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-slate-100">
      <section className="mx-auto flex max-w-6xl flex-col items-center gap-10 px-4 pb-16 pt-12 text-center md:flex-row md:items-start md:text-left">
        <div className="flex flex-1 flex-col items-center gap-4 md:items-start">
          <span className="rounded-full border border-sky-500 bg-sky-500/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-sky-300">
            Portfolio GraphQL
          </span>
          <h1 className="text-3xl font-bold leading-tight md:text-5xl">
            {profile?.fullname ?? 'Bienvenue sur ReadFolio'}
          </h1>
          <h2 className="text-lg font-medium text-sky-300 md:text-2xl">
            {profile?.title ?? 'Développeur Web Fullstack'}
          </h2>
          <p className="max-w-2xl text-base text-slate-300 md:text-lg">
            {profile?.bio ??
              "Découvrez mes projets, compétences et expériences professionnelles à travers une interface propulsée par GraphQL et React."}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 md:justify-start">
            {profile?.contact?.location && (
              <span className="flex items-center gap-2 text-sm text-slate-400">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-sky-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 21c4.97-4.406 7.031-7.36 7.031-10.5a7.031 7.031 0 1 0-14.062 0C4.969 13.64 7.03 16.594 12 21z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 11.25a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z" />
                </svg>
                {profile.contact.location}
              </span>
            )}
            {profile?.contact?.email && (
              <a
                href={`mailto:${profile.contact.email}`}
                className="rounded-full border border-sky-500 px-4 py-2 text-sm font-semibold text-sky-300 transition hover:bg-sky-500/10"
              >
                Me contacter
              </a>
            )}
          </div>
        </div>
        <div className="flex flex-1 justify-center md:justify-end">
          <img
            src={profile?.avatarUrl ?? fallbackAvatar}
            alt={profile?.fullname ?? 'Avatar ReadFolio'}
            className="h-56 w-56 rounded-3xl border border-sky-500/40 object-cover shadow-2xl shadow-sky-900/40"
          />
        </div>
      </section>

      <section className="border-t border-slate-800 bg-slate-900/40">
        <div className="mx-auto max-w-6xl px-4 py-10">
          <h3 className="text-xl font-semibold text-sky-300">En savoir plus</h3>
          {loading && <Loader label="Chargement du profil" />}
          {error && (
            <p className="mt-4 rounded border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-200">
              Une erreur est survenue lors du chargement du profil.
            </p>
          )}
          {!loading && !error && profile && (
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-6 shadow-lg shadow-slate-950/40">
                <h4 className="text-lg font-semibold text-white">À propos</h4>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">{profile.bio}</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-6 shadow-lg shadow-slate-950/40">
                <h4 className="text-lg font-semibold text-white">Réseaux</h4>
                <ul className="mt-3 space-y-2 text-sm text-slate-300">
                  {profile.socialLinks?.length ? (
                    profile.socialLinks.map((social: SocialLink) => (
                      <li key={`${social.platform}-${social.url}`}>
                        <a
                          href={social.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-sky-300 transition hover:text-sky-200"
                        >
                          {social.platform}
                        </a>
                      </li>
                    ))
                  ) : (
                    <li>Aucun réseau social renseigné.</li>
                  )}
                </ul>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

export default Home


