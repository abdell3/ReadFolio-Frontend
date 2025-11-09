import { useState } from 'react'
import type { FormEvent } from 'react'
import { useMutation, useQuery } from '@apollo/client/react'

import Loader from '../Loader'
import { GET_EXPERIENCES } from '../../graphql/queries'
import {
  CREATE_EXPERIENCE,
  DELETE_EXPERIENCE,
  UPDATE_EXPERIENCE,
} from '../../graphql/mutations'

type Experience = {
  id: string
  title: string
  company: string
  description: string
  startDate?: string | null
  endDate?: string | null
  location?: string | null
}

type GetExperiencesResponse = {
  getExperiences: Experience[]
}

type ExperienceFormState = {
  id?: string
  title: string
  company: string
  description: string
  startDate: string
  endDate: string
  location: string
}

const defaultFormState: ExperienceFormState = {
  title: '',
  company: '',
  description: '',
  startDate: '',
  endDate: '',
  location: '',
}

const ExperiencesSection = () => {
  const { data, loading, error, refetch } =
    useQuery<GetExperiencesResponse>(GET_EXPERIENCES)

  const [createExperience, { loading: creating }] = useMutation(CREATE_EXPERIENCE)
  const [updateExperience, { loading: updating }] = useMutation(UPDATE_EXPERIENCE)
  const [deleteExperience] = useMutation(DELETE_EXPERIENCE)

  const [formState, setFormState] = useState<ExperienceFormState>(defaultFormState)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const resetForm = () => setFormState(defaultFormState)

  const handleChange =
    (field: keyof ExperienceFormState) =>
    (event: FormEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const target = event.target as HTMLInputElement | HTMLTextAreaElement
      setFormState((prev) => ({
        ...prev,
        [field]: target.value,
      }))
    }

  const buildInput = () => ({
    title: formState.title,
    company: formState.company,
    description: formState.description,
    startDate: formState.startDate || null,
    endDate: formState.endDate || null,
    location: formState.location || null,
  })

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFeedback(null)
    setErrorMessage(null)

    const input = buildInput()

    try {
      if (formState.id) {
        await updateExperience({
          variables: {
            id: formState.id,
            input,
          },
        })
        setFeedback('Expérience mise à jour.')
      } else {
        await createExperience({ variables: { input } })
        setFeedback('Expérience créée.')
      }

      resetForm()
      await refetch()
    } catch (mutationError) {
      const fallback =
        mutationError instanceof Error ? mutationError.message : "Impossible d'enregistrer l'expérience."
      setErrorMessage(fallback)
    }
  }

  const handleEdit = (experience: Experience) => {
    setFormState({
      id: experience.id,
      title: experience.title ?? '',
      company: experience.company ?? '',
      description: experience.description ?? '',
      startDate: experience.startDate ? experience.startDate.substring(0, 10) : '',
      endDate: experience.endDate ? experience.endDate.substring(0, 10) : '',
      location: experience.location ?? '',
    })
  }

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm('Supprimer cette expérience ?')
    if (!confirmed) {
      return
    }

    try {
      await deleteExperience({ variables: { id } })
      setFeedback('Expérience supprimée.')
      await refetch()
    } catch (mutationError) {
      const fallback =
        mutationError instanceof Error ? mutationError.message : "Impossible de supprimer l'expérience."
      setErrorMessage(fallback)
    }
  }

  const experiences = data?.getExperiences ?? []

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-950/70 p-6 shadow-lg shadow-slate-950/40">
      <header className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-white">Expériences</h2>
          <p className="mt-2 text-sm text-slate-400">
            Ajoutez les expériences professionnelles clés qui nourrissent votre parcours.
          </p>
        </div>
        {formState.id && (
          <button
            type="button"
            className="text-sm font-semibold text-sky-300 hover:text-sky-200"
            onClick={resetForm}
          >
            + Nouvelle expérience
          </button>
        )}
      </header>

      {loading && <Loader label="Chargement des expériences" />}
      {error && (
        <p className="rounded border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-200">
          Impossible de charger les expériences.
        </p>
      )}

      {!loading && !error && (
        <div className="grid gap-6 lg:grid-cols-[1fr,1fr]">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="experience-title" className="block text-sm font-medium text-slate-200">
                Titre
              </label>
              <input
                id="experience-title"
                type="text"
                required
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-white focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                value={formState.title}
                onChange={handleChange('title')}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="experience-company" className="block text-sm font-medium text-slate-200">
                Entreprise
              </label>
              <input
                id="experience-company"
                type="text"
                required
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-white focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                value={formState.company}
                onChange={handleChange('company')}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="experience-start" className="block text-sm font-medium text-slate-200">
                  Début
                </label>
                <input
                  id="experience-start"
                  type="date"
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-white focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                  value={formState.startDate}
                  onChange={handleChange('startDate')}
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="experience-end" className="block text-sm font-medium text-slate-200">
                  Fin
                </label>
                <input
                  id="experience-end"
                  type="date"
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-white focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                  value={formState.endDate}
                  onChange={handleChange('endDate')}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="experience-location" className="block text-sm font-medium text-slate-200">
                Localisation
              </label>
              <input
                id="experience-location"
                type="text"
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-white focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                value={formState.location}
                onChange={handleChange('location')}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="experience-description" className="block text-sm font-medium text-slate-200">
                Description
              </label>
              <textarea
                id="experience-description"
                rows={3}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-white focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                value={formState.description}
                onChange={handleChange('description')}
                required
              />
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
                    : 'Ajouter'}
              </button>
            </div>
          </form>

          <div className="space-y-3">
            {experiences.length === 0 ? (
              <p className="rounded border border-slate-700 bg-slate-900/40 p-4 text-sm text-slate-400">
                Aucune expérience enregistrée.
              </p>
            ) : (
              experiences.map((experience) => (
                <article key={experience.id} className="rounded-xl border border-slate-800 bg-slate-900/40 p-4">
                  <header className="mb-2 flex items-center justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold text-white">
                        {experience.title} · {experience.company}
                      </h3>
                      <p className="text-xs uppercase tracking-wide text-slate-500">
                        {experience.location || 'Localisation inconnue'}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        className="rounded border border-slate-700 px-3 py-1 text-xs font-semibold uppercase text-slate-200 hover:bg-slate-800"
                        onClick={() => handleEdit(experience)}
                      >
                        Modifier
                      </button>
                      <button
                        type="button"
                        className="rounded border border-red-500/60 px-3 py-1 text-xs font-semibold uppercase text-red-200 hover:bg-red-500/10"
                        onClick={() => handleDelete(experience.id)}
                      >
                        Supprimer
                      </button>
                    </div>
                  </header>
                  <p className="text-sm text-slate-300">{experience.description}</p>
                </article>
              ))
            )}
          </div>
        </div>
      )}
    </section>
  )
}

export default ExperiencesSection


