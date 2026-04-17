import { Address } from './address.model';
import { Area } from './area.model';

export class Cell {
  _id?: string;
  nome?: string;
  horario?: string;
  dia_semana?: string;
  lideres?: string[];
  colideres?: string[];
  pastor_responsavel?: string;
  membros?: string[];
  visitas?: string[];
  tipo?: string;
  area?: Area;
  address?: Address;
  ativa?: boolean;
}
