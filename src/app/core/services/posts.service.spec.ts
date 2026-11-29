import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { firstValueFrom } from 'rxjs';
import { PostsService } from './posts.service';
import { Post } from '../models/post.model';
import { Comment } from '../models/comment.model';

const API = 'https://jsonplaceholder.typicode.com';

const post = (id: number, title = `Post ${id}`): Post => ({ userId: 1, id, title, body: 'corpo' });

describe('PostsService', () => {
  let service: PostsService;
  let http: HttpTestingController;

  const currentPosts = () => firstValueFrom(service.getPostsStream());

  const seedPosts = (posts: Post[]) => {
    service.loadPosts().subscribe();
    http.expectOne(`${API}/posts`).flush(posts);
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(PostsService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  describe('loadPosts', () => {
    it('busca os posts na API e publica no stream', async () => {
      seedPosts([post(1), post(2)]);
      expect((await currentPosts())?.map((p) => p.id)).toEqual([1, 2]);
    });

    it('usa o cache na segunda chamada, sem nova requisição', async () => {
      seedPosts([post(1)]);
      const posts = await firstValueFrom(service.loadPosts());
      expect(posts.length).toBe(1);
      http.expectNone(`${API}/posts`);
    });
  });

  describe('createPost', () => {
    it('insere um item temporário e troca pelo que a API devolve', async () => {
      seedPosts([post(1)]);
      service.createPost({ title: 'Novo', body: 'texto' }).subscribe();

      const optimistic = await currentPosts();
      expect(optimistic?.length).toBe(2);
      expect(optimistic?.[0].title).toBe('Novo');

      const req = http.expectOne(`${API}/posts`);
      expect(req.request.method).toBe('POST');
      req.flush(post(101, 'Novo'));

      expect((await currentPosts())?.[0].id).toBe(101);
    });

    it('desfaz a inserção se a API falhar', async () => {
      seedPosts([post(1)]);
      service.createPost({ title: 'Novo' }).subscribe({ error: () => undefined });
      http.expectOne(`${API}/posts`).flush(null, { status: 500, statusText: 'Erro' });

      expect((await currentPosts())?.map((p) => p.id)).toEqual([1]);
    });
  });

  describe('updatePost', () => {
    it('aplica a mudança localmente e envia PUT', async () => {
      seedPosts([post(1, 'Antes')]);
      service.updatePost(1, { title: 'Depois' }).subscribe();

      expect((await currentPosts())?.[0].title).toBe('Depois');
      const req = http.expectOne(`${API}/posts/1`);
      expect(req.request.method).toBe('PUT');
      req.flush(post(1, 'Depois'));
    });

    it('volta ao valor anterior se a API falhar', async () => {
      seedPosts([post(1, 'Antes')]);
      service.updatePost(1, { title: 'Depois' }).subscribe({ error: () => undefined });
      http.expectOne(`${API}/posts/1`).flush(null, { status: 500, statusText: 'Erro' });

      expect((await currentPosts())?.[0].title).toBe('Antes');
    });
  });

  describe('softDeletePost e restorePost', () => {
    beforeEach(() => jasmine.clock().install());
    afterEach(() => jasmine.clock().uninstall());

    it('remove na hora e só chama a API depois do prazo', async () => {
      seedPosts([post(1), post(2)]);
      expect(service.softDeletePost(1, 5000)).toBeTrue();
      expect((await currentPosts())?.map((p) => p.id)).toEqual([2]);

      http.expectNone(`${API}/posts/1`);
      jasmine.clock().tick(5000);
      const req = http.expectOne(`${API}/posts/1`);
      expect(req.request.method).toBe('DELETE');
      req.flush(null);
    });

    it('desfazer antes do prazo restaura o post e cancela o DELETE', async () => {
      seedPosts([post(1), post(2)]);
      service.softDeletePost(1, 5000);

      expect(service.restorePost(1)).toBeTrue();
      expect((await currentPosts())?.map((p) => p.id).sort()).toEqual([1, 2]);

      jasmine.clock().tick(5000);
      http.expectNone(`${API}/posts/1`);
    });

    it('devolve o post à lista se o DELETE falhar', async () => {
      seedPosts([post(1)]);
      service.softDeletePost(1, 1000);
      jasmine.clock().tick(1000);
      http.expectOne(`${API}/posts/1`).flush(null, { status: 500, statusText: 'Erro' });

      expect((await currentPosts())?.map((p) => p.id)).toEqual([1]);
    });

    it('retorna false para um post que não existe', () => {
      seedPosts([post(1)]);
      expect(service.softDeletePost(99)).toBeFalse();
      expect(service.restorePost(99)).toBeFalse();
    });
  });

  describe('comentários', () => {
    const comment = (id: number): Comment => ({
      postId: 1,
      id,
      name: 'n',
      email: 'a@b.c',
      body: 'b',
    });

    it('carrega os comentários uma vez e depois usa o cache', async () => {
      service.loadComments(1).subscribe();
      http.expectOne(`${API}/posts/1/comments`).flush([comment(1)]);

      const cached = await firstValueFrom(service.loadComments(1));
      expect(cached.length).toBe(1);
      http.expectNone(`${API}/posts/1/comments`);
    });

    it('desfaz a exclusão do comentário se a API falhar', async () => {
      service.loadComments(1).subscribe();
      http.expectOne(`${API}/posts/1/comments`).flush([comment(1), comment(2)]);

      service.deleteComment(1, 1).subscribe({ error: () => undefined });
      http.expectOne(`${API}/comments/1`).flush(null, { status: 500, statusText: 'Erro' });

      const comments = await firstValueFrom(service.loadComments(1));
      expect(comments.map((c) => c.id)).toEqual([1, 2]);
    });
  });
});
