export type PlayerRole = 'P' | 'D' | 'C' | 'A';

export interface Player {
  id: string;
  nome: string;
  ruolo: PlayerRole;
  rm: string;
  squadra: string;
  quotazione: number;
  taken: boolean;
  price: number;
}

export const ROLE_ORDER: Record<PlayerRole, number> = {
  P: 1,
  D: 2,
  C: 3,
  A: 4
};

export const STANDARD_RM_ROLES = ['Por', 'Dd', 'Ds', 'Dc', 'E', 'M', 'C', 'T', 'W', 'A', 'Pc'] as const;
