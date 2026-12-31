// 시안용 파일 저장소. 배포할 때는 DB 로 바꾼다.
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
export type Save = { draws: number[] }; // 뽑은 아이템 번호, 오래된 것 → 최신
export const EMPTY: Save = { draws: [] };

export class Store {
  private data: Record<string, Save> = {};
  private file: string;
  constructor(file: string) {
    this.file = file;
    try {
      this.data = JSON.parse(readFileSync(file, 'utf8'));
    } catch (e: any) {
      if (e.code !== 'ENOENT') throw e; // 손상된 저장 파일을 조용히 덮어쓰지 않는다
    }
  }
  get(key: string): Save {
    return Object.hasOwn(this.data, key) ? this.data[key] : EMPTY;
  }
  addDraw(key: string, item: number) {
    this.data[key] = { draws: [...this.get(key).draws, item] };
    mkdirSync(dirname(this.file), { recursive: true });
    writeFileSync(`${this.file}.tmp`, JSON.stringify(this.data));
    renameSync(`${this.file}.tmp`, this.file);
  }
}
