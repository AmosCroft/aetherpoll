export class GenericStringStorage {
  #prefix: string;

  constructor(prefix: string) {
    this.#prefix = prefix;
  }

  async setItem(key: string, value: string): Promise<void> {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(`${this.#prefix}.${key}`, value);
    }
  }

  async getItem(key: string): Promise<string | null> {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(`${this.#prefix}.${key}`);
    }
    return null;
  }

  async removeItem(key: string): Promise<void> {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(`${this.#prefix}.${key}`);
    }
  }
}


