import { transformGetParams } from './functions';
import environment from 'src/environments/environment';

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

// Los ficheros van al final: multer solo ve en req.body los campos de texto
// que llegan antes que el fichero.
function toFormData(params: Record<string, any>): FormData {
  const form = new FormData();
  const entries = Object.entries(params).filter(([, value]) => value !== undefined && value !== null);
  entries.sort(([, a], [, b]) => Number(a instanceof Blob) - Number(b instanceof Blob));
  for (const [key, value] of entries) {
    form.append(key, value instanceof Blob ? value : String(value));
  }
  return form;
}

/**
 * Petición a la API. Devuelve el JSON de la respuesta y, si la API responde
 * con un error, lanza el cuerpo del error ({ name, message, statusCode }).
 */
export async function fetch(method: Method | string, url: string, params: Record<string, any> = {}, isFormData = false) {
  const token = localStorage.getItem('token');
  const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};

  let endpoint = `${environment.api.API_BASE_URL}/${url}`;
  let body: BodyInit | undefined;

  if (method === 'GET' || method === 'DELETE') {
    endpoint += transformGetParams(params ?? {});
  } else if (isFormData) {
    body = toFormData(params); // el navegador pone el Content-Type con el boundary
  } else {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(params ?? {});
  }

  const response = await globalThis.fetch(endpoint, { method, headers, body });
  const isJson = response.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    if (data?.name === 'TokenExpiredError') {
      localStorage.removeItem('token');
    }
    throw isJson ? data : { name: `http_${response.status}`, message: response.statusText, statusCode: response.status };
  }
  return data;
}
