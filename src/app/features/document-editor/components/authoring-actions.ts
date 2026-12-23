/** Academy and Rewind use the admin action shape on the authoring screens. */
export const authoringActions = `
  :host .ngx-button[data-ngx-shape] {
    --button-shape: inset(0 round var(--ngx-radius, 8px));
    --button-accent: var(--ngx-color-action, var(--ngx-color-primary));
    --button-on-accent: var(--ngx-color-on-action, var(--ngx-color-on-primary));
    border-radius: var(--ngx-radius, 8px);
    box-shadow: var(--ngx-depth);
    border: var(--ngx-action-border, none);
    min-height: 48px;
  }
  :host .ngx-button[data-ngx-surface='outline'] {
    --button-outline: inset(50%);
    --button-ink: var(--ngx-color-secondary);
    border: 1px solid var(--ngx-color-outline);
    box-shadow: none;
  }
`;
