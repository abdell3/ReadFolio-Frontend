import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { useMutation, useQuery } from '@apollo/client/react'

import Loader from '../Loader'
import { GET_PROJECTS } from '../../graphql/queries'
import {
  CREATE_PROJECT,
  DELETE_PROJECT,
  UPDATE_PROJECT,
} from '../../graphql/mutations'
import { listToString, stringToList } from '../../utils/form'

type GraphQLTechnology = {
  id: string
  name: string
  category?: string | null
}

type GraphQLProject = {
  id: string
  title: string
  summary: string
  description: string
  repoUrl?: string | null
  liveUrl?: string | null
  category: string
  tags?: string[] | null
  technologies?: GraphQLTechnology[] | null
}

type Project = {
  id: string
  title: string
  summary: string
  description: string
  repoUrl: string
  liveUrl: string
  tags: string
  technologies: string
  category: string
}

type GetProjectsResponse = {
  getProjets: GraphQLProject[]
}

type ProjectFormState = {
  id?: string
  title: string
  summary: string
  description: string
  repoUrl: string
  liveUrl: string
  tags: string
  technologies: string
  category: string
}

const defaultFormState: ProjectFormState = {
  title: '',
  summary: '',
  description: '',
  repoUrl: '',
  liveUrl: '',
  tags: '',
  technologies: '',
  category: '',
}

const ProjectsSection = () => {
  const { data, loading, error, refetch } = useQuery<GetProjectsResponse>(GET_PROJECTS)

  const [createProject, { loading: creating }] = useMutation(CREATE_PROJECT)
  const [updateProject, { loading: updating }] = useMutation(UPDATE_PROJECT)
  const [deleteProject] = useMutation(DELETE_PROJECT)

  const [formState, setFormState] = useState<ProjectFormState>(defaultFormState)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const projects = useMemo<Project[]>(() => {
    return (data?.getProjets ?? []).map((project) => ({
      id: project.id,
      title: project.title,
      summary: project.summary,
      description: project.description,
      repoUrl: project.repoUrl ?? '',
      liveUrl: project.liveUrl ?? '',
      category: project.category,
      tags: listToString(project.tags ?? []),
      technologies: listToString((project.technologies ?? []).map((tech) => tech.name)),
    }))
  }, [data])

  useEffect(() => {
    if (!formState.id) {
      return
    }

    const projectToEdit = projects.find((project) => project.id === formState.id)

    if (projectToEdit) {
      setFormState({
        id: projectToEdit.id,
        title: projectToEdit.title,
        summary: projectToEdit.summary,
        description: projectToEdit.description,
        repoUrl: projectToEdit.repoUrl,
        liveUrl: projectToEdit.liveUrl,
        category: projectToEdit.category,
        tags: projectToEdit.tags,
        technologies: projectToEdit.technologies,
      })
    }
  }, [formState.id, projects])

  const resetForm = () => {
    setFormState(defaultFormState)
  }

  const handleChange =
    (field: keyof ProjectFormState) =>
    (event: FormEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const target = event.target as HTMLInputElement | HTMLTextAreaElement
      setFormState((prev) => ({
        ...prev,
        [field]: target.value,
      }))
    }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFeedback(null)
    setErrorMessage(null)

    const tagsArray = stringToList(formState.tags)
    const technologiesArray: string[] = []

    try {
      if (formState.id) {
        await updateProject({
          variables: {
            id: formState.id,
            input: {
              title: formState.title,
              summary: formState.summary,
              description: formState.description,
              repoUrl: formState.repoUrl || null,
              liveUrl: formState.liveUrl || null,
              category: formState.category || 'Général',
              tags: tagsArray,
              technologies: technologiesArray,
            },
          },
        })
        setFeedback('Projet mis à jour avec succès.')
      } else {
        await createProject({
          variables: {
            input: {
              title: formState.title,
              summary: formState.summary,
              description: formState.description,
              repoUrl: formState.repoUrl || null,
              liveUrl: formState.liveUrl || null,
              category: formState.category || 'Général',
              tags: tagsArray,
              technologies: technologiesArray,
            },
          },
        })
        setFeedback('Projet créé avec succès.')
      }

      resetForm()
      await refetch()
    } catch (mutationError) {
      const fallback =
        mutationError instanceof Error ? mutationError.message : "Impossible d'enregistrer le projet."
      setErrorMessage(fallback)
    }
  }

  const handleEdit = (project: Project) => {
    setFormState({
      id: project.id,
      title: project.title,
      summary: project.summary,
      description: project.description,
      repoUrl: project.repoUrl,
      liveUrl: project.liveUrl,
      category: project.category,
      tags: project.tags,
      technologies: project.technologies,
    })
  }

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm('Confirmer la suppression de ce projet ?')
    if (!confirmed) {
      return
    }

    try {
      await deleteProject({ variables: { id } })
      setFeedback('Projet supprimé.')
      await refetch()
    } catch (mutationError) {
      const fallback = mutationError instanceof Error ? mutationError.message : 'Impossible de supprimer le projet.'
      setErrorMessage(fallback)
    }
  }

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-950/70 p-6 shadow-lg shadow-slate-950/40">
      <header className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-white">Projets</h2>
          <p className="mt-2 text-sm text-slate-400">
            Ajoutez, modifiez ou supprimez les projets présentés dans le portfolio.
          </p>
        </div>
        {formState.id && (
          <button
            type="button"
            className="text-sm font-semibold text-sky-300 hover:text-sky-200"
            onClick={resetForm}
          >
            + Nouveau projet
          </button>
        )}
      </header>

      {loading && <Loader label="Chargement des projets" />}
      {error && (
        <p className="rounded border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-200">
          Impossible de charger les projets.
        </p>
      )}

      {!loading && !error && (
        <div className="grid gap-6 lg:grid-cols-[1.2fr,0.8fr]">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="project-title" className="block text-sm font-medium text-slate-200">
                Titre du projet
              </label>
              <input
                id="project-title"
                type="text"
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-white focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                value={formState.title}
                onChange={handleChange('title')}
                required
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="project-summary" className="block text-sm font-medium text-slate-200">
                Résumé
              </label>
              <textarea
                id="project-summary"
                rows={2}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-white focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                value={formState.summary}
                onChange={handleChange('summary')}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="project-description" className="block text-sm font-medium text-slate-200">
                Description
              </label>
              <textarea
                id="project-description"
                rows={3}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-white focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                value={formState.description}
                onChange={handleChange('description')}
                required
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="project-category" className="block text-sm font-medium text-slate-200">
                Catégorie
              </label>
              <input
                id="project-category"
                type="text"
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-white focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                value={formState.category}
                onChange={handleChange('category')}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="project-tags" className="block text-sm font-medium text-slate-200">
                Tags (séparés par des virgules)
              </label>
              <textarea
                id="project-tags"
                rows={2}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-white focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                value={formState.tags}
                onChange={handleChange('tags')}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="project-technologies" className="block text-sm font-medium text-slate-200">
                Technologies (noms séparés par des virgules)
              </label>
              <textarea
                id="project-technologies"
                rows={2}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-white focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                value={formState.technologies}
                onChange={handleChange('technologies')}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="project-repo" className="block text-sm font-medium text-slate-200">
                  Lien GitHub
                </label>
                <input
                  id="project-repo"
                  type="url"
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-white focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                  value={formState.repoUrl}
                  onChange={handleChange('repoUrl')}
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="project-live" className="block text-sm font-medium text-slate-200">
                  Lien Live
                </label>
                <input
                  id="project-live"
                  type="url"
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-white focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                  value={formState.liveUrl}
                  onChange={handleChange('liveUrl')}
                />
              </div>
            </div>

            {errorMessage && (
              <p className="rounded border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-200">
                {errorMessage}
              </p>
            )}
            {feedback && (
              <p className="rounded border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-200">
                {feedback}
              </p>
            )}

            <div className="flex justify-end gap-3">
              {formState.id && (
                <button
                  type="button"
                  className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-800"
                  onClick={resetForm}
                >
                  Annuler
                </button>
              )}
              <button
                type="submit"
                className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-400 disabled:cursor-wait disabled:bg-slate-700"
                disabled={creating || updating}
              >
                {formState.id
                  ? updating
                    ? 'Mise à jour...'
                    : 'Mettre à jour'
                  : creating
                    ? 'Création...'
                    : 'Créer un projet'}
              </button>
            </div>
          </form>

          <div className="space-y-4">
            {projects.length === 0 ? (
              <p className="rounded border border-slate-700 bg-slate-900/40 p-4 text-sm text-slate-400">
                Aucun projet enregistré.
              </p>
            ) : (
              projects.map((project) => (
                <article key={project.id} className="rounded-xl border border-slate-800 bg-slate-900/40 p-4">
                  <header className="mb-2 flex items-center justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold text-white">{project.title}</h3>
                      <p className="text-xs uppercase tracking-wide text-slate-500">{project.category}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        className="rounded border border-slate-700 px-3 py-1 text-xs font-semibold uppercase text-slate-200 hover:bg-slate-800"
                        onClick={() => handleEdit(project)}
                      >
                        Modifier
                      </button>
                      <button
                        type="button"
                        className="rounded border border-red-500/60 px-3 py-1 text-xs font-semibold uppercase text-red-200 hover:bg-red-500/10"
                        onClick={() => handleDelete(project.id)}
                      >
                        Supprimer
                      </button>
                    </div>
                  </header>
                  <p className="text-sm text-slate-300">{project.summary || project.description}</p>
                </article>
              ))
            )}
          </div>
        </div>
      )}
    </section>
  )
}

export default ProjectsSection


