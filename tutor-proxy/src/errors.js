// Erro com status HTTP e mensagem em português pronta para o aluno.
export class TutorError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}
