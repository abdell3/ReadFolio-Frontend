import { gql } from '@apollo/client'

export const GET_PROFILE = gql`
  query GetProfile {
    getProfil {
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
        location
        phone
      }
    }
  }
`

export const GET_PROJECTS = gql`
  query GetProjects {
    getProjets {
      id
      title
      summary
      description
      repoUrl
      liveUrl
      category
      tags
      technologies {
        id
        name
        category
      }
    }
  }
`

export const GET_SKILLS = gql`
  query GetSkills {
    getCompetences {
      id
      name
      level
    }
  }
`

export const GET_EXPERIENCES = gql`
  query GetExperiences {
    getExperiences {
      id
      title
      company
      description
      location
      startDate
      endDate
    }
  }
`


