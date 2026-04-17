export class BrasilApi {
  cep?: string;
  state?: string;
  city?: string;
  neighborhood?: string;
  street?: string;
  location?: LocationBrasilApi;
}

export class LocationBrasilApi {
  type?: string;
  coordinates?: CoordinateBrasilApi;
}

export class CoordinateBrasilApi {
  longitude?: string;
  latitude?: string;
}

