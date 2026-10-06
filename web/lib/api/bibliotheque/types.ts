export interface Etudiant {
  id?: string | number;
  numEtd: string | number;
  nom: string;
  prenom: string;
  adresse: string;
  prets?: Pret[];
  prets_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface Pret {
  numEtd: string | number;
  numLivre: string | number;
  datePret: string;
  dateRetour: string | null;
  statut: "en_cours" | "retourne";
  etudiant?: Etudiant;
  livre?: Livre;
  created_at?: string;
  updated_at?: string;
}

export interface Livre {
  id?: string | number;
  numLivre: string | number;
  titreLivre: string;
  annee: number;
  numAuteur: string | number;
  numEditeur: string | number;
  numTheme: string | number;
  auteur?: Auteur;
  editeur?: Editeur;
  theme?: Theme;
  created_at?: string;
  updated_at?: string;
}

export interface Auteur {
  id?: string | number;
  numAuteur: string | number;
  nom: string;
  adresse: string;
  livres?: Livre[];
  created_at?: string;
  updated_at?: string;
}

export interface Editeur {
  id?: string | number;
  numEditeur: string | number;
  nom: string;
  adresse: string;
  livres?: Livre[];
  created_at?: string;
  updated_at?: string;
}

export interface Theme {
  id?: string | number;
  numTheme: string | number;
  intitule: string;
  livres?: Livre[];
  created_at?: string;
  updated_at?: string;
}

export interface CreateEtudiantDTO {
  nom: string;
  prenom: string;
  adresse: string;
}

export interface UpdateEtudiantDTO {
  nom?: string;
  prenom?: string;
  adresse?: string;
}

export interface CreateLivreDTO {
  titreLivre: string;
  numAuteur: string | number;
  numEditeur: string | number;
  numTheme: string | number;
  annee: number;
}

export interface UpdateLivreDTO {
  titreLivre?: string;
  numAuteur?: string | number;
  numEditeur?: string | number;
  numTheme?: string | number;
  annee?: number;
}

export interface ApiResponse<T> {
  success: boolean;
  status: number;
  message: string;
  data?: T;
  errors?: Record<string, string[]>;
}

