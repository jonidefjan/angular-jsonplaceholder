import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { Post } from '../models/post.model';
import { Comment } from '../models/comment.model';

/**
 * Serviço para gerenciar Posts e Comments via JSONPlaceholder
 * Assinado: Jonatas Mattos — Front-end Senior (Angular)
 * Licenciado por: jm77 productions desenvolvimento ltda
 */
@Injectable({ providedIn: 'root' })
export class PostsService {
  private baseUrl = 'https://jsonplaceholder.typicode.com';

  // In-memory cache
  private posts$ = new BehaviorSubject<Post[] | null>(null);
  private commentsCache = new Map<number, Comment[]>();
  // timers for soft-delete undo
  private deleteTimers = new Map<number, ReturnType<typeof setTimeout>>();
  // keep a copy of removed posts for instant restore
  private removedPosts = new Map<number, Post>();

  constructor(private http: HttpClient) {}

  // Load all posts (cached)
  loadPosts(): Observable<Post[]> {
    const cached = this.posts$.getValue();
    if (cached) {
      return of(cached);
    }
    return this.http.get<Post[]>(`${this.baseUrl}/posts`).pipe(
      tap((posts) => this.posts$.next(posts)),
      catchError((err) => throwError(() => err))
    );
  }

  getPostsStream(): Observable<Post[] | null> {
    return this.posts$.asObservable();
  }

  createPost(post: Partial<Post>): Observable<Post> {
    // optimistic update: add temporary item locally
    const tempId = Date.now();
    const newPost: Post = {
      userId: post.userId ?? 1,
      id: tempId,
      title: post.title ?? '',
      body: post.body ?? '',
    };

    const current = this.posts$.getValue() || [];
    this.posts$.next([newPost, ...current]);

    return this.http.post<Post>(`${this.baseUrl}/posts`, post).pipe(
      tap((created) => {
        // replace temporary item with created (JSONPlaceholder returns id 101)
        const updated = (this.posts$.getValue() || []).map((p) => (p.id === tempId ? created : p));
        this.posts$.next(updated);
      }),
      catchError((err) => {
        // rollback
        this.posts$.next(current);
        return throwError(() => err);
      })
    );
  }

  updatePost(postId: number, changes: Partial<Post>): Observable<Post> {
    const current = this.posts$.getValue() || [];
    const prev = current.find((p) => p.id === postId);
    if (prev) {
      const updatedLocal = current.map((p) => (p.id === postId ? { ...p, ...changes } : p));
      this.posts$.next(updatedLocal);
    }

    return this.http.put<Post>(`${this.baseUrl}/posts/${postId}`, { ...changes }).pipe(
      catchError((err) => {
        // rollback
        this.posts$.next(current);
        return throwError(() => err);
      })
    );
  }

  deletePost(postId: number): Observable<void> {
    const current = this.posts$.getValue() || [];
    const filtered = current.filter((p) => p.id !== postId);
    this.posts$.next(filtered);

    return this.http.delete<void>(`${this.baseUrl}/posts/${postId}`).pipe(
      catchError((err) => {
        // rollback
        this.posts$.next(current);
        return throwError(() => err);
      })
    );
  }

  /**
   * Soft-delete: remove locally and schedule server delete after delay.
   * Returns true if scheduled.
   */
  softDeletePost(postId: number, delayMs = 5000): boolean {
    const current = this.posts$.getValue() || [];
    const prev = current.find((p) => p.id === postId);
    if (!prev) return false;
    const filtered = current.filter((p) => p.id !== postId);
    this.posts$.next(filtered);
    // store a copy for instant restore
    this.removedPosts.set(postId, prev);

    const timer = setTimeout(() => {
      this.http.delete<void>(`${this.baseUrl}/posts/${postId}`).subscribe({
        next: () => {
          this.deleteTimers.delete(postId);
          this.removedPosts.delete(postId);
        },
        error: () => {
          // if server delete fails, re-add post
          const p = this.removedPosts.get(postId);
          if (p) {
            this.posts$.next([p, ...(this.posts$.getValue() || [])]);
            this.removedPosts.delete(postId);
          }
          this.deleteTimers.delete(postId);
        },
      });
    }, delayMs);

    this.deleteTimers.set(postId, timer);
    return true;
  }

  /** Cancel a scheduled soft-delete and restore the post locally */
  restorePost(postId: number): boolean {
    const timer = this.deleteTimers.get(postId);
    if (!timer) return false;
    clearTimeout(timer);
    this.deleteTimers.delete(postId);
    const removed = this.removedPosts.get(postId);
    if (removed) {
      this.posts$.next([removed, ...(this.posts$.getValue() || [])]);
      this.removedPosts.delete(postId);
      return true;
    }
    // fallback: try to fetch from server
    this.http.get<Post>(`${this.baseUrl}/posts/${postId}`).subscribe({
      next: (p) => this.posts$.next([p, ...(this.posts$.getValue() || [])]),
      error: () => {},
    });
    return true;
  }

  // Comments
  loadComments(postId: number): Observable<Comment[]> {
    const cached = this.commentsCache.get(postId);
    if (cached) {
      return of(cached);
    }
    return this.http.get<Comment[]>(`${this.baseUrl}/posts/${postId}/comments`).pipe(
      tap((c) => this.commentsCache.set(postId, c)),
      catchError((err) => throwError(() => err))
    );
  }

  addComment(postId: number, comment: Partial<Comment>): Observable<Comment> {
    const newComment: Comment = {
      postId,
      id: Date.now(),
      name: comment.name ?? '',
      email: comment.email ?? '',
      body: comment.body ?? '',
    };
    const cached = this.commentsCache.get(postId) || [];
    this.commentsCache.set(postId, [newComment, ...cached]);

    return this.http.post<Comment>(`${this.baseUrl}/posts/${postId}/comments`, comment).pipe(
      tap((created) => {
        const updated = (this.commentsCache.get(postId) || []).map((c) =>
          c.id === newComment.id ? created : c
        );
        this.commentsCache.set(postId, updated);
      }),
      catchError((err) => {
        // rollback
        this.commentsCache.set(postId, cached);
        return throwError(() => err);
      })
    );
  }

  updateComment(postId: number, commentId: number, changes: Partial<Comment>): Observable<Comment> {
    const cached = this.commentsCache.get(postId) || [];
    const prev = cached.find((c) => c.id === commentId);
    if (prev) {
      const updatedLocal = cached.map((c) => (c.id === commentId ? { ...c, ...changes } : c));
      this.commentsCache.set(postId, updatedLocal);
    }

    return this.http.put<Comment>(`${this.baseUrl}/comments/${commentId}`, changes).pipe(
      catchError((err) => {
        this.commentsCache.set(postId, cached);
        return throwError(() => err);
      })
    );
  }

  deleteComment(postId: number, commentId: number): Observable<void> {
    const cached = this.commentsCache.get(postId) || [];
    const filtered = cached.filter((c) => c.id !== commentId);
    this.commentsCache.set(postId, filtered);

    return this.http.delete<void>(`${this.baseUrl}/comments/${commentId}`).pipe(
      catchError((err) => {
        this.commentsCache.set(postId, cached);
        return throwError(() => err);
      })
    );
  }
}
