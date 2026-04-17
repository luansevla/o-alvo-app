import { Address } from './address.model';
import { Cell } from './cell.model';


export class UserCell {
  cellId?: string; // No frontend, tratamos o ObjectId como string
  role?: 'leader' | 'supervisor' | 'member';
  joinedAt?: Date; // Opcional, caso queira exibir a data de entrada
}

export class User {
  _id?: string;
  name?: string;
  email?: string;
  document?: string;
  birthDate?: Date | string;
  contactPhone?: string;
  area?: string;
  cells?: Cell[];
  address?: Address;
  isActive?: boolean;
  accessLevel?:
    | 'ADMIN'
    | 'PASTOR'
    | 'DIÁCONO'
    | 'SUPERVISOR'
    | 'COLIDER'
    | 'ASP. DIÁCONO'
    | 'LIDER'
    | 'MEMBRO';
  createdAt?: Date; // Gerado pelo timestamps: true do Mongoose
  updatedAt?: Date;
}
