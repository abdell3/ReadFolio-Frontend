import { useQuery } from '@apollo/client/react'

import Loader from '../components/Loader'
import { GET_EXPERIENCES } from '../graphql/queries'

type ExperienceItem = {
  id: string
  title: string
  company: string
  description: string
  startDate?: string | null
  endDate?: string | null
  location?: string | null
}

type GetExperiencesResponse = {
  getExperiences: ExperienceItem[]
}

const formatDate = (value?: string) => {
  if (!value) {
    return null
  }

  try {
    return new Intl.DateTimeFormat('fr-FR', { month: 'short', year: 'numeric' }).format(new Date(value))
  } catch (_error) {
    return value
  }
}

const Experience = () => {
  const { data, loading, error } = useQuery<GetExperiencesResponse>(GET_EXPERIENCES)
  const experiences = data?.getExperiences ?? []

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <header className="mb-10 text-center">
        <h1 className="text-3xl font-bold text-white">Expériences</h1>
        <p className="mt-3 text-base text-slate-300">
          Un parcours professionnel orienté produit, avec un focus sur l&apos;expérience utilisateur et l&apos;architecture
          scalable.
        </p>
      </header>

      {loading && <Loader label="Chargement des expériences" />}
      {error && (
        <p className="rounded border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-200">
          Impossible de récupérer les expériences.
        </p>
      )}

      {!loading && !error && (
        <ol className="relative border-l border-slate-700">
          {experiences.length === 0 ? (
            <li className="ml-6 text-slate-400">Aucune expérience professionnelle enregistrée.</li>
          ) : (
            experiences.map((experience: ExperienceItem) => (
              <li key={experience.id} className="mb-10 ml-6">
                <span className="absolute -left-3 flex h-6 w-6 items-center justify-center rounded-full border border-sky-400 bg-slate-900">
                  <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
                </span>
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-6 shadow-lg shadow-slate-950/40">
                  <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                    <h2 className="text-xl font-semibold text-white">
                      {experience.title} · {experience.company}
                    </h2>
                    <span className="text-xs font-semibold uppercase tracking-wide text-sky-300">
                      {formatDate(experience.startDate ?? undefined)} –{' '}
                      {experience.endDate ? formatDate(experience.endDate ?? undefined) : 'Présent'}
                    </span>
                  </div>

                  {experience.location && (
                    <p className="mt-1 text-sm text-slate-400">{experience.location}</p>
                  )}

                  <p className="mt-4 text-sm leading-relaxed text-slate-300">{experience.description}</p>

                  <div className="mt-4 flex flex-wrap gap-3 text-xs uppercase tracking-wide text-slate-500">
                    {experience.startDate ? <span>Début : {formatDate(experience.startDate)}</span> : null}
                    {experience.endDate ? <span>Fin : {formatDate(experience.endDate)}</span> : <span>En cours</span>}
                  </div>
                </div>
              </li>
            ))
          )}
        </ol>
      )}
    </div>
  )
}

export default Experience


