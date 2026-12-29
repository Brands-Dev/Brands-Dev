import {
  Component,
  ElementRef,
  HostListener,
  computed,
  forwardRef,
  inject,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export interface SelectOption {
  value: string;
  label: string;
  /** Optional number shown at the right (e.g. how many projects use a category). */
  count?: number;
}

let nextId = 0;

/**
 * Styled select (WAI-ARIA "select-only combobox"): the button keeps focus, the list is a listbox.
 * Works with reactive forms (formControlName) or with [(value)].
 */
@Component({
  selector: 'app-select',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => SelectComponent), multi: true }],
  host: { class: 'ui-select', '[class.ui-select--pill]': "variant() === 'pill'", '[class.ui-select--open]': 'open()' },
  template: `
    <button
      #trigger
      type="button"
      class="ui-select__trigger"
      role="combobox"
      [id]="inputId()"
      [disabled]="disabled()"
      aria-haspopup="listbox"
      [attr.aria-expanded]="open()"
      [attr.aria-controls]="listId()"
      [attr.aria-activedescendant]="open() && active() >= 0 ? optionId(active()) : null"
      [attr.aria-label]="ariaLabel() || null"
      (click)="toggle()"
      (keydown)="onKeydown($event)"
      (blur)="onTouched()"
    >
      @if (icon()) {
        <i class="ph ui-select__icon" [class]="icon()" aria-hidden="true"></i>
      }
      <span class="ui-select__value" [class.ui-select__value--placeholder]="!selected()">
        @if (selected(); as current) {
          {{ current.label }}
          @if (current.count != null) {
            <span class="ui-select__count">{{ current.count }}</span>
          }
        } @else {
          {{ placeholder() }}
        }
      </span>
      <i class="ph ph-caret-down ui-select__caret" aria-hidden="true"></i>
    </button>

    @if (open()) {
      <ul #list class="ui-select__list" [class.ui-select__list--up]="openUp()" role="listbox" [id]="listId()" tabindex="-1">
        @for (option of options(); track option.value; let i = $index) {
          <li
            role="option"
            [id]="optionId(i)"
            class="ui-select__option"
            [class.ui-select__option--active]="i === active()"
            [attr.aria-selected]="option.value === value()"
            (mousedown)="$event.preventDefault()"
            (mouseenter)="active.set(i)"
            (click)="choose(option.value)"
          >
            <i class="ph ph-check ui-select__check" aria-hidden="true"></i>
            <span class="flex-1">{{ option.label }}</span>
            @if (option.count != null) {
              <span class="ui-select__count">{{ option.count }}</span>
            }
          </li>
        }
      </ul>
    }
  `,
})
export class SelectComponent implements ControlValueAccessor {
  readonly options = input.required<SelectOption[]>();
  readonly value = model('');
  readonly placeholder = input('');
  /** Phosphor icon class shown before the value, e.g. 'ph-funnel-simple'. */
  readonly icon = input('');
  readonly variant = input<'field' | 'pill'>('field');
  /** Id of the button, so a <label for> can point at it. */
  readonly inputId = input(`ui-select-${nextId++}`);
  readonly ariaLabel = input('');

  readonly open = signal(false);
  readonly openUp = signal(false);
  readonly active = signal(-1);
  readonly disabled = signal(false);
  readonly listId = computed(() => `${this.inputId()}-list`);
  readonly selected = computed(() => this.options().find((o) => o.value === this.value()));

  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly list = viewChild<ElementRef<HTMLElement>>('list');
  private typed = '';
  private typedAt = 0;
  private onChange: (value: string) => void = () => {};
  onTouched: () => void = () => {};

  optionId(index: number): string {
    return `${this.listId()}-${index}`;
  }

  toggle(): void {
    if (this.open()) this.close();
    else this.show();
  }

  show(): void {
    if (this.disabled()) return;
    const rect = this.trigger().nativeElement.getBoundingClientRect();
    const below = window.innerHeight - rect.bottom;
    this.openUp.set(below < 280 && rect.top > below); // not enough room below: open upwards
    this.active.set(Math.max(0, this.options().findIndex((o) => o.value === this.value())));
    this.open.set(true);
    setTimeout(() => this.scrollActiveIntoView());
  }

  close(): void {
    this.open.set(false);
  }

  choose(value: string): void {
    this.value.set(value);
    this.onChange(value);
    this.close();
    this.trigger().nativeElement.focus();
  }

  onKeydown(event: KeyboardEvent): void {
    const count = this.options().length;
    if (!count) return;

    if (!this.open()) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
        event.preventDefault();
        this.show();
      } else if (event.key.length === 1) {
        this.active.set(this.options().findIndex((o) => o.value === this.value()));
        this.typeahead(event.key, true);
      }
      return;
    }

    switch (event.key) {
      case 'ArrowDown':
        this.move(Math.min(count - 1, this.active() + 1), event);
        break;
      case 'ArrowUp':
        this.move(Math.max(0, this.active() - 1), event);
        break;
      case 'Home':
        this.move(0, event);
        break;
      case 'End':
        this.move(count - 1, event);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (this.active() >= 0) this.choose(this.options()[this.active()].value);
        break;
      case 'Escape':
        event.preventDefault();
        this.close();
        break;
      case 'Tab':
        this.close();
        break;
      default:
        if (event.key.length === 1) this.typeahead(event.key, false);
    }
  }

  @HostListener('document:mousedown', ['$event'])
  closeOnOutsideClick(event: MouseEvent): void {
    if (this.open() && !this.host.nativeElement.contains(event.target as Node)) this.close();
  }

  // ControlValueAccessor
  writeValue(value: string | null): void {
    this.value.set(value ?? '');
  }
  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.disabled.set(disabled);
  }

  private move(index: number, event: KeyboardEvent): void {
    event.preventDefault();
    this.active.set(index);
    this.scrollActiveIntoView();
  }

  /** Typing letters jumps to the next option starting with them (closed: selects it directly). */
  private typeahead(key: string, selectDirectly: boolean): void {
    const now = Date.now();
    this.typed = now - this.typedAt > 700 ? key : this.typed + key;
    this.typedAt = now;
    const options = this.options();
    const start = this.typed.length === 1 ? this.active() + 1 : Math.max(0, this.active());
    for (let step = 0; step < options.length; step++) {
      const index = (start + step) % options.length;
      if (options[index].label.toLowerCase().startsWith(this.typed.toLowerCase())) {
        if (selectDirectly) this.choose(options[index].value);
        else {
          this.active.set(index);
          this.scrollActiveIntoView();
        }
        return;
      }
    }
  }

  private scrollActiveIntoView(): void {
    this.list()?.nativeElement.querySelector(`#${CSS.escape(this.optionId(this.active()))}`)?.scrollIntoView({ block: 'nearest' });
  }
}
