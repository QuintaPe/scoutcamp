export interface Lodging {
  _id: string;
  name: string;
  capacity: number;
  feePerNight: number;
  /** Unidades libres; solo cuando se consulta con fechas. */
  availables?: number;
}
