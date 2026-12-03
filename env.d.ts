/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** '1' builds the template experiment into a production build (CI's browser job). */
  readonly VITE_TEMPLATE?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
