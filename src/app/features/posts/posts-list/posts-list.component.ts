import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Observable, map, take, Subject, combineLatest, startWith } from 'rxjs';
import { ConfirmModalComponent } from '../../../shared/confirm-modal/confirm-modal.component';
import { EditPostModalComponent } from '../../../shared/edit-post-modal/edit-post-modal.component';
import { Post } from '../../../core/models/post.model';
import { PostsService } from '../../../core/services/posts.service';
import { ToastService } from '../../../shared/toast/toast.service';

/**
 * Lista de Posts
 * Assinado: Jonatas Mattos — Front-end Senior (Angular)
 * Licenciado por: jm77 productions desenvolvimento ltda
 */
@Component({
  selector: 'app-posts-list',
  templateUrl: './posts-list.component.html',
  styleUrls: ['./posts-list.component.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, ConfirmModalComponent, EditPostModalComponent],
})
export class PostsListComponent implements OnInit {
  posts$!: Observable<Post[] | null>;
  filter = signal('');
  visiblePosts$!: Observable<Post[]>;
  // pagination
  page = signal(1);
  pageSize = signal(10);
  pagedPosts$!: Observable<Post[]>;
  private pageChange$ = new Subject<number>();
  private pageSizeChange$ = new Subject<number>();

  setPage(p: number) {
    const max = Math.max(1, Math.ceil((this._lastVisibleCount ?? 0) / this.pageSize()));
    if (p < 1) p = 1;
    if (p > max) p = max;
    this.page.set(p);
    this.pageChange$.next(p);
  }

  setPageSize(s: number) {
    this.pageSize.set(s);
    this.page.set(1);
    this.pageSizeChange$.next(s);
    this.pageChange$.next(1);
  }

  totalPages(count: number) {
    return Math.max(1, Math.ceil(count / this.pageSize()));
  }

  private _lastVisibleCount: number | null = null;
  // modal state for deletion confirmation
  deletingId: number | null = null;
  // edit modal state
  editingPost: import('../../../core/models/post.model').Post | null = null;

  get filterValue() {
    return this.filter();
  }
  set filterValue(v: string) {
    this.filter.set(v);
  }

  constructor(private postsService: PostsService, private toast: ToastService) {}

  ngOnInit(): void {
    this.posts$ = this.postsService.getPostsStream();
    this.postsService.loadPosts().subscribe();

    this.visiblePosts$ = this.posts$.pipe(
      map((list) => {
        const q = this.filter();
        if (!list) return [];
        if (!q) return list;
        const lower = q.toLowerCase();
        return list.filter(
          (p) => p.title.toLowerCase().includes(lower) || p.body.toLowerCase().includes(lower)
        );
      })
    );

    this.pagedPosts$ = combineLatest([
      this.visiblePosts$,
      this.pageChange$.pipe(startWith(this.page())),
      this.pageSizeChange$.pipe(startWith(this.pageSize())),
    ]).pipe(
      map(([list, p, size]) => {
        this._lastVisibleCount = list.length;
        const start = (p - 1) * size;
        return list.slice(start, start + size);
      })
    );
  }

  confirmDelete(id: number) {
    this.deletingId = id;
  }

  onCancelDelete() {
    this.deletingId = null;
  }

  onConfirmDelete() {
    const id = this.deletingId;
    if (id == null) return;
    this.deletingId = null;
    // get post title for SR announcement (one-shot)
    let title = '';
    this.postsService
      .getPostsStream()
      .pipe(
        take(1),
        map((list) => list || [])
      )
      .subscribe((list) => {
        const p = (list || []).find((x) => x.id === id);
        if (p) title = p.title;
      });

    const scheduled = this.postsService.softDeletePost(id, 5000);
    if (scheduled) {
      // show undo toast with action and SR text
      this.toast.show(
        'Post removido',
        'info',
        5000,
        'Desfazer',
        () => {
          const ok = this.postsService.restorePost(id);
          if (ok) this.toast.show('Remoção cancelada', 'success');
          else this.toast.show('Não foi possível cancelar', 'error');
        },
        `Post "${title || 'sem título'}" removido. Pressione Desfazer para restaurar.`
      );
    } else {
      this.toast.show('Erro ao remover post', 'error');
    }
  }

  editPost(post: Post) {
    this.editingPost = { ...post };
  }

  onCancelEdit() {
    this.editingPost = null;
  }

  onSaveEdit(updated: Post) {
    this.editingPost = null;
    this.postsService.updatePost(updated.id, updated).subscribe({
      next: () => this.toast.show('Post salvo com sucesso', 'success'),
      error: () => this.toast.show('Erro ao salvar', 'error'),
    });
  }
}
