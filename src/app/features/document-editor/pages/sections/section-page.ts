/** Shared layout for the full-page catalog and section authoring form. */
export const sectionPage = `
  :host {
    display: block;
    min-width: 0;
    color: var(--ngx-color-text);
    background: var(--ngx-color-canvas);
    font-family: var(--ngx-font-body);
    --section-link: var(--ngx-color-primary);
  }
  :host-context([data-ngx-theme^='rewind']) {
    --section-link: var(--ngx-color-secondary);
  }
  main {
    box-sizing: border-box;
    max-width: 1440px;
    margin: auto;
    padding: 16px clamp(16px, 3vw, 44px) 48px;
  }
  .back {
    margin-inline-start: -12px;
    color: var(--section-link);
    font-size: 1rem;
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 16px;
    margin: 16px 0 clamp(24px, 3vw, 40px);
  }
  h1 {
    font: 400 clamp(2rem, 4vw, 3rem)/1.15 var(--ngx-font-heading);
    margin: 0;
  }
  :host-context([data-ngx-theme^='rewind']) h1 {
    font-size: clamp(1.7rem, 4vw, 2.75rem);
  }
  .surface {
    min-width: 0;
    margin: 0;
    border: var(--ngx-rule-width, 1px) solid var(--ngx-color-border);
    border-radius: var(--ngx-radius, 12px);
    background: var(--ngx-color-surface);
  }
`;
