// Errores con código HTTP. Se serializan tal cual en la respuesta
// ({ name, message, statusCode }), que es lo que espera el front.
export class HandledError extends Error {
  constructor(name, message = '', statusCode = 400) {
    super(message);
    this.name = name;
    this.statusCode = statusCode;
  }

  toJSON() {
    return { name: this.name, message: this.message, statusCode: this.statusCode };
  }
}

export class NotFound extends HandledError {
  constructor(id, model) {
    super('NotFound', `${model} ${id} not found`, 404);
  }
}

export class Unauthorized extends HandledError {
  constructor(message = 'Unauthorized') {
    super('Unauthorized', message, 401);
  }
}
