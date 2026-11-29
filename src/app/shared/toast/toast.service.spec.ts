import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ToastService } from './toast.service';

describe('ToastService', () => {
  let service: ToastService;
  const messages = () => firstValueFrom(service.messages$);

  beforeEach(() => {
    jasmine.clock().install();
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
    service = TestBed.inject(ToastService);
  });

  afterEach(() => jasmine.clock().uninstall());

  it('mostra a mensagem e some depois do tempo definido', async () => {
    service.show('Salvo', 'success', 3000);
    expect((await messages()).map((m) => m.text)).toEqual(['Salvo']);

    jasmine.clock().tick(3000);
    expect(await messages()).toEqual([]);
  });

  it('com timeout 0 a mensagem fica até ser dispensada', async () => {
    service.show('Fixa', 'info', 0);
    jasmine.clock().tick(60000);
    const [msg] = await messages();
    expect(msg.text).toBe('Fixa');

    service.dismiss(msg.id);
    expect(await messages()).toEqual([]);
  });

  it('guarda a ação de desfazer e gera ids diferentes', async () => {
    const undo = jasmine.createSpy('undo');
    service.show('Post removido', 'info', 0, 'Desfazer', undo);
    service.show('Outro', 'info', 0);

    const [first, second] = await messages();
    expect(first.actionLabel).toBe('Desfazer');
    first.action?.();
    expect(undo).toHaveBeenCalled();
    expect(first.id).not.toBe(second.id);
  });
});
