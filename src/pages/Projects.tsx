import { useQuery } from '@apollo/client/react'

import Loader from '../components/Loader'
import { GET_PROJECTS } from '../graphql/queries'

type Technology = {
  id: string
  name: string
  category?: string | null
}

type Project = {
  id: string
  title: string
  summary: string
  description: string
  repoUrl?: string | null
  liveUrl?: string | null
  category: string
  tags?: string[]
  technologies?: Technology[]
}

type GetProjectsResponse = {
  getProjets: Project[]
}

const Projects = () => {
  const { data, loading, error } = useQuery<GetProjectsResponse>(GET_PROJECTS)
  const projects = data?.getProjets ?? []

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <header className="mb-10 text-center">
        <h1 className="text-3xl font-bold text-white">Projets</h1>
        <p className="mt-3 text-base text-slate-300">
          Une sélection de réalisations mettant en avant l&apos;intégration GraphQL et les meilleures pratiques frontend.
        </p>
      </header>

      {loading && <Loader label="Chargement des projets" />}
      {error && (
        <p className="rounded border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-200">
          Impossible de récupérer les projets. Veuillez réessayer plus tard.
        </p>
      )}

      {!loading && !error && (
        <div className="grid gap-6 md:grid-cols-2">
          {projects.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-8 text-center text-slate-400">
              Aucun projet n&apos;est disponible pour le moment.
            </div>
          ) : (
            projects.map((project: Project) => (
              <article
                key={project.id}
                className="flex h-full flex-col rounded-xl border border-slate-800 bg-slate-950/60 p-6 shadow-lg shadow-slate-950/40"
              >
                <div className="flex-1">
                  <h2 className="text-2xl font-semibold text-white">{project.title}</h2>
                  <p className="mt-1 text-xs uppercase tracking-wide text-slate-500">{project.category}</p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300">{project.summary}</p>

                  {project.tags?.length ? (
                    <ul className="mt-4 space-y-2 text-sm text-slate-300">
                      {project.tags.map((tag: string, index: number) => (
                        <li key={`${project.id}-tag-${index}`} className="flex items-start gap-2">
                          <span className="mt-1 h-1.5 w-1.5 rounded-full bg-sky-400" />
                          <span>{tag}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>

                <div className="mt-6 flex flex-col gap-3">
                  {project.technologies?.length ? (
                    <div className="flex flex-wrap gap-2">
                      {project.technologies.map((tech: Technology) => (
                        <span
                          key={`${project.id}-${tech.id}`}
                          className="rounded-full border border-sky-500/40 px-3 py-1 text-xs font-semibold uppercase text-sky-300"
                        >
                          {tech.name}
                        </span>
                      ))}
                    </div>
                  ) : null}

                  <div className="flex flex-wrap gap-3 text-sm font-medium text-sky-300">
                    {project.repoUrl && (
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-full border border-sky-500 px-4 py-2 transition hover:bg-sky-500/10"
                      >
                        GitHub
                      </a>
                    )}
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-full border border-emerald-500 px-4 py-2 text-emerald-300 transition hover:bg-emerald-500/10"
                      >
                        Live
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      )}
    </div>
  )
}

export default Projects


