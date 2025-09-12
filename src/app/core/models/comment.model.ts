/**
 * Comment model (DTO)
 * Assinado: Jonatas Mattos — Front-end Senior (Angular)
 * Licenciado por: jm77 productions desenvolvimento ltda
 */

export interface Comment {
  postId: number;
  id: number;
  name: string;
  email: string;
  body: string;
}
