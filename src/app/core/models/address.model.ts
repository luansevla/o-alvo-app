export interface Address {
  street: string;
  detail?: string;
  complement?: string;
  neighborhood?: string;
  city: string;
  state: string;
  cep: string;
  location: Location;
}

export interface Location {
  type: string;
  coordinates: [number, number];
}



