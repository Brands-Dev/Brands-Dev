import { Component, OnInit, inject, signal, viewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { AdminService, ContactMessage } from '../../../core/admin.service';
import { TranslatePipe } from '../../../core/i18n/translate.pipe';
import { AdminNavComponent } from '../../../shared/admin-nav/admin-nav.component';

@Component({
  selector: 'app-admin-messages',
  imports: [DatePipe, TranslatePipe, AdminNavComponent],
  templateUrl: './messages.component.html',
})
export class MessagesComponent implements OnInit {
  private admin = inject(AdminService);
  private nav = viewChild.required(AdminNavComponent);

  readonly messages = signal<ContactMessage[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');

  ngOnInit(): void {
    this.admin.messages().subscribe({
      next: (messages) => {
        this.messages.set(messages);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error.set('Não foi possível carregar as mensagens.');
      },
    });
  }

  replyLink(message: ContactMessage): string {
    return `mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.assunto}`)}`;
  }

  toggleRead(message: ContactMessage): void {
    const lida = !message.lida;
    this.admin.setMessageRead(message.id, lida).subscribe({
      next: () => this.update((list) => list.map((m) => (m.id === message.id ? { ...m, lida } : m))),
      error: () => this.error.set('Não foi possível atualizar a mensagem.'),
    });
  }

  remove(message: ContactMessage): void {
    if (!confirm(`Excluir a mensagem de ${message.nome}? Essa ação não pode ser desfeita.`)) return;
    this.admin.deleteMessage(message.id).subscribe({
      next: () => this.update((list) => list.filter((m) => m.id !== message.id)),
      error: () => this.error.set('Não foi possível excluir a mensagem.'),
    });
  }

  private update(change: (list: ContactMessage[]) => ContactMessage[]): void {
    this.messages.update(change);
    this.nav().setUnread(this.messages().filter((m) => !m.lida).length);
  }
}
