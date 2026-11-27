/** Configuração central — mantenha os caminhos contratados exatos. */
export const API_BASE_URL = "http://localhost:8080";
export const KEYS = Object.freeze({
  mode: "colegiado_front_mode_v1",
  auth: "authToken",
  profile: "colegiado_front_profile_v1",
  demoDb: "colegiado_demo_db_v1",
  sessionRelations: "colegiado_front_relacoes_sessao_v1",
});
export const PATHS = Object.freeze({
  login: "/api/auth/login",
  members: "/api/membros",
  member: (id) => `/api/membros/${encodeURIComponent(id)}`,
  meetings: "/api/reunioes",
  meeting: (id) => `/api/reunioes/${encodeURIComponent(id)}`,
  agenda: (id) => `/api/reunioes/${encodeURIComponent(id)}/pautas`,
  attendance: (id) => `/api/reunioes/${encodeURIComponent(id)}/participacoes`,
  finish: (id) => `/api/reunioes/${encodeURIComponent(id)}/finalizar`,
});