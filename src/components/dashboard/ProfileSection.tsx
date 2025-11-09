import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useMutation, useQuery } from '@apollo/client/react'

import Loader from '../Loader'
import { GET_PROFILE } from '../../graphql/queries'
import { UPDATE_PROFILE } from '../../graphql/mutations'

type SocialInput = {
  platform: string
  url: string
}

type Contact = {
  email: string
  phone?: string | null
  location?: string | null
}

type Profile = {
  id: string
  fullname: string
  title: string
  bio: string
  avatarUrl?: string | null
  socialLinks?: SocialInput[] | null
  contact: Contact
}

type GetProfileResponse = {
  getProfil: Profile | null
}

type ProfileFormState = {
  fullname: string
  title: string
  bio: string
  avatarUrl: string
  location: string
  email: string
  phone: string
  socials: string
}

const defaultFormState: ProfileFormState = {
  fullname: '',
  title: '',
  bio: '',
  avatarUrl: '',
  location: '',
  email: '',
  phone: '',
  socials: '',
}

const formatSocials = (socials?: SocialInput[] | null) =>
  socials?.map((social) => `${social.platform} | ${social.url}`).join('\n') ?? ''

const parseSocials = (value: string): SocialInput[] =>
  value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [platform, url] = line.split('|').map((segment) => segment.trim())
      if (!platform || !url) {
        return null
      }
      return { platform, url }
    })
    .filter((item): item is SocialInput => Boolean(item))

const ProfileSection = () => {
  const { data, loading, error, refetch } = useQuery<GetProfileResponse>(GET_PROFILE)
  const [updateProfile, { loading: saving }] = useMutation(UPDATE_PROFILE)

  const [formState, setFormState] = useState<ProfileFormState>(defaultFormState)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    if (data?.getProfil) {
      const { fullname, title, bio, avatarUrl, contact, socialLinks } = data.getProfil
      setFormState({
        fullname: fullname ?? '',
        title: title ?? '',
        bio: bio ?? '',
        avatarUrl: avatarUrl ?? '',
        location: contact?.location ?? '',
        email: contact?.email ?? '',
        phone: contact?.phone ?? '',
        socials: formatSocials(socialLinks ?? []),
      })
    }
  }, [data])

  const handleChange =
    (field: keyof ProfileFormState) =>
    (event: FormEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const target = event.target as HTMLInputElement | HTMLTextAreaElement
      setFormState((prev) => ({
        ...prev,
        [field]: target.value,
      }))
    }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSuccessMessage(null)
    setErrorMessage(null)

    try {
      await updateProfile({
        variables: {
          input: {
            fullname: formState.fullname,
            title: formState.title,
            bio: formState.bio,
            avatarUrl: formState.avatarUrl,
            contact: {
              email: formState.email,
              phone: formState.phone || null,
              location: formState.location || null,
            },
            socialLinks: parseSocials(formState.socials),
          },
        },
      })

      await refetch()
      setSuccessMessage('Profil mis à jour avec succès.')
    } catch (mutationError) {
      const fallback =
        mutationError instanceof Error ? mutationError.message : "Impossible de mettre à jour le profil."
      setErrorMessage(fallback)
    }
  }

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-950/70 p-6 shadow-lg shadow-slate-950/40">
      <header className="mb-6">
        <h2 className="text-2xl font-semibold text-white">Profil</h2>
        <p className="mt-2 text-sm text-slate-400">
          Modifiez les informations principales affichées sur la page d'accueil.
        </p>
      </header>

      {loading && <Loader label="Chargement du profil" />}
      {error && (
        <p className="rounded border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-200">
          Impossible de charger le profil.
        </p>
      )}

      {!loading && !error && (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="profile-fullname" className="block text-sm font-medium text-slate-200">
                Nom complet
              </label>
              <input
                id="profile-fullname"
                type="text"
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-white focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                value={formState.fullname}
                onChange={handleChange('fullname')}
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="profile-title" className="block text-sm font-medium text-slate-200">
                Titre
              </label>
              <input
                id="profile-title"
                type="text"
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-white focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                value={formState.title}
                onChange={handleChange('title')}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="profile-bio" className="block text-sm font-medium text-slate-200">
              Bio
            </label>
            <textarea
              id="profile-bio"
              rows={4}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-white focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              value={formState.bio}
              onChange={handleChange('bio')}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="profile-avatar" className="block text-sm font-medium text-slate-200">
                Avatar (URL)
              </label>
              <input
                id="profile-avatar"
                type="url"
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-white focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                value={formState.avatarUrl}
                onChange={handleChange('avatarUrl')}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="profile-location" className="block text-sm font-medium text-slate-200">
                Localisation
              </label>
              <input
                id="profile-location"
                type="text"
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-white focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                value={formState.location}
                onChange={handleChange('location')}
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="profile-email" className="block text-sm font-medium text-slate-200">
                Email
              </label>
              <input
                id="profile-email"
                type="email"
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-white focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                value={formState.email}
                onChange={handleChange('email')}
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="profile-phone" className="block text-sm font-medium text-slate-200">
                Téléphone
              </label>
              <input
                id="profile-phone"
                type="tel"
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-white focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                value={formState.phone}
                onChange={handleChange('phone')}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="profile-socials" className="block text-sm font-medium text-slate-200">
              Réseaux sociaux
            </label>
            <textarea
              id="profile-socials"
              rows={3}
              placeholder="Exemple: LinkedIn | https://linkedin.com/in/username"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-white focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              value={formState.socials}
              onChange={handleChange('socials')}
            />
            <p className="text-xs text-slate-500">
              Saisissez un réseau par ligne, avec "Nom | URL".
            </p>
          </div>

          {errorMessage && (
            <p className="rounded border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-200">{errorMessage}</p>
          )}
          {successMessage && (
            <p className="rounded border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-200">
              {successMessage}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-400 disabled:cursor-wait disabled:bg-slate-700"
              disabled={saving}
            >
              {saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
            </button>
          </div>
        </form>
      )}
    </section>
  )
}

export default ProfileSection
