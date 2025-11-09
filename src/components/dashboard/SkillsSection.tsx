import { useState } from 'react'
import type { FormEvent } from 'react'
import { useMutation, useQuery } from '@apollo/client/react'

import Loader from '../Loader'
import { GET_SKILLS } from '../../graphql/queries'
import { CREATE_SKILL, DELETE_SKILL, UPDATE_SKILL } from '../../graphql/mutations'

type Skill = {
  id: string
  name: string
  level: number
}

type GetSkillsResponse = {
  getCompetences: Skill[]
}

type SkillFormState = {
  id?: string
  name: string
  level: string
}

const defaultFormState: SkillFormState = {
  name: '',
  level: '',
}

const SkillsSection = () => {
  const { data, loading, error, refetch } = useQuery<GetSkillsResponse>(GET_SKILLS)
  const [createSkill, { loading: creating }] = useMutation(CREATE_SKILL)
  const [updateSkill, { loading: updating }] = useMutation(UPDATE_SKILL)
  const [deleteSkill] = useMutation(DELETE_SKILL)

  const [formState, setFormState] = useState<SkillFormState>(defaultFormState)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const resetForm = () => setFormState(defaultFormState)

  const handleChange =
    (field: keyof SkillFormState) =>
    (event: FormEvent<HTMLInputElement>) => {
      const target = event.target as HTMLInputElement
      setFormState((prev) => ({
        ...prev,
        [field]: target.value,
      }))
    }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFeedback(null)
    setErrorMessage(null)

    const level = formState.level ? Number.parseInt(formState.level, 10) : NaN
    if (Number.isNaN(level)) {
      setErrorMessage('Le niveau doit être un nombre.')
      return
    }

    try {
      if (formState.id) {
        await updateSkill({
          variables: {
            id: formState.id,
            input: {
              name: formState.name,
              level,
            },
          },
        })
        setFeedback('Compétence mise à jour avec succès.')
      } else {
        await createSkill({
          variables: {
            input: {
              name: formState.name,
              level,
            },
          },
        })
        setFeedback('Compétence créée avec succès.')
      }

      resetForm()
      await refetch()
    } catch (mutationError) {
      const fallback =
        mutationError instanceof Error ? mutationError.message : "Impossible d'enregistrer la compétence."
      setErrorMessage(fallback)
    }
  }

  const handleEdit = (skill: Skill) => {
    setFormState({
      id: skill.id,
      name: skill.name,
      level: skill.level.toString(),
    })
  }

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm('Supprimer cette compétence ?')
    if (!confirmed) {
      return
    }

    try {
      await deleteSkill({ variables: { id } })
      setFeedback('Compétence supprimée.')
      await refetch()
    } catch (mutationError) {
      const fallback =
        mutationError instanceof Error ? mutationError.message : 'Impossible de supprimer la compétence.'
      setErrorMessage(fallback)
    }
  }

  const skills = data?.getCompetences ?? []

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-950/70 p-6 shadow-lg shadow-slate-950/40">
      <header className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-white">Compétences</h2>
          <p className="mt-2 text-sm text-slate-400">Gérez les compétences affichées dans le portfolio.</p>
        </div>
        {formState.id && (
          <button
            type="button"
            className="text-sm font-semibold text-sky-300 hover:text-sky-200"
            onClick={resetForm}
          >
            + Nouvelle compétence
          </button>
        )}
      </header>

      {loading && <Loader label="Chargement des compétences" />}
      {error && (
        <p className="rounded border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-200">
          Impossible de charger les compétences.
        </p>
      )}

      {!loading && !error && (
        <div className="grid gap-6 lg:grid-cols-[1fr,1fr]">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="skill-name" className="block text-sm font-medium text-slate-200">
                Nom
              </label>
              <input
                id="skill-name"
                type="text"
                required
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-white focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                value={formState.name}
                onChange={handleChange('name')}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="skill-level" className="block text-sm font-medium text-slate-200">
                Niveau (0 à 100)
              </label>
              <input
                id="skill-level"
                type="number"
                min={0}
                max={100}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-white focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                value={formState.level}
                onChange={handleChange('level')}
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
            {skills.length === 0 ? (
              <p className="rounded border border-slate-700 bg-slate-900/40 p-4 text-sm text-slate-400">
                Aucune compétence enregistrée.
              </p>
            ) : (
              skills.map((skill) => (
                <article key={skill.id} className="rounded-xl border border-slate-800 bg-slate-900/40 p-4">
                  <header className="flex items-center justify-between gap-3">
                    <h3 className="text-lg font-semibold text-white">{skill.name}</h3>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        className="rounded border border-slate-700 px-3 py-1 text-xs font-semibold uppercase text-slate-200 hover:bg-slate-800"
                        onClick={() => handleEdit(skill)}
                      >
                        Modifier
                      </button>
                      <button
                        type="button"
                        className="rounded border border-red-500/60 px-3 py-1 text-xs font-semibold uppercase text-red-200 hover:bg-red-500/10"
                        onClick={() => handleDelete(skill.id)}
                      >
                        Supprimer
                      </button>
                    </div>
                  </header>
                  <p className="mt-2 text-sm text-slate-300">Niveau : {skill.level}%</p>
                </article>
              ))
            )}
          </div>
        </div>
      )}
    </section>
  )
}

export default SkillsSection


