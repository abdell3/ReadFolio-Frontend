import { useQuery } from '@apollo/client/react'

import Loader from '../components/Loader'
import { GET_SKILLS } from '../graphql/queries'

type Skill = {
  id: string
  name: string
  level: number
}

type GetSkillsResponse = {
  getCompetences: Skill[]
}

const levelLabel = (level: number) => {
  if (level >= 80) return 'Expert'
  if (level >= 60) return 'Avancé'
  if (level >= 40) return 'Intermédiaire'
  if (level >= 20) return 'Débutant'
  return 'Novice'
}

const Skills = () => {
  const { data, loading, error } = useQuery<GetSkillsResponse>(GET_SKILLS)
  const skills = data?.getCompetences ?? []

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <header className="mb-10 text-center">
        <h1 className="text-3xl font-bold text-white">Compétences</h1>
        <p className="mt-3 text-base text-slate-300">
          Une vision claire des expertises techniques et des niveaux associés à chaque compétence.
        </p>
      </header>

      {loading && <Loader label="Chargement des compétences" />}
      {error && (
        <p className="rounded border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-200">
          Impossible de récupérer les compétences.
        </p>
      )}

      {!loading && !error && (
        <div className="grid gap-6 md:grid-cols-2">
          {skills.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-8 text-center text-slate-400">
              Aucune compétence disponible pour le moment.
            </div>
          ) : (
            skills.map((skill) => (
              <article
                key={skill.id}
                className="rounded-xl border border-slate-800 bg-slate-950/60 p-6 shadow-lg shadow-slate-950/40"
              >
                <h2 className="text-xl font-semibold text-white">{skill.name}</h2>
                <p className="mt-2 text-sm text-slate-400">
                  Niveau :{' '}
                  <span className="font-semibold text-sky-300">
                    {levelLabel(skill.level)}
                  </span>{' '}
                  ({skill.level}%)
                </p>
              </article>
            ))
          )}
        </div>
      )}
    </div>
  )
}

export default Skills


