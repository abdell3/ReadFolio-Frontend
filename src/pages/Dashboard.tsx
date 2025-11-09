import ProfileSection from '../components/dashboard/ProfileSection'
import ProjectsSection from '../components/dashboard/ProjectsSection'
import SkillsSection from '../components/dashboard/SkillsSection'
import ExperiencesSection from '../components/dashboard/ExperiencesSection'
import { useAuth } from '../context/AuthContext'

const Dashboard = () => {
  const { user } = useAuth()

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <header className="mb-10 rounded-3xl border border-slate-800 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 p-8 shadow-xl shadow-slate-950/60">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Tableau de bord</h1>
            <p className="mt-2 text-sm text-slate-400">
              Gérez vos données ReadFolio : profil, projets, compétences et expériences.
            </p>
          </div>
          {user && (
            <div className="rounded-2xl border border-sky-500/40 bg-sky-500/10 px-5 py-3 text-sm text-sky-200">
              <p className="font-semibold">{user.username ?? 'Administrateur'}</p>
              <p className="text-xs uppercase tracking-wide text-sky-400">{user.role}</p>
              <p className="text-xs text-slate-400">ID : {user.id}</p>
            </div>
          )}
        </div>
      </header>

      <div className="space-y-8 pb-8">
        <ProfileSection />
        <ProjectsSection />
        <SkillsSection />
        <ExperiencesSection />
      </div>
    </div>
  )
}

export default Dashboard


