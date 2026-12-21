import { profileKnowledge } from "./profile";
import { projectsKnowledge } from "./projects";
import { skillsKnowledge } from "./skills";
import { experienceKnowledge } from "./experience";
import { servicesKnowledge } from "./services";
import { contactKnowledge } from "./contact";

/**
 * Structured knowledge loader designed for future migration to
 * PostgreSQL (Prisma + Neon) and RAG retrieval without rewriting the chat API.
 */
export function getKnowledgeSources() {
  return {
    profile: profileKnowledge,
    projects: projectsKnowledge,
    skills: skillsKnowledge,
    experience: experienceKnowledge,
    services: servicesKnowledge,
    contact: contactKnowledge,
  };
}

/**
 * Lightweight keyword-based relevance selector.
 * In Phase 2+, replace or augment with database/vector retrieval (RAG).
 */
export function retrieveRelevantKnowledge(query = "") {
  const sources = getKnowledgeSources();
  const q = String(query).toLowerCase();

  const sections = [];

  if (sources.profile.status === "populated") {
    sections.push({ key: "profile", data: sources.profile });
  }
  if (
    sources.projects.status === "populated" &&
    (q.includes("project") || q.includes("build") || q.includes("app") || q.includes("work") || sections.length === 0)
  ) {
    sections.push({ key: "projects", data: sources.projects });
  }
  if (
    sources.skills.status === "populated" &&
    (q.includes("skill") || q.includes("tech") || q.includes("stack") || q.includes("language") || q.includes("framework"))
  ) {
    sections.push({ key: "skills", data: sources.skills });
  }
  if (
    sources.experience.status === "populated" &&
    (q.includes("experience") || q.includes("career") || q.includes("education") || q.includes("job") || q.includes("work"))
  ) {
    sections.push({ key: "experience", data: sources.experience });
  }
  if (
    sources.services.status === "populated" &&
    (q.includes("service") || q.includes("hire") || q.includes("collaborat") || q.includes("build"))
  ) {
    sections.push({ key: "services", data: sources.services });
  }
  if (
    sources.contact.status === "populated" &&
    (q.includes("contact") || q.includes("email") || q.includes("reach") || q.includes("github") || q.includes("linkedin"))
  ) {
    sections.push({ key: "contact", data: sources.contact });
  }

  return {
    hasVerifiedKnowledge: sections.length > 0,
    contextText:
      sections.length > 0
        ? JSON.stringify(sections, null, 2)
        : "NO_VERIFIED_PERSONAL_KNOWLEDGE_POPULATED_YET",
  };
}
