import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { PostsService } from '../../../core/services/posts.service';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Post } from '../../../core/models/post.model';
import { Comment } from '../../../core/models/comment.model';

/**
 * Detalhes do Post e comentários
 * Assinado: Jonatas Mattos — Front-end Senior (Angular)
 * Licenciado por: jm77 productions desenvolvimento ltda
 */
@Component({
  selector: 'app-post-detail',
  templateUrl: './post-detail.component.html',
  styleUrls: ['./post-detail.component.scss'],
  standalone: true,
  imports: [CommonModule, RouterModule],
})
export class PostDetailComponent implements OnInit {
  post$!: Observable<Post | undefined>;
  comments$!: Observable<Comment[]>;
  id!: number;

  constructor(private route: ActivatedRoute, private postsService: PostsService) {}

  ngOnInit(): void {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
    this.post$ = this.postsService
      .getPostsStream()
      .pipe(map((list) => (list || []).find((p) => p.id === this.id)));
    this.comments$ = this.postsService.loadComments(this.id);
  }
}
