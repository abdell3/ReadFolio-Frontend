import { gql } from '@apollo/client'

export const LOGIN_MUTATION = gql`
  mutation Login($username: String!, $password: String!) {
    login(username: $username, password: $password) {
      token
      userId
      role
    }
  }
`

export const UPDATE_PROFILE = gql`
  mutation UpdateProfile($input: UpdateProfilInput!) {
    updateProfil(input: $input) {
      id
      fullname
      title
      bio
      avatarUrl
      socialLinks {
        platform
        url
      }
      contact {
        email
        phone
        location
      }
    }
  }
`

export const CREATE_PROJECT = gql`
  mutation CreateProject($input: CreateProjetInput!) {
    createProjet(input: $input) {
      id
      title
      summary
      description
      repoUrl
      liveUrl
      category
      tags
    }
  }
`

export const UPDATE_PROJECT = gql`
  mutation UpdateProject($id: ID!, $input: UpdateProjetInput!) {
    updateProjet(id: $id, input: $input) {
      id
      title
      summary
      description
      repoUrl
      liveUrl
      category
      tags
    }
  }
`

export const DELETE_PROJECT = gql`
  mutation DeleteProject($id: ID!) {
    deleteProjet(id: $id)
  }
`

export const CREATE_SKILL = gql`
  mutation CreateSkill($input: CreateCompetenceInput!) {
    createCompetence(input: $input) {
      id
      name
      level
    }
  }
`

export const UPDATE_SKILL = gql`
  mutation UpdateSkill($id: ID!, $input: UpdateCompetenceInput!) {
    updateCompetence(id: $id, input: $input) {
      id
      name
      level
    }
  }
`

export const DELETE_SKILL = gql`
  mutation DeleteSkill($id: ID!) {
    deleteCompetence(id: $id)
  }
`

export const CREATE_EXPERIENCE = gql`
  mutation CreateExperience($input: CreateExperienceInput!) {
    createExperience(input: $input) {
      id
      title
      company
      description
      startDate
      endDate
      location
    }
  }
`

export const UPDATE_EXPERIENCE = gql`
  mutation UpdateExperience($id: ID!, $input: UpdateExperienceInput!) {
    updateExperience(id: $id, input: $input) {
      id
      title
      company
      description
      startDate
      endDate
      location
    }
  }
`

export const DELETE_EXPERIENCE = gql`
  mutation DeleteExperience($id: ID!) {
    deleteExperience(id: $id)
  }
`


